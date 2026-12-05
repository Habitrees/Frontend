import { test, expect } from "@playwright/test";

const csrfToken = "mock-csrf-token-for-test-only";

async function expectNoCredentialsInBrowserStorage(
  page: import("@playwright/test").Page,
  secrets: string[],
) {
  const entries = await page.evaluate(() => {
    const read = (storage: Storage) =>
      Array.from({ length: storage.length }, (_, index) => {
        const key = storage.key(index)!;
        return [key, storage.getItem(key) ?? ""] as const;
      });
    return { local: read(localStorage), session: read(sessionStorage) };
  });

  const allEntries = [...entries.local, ...entries.session];
  const sensitiveKey = /(?:access|refresh|registration)[_-]?token|password|credential/i;
  expect(allEntries.filter(([key]) => sensitiveKey.test(key))).toEqual([]);

  for (const [, value] of allEntries) {
    for (const secret of secrets) expect(value).not.toContain(secret);
    expect(value).not.toMatch(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/);
  }
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/auth/csrf/", (route) =>
    route.fulfill({
      status: 200,
      json: { csrfToken },
    })
  );
  // Successful login navigates to My Habits, which loads the challenge list.
  // Keep that follow-up request inside the test instead of reaching Vite's
  // local backend proxy.
  await page.route("**/api/challenges/**", (route) =>
    route.fulfill({
      status: 200,
      json: { counts: { all: 0, today: 0, completed: 0 }, results: [] },
    })
  );
});

test("login validates required fields and focuses the first invalid input", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "ورود", exact: true }).click();
  await expect(
    page.getByText("شماره موبایل را وارد کن.", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("رمز عبور را وارد کن.", { exact: true })
  ).toBeVisible();
  await expect(page.getByLabel("شماره موبایل", { exact: true })).toBeFocused();
  await expect(
    page.getByLabel("شماره موبایل", { exact: true })
  ).toHaveAttribute("aria-invalid", "true");
});

for (const rememberMe of [false, true]) {
  test(`login sends remember_me=${rememberMe}, CSRF and normalized phone without storing credentials`, async ({
    page,
  }) => {
    const loginBodies: unknown[] = [];
    const csrfHeaders: Array<string | null> = [];
    await page.route("**/api/auth/login/", async (route) => {
      loginBodies.push(route.request().postDataJSON());
      csrfHeaders.push(await route.request().headerValue("x-csrftoken"));
      await route.fulfill({
        status: 200,
        json: {
          detail: "ok",
          user: {
            id: 17,
            phone: "+989123456789",
            username: "habitree123",
            full_name: "کاربر آزمایشی",
          },
          access: "mock-access-for-test-only",
        },
      });
    });
    await page.goto("/login");
    const remember = page.getByRole("checkbox", {
      name: "مرا به خاطر بسپار",
      exact: true,
    });
    await expect(remember).not.toBeChecked();
    if (rememberMe) {
      await remember.focus();
      await remember.press("Space");
      await expect(remember).toBeChecked();
    }
    await page.getByLabel("شماره موبایل", { exact: true }).fill("۰۹۱۲۳۴۵۶۷۸۹");
    await page.getByLabel("رمز عبور", { exact: true }).fill("some-password");
    await page.getByRole("button", { name: "ورود", exact: true }).click();
    await expect(page).toHaveURL(/\/my-habits$/);
    expect(loginBodies).toEqual([
      {
        phone: "09123456789",
        password: "some-password",
        remember_me: rememberMe,
      },
    ]);
    expect(csrfHeaders).toEqual([csrfToken]);
    await expectNoCredentialsInBrowserStorage(page, [
      "09123456789",
      "some-password",
      "mock-access-for-test-only",
    ]);
  });
}

test("login delegates phone validity to Django and shows its field error", async ({
  page,
}) => {
  const loginBodies: unknown[] = [];
  await page.route("**/api/auth/login/", async (route) => {
    loginBodies.push(route.request().postDataJSON());
    await route.fulfill({
      status: 400,
      json: { phone: ["Invalid phone number."] },
    });
  });
  await page.goto("/login");
  await page.getByLabel("شماره موبایل", { exact: true }).fill("123");
  await page.getByLabel("رمز عبور", { exact: true }).fill("some-password");
  await page.getByRole("button", { name: "ورود", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveText("شماره موبایل معتبر نیست.");
  await expect(page).toHaveURL(/\/login$/);
  expect(loginBodies).toEqual([
    { phone: "123", password: "some-password", remember_me: false },
  ]);
});

test("login does not report success when Django rejects CSRF", async ({
  page,
}) => {
  await page.route("**/api/auth/login/", (route) =>
    route.fulfill({ status: 403, body: "CSRF verification failed" })
  );
  await page.goto("/login");
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456789");
  await page.getByLabel("رمز عبور", { exact: true }).fill("some-password");
  await page.getByRole("button", { name: "ورود", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "بررسی امنیتی درخواست ورود انجام نشد"
  );
  await expect(page).toHaveURL(/\/login$/);
});

test("login handles wrong credentials and rate limiting without false success", async ({
  page,
}) => {
  let requests = 0;
  await page.route("**/api/auth/login/", async (route) => {
    requests++;
    await route.fulfill({
      status: requests === 1 ? 400 : 429,
      contentType: "application/json",
      body: JSON.stringify({ detail: "error" }),
    });
  });
  await page.goto("/login");
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456789");
  await page.getByLabel("رمز عبور", { exact: true }).fill("incorrect-password");
  await page.getByRole("button", { name: "ورود", exact: true }).click();
  const alert = page.getByRole("alert");
  await expect(alert).toContainText("شماره موبایل یا رمز عبور صحیح نیست");
  await expect(alert).toBeVisible();
  await expect(alert).toHaveClass(/text-body/);
  const password = page.getByLabel("رمز عبور", { exact: true });
  const submit = page.getByRole("button", { name: "ورود", exact: true });
  const [fieldBox, alertBox, buttonBox] = await Promise.all([
    password.boundingBox(),
    alert.boundingBox(),
    submit.boundingBox(),
  ]);
  expect(fieldBox).not.toBeNull();
  expect(alertBox).not.toBeNull();
  expect(buttonBox).not.toBeNull();
  expect(alertBox!.y).toBeGreaterThan(fieldBox!.y + fieldBox!.height);
  expect(alertBox!.y + alertBox!.height).toBeLessThan(buttonBox!.y);
  await page.getByRole("button", { name: "ورود", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("تعداد تلاش‌های ورود");
  await expect(page.getByRole("status")).toHaveCount(0);
});

test("password visibility, remember preference, and registration notice are accessible", async ({
  page,
}) => {
  await page.goto("/login");
  const password = page.getByLabel("رمز عبور", { exact: true });
  await password.fill("private-password");
  await expect(password).toHaveAttribute("type", "password");
  await page
    .getByRole("button", { name: "نمایش رمز عبور", exact: true })
    .click();
  await expect(password).toHaveAttribute("type", "text");
  await expect(
    page.getByRole("button", { name: "پنهان کردن رمز عبور", exact: true })
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "پنهان کردن رمز عبور", exact: true })
    .click();
  await expect(password).toHaveAttribute("type", "password");
  const remember = page.getByRole("checkbox", {
    name: "مرا به خاطر بسپار",
    exact: true,
  });
  await expect(remember).toBeEnabled();
  await expect(remember).not.toBeChecked();
  await remember.focus();
  await remember.press("Space");
  await expect(remember).toBeChecked();
  await remember.press("Space");
  await expect(remember).not.toBeChecked();
  await page.getByRole("link", { name: "ثبت‌نام کن", exact: true }).click();
  await expect(page).toHaveURL(/\/register$/);
  expect(
    await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
    }))
  ).toEqual({ local: 0, session: 0 });
});

test("login links return to the preserved home route", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "بازگشت به سایت" }).click();
  await expect(
    page.getByRole("heading", {
      name: "هر عادت خوب، با یک بذر کوچک شروع می‌شه.",
    })
  ).toBeVisible();
});

for (const viewport of [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "small-desktop", width: 1024, height: 768 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
  { name: "small-mobile", width: 320, height: 568 },
  { name: "landscape", width: 844, height: 390 },
]) {
  test(`login layout fits ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/login");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const form = page.getByRole("form", { name: "خوش اومدی، منتظرت بودیم !" });
    const formBox = await form.boundingBox();
    expect(formBox).not.toBeNull();
    expect(formBox!.width).toBeLessThanOrEqual(440);
    // The mobile layout intentionally uses 16px horizontal gutters.
    expect(formBox!.x).toBeGreaterThanOrEqual(16);
    expect(formBox!.x + formBox!.width).toBeLessThanOrEqual(
      viewport.width - 16
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);
    // The botanical panel yields its space to the form below the desktop breakpoint.
    const panel = page.locator(".botanical-panel");
    if (viewport.width >= 1024) {
      await expect(panel).toBeVisible();
      const image = page.locator(".botanical-art");
      await expect
        .poll(
          () =>
            image.evaluate(
              (element: HTMLImageElement) =>
                element.complete && element.naturalWidth > 0
            ),
          { message: `Botanical image should load at ${viewport.name}` }
        )
        .toBe(true);
    } else {
      await expect(panel).toBeHidden();
    }
    await page.screenshot({
      path: `test-results/login-${viewport.name}.png`,
      fullPage: true,
    });
  });
}

test("login text tokens meet normal-text contrast and fields expose required semantics", async ({
  page,
}) => {
  await page.goto("/login");
  await expect(
    page.getByLabel("شماره موبایل", { exact: true })
  ).toHaveAttribute("aria-required", "true");
  await expect(page.getByLabel("رمز عبور", { exact: true })).toHaveAttribute(
    "aria-required",
    "true"
  );
  const ratios = await page.evaluate(() => {
    const styles = getComputedStyle(document.documentElement);
    function luminance(token: string): number {
      const rawHex = styles.getPropertyValue(token).trim().replace("#", "");
      const hex =
        rawHex.length === 3
          ? [...rawHex].map((digit) => digit + digit).join("")
          : rawHex;
      const channels = [0, 2, 4]
        .map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
        .map((channel) =>
          channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4
        );
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    }
    return [
      ["--login-muted", "--background"],
      ["--input-placeholder", "--input-surface"],
      ["--botanical-copy", "--botanical-start"],
      ["--botanical-copy", "--botanical-end"],
      ["--on-primary", "--login-primary"],
    ].map(([foreground, background]) => {
      const a = luminance(foreground);
      const b = luminance(background);
      return {
        foreground,
        background,
        ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
      };
    });
  });
  for (const { foreground, background, ratio } of ratios) {
    expect(ratio, `${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5);
  }
});

test("login exposes browser autofill metadata and supports international phone formats", async ({
  page,
}) => {
  await page.goto("/login");
  const phone = page.getByLabel("شماره موبایل", { exact: true });
  const password = page.getByLabel("رمز عبور", { exact: true });
  const form = page.getByRole("form", { name: "خوش اومدی، منتظرت بودیم !" });

  await expect(form).toHaveAttribute("autocomplete", "on");
  await expect(phone).toHaveAttribute("autocomplete", "username");
  await expect(password).toHaveAttribute("autocomplete", "current-password");
  await expect(phone).toHaveAttribute("id", "login-mobile");
  await expect(password).toHaveAttribute("id", "login-password");
  await expect(phone).toHaveAttribute("name", "mobile");
  await expect(password).toHaveAttribute("name", "password");
  await expect(phone).toHaveAttribute("inputmode", "tel");
  await expect(phone).not.toHaveAttribute("maxlength", "11");

  await phone.fill("۰۹۱۲");
  await expect(phone).toHaveValue("0912");
  await expect(
    page.getByText("شماره موبایل ایران معمولاً ۱۱ رقم است (الان ۴ رقم).")
  ).toBeVisible();
  await phone.fill("۰۹۱۲۳۴۵۶۷۸۹");
  await expect(phone).toHaveValue("09123456789");
  await expect(page.getByText(/شماره موبایل ایران معمولاً/)).toHaveCount(0);
  await phone.fill("+۹۸ ۹۱۲۳۴۵۶۷۸۹");
  await expect(phone).toHaveValue("+989123456789");

  // Do not truncate foreign numbers; enforce only the backend's length limit.
  await phone.fill("1".repeat(33));
  await password.fill("a-password");
  await page.getByRole("button", { name: "ورود", exact: true }).click();
  await expect(
    page.getByText("شماره موبایل حداکثر ۳۲ کاراکتر است.")
  ).toBeVisible();
  await expect(
    page.getByText(/با خیال راحت|خیالت راحت|اطلاعاتت پیش ما/)
  ).toHaveCount(0);
});

test("login fields and submit change from burgundy to green only when locally complete", async ({
  page,
}) => {
  await page.goto("/login");
  const phone = page.getByLabel("شماره موبایل", { exact: true });
  const password = page.getByLabel("رمز عبور", { exact: true });
  const submit = page.getByRole("button", { name: "ورود", exact: true });
  const phoneFrame = page.locator("[data-field-state]").filter({ has: phone });
  const passwordFrame = page
    .locator("[data-field-state]")
    .filter({ has: password });
  const colors = await page.evaluate(() => {
    const probe = document.createElement("span");
    document.body.append(probe);
    probe.style.color = "var(--login-primary)";
    const incomplete = getComputedStyle(probe).color;
    probe.style.color = "var(--sage-dark)";
    const complete = getComputedStyle(probe).color;
    probe.remove();
    return { incomplete, complete };
  });
  await expect(phoneFrame).toHaveCSS("border-top-color", colors.incomplete);
  await expect(passwordFrame).toHaveCSS("border-top-color", colors.incomplete);
  await expect(submit).toHaveCSS("background-color", colors.incomplete);
  await phone.fill("0912");
  await expect(phoneFrame).toHaveAttribute("data-field-state", "incomplete");
  await phone.fill("09123456789");
  await expect(phoneFrame).toHaveCSS("border-top-color", colors.complete);
  await expect(submit).toHaveAttribute("data-form-complete", "false");
  await password.fill("some-password");
  await expect(passwordFrame).toHaveCSS("border-top-color", colors.complete);
  await expect(submit).toHaveCSS("background-color", colors.complete);
  await password.clear();
  await expect(submit).toHaveCSS("background-color", colors.incomplete);
  await expect(passwordFrame).toHaveCSS("border-top-color", colors.incomplete);
  await expect(submit).toBeEnabled();
});
