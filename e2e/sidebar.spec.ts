import { expect, test } from "@playwright/test";
import { mockAuthenticatedSession } from "./fixtures/auth-session";

test.beforeEach(async ({ page }) => {
  // Navigation must also work when the backend is unavailable.
  await page.route(
    (url) => url.pathname.startsWith("/api/"),
    (route) => route.abort(),
  );
});

test("public and authentication pages omit the app menu", async ({ page }) => {
  for (const path of [
    "/",
    "/about",
    "/faq",
    "/login",
    "/register",
    "/forgot-password",
  ]) {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("#app-sidebar")).toHaveCount(0);
    await expect(page.locator('[aria-controls="app-sidebar"]')).toHaveCount(0);
  }
});

test("desktop navigation keeps its state and marks the current page", async ({
  page,
}) => {
  await mockAuthenticatedSession(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/garden");
  const menu = page.getByRole("navigation", { name: "منوی اصلی" });
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "باز کردن منوی اصلی" }).click();
  await expect(menu.locator('a[aria-current="page"]')).toHaveText("باغچه من");
  await page.getByRole("button", { name: "بستن منوی اصلی" }).click();
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "باز کردن منوی اصلی" }).click();
  await menu.getByRole("link", { name: "عادت‌های من" }).click();
  await expect(page).toHaveURL(/\/my-habits$/);
  await expect(menu).toBeVisible();
  await expect(menu.locator('a[aria-current="page"]')).toHaveText(
    "عادت‌های من",
  );
});

for (const width of [320, 768]) {
  test(`drawer supports keyboard dismissal, resizing and navigation at ${width}px`, async ({
    page,
  }) => {
    await mockAuthenticatedSession(page);
    await page.setViewportSize({ width, height: 768 });
    await page.goto("/my-habits");
    const trigger = page.getByRole("button", { name: "باز کردن منوی اصلی" });
    const drawer = page.getByRole("dialog", { name: "ناوبری Habitree" });
    await trigger.press("Enter");
    await expect(drawer).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await trigger.click();
    await page.mouse.click(2, 100);
    await expect(drawer).toBeHidden();
    await trigger.click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(drawer).toBeHidden();
    await page.setViewportSize({ width, height: 768 });
    await trigger.click();
    await drawer.getByRole("link", { name: "باغچه من" }).click();
    await expect(page).toHaveURL(/\/garden$/);
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: "بستن منوی اصلی" }).click();
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}

test("uses the server username and retries a rejected logout before redirecting", async ({
  page,
}) => {
  await page.route("**/api/auth/csrf/", (route) =>
    route.fulfill({ json: { csrfToken: "test-csrf" } }),
  );
  await page.route("**/api/auth/login/", (route) =>
    route.fulfill({
      json: {
        user: {
          id: 17,
          phone: "09123456789",
          username: "garden.member",
          full_name: "کاربر",
        },
        access: "test-access",
      },
    }),
  );
  let attempts = 0;
  await page.route("**/api/auth/token/blacklist/", async (route) => {
    expect(route.request().method()).toBe("POST");
    expect(route.request().headers()["x-csrftoken"]).toBe("test-csrf");
    await route.fulfill({ status: ++attempts === 1 ? 503 : 200, json: {} });
  });
  await page.goto("/login");
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456789");
  await page.getByLabel("رمز عبور", { exact: true }).fill("test-password");
  await page.getByRole("button", { name: "ورود", exact: true }).click();
  await page.getByRole("button", { name: "باز کردن منوی اصلی" }).click();
  const panel = page.locator("#app-sidebar");
  await expect(panel.getByText("garden.member", { exact: true })).toBeVisible();
  const exit = panel.getByRole("button", { name: "خروج از حساب کاربری" });
  await exit.click();
  await expect(panel.getByRole("alert")).toBeVisible();
  await expect(panel.getByText("garden.member")).toBeVisible();
  await exit.click();
  await expect(page).toHaveURL(/\/login$/);
  expect(attempts).toBe(2);
});

test("restores the username from the refresh response", async ({ page }) => {
  await page.route("**/api/auth/csrf/", (route) =>
    route.fulfill({ json: { csrfToken: "test-csrf" } }),
  );
  await page.route("**/api/auth/token/refresh/", (route) =>
    route.fulfill({
      json: {
        access: "refreshed-access",
        user: { username: "returning.member" },
      },
    }),
  );

  const refreshed = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/token/refresh/"),
  );
  await page.goto("/");
  await refreshed;
  await expect(page.getByRole("link", { name: "شروع کن" })).toHaveAttribute(
    "href",
    "/my-habits",
  );

  await page.getByRole("link", { name: "شروع کن" }).click();
  await expect(page).toHaveURL(/\/my-habits$/);
  await page.getByRole("button", { name: "باز کردن منوی اصلی" }).click();
  await expect(
    page.locator("#app-sidebar").getByText("returning.member", { exact: true }),
  ).toBeVisible();
});

test("keeps the logout action reachable on a short mobile screen", async ({
  page,
}) => {
  await mockAuthenticatedSession(page);
  await page.setViewportSize({ width: 320, height: 400 });
  await page.goto("/garden");
  await page.getByRole("button", { name: "باز کردن منوی اصلی" }).click();
  const drawer = page.getByRole("dialog", { name: "ناوبری Habitree" });
  const logout = drawer.getByRole("button", { name: "خروج از حساب کاربری" });
  await logout.scrollIntoViewIfNeeded();
  await expect(logout).toBeInViewport();
  expect(await drawer.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});
