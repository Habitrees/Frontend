import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures/reports-api";
import { openReportCalendar, selectReportDate, selectReportRange } from "./fixtures/report-range-actions";

test.describe("Report date range and habit details", () => {
  test("requests the selected range and uses daily mode when both dates match", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const reads = reportsApi.authenticatedReads;
    await selectReportDate(page, "شروع", "۷ آذر ۱۴۰۵");
    expect(reportsApi.authenticatedReads).toBe(reads);
    await selectReportDate(page, "پایان", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۲۵٪" })).toBeVisible();
    expect(reportsApi.queries.at(-1)).toEqual({ period: null, date: null, start_date: "1405-09-07", end_date: "1405-09-10" });
    await selectReportRange(page, "۱۰ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    expect(reportsApi.queries.at(-1)).toEqual({ period: "daily", date: "1405-09-10" });
  });

  test("does not apply a partial range and accepts the existing end date after a start change", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const reads = reportsApi.authenticatedReads;
    await selectReportDate(page, "شروع", "۸ آذر ۱۴۰۵");
    const end = await openReportCalendar(page, "پایان");
    await page.keyboard.press("Escape");
    await expect(end).toHaveCount(0);
    expect(reportsApi.authenticatedReads).toBe(reads);
    await selectReportDate(page, "پایان", "۱۱ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۲۵٪" })).toBeVisible();
    expect(reportsApi.queries.at(-1)).toEqual({ period: null, date: null, start_date: "1405-09-08", end_date: "1405-09-11" });
  });

  test("loads the selected habit's statuses without changing the general report", async ({ page, reportsApi }) => {
    reportsApi.mixedTimeline = true;
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    const summary = page.getByRole("region", { name: "خلاصه عملکرد" });
    await expect(summary.getByRole("img", { name: "نرخ موفقیت ۵۰٪" })).toBeVisible();

    await page.getByRole("button", { name: "جزئیات مطالعه روزانه", exact: true }).click();
    const detail = page.getByRole("region", { name: "جزئیات مطالعه روزانه" });
    await detail.getByText("وضعیت روزها", { exact: true }).click();
    const rows = detail.getByRole("table").locator("tbody tr");
    await expect(rows).toHaveCount(4);
    for (const [index, status] of ["انجام‌شده", "انجام‌نشده", "در انتظار", "بدون برنامه"].entries()) {
      await expect(rows.nth(index).getByRole("cell").last()).toHaveText(status);
    }
    expect(reportsApi.queries.at(-1)).toEqual({ period: null, date: null, start_date: "1405-09-07", end_date: "1405-09-10", habit_id: "3" });

    await page.getByRole("button", { name: "جزئیات ورزش", exact: true }).click();
    const empty = page.getByRole("region", { name: "جزئیات ورزش" });
    await expect(empty.getByText("در این بازه نوبتی برای این عادت برنامه‌ریزی نشده است.")).toBeVisible();
    expect(reportsApi.queries.at(-1)?.habit_id).toBe("4");
    await empty.getByRole("button", { name: "بستن جزئیات عادت" }).click();
    await expect(empty).toHaveCount(0);
    await expect(summary.getByRole("img", { name: "نرخ موفقیت ۵۰٪" })).toBeVisible();
    await expect(page.getByRole("region", { name: "روند پایبندی عادت‌ها" })).toBeVisible();
  });

  test("allows retrying habit details independently of the general report", async ({ page, reportsApi }) => {
    reportsApi.mixedTimeline = true;
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۵۰٪" })).toBeVisible();
    reportsApi.habitFailure = 500;
    await page.getByRole("button", { name: "جزئیات مطالعه روزانه", exact: true }).click();
    const detail = page.getByRole("region", { name: "جزئیات مطالعه روزانه" });
    await expect(detail.getByRole("alert")).toContainText("دریافت گزارش ناموفق بود");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۵۰٪" })).toBeVisible();
    reportsApi.habitFailure = null;
    await detail.getByRole("button", { name: "تلاش دوباره نمودار" }).click();
    await expect(detail.getByText("وضعیت روزها", { exact: true })).toBeVisible();
  });

  test("accepts an interval spanning different months and years", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const start = await openReportCalendar(page, "شروع");
    await start.getByLabel("سال تقویم").selectOption("1404");
    await start.getByLabel("ماه تقویم").selectOption("12");
    await start.getByRole("button", { name: "۲۵ اسفند ۱۴۰۴", exact: true }).click();
    const end = await openReportCalendar(page, "پایان");
    await end.getByLabel("ماه تقویم").selectOption("6");
    await end.getByRole("button", { name: "۱ شهریور ۱۴۰۵", exact: true }).click();
    await expect(page.getByRole("region", { name: "روند پایبندی عادت‌ها" })).toBeVisible();
    expect(reportsApi.queries.at(-1)).toEqual({ period: null, date: null, start_date: "1404-12-25", end_date: "1405-06-01" });
  });

  test("rejects future, reversed and overly long ranges", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const start = await openReportCalendar(page, "شروع");
    await expect(start.getByRole("button", { name: "۱۲ آذر ۱۴۰۵", exact: true })).toBeDisabled();
    await page.keyboard.press("Escape");
    await selectReportRange(page, "۱۰ آذر ۱۴۰۵", "۷ آذر ۱۴۰۵");
    await expect(page.getByRole("alert")).toContainText("تاریخ شروع نباید بعد از پایان باشد");
    await expect(page.getByRole("button", { name: "PDF", exact: true })).toBeDisabled();
    const older = await openReportCalendar(page, "شروع");
    await older.getByLabel("سال تقویم").selectOption("1404");
    await older.getByLabel("ماه تقویم").selectOption("8");
    await older.getByRole("button", { name: "۱ آبان ۱۴۰۴", exact: true }).click();
    await selectReportDate(page, "پایان", "۷ آذر ۱۴۰۵");
    await expect(page.getByRole("alert")).toContainText("حداکثر ۳۶۶ روز");
    expect(reportsApi.queries.some((query) => query.start_date)).toBe(false);
  });

  test("returns to the current-day report using Today", async ({ page, reportsApi }) => {
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۲۵٪" })).toBeVisible();
    await page.getByRole("button", { name: "امروز", exact: true }).click();
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    expect(reportsApi.queries.at(-1)).toEqual({ period: "daily", date: "1405-09-11" });
  });

  test("exports a PDF for the applied range without invoking custom AI", async ({ page, reportsApi }) => {
    reportsApi.mixedTimeline = true;
    let aiRequests = 0;
    await page.route("https://habitree-n8n.liara.run/webhook/habitree-weekly-ai-report", async (route) => {
      aiRequests += 1;
      await route.abort();
    });
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۵۰٪" })).toBeVisible();
    await page.getByRole("button", { name: "جزئیات ورزش", exact: true }).click();
    await expect(page.getByRole("region", { name: "جزئیات ورزش" }).getByText("در این بازه نوبتی برای این عادت برنامه‌ریزی نشده است.")).toBeVisible();
    const downloaded = page.waitForEvent("download");
    await page.getByRole("button", { name: "PDF", exact: true }).click();
    const pdf = await downloaded;
    expect(pdf.suggestedFilename()).toBe("Habitree-custom-1405-09-07-1405-09-10.pdf");
    const path = await pdf.path();
    expect(path).not.toBeNull();
    expect((await readFile(path!)).subarray(0, 5).toString()).toBe("%PDF-");
    expect(aiRequests).toBe(0);
  });
});
