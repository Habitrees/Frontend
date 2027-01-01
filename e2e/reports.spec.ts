import { expect, test } from "./fixtures/reports-api";
import { openReportCalendar, selectReportDate, selectReportRange } from "./fixtures/report-range-actions";

test.describe("Growth reports", () => {
  test("loads authenticated report statistics and per-habit performance", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    const summary = page.getByRole("region", { name: "خلاصه عملکرد" });
    await expect(summary.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    await expect(summary).toContainText("۳ روز");
    await expect(summary).toContainText("۷ روز");
    const performance = page.getByRole("region", { name: "عملکرد هر عادت" });
    await expect(performance.getByRole("progressbar", { name: "نرخ موفقیت مطالعه روزانه" }))
      .toHaveAttribute("aria-valuenow", "100");
    await expect(performance.getByText("۱ از ۱")).toBeVisible();
    expect(reportsApi.queries).toContainEqual({ period: "daily", date: null });
    expect(reportsApi.refreshes).toBeGreaterThan(0);
  });

  test("shows occurrence counts for a single day and daily rates for a longer range", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const daily = page.getByRole("table", { name: "داده‌های نمودار عملکرد" });
    const completed = daily.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "انجام‌شده", exact: true }) });
    await expect(completed.getByRole("cell")).toHaveText("۱");

    await selectReportRange(page, "۳ آذر ۱۴۰۵", "۱۱ آذر ۱۴۰۵");
    const chart = page.getByRole("region", { name: "روند پایبندی عادت‌ها" });
    await chart.getByText("جزئیات روزها", { exact: true }).click();
    const rows = chart.getByRole("table").locator("tbody tr");
    await expect(rows).toHaveCount(9);
    await expect(rows.first().getByRole("cell").last()).toHaveText("۱۰۰٪");
    await expect(rows.last().getByRole("cell").last()).toHaveText("۰٪");
    expect(reportsApi.queries.at(-1)).toEqual({ period: null, date: null, start_date: "1405-09-03", end_date: "1405-09-11" });
  });

  test("shows errors without stale data and supports retry", async ({ page, reportsApi }) => {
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

  test("rejects malformed responses and shows a genuine empty report", async ({ page, reportsApi }) => {
    reportsApi.failure = "invalid";
    await page.goto("/reports");
    await expect(page.getByRole("alert")).toContainText("ساختار پاسخ گزارش معتبر نیست");
    await expect(page.getByRole("region", { name: "خلاصه عملکرد" })).toHaveCount(0);
    reportsApi.failure = "empty";
    await page.getByRole("button", { name: "تلاش دوباره" }).click();
    await expect(page.getByText("در این بازه عادتی برای نمایش وجود ندارد.")).toBeVisible();
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۰٪" })).toBeVisible();
  });

  test("opens the report from the shared navigation", async ({ page, reportsApi }) => {
    await page.goto("/garden");
    await page.getByRole("button", { name: "باز کردن منوی اصلی" }).click();
    const menu = page.getByRole("navigation", { name: "منوی اصلی" });
    await menu.getByRole("link", { name: "گزارش‌ها" }).click();
    await expect(page).toHaveURL(/\/reports$/);
    await expect(menu.getByRole("link", { name: "گزارش‌ها" })).toHaveAttribute("aria-current", "page");
    await page.getByRole("button", { name: "بستن منوی اصلی" }).click();
    await expect(page.getByRole("region", { name: "خلاصه عملکرد" })).toBeVisible();
    expect(reportsApi.authenticatedReads).toBeGreaterThan(0);
  });

  for (const width of [320, 768, 1440]) {
    test(`keeps reporting controls and details usable at ${width}px`, async ({ page, reportsApi }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/reports");
      await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
      const start = await openReportCalendar(page, "شروع");
      await expect(start).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await start.getByRole("button", { name: "۷ آذر ۱۴۰۵", exact: true }).click();
      const end = await openReportCalendar(page, "پایان");
      await expect(end).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await selectReportDate(page, "پایان", "۱۰ آذر ۱۴۰۵");
      await expect(page.getByRole("region", { name: "روند پایبندی عادت‌ها" })).toBeVisible();
      await page.getByRole("button", { name: "جزئیات مطالعه روزانه", exact: true }).click();
      const detail = page.getByRole("region", { name: "جزئیات مطالعه روزانه" });
      await expect(detail.getByText("وضعیت روزها", { exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      expect(reportsApi.queries.at(-1)?.habit_id).toBe("3");
    });
  }
});
