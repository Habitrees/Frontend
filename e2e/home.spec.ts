import { expect, test } from "@playwright/test";

const viewports = [
  { width: 320, height: 800 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];

test.beforeEach(async ({ page }) => {
  await page.route("**/api/auth/csrf/", (route) =>
    route.fulfill({ json: { csrfToken: "test-csrf" } })
  );
  await page.route("**/api/auth/token/refresh/", (route) =>
    route.fulfill({ status: 401, json: {} })
  );
});

for (const viewport of viewports) {
  test(`landing layout and actions at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const header = page.getByRole("banner");
    const login = header.getByRole("link", { name: "ورود", exact: true });
    const register = header.getByRole("link", { name: "ثبت‌نام", exact: true });
    await expect(login).toBeInViewport();
    await expect(register).toBeInViewport();

    for (const route of ["/", "/about", "/faq"]) {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    }

    const question = page.getByRole("button", { name: /چه نوع هدفی/ });
    await question.focus();
    await question.press("Enter");
    await expect(question).toHaveAttribute("aria-expanded", "true");
    const answer = page.getByText(/هدف زمانی، تعدادی یا دوحالته/);
    await expect(answer).toBeVisible();
    await question.click();
    await expect(answer).toBeHidden();

    await header.getByRole("link", { name: "صفحه اصلی Habitree" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.getByRole("link", { name: "دیدن امکانات" }).click();
    await expect(page).toHaveURL(/#features$/);

    await login.click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goBack();
    await register.click();
    await expect(page).toHaveURL(/\/register$/);
    await page.goBack();
    await page.getByRole("link", { name: "شروع کن" }).click();
    await expect(page).toHaveURL(/\/register$/);
  });
}

test("login hides header actions on return and after cookie restoration", async ({ page }) => {
  await page.route("**/api/auth/login/", (route) =>
    route.fulfill({
      json: {
        user: { id: 1, phone: "09123456789", username: "test", full_name: "کاربر آزمایشی" },
        access: "test-access",
      },
    })
  );
  await page.goto("/");
  const header = page.getByRole("banner");
  await header.getByRole("link", { name: "ورود", exact: true }).click();
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456789");
  await page.getByLabel("رمز عبور", { exact: true }).fill("test-password");
  await page.getByRole("button", { name: "ورود به habitree", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("ورود انجام شد.");
  await page.getByRole("link", { name: "بازگشت به سایت" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(header.getByRole("navigation", { name: "حساب کاربری" })).toHaveCount(0);

  await page.route("**/api/auth/token/refresh/", (route) =>
    route.fulfill({ json: { access: "restored-test-access" } })
  );
  const refreshed = page.waitForResponse("**/api/auth/token/refresh/");
  await page.reload();
  await refreshed;
  await expect(header.getByRole("link", { name: "صفحه اصلی Habitree" })).toBeVisible();
  for (const route of ["/about", "/faq"]) {
    await page.goto(route);
    await expect(header.getByRole("navigation", { name: "حساب کاربری" })).toHaveCount(0);
  }
});
