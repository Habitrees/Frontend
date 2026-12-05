import { expect, test } from "@playwright/test";

const csrfToken = "mock-csrf-token-for-test-only";

const viewports = [
  { width: 320, height: 800 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];

test.beforeEach(async ({ page }) => {
  // Mock CSRF endpoint
  await page.route("**/api/auth/csrf/", (route) =>
    route.fulfill({
      status: 200,
      json: { csrfToken },
    })
  );

  // Guest session by default
  await page.route("**/api/auth/token/refresh/", (route) =>
    route.fulfill({
      status: 401,
      json: {},
    })
  );

  // Prevent My Habits tests from reaching the real backend
  await page.route("**/api/challenges/**", (route) =>
    route.fulfill({
      status: 200,
      json: {
        counts: {
          all: 0,
          today: 0,
          completed: 0,
        },
        results: [],
      },
    })
  );
});

// Responsive layout and guest navigation
for (const viewport of viewports) {
  test(`landing layout and actions at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const header = page.getByRole("banner");

    const login = header.getByRole("link", {
      name: "ورود",
      exact: true,
    });

    const register = header.getByRole("link", {
      name: "ثبت‌نام",
      exact: true,
    });

    await expect(login).toBeInViewport();
    await expect(register).toBeInViewport();

    // Public landing pages
    for (const route of ["/", "/about", "/faq"]) {
      await page.goto(route);

      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBeLessThanOrEqual(viewport.width);
    }

    // FAQ keyboard accessibility
    const question = page.getByRole("button", {
      name: /چه نوع هدفی/,
    });

    await question.focus();
    await question.press("Enter");

    await expect(question).toHaveAttribute("aria-expanded", "true");

    const answer = page.getByText(/هدف زمانی، تعدادی یا دوحالته/);

    await expect(answer).toBeVisible();

    await question.click();
    await expect(answer).toBeHidden();

    // Return to home
    await header
      .getByRole("link", {
        name: "صفحه اصلی Habitree",
      })
      .click();

    await expect(page).toHaveURL(/\/$/);

    // Features anchor
    await page.getByRole("link", { name: "دیدن امکانات" }).click();

    await expect(page).toHaveURL(/#features$/);

    // Login navigation
    await login.click();

    await expect(page).toHaveURL(/\/login$/);

    await page.goBack();

    // Registration navigation
    await register.click();

    await expect(page).toHaveURL(/\/register$/);

    await page.goBack();

    // Guest CTA must navigate to login
    await page.getByRole("link", { name: "شروع کن" }).click();

    await expect(page).toHaveURL(/\/login$/);
  });
}

// Authentication and session restoration
test("login hides header actions and restores authenticated session", async ({
  page,
}) => {
  // Mock successful Django login
  await page.route("**/api/auth/login/", async (route) => {
    await route.fulfill({
      status: 200,
      json: {
        detail: "ok",
        user: {
          id: 1,
          phone: "09123456789",
          username: "test",
          full_name: "کاربر آزمایشی",
        },
        access: "mock-access-for-test-only",
      },
    });
  });

  await page.goto("/");

  const header = page.getByRole("banner");

  // Guest sees authentication actions
  await expect(
    header.getByRole("link", {
      name: "ورود",
      exact: true,
    })
  ).toBeVisible();

  await expect(
    header.getByRole("link", {
      name: "ثبت‌نام",
      exact: true,
    })
  ).toBeVisible();

  // Open login
  await header
    .getByRole("link", {
      name: "ورود",
      exact: true,
    })
    .click();

  await expect(page).toHaveURL(/\/login$/);

  // Fill login form
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456789");

  await page.getByLabel("رمز عبور", { exact: true }).fill("test-password");

  await page
    .getByRole("button", {
      name: "ورود",
      exact: true,
    })
    .click();

  // Successful login redirects to My Habits
  await expect(page).toHaveURL(/\/my-habits$/);

  await expect(
    page.getByRole("heading", {
      name: "عادت‌های من",
      level: 1,
    })
  ).toBeVisible();

  // Return to landing through browser history.
  // This preserves the in-memory access token.
  await page.goBack();

  await expect(page).toHaveURL(/\/$/);

  // Authenticated users must not see login/register actions
  await expect(
    header.getByRole("navigation", {
      name: "حساب کاربری",
    })
  ).toHaveCount(0);

  // Authenticated CTA must navigate to My Habits
  const startButton = page.getByRole("link", {
    name: "شروع کن",
  });

  await expect(startButton).toHaveAttribute("href", "/my-habits");

  // Mock successful refresh-token restoration
  await page.route("**/api/auth/token/refresh/", (route) =>
    route.fulfill({
      status: 200,
      json: {
        access: "restored-test-access",
      },
    })
  );

  // Reload page and wait for refresh request
  const refreshResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/api/auth/token/refresh/") &&
      response.status() === 200
  );

  await page.reload();

  await refreshResponse;

  await expect(
    header.getByRole("link", {
      name: "صفحه اصلی Habitree",
    })
  ).toBeVisible();

  await expect(
    header.getByRole("navigation", {
      name: "حساب کاربری",
    })
  ).toHaveCount(0);

  await expect(
    page.getByRole("link", {
      name: "شروع کن",
    })
  ).toHaveAttribute("href", "/my-habits");

  // Authenticated state must also be restored on public pages
  for (const route of ["/about", "/faq"]) {
    const restored = page.waitForResponse(
      (response) =>
        response.url().includes("/api/auth/token/refresh/") &&
        response.status() === 200
    );

    await page.goto(route);

    await restored;

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await expect(
      page.getByRole("banner").getByRole("navigation", {
        name: "حساب کاربری",
      })
    ).toHaveCount(0);
  }
});
