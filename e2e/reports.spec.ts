import { expect, test } from "./fixtures/reports-api";
import { selectReportRange } from "./fixtures/report-range-actions";

test.describe("Growth reports", () => {
  test("renders the current day from the server with two independent date fields and no period tabs", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("heading", { name: "گزارش رشد تو", level: 1 })).toBeVisible();
    await expect(page.locator("main h1")).toHaveCount(1);
    const summary = page.getByRole("region", { name: "خلاصه عملکرد" });
    await expect(summary.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const summaryStats = summary.locator(".reports-mini-stat");
    await expect(summaryStats).toHaveCount(3);
    await expect(summaryStats.nth(0)).toContainText("۱");
    await expect(summaryStats.nth(1)).toContainText("۳ روز");
    await expect(summaryStats.nth(2)).toContainText("۷ روز");
    const chart = page.getByRole("table", { name: "داده‌های نمودار عملکرد" });
    await expect(chart.getByRole("columnheader", { name: "وضعیت" })).toHaveCount(1);
    await expect(chart.getByRole("rowheader", { name: "انجام‌شده", exact: true })).toHaveCount(1);
    const performance = page.getByRole("region", { name: "عملکرد هر عادت" });
    await expect(performance.getByRole("progressbar", { name: "نرخ موفقیت مطالعه روزانه" })).toHaveAttribute("aria-valuenow", "100");
    await expect(performance.getByText("۱ از ۱")).toBeVisible();
    await expect(page.getByRole("heading", { name: "تحلیل هوشمند عادت‌های تو" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "PDF", exact: true })).toBeEnabled();
    await expect(page.getByRole("button", { name: "CSV", exact: true })).toHaveCount(0);
    for (const label of ["انتخاب تاریخ شروع", "انتخاب تاریخ پایان"]) {
      const trigger = page.getByRole("button", { name: label, exact: true });
      await expect(trigger).toHaveCount(1);
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }
    await expect(page.getByRole("button", { name: "امروز", exact: true })).toBeEnabled();
    await expect(page.getByRole("button", { name: "نمایش گزارش", exact: true })).toHaveCount(0);
    await expect(page.getByLabel("عادت نمودار", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "جزئیات مطالعه روزانه" })).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("group", { name: "نوع گزارش" })).toHaveCount(0);
    for (const label of ["روزانه", "هفتگی", "ماهانه", "بازه دلخواه", "بازه قبل", "بازه بعد"]) {
      await expect(page.getByRole("button", { name: label, exact: true })).toHaveCount(0);
    }
    expect(reportsApi.queries).toContainEqual({ period: "daily", date: null });
    expect(reportsApi.authenticatedReads).toBeGreaterThan(0);
    expect(reportsApi.refreshes).toBeGreaterThan(0);
  });

  test("shows daily status counts and habit names, then displays the overall trend in a multi-day range", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const dailyYAxis = page.getByRole("button", { name: "محور عمودی: تعداد نوبت‌ها" });
    await dailyYAxis.focus();
    await expect(page.getByRole("tooltip")).toContainText("عددها تعداد هستند، نه درصد");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    const dailyXAxis = page.getByRole("button", { name: "محور افقی: وضعیت نوبت‌ها" });
    await dailyXAxis.click();
    await expect(page.getByRole("tooltip")).toContainText("سه وضعیت نوبت‌ها");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    const completed = page.getByRole("button", { name: "انجام‌شده، ۱ نوبت", exact: true });
    await completed.focus();
    await expect(page.getByRole("tooltip")).toContainText("مطالعه روزانه");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۲۵٪" })).toBeVisible();
    const chart = page.getByRole("region", { name: "روند پایبندی عادت‌ها" });
    await expect(chart.locator(".reports-trend-plot")).toBeVisible();
    const trendYAxis = chart.getByRole("button", { name: "محور عمودی: درصد انجام" });
    await trendYAxis.hover();
    await expect(chart.getByRole("tooltip")).toContainText("همه عادت‌ها");
    const trendXAxis = chart.getByRole("button", { name: "محور افقی: تاریخ روزها" });
    await trendXAxis.focus();
    await expect(chart.getByRole("tooltip").filter({ hasText: "تاریخ شمسی" })).toBeVisible();
    await page.keyboard.press("Escape");
    await chart.getByText("جزئیات روزها", { exact: true }).click();
    await expect(chart.getByRole("table").locator("tbody tr")).toHaveCount(4);
    expect(reportsApi.queries.filter((query) => query.period === "daily" && query.date === "1405-09-07")).toHaveLength(0);
  });

  test("uses only daily percentages even in longer ranges", async ({ page }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    await selectReportRange(page, "۳ آذر ۱۴۰۵", "۱۱ آذر ۱۴۰۵");
    const chart = page.getByRole("region", { name: "روند پایبندی عادت‌ها" });
    await expect(chart.getByText("روند ۷روزه (خط)", { exact: true })).toHaveCount(0);
    await expect(chart.getByText("هر نقطه درصد انجام همان روز است.", { exact: false })).toBeVisible();
    await expect(chart.locator("path.recharts-line-curve")).toHaveAttribute("d", /C/);
    await expect(chart.getByRole("button", { name: "محور عمودی: درصد انجام" })).toBeVisible();
    await expect(chart.getByRole("button", { name: "محور افقی: تاریخ روزها" })).toBeVisible();
  });

  test("shows retry instead of invented or stale values on server error", async ({ page, reportsApi }) => {
    reportsApi.failure = 500;
    await page.goto("/reports");
    await expect(page.getByRole("alert")).toContainText("دریافت گزارش ناموفق بود");
    await expect(page.getByRole("region", { name: "خلاصه عملکرد" })).toHaveCount(0);
    reportsApi.failure = null;
    await page.getByRole("button", { name: "تلاش دوباره" }).click();
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();

    reportsApi.failure = 403;
    await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("alert")).toContainText("دسترسی به گزارش مجاز نیست");
    await expect(page.getByRole("region", { name: "خلاصه عملکرد" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "PDF", exact: true })).toBeDisabled();
  });

  test("handles malformed and empty reports without fabricated values", async ({ page, reportsApi }) => {
    reportsApi.failure = "invalid";
    await page.goto("/reports");
    await expect(page.getByRole("alert")).toContainText("ساختار پاسخ گزارش معتبر نیست");
    await expect(page.getByRole("region", { name: "خلاصه عملکرد" })).toHaveCount(0);
    reportsApi.failure = "empty";
    await page.getByRole("button", { name: "تلاش دوباره" }).click();
    await expect(page.getByText("در این بازه عادتی برای نمایش وجود ندارد.")).toBeVisible();
    const summary = page.getByRole("region", { name: "خلاصه عملکرد" });
    await expect(summary.locator(".reports-mini-stat").nth(0)).toContainText("۰");
    await expect(page.getByText("برای این بازه داده‌ای برای نمودار وجود ندارد.")).toBeVisible();
  });

  for (const width of [320, 768, 1440]) {
    test(`reuses the existing sidebar and keeps reports responsive at ${width}px`, async ({ page, reportsApi }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/garden");
      await page.getByRole("button", { name: "باز کردن منوی اصلی" }).click();
      const menu = page.getByRole("navigation", { name: "منوی اصلی" });
      await menu.getByRole("link", { name: "گزارش‌ها" }).click();
      await expect(page).toHaveURL(/\/reports$/);
      await expect(menu.getByRole("link", { name: "گزارش‌ها" })).toHaveAttribute("aria-current", "page");
      await page.getByRole("button", { name: "بستن منوی اصلی" }).click();
      await expect(page.getByRole("heading", { name: "گزارش رشد تو" })).toBeVisible();
      await expect(page.getByRole("region", { name: "خلاصه عملکرد" })).toBeVisible();
      expect(reportsApi.authenticatedReads).toBeGreaterThan(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
});
