import { expect, REPORT_TODAY, test } from "./fixtures/reports-api";

test.describe("Growth reports", () => {
  test("renders server-confirmed summary, chart, habit performance and ranking", async ({
    page,
    reportsApi,
  }) => {
    await page.goto("/reports");
    await expect(
      page.getByRole("heading", { name: "گزارش رشد تو", level: 1 }),
    ).toBeVisible();
    await expect(page.locator("main h1")).toHaveCount(1);

    const summary = page.getByRole("region", { name: "خلاصه عملکرد" });
    await expect(
      summary.getByRole("article", { name: "موفقیت این بازه" }),
    ).toContainText("۸۰٪");
    await expect(
      summary.getByRole("article", { name: "روند فعلی" }),
    ).toContainText("۳ روز");
    await expect(
      summary.getByRole("article", { name: "بهترین روند" }),
    ).toContainText("۷ روز");
    await expect(
      summary.getByRole("article", { name: "عادت‌های فعال" }),
    ).toContainText("۱ عادت");
    await expect(
      page
        .getByRole("table", { name: "داده‌های نمودار عملکرد" })
        .locator("tbody tr"),
    ).toHaveCount(7);
    const performance = page.getByRole("region", { name: "عملکرد هر عادت" });
    await expect(
      performance.getByRole("progressbar", {
        name: "نرخ موفقیت مطالعه روزانه",
      }),
    ).toHaveAttribute("aria-valuenow", "80");
    await expect(performance.getByText("۴ از ۶")).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: "عادت‌های پیشتاز" })
        .getByText("مطالعه روزانه"),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "PDF" })).toBeDisabled();
    const toolbar = await page
      .getByRole("button", { name: "PDF" })
      .boundingBox();
    const periods = await page
      .getByRole("group", { name: "نوع گزارش" })
      .boundingBox();
    expect(toolbar).not.toBeNull();
    expect(periods).not.toBeNull();
    expect(toolbar!.y + toolbar!.height).toBeLessThan(periods!.y);
    const todayBox = await page
      .getByRole("button", { name: "امروز", exact: true })
      .boundingBox();
    expect(todayBox).not.toBeNull();
    expect(toolbar!.x).toBeGreaterThan(todayBox!.x);
    await expect(
      page.getByText(
        "روند فعلی و بهترین روند بر اساس اطلاعات کلی عادت از سرور نمایش داده می‌شود.",
      ),
    ).toHaveCount(0);
    await expect(
      page.getByText(
        "گزارش بر اساس داده‌های ثبت‌شده در بازه انتخابی نمایش داده می‌شود.",
      ),
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: "CSV" })).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "تنظیم یادآوری" }),
    ).toBeDisabled();
    expect(reportsApi.queries).toContainEqual({ period: "weekly", date: null });
    expect(reportsApi.authenticatedReads).toBeGreaterThan(0);
    expect(reportsApi.refreshes).toBeGreaterThan(0);
  });

  test("navigates through backend-provided Jalali dates and changes period", async ({
    page,
    reportsApi,
  }) => {
    await page.goto("/reports");
    const rate = page.getByRole("article", { name: "موفقیت این بازه" });
    await expect(rate).toContainText("۸۰٪");
    await expect(page.getByRole("button", { name: "بازه بعد" })).toBeDisabled();
    await page.getByRole("button", { name: "بازه قبل" }).click();
    await expect(rate).toContainText("۵۰٪");
    expect(reportsApi.queries).toContainEqual({
      period: "weekly",
      date: "1405-09-04",
    });
    await page.getByRole("button", { name: "بازه بعد" }).click();
    await expect(rate).toContainText("۸۰٪");
    expect(reportsApi.queries).toContainEqual({
      period: "weekly",
      date: REPORT_TODAY,
    });

    const monthly = page.getByRole("button", { name: "ماهانه" });
    await monthly.click();
    await expect(monthly).toHaveAttribute("aria-pressed", "true");
    await expect(
      page
        .getByRole("table", { name: "داده‌های نمودار عملکرد" })
        .getByRole("rowheader", { name: "هفته ۱" }),
    ).toHaveCount(1);
    expect(reportsApi.queries).toContainEqual({
      period: "monthly",
      date: REPORT_TODAY,
    });
    await page.getByRole("button", { name: "روزانه" }).click();
    await expect(rate).toContainText("۱۰۰٪");
    expect(reportsApi.queries).toContainEqual({
      period: "daily",
      date: REPORT_TODAY,
    });
  });

  test("keeps Today clickable and does not reload the current period", async ({
    page,
    reportsApi,
  }) => {
    await page.goto("/reports");
    const today = page.getByRole("button", { name: "امروز", exact: true });
    const rate = page.getByRole("article", { name: "موفقیت این بازه" });
    await expect(rate).toContainText("۸۰٪");
    await expect(today).toBeEnabled();

    const initialReads = reportsApi.authenticatedReads;
    await today.click();
    await expect(rate).toContainText("۸۰٪");
    expect(reportsApi.authenticatedReads).toBe(initialReads);

    await page.getByRole("button", { name: "بازه قبل" }).click();
    await expect(rate).toContainText("۵۰٪");
    await today.click();
    await expect(rate).toContainText("۸۰٪");
    await expect(page.getByRole("button", { name: "هفتگی" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(today).toBeEnabled();
    expect(reportsApi.queries.at(-1)).toEqual({ period: "weekly", date: null });

    await page.getByRole("button", { name: "ماهانه" }).click();
    await expect(page.getByRole("button", { name: "بازه قبل" })).toBeEnabled();
    await page.getByRole("button", { name: "بازه قبل" }).click();
    await expect
      .poll(() => reportsApi.queries.at(-1))
      .toEqual({ period: "monthly", date: "1405-08-11" });
    await expect(page.getByRole("button", { name: "بازه بعد" })).toBeEnabled();
    await today.click();
    await expect
      .poll(() => reportsApi.queries.at(-1))
      .toEqual({ period: "monthly", date: null });
    await expect(page.getByRole("button", { name: "ماهانه" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(today).toBeEnabled();
    await expect(page.getByRole("button", { name: "بازه قبل" })).toBeEnabled();
    const currentReads = reportsApi.authenticatedReads;
    await today.click();
    expect(reportsApi.authenticatedReads).toBe(currentReads);
  });

  test("shows real chart details for weekly hover and daily keyboard focus", async ({
    page,
    reportsApi,
  }) => {
    await page.goto("/reports");
    const saturday = page.getByRole("button", { name: /^شنبه/ });
    await saturday.hover();

    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toContainText("انجام‌شده");
    await expect(tooltip).toContainText("مطالعه روزانه");
    expect(reportsApi.queries).toContainEqual({
      period: "daily",
      date: "1405-09-07",
    });

    await page.getByRole("heading", { name: "گزارش رشد تو" }).hover();
    await expect(tooltip).toHaveCount(0);
    await saturday.hover();
    await expect(tooltip).toContainText("مطالعه روزانه");
    expect(
      reportsApi.queries.filter(
        (query) => query.period === "daily" && query.date === "1405-09-07",
      ),
    ).toHaveLength(1);

    await page.getByRole("button", { name: "روزانه" }).click();
    const habit = page.getByRole("button", {
      name: "مطالعه روزانه",
      exact: true,
    });
    await habit.focus();
    await expect(tooltip).toContainText("مطالعه روزانه");
    await page.keyboard.press("Escape");
    await expect(tooltip).toHaveCount(0);

    await page.getByRole("button", { name: "ماهانه" }).click();
    const week = page.getByRole("button", { name: "هفته ۱", exact: true });
    await week.hover();
    await expect(tooltip).toContainText("هفته ۱");
    await expect(tooltip).not.toContainText("مطالعه روزانه");
  });

  test("shows retry instead of invented or stale numbers on server error", async ({
    page,
    reportsApi,
  }) => {
    reportsApi.failure = 500;
    await page.goto("/reports");
    await expect(page.getByRole("alert")).toContainText(
      "دریافت گزارش ناموفق بود",
    );
    await expect(
      page.getByRole("region", { name: "خلاصه عملکرد" }),
    ).toHaveCount(0);

    reportsApi.failure = null;
    await page.getByRole("button", { name: "تلاش دوباره" }).click();
    await expect(
      page.getByRole("article", { name: "موفقیت این بازه" }),
    ).toContainText("۸۰٪");

    reportsApi.failure = 403;
    await page.getByRole("button", { name: "ماهانه" }).click();
    await expect(page.getByRole("alert")).toContainText(
      "دسترسی به گزارش مجاز نیست",
    );
    await expect(
      page.getByRole("region", { name: "خلاصه عملکرد" }),
    ).toHaveCount(0);
  });

  test("handles malformed and empty responses without fabricated report values", async ({
    page,
    reportsApi,
  }) => {
    reportsApi.failure = "invalid";
    await page.goto("/reports");
    await expect(page.getByRole("alert")).toContainText(
      "ساختار پاسخ گزارش معتبر نیست",
    );
    await expect(
      page.getByRole("region", { name: "خلاصه عملکرد" }),
    ).toHaveCount(0);
    reportsApi.failure = "empty";
    await page.getByRole("button", { name: "تلاش دوباره" }).click();
    await expect(
      page.getByText("در این بازه عادتی برای نمایش وجود ندارد."),
    ).toBeVisible();
    await expect(
      page.getByRole("article", { name: "عادت‌های فعال" }),
    ).toContainText("۰ عادت");
    await page.getByRole("button", { name: "روزانه" }).click();
    await expect(
      page.getByText("برای این بازه داده‌ای برای نمودار وجود ندارد."),
    ).toBeVisible();
  });

  for (const width of [320, 768, 1440]) {
    test(`reuses the existing sidebar and keeps the reports responsive at ${width}px`, async ({
      page,
      reportsApi,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/garden");
      await page.getByRole("button", { name: "باز کردن منوی اصلی" }).click();
      const menu = page.getByRole("navigation", { name: "منوی اصلی" });
      await menu.getByRole("link", { name: "گزارش‌ها" }).click();
      await expect(page).toHaveURL(/\/reports$/);
      await expect(
        menu.getByRole("link", { name: "گزارش‌ها" }),
      ).toHaveAttribute("aria-current", "page");
      await page.getByRole("button", { name: "بستن منوی اصلی" }).click();
      await expect(
        page.getByRole("heading", { name: "گزارش رشد تو" }),
      ).toBeVisible();
      await expect(
        page.getByRole("region", { name: "خلاصه عملکرد" }),
      ).toBeVisible();
      expect(reportsApi.authenticatedReads).toBeGreaterThan(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    });
  }
});
