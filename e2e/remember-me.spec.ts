import { test, expect } from "@playwright/test";

// Opt-in integration test: use a verified account on a LOCAL development backend.
// Never write real credentials or JWTs to source, reports, traces or screenshots.
const phone = process.env.E2E_AUTH_PHONE;
const password = process.env.E2E_AUTH_PASSWORD;
const enabled = process.env.E2E_AUTH_LIVE === "true";
const cookieName = process.env.E2E_AUTH_REFRESH_COOKIE_NAME || "habitree_refresh";
const cookieMaxAge = Number(process.env.E2E_AUTH_COOKIE_MAX_AGE || 7 * 24 * 60 * 60);

test.use({ trace: "off", video: "off", screenshot: "off" });
test.skip(!enabled, "Opt in to the local Django integration test with E2E_AUTH_LIVE=true.");

for (const rememberMe of [false, true]) {
  test(`Django issues the correct refresh cookie and renews access (remember_me=${rememberMe})`, async ({ page, context }) => {
    if (!phone || !password) throw new Error("Set E2E_AUTH_PHONE and E2E_AUTH_PASSWORD for a verified test account.");
    await page.goto("/login");
    await page.getByLabel("شماره موبایل", { exact: true }).fill(phone);
    await page.getByLabel("رمز عبور", { exact: true }).fill(password);
    const remember = page.getByRole("checkbox", { name: "مرا به خاطر بسپار", exact: true });
    await expect(remember).not.toBeChecked();
    if (rememberMe) {
      await remember.focus();
      await remember.press("Space");
      await expect(remember).toBeChecked();
    }

    const loginResponsePromise = page.waitForResponse((response) =>
      new URL(response.url()).pathname === "/api/auth/login/" && response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "ورود به habitree", exact: true }).click();
    const loginResponse = await loginResponsePromise;
    expect(loginResponse.status()).toBe(200);
    await expect(page).toHaveURL(/\/$/);

    // context.cookies() includes HttpOnly cookies; document.cookie cannot read them.
    const cookie = (await context.cookies()).find((item) => item.name === cookieName);
    if (!cookie) throw new Error("Django did not set the expected refresh cookie.");
    expect(cookie.httpOnly).toBe(true);
    expect(cookie.value.length > 0).toBe(true);
    expect(await page.evaluate((name) => document.cookie.split(";").some((part) => part.trim().startsWith(`${name}=`)), cookieName)).toBe(false);
    if (rememberMe) {
      const remaining = cookie.expires - Date.now() / 1000;
      expect(Math.abs(remaining - cookieMaxAge)).toBeLessThan(120);
    } else {
      expect(cookie.expires).toBe(-1); // Playwright's representation of a session cookie.
    }

    // Inspect only the lifetime; never include the JWT or credentials in assertions.
    const claims = JSON.parse(Buffer.from(cookie.value.split(".")[1], "base64url").toString("utf8")) as { exp: number; iat: number };
    const expectedLifetime = rememberMe ? 7 * 24 * 60 * 60 : 12 * 60 * 60;
    expect(Math.abs(claims.exp - claims.iat - expectedLifetime)).toBeLessThanOrEqual(5);
    expect(await page.evaluate(() => localStorage.length === 0 && sessionStorage.length === 0)).toBe(true);

    // The browser context's request client shares its cookies. No refresh JWT in the body.
    const csrf = await context.request.get("/api/auth/csrf/");
    expect(csrf.status()).toBe(200);
    const { csrfToken } = await csrf.json() as { csrfToken: string };
    expect(typeof csrfToken === "string" && csrfToken.length > 0).toBe(true);
    const refresh = await context.request.post("/api/auth/token/refresh/", {
      headers: { "X-CSRFToken": csrfToken }, data: {},
    });
    expect(refresh.status()).toBe(200);
    const body = await refresh.json() as { access?: string };
    expect(typeof body.access === "string" && body.access.length > 0).toBe(true);

    // Clean up this test session on Django as well as in the isolated browser context.
    const logout = await context.request.post("/api/auth/token/blacklist/", {
      headers: { "X-CSRFToken": csrfToken }, data: {},
    });
    expect(logout.status()).toBe(200);
    expect((await context.cookies()).some((item) => item.name === cookieName)).toBe(false);
  });
}
