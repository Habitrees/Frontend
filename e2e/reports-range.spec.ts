import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures/reports-api";
import { openReportCalendar, selectReportDate, selectReportRange } from "./fixtures/report-range-actions";

test.describe("Independent Jalali date fields and habit reporting", () => {
  test("opens and focuses the end calendar automatically, then applies a valid range", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const reads = reportsApi.authenticatedReads;
    await selectReportDate(page, "شروع", "۷ آذر ۱۴۰۵");
    const endCalendar = page.getByRole("dialog", { name: "انتخاب تاریخ پایان", exact: true });
    await expect(endCalendar).toBeVisible();
    await expect(endCalendar).toBeFocused();
    await expect(page.getByRole("button", { name: "انتخاب تاریخ پایان", exact: true })).toHaveAttribute("aria-expanded", "true");
    expect(reportsApi.authenticatedReads).toBe(reads);
    await expect(page.getByRole("button", { name: "PDF", exact: true })).toBeDisabled();
    await selectReportDate(page, "پایان", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۲۵٪" })).toBeVisible();
    expect(reportsApi.authenticatedReads).toBe(reads + 1);
    expect(reportsApi.queries.at(-1)).toEqual({ period: null, date: null, start_date: "1405-09-07", end_date: "1405-09-10" });
    await expect(page.getByRole("heading", { name: "روند پایبندی عادت‌ها" })).toBeVisible();
    await expect(page.getByRole("button", { name: "انتخاب تاریخ پایان", exact: true })).toBeFocused();
    await selectReportRange(page, "۱۰ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    expect(reportsApi.queries.at(-1)).toEqual({ period: "daily", date: "1405-09-10" });
    await expect(page.getByRole("heading", { name: "وضعیت نوبت‌های روز انتخابی" })).toBeVisible();

    // Picking the very same end again is harmless.
    const dailyReads = reportsApi.authenticatedReads;
    await selectReportDate(page, "پایان", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    expect(reportsApi.authenticatedReads).toBe(dailyReads);
  });

  test("allows dismissing the automatically opened end calendar without requesting a report", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const reads = reportsApi.authenticatedReads;
    await selectReportDate(page, "شروع", "۷ آذر ۱۴۰۵");
    await expect(page.getByRole("dialog", { name: "انتخاب تاریخ پایان" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "انتخاب تاریخ پایان" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "انتخاب تاریخ پایان", exact: true })).toBeFocused();
    expect(reportsApi.authenticatedReads).toBe(reads);
    await selectReportDate(page, "پایان", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۲۵٪" })).toBeVisible();
  });

  test("applies a changed start when the existing end is selected again, without an Apply button", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const reads = reportsApi.authenticatedReads;
    await selectReportDate(page, "شروع", "۸ آذر ۱۴۰۵");
    expect(reportsApi.authenticatedReads).toBe(reads);
    await expect(page.getByRole("button", { name: "نمایش گزارش", exact: true })).toHaveCount(0);
    await selectReportDate(page, "پایان", "۱۱ آذر ۱۴۰۵");
    await expect(page.getByRole("heading", { name: "روند پایبندی عادت‌ها" })).toBeVisible();
    expect(reportsApi.queries.at(-1)).toEqual({ period: null, date: null, start_date: "1405-09-08", end_date: "1405-09-11" });
  });

  test("opens status details only on demand and leaves the general chart unchanged", async ({ page, reportsApi }) => {
    reportsApi.mixedTimeline = true;
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("region", { name: "خلاصه عملکرد" }).getByRole("img", { name: "نرخ موفقیت ۵۰٪" })).toBeVisible();
    await expect(page.getByLabel("عادت نمودار")).toHaveCount(0);
    await expect(page.locator(".reports-habit-detail-panel")).toHaveCount(0);
    const generalChart = page.getByRole("region", { name: "روند پایبندی عادت‌ها" });
    const table = page.getByRole("region", { name: "جدول عملکرد عادت‌ها" });
    await expect(table.getByRole("rowheader", { name: "ورزش" })).toBeVisible();
    await table.getByRole("button", { name: "جزئیات مطالعه روزانه", exact: true }).click();
    const chart = page.getByRole("region", { name: "جزئیات مطالعه روزانه" });
    await expect(chart.locator(".reports-continuity-plot")).toBeVisible();
    await expect(generalChart.locator(".reports-trend-plot")).toBeVisible();
    await expect(table.getByRole("button", { name: "جزئیات مطالعه روزانه" })).toHaveAttribute("aria-expanded", "true");
    const axis = chart.getByRole("button", { name: "محور عمودی: وضعیت عادت" });
    await axis.focus();
    await expect(chart.getByRole("tooltip")).toContainText("انجام نشده");
    await page.keyboard.press("Escape");
    expect(reportsApi.queries.at(-1)).toEqual({ period: null, date: null, start_date: "1405-09-07", end_date: "1405-09-10", habit_id: "3" });
    await chart.getByText("وضعیت روزها", { exact: true }).click();
    const rows = chart.getByRole("table").locator("tbody tr");
    await expect(rows).toHaveCount(4);
    await expect(rows.nth(0)).toContainText("انجام‌شده");
    await expect(rows.nth(0).getByRole("cell").last()).toHaveText("انجام‌شده");
    await expect(rows.nth(1)).toContainText("انجام‌نشده");
    await expect(rows.nth(1).getByRole("cell").last()).toHaveText("انجام‌نشده");
    await expect(rows.nth(2)).toContainText("در انتظار");
    await expect(rows.nth(2).getByRole("cell").last()).toHaveText("در انتظار");
    await expect(rows.nth(3)).toContainText("بدون برنامه");
    await expect(rows.nth(3).getByRole("cell").last()).toHaveText("بدون برنامه");

    await table.getByRole("button", { name: "جزئیات ورزش", exact: true }).click();
    const emptyChart = page.getByRole("region", { name: "جزئیات ورزش" });
    await expect(emptyChart.getByText("در این بازه نوبتی برای این عادت برنامه‌ریزی نشده است.")).toBeVisible();
    await expect(emptyChart.locator(".reports-continuity-plot")).toHaveCount(0);
    await expect(page.getByRole("region", { name: "خلاصه عملکرد" }).getByRole("img", { name: "نرخ موفقیت ۵۰٪" })).toBeVisible();
    await expect(table.getByRole("rowheader", { name: "مطالعه روزانه" })).toBeVisible();
    await expect(table.getByRole("rowheader", { name: "ورزش" })).toBeVisible();
    await expect(page.getByRole("button", { name: "PDF", exact: true })).toBeEnabled();
    expect(reportsApi.queries.at(-1)?.habit_id).toBe("4");
    const reads = reportsApi.authenticatedReads;
    await emptyChart.getByRole("button", { name: "بستن جزئیات عادت" }).click();
    await expect(emptyChart).toHaveCount(0);
    await expect(table.getByRole("button", { name: "جزئیات ورزش" })).toBeFocused();
    await expect(page.getByRole("region", { name: "روند پایبندی عادت‌ها" }).locator(".reports-trend-plot")).toBeVisible();
    expect(reportsApi.authenticatedReads).toBe(reads);
  });

  test("keeps the general report visible when a habit detail request fails", async ({ page, reportsApi }) => {
    reportsApi.mixedTimeline = true;
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۵۰٪" })).toBeVisible();
    reportsApi.habitFailure = 500;
    await page.getByRole("button", { name: "جزئیات مطالعه روزانه", exact: true }).click();
    const chart = page.getByRole("region", { name: "جزئیات مطالعه روزانه" });
    await expect(chart.getByRole("alert")).toContainText("دریافت گزارش ناموفق بود");
    await expect(page.getByRole("region", { name: "خلاصه عملکرد" }).getByRole("img", { name: "نرخ موفقیت ۵۰٪" })).toBeVisible();
    await expect(page.getByRole("button", { name: "PDF", exact: true })).toBeEnabled();
    reportsApi.habitFailure = null;
    await chart.getByRole("button", { name: "تلاش دوباره نمودار" }).click();
    await expect(chart.locator(".reports-continuity-plot")).toBeVisible();
  });

  test("supports independent month and year navigation across several months", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const start = await openReportCalendar(page, "شروع");
    await start.getByLabel("سال تقویم").selectOption("1404");
    await start.getByLabel("ماه تقویم").selectOption("12");
    await start.getByRole("button", { name: "۲۵ اسفند ۱۴۰۴", exact: true }).click();
    const end = await openReportCalendar(page, "پایان");
    await expect(end.getByLabel("سال تقویم")).toHaveValue("1405");
    await expect(end.getByLabel("ماه تقویم")).toHaveValue("9");
    await end.getByLabel("ماه تقویم").selectOption("6");
    await end.getByRole("button", { name: "۱ شهریور ۱۴۰۵", exact: true }).click();
    await expect(page.getByRole("heading", { name: "روند پایبندی عادت‌ها" })).toBeVisible();
    expect(reportsApi.queries.at(-1)).toEqual({ period: null, date: null, start_date: "1404-12-25", end_date: "1405-06-01" });
  });

  test("prevents future days, invalid ordering and intervals longer than 366 days", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const start = await openReportCalendar(page, "شروع");
    await expect(start.getByRole("button", { name: "۱۲ آذر ۱۴۰۵", exact: true })).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(start).toHaveCount(0);
    await expect(page.getByRole("button", { name: "انتخاب تاریخ شروع" })).toBeFocused();
    await selectReportRange(page, "۱۰ آذر ۱۴۰۵", "۷ آذر ۱۴۰۵");
    await expect(page.getByRole("alert")).toContainText("تاریخ شروع نباید بعد از پایان باشد");
    await expect(page.getByRole("button", { name: "PDF", exact: true })).toBeDisabled();
    const older = await openReportCalendar(page, "شروع");
    await older.getByLabel("سال تقویم").selectOption("1404");
    await older.getByLabel("ماه تقویم").selectOption("8");
    await older.getByRole("button", { name: "۱ آبان ۱۴۰۴", exact: true }).click();
    await selectReportDate(page, "پایان", "۷ آذر ۱۴۰۵");
    await expect(page.getByRole("alert")).toContainText("حداکثر ۳۶۶ روز");
    await expect(page.getByRole("button", { name: "PDF", exact: true })).toBeDisabled();
    expect(reportsApi.queries.some((query) => query.start_date)).toBe(false);
  });

  test("Today is an immediate shortcut and an unchanged report does not refetch", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const reads = reportsApi.authenticatedReads;
    await page.getByRole("button", { name: "امروز", exact: true }).click();
    expect(reportsApi.authenticatedReads).toBe(reads);
    await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۲۵٪" })).toBeVisible();
    await page.getByRole("button", { name: "امروز", exact: true }).click();
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    expect(reportsApi.queries.at(-1)).toEqual({ period: "daily", date: "1405-09-11" });
  });

  test("exports the entire applied date range even when a chart habit is selected", async ({ page, reportsApi }) => {
    reportsApi.mixedTimeline = true;
    let aiRequests = 0;
    await page.route("https://habitree-n8n.liara.run/webhook/habitree-weekly-ai-report", async (route) => {
      aiRequests += 1;
      await route.abort();
    });
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    await selectReportDate(page, "شروع", "۷ آذر ۱۴۰۵");
    await expect(page.getByRole("button", { name: "PDF", exact: true })).toBeDisabled();
    await selectReportDate(page, "پایان", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۵۰٪" })).toBeVisible();
    await page.getByRole("button", { name: "جزئیات ورزش", exact: true }).click();
    await expect(page.getByRole("region", { name: "جزئیات ورزش" }).getByText("در این بازه نوبتی برای این عادت برنامه‌ریزی نشده است.")).toBeVisible();
    await expect(page.getByRole("button", { name: "تولید تحلیل هوشمند" })).toBeDisabled();
    const reads = reportsApi.authenticatedReads;
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "PDF", exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("Habitree-custom-1405-09-07-1405-09-10.pdf");
    const path = await download.path();
    expect(path).not.toBeNull();
    const bytes = await readFile(path!);
    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    expect(bytes.length).toBeGreaterThan(1000);
    expect(aiRequests).toBe(0);
    expect(reportsApi.authenticatedReads).toBe(reads);
  });

  for (const width of [320, 768, 1440]) {
    test(`fits both independent calendars and the trend chart at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/reports");
      await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
      for (const endpoint of ["شروع", "پایان"] as const) {
        const dialog = await openReportCalendar(page, endpoint);
        await expect(dialog.getByRole("region", { name: "تقویم آذر ۱۴۰۵" })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await page.keyboard.press("Escape");
      }
      await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
      const trend = page.getByRole("region", { name: "روند پایبندی عادت‌ها" });
      await expect(trend.locator(".reports-trend-plot")).toBeVisible();
      await expect(trend.getByLabel("عادت نمودار")).toHaveCount(0);
      await page.getByRole("button", { name: "جزئیات مطالعه روزانه", exact: true }).click();
      const panel = page.getByRole("region", { name: "جزئیات مطالعه روزانه" });
      await expect(panel.locator(".reports-continuity-plot")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
});
