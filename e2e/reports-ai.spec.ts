import { expect, test } from "./fixtures/reports-api";
import { selectReportRange } from "./fixtures/report-range-actions";

const AI_WEBHOOK = "https://habitree-n8n.liara.run/webhook/habitree-weekly-ai-report";

function aiResponse(reportType: "daily" | "weekly" | "monthly" = "daily") {
  const periodTitle = reportType === "daily" ? "فردا" : reportType === "monthly" ? "ماه آینده" : "هفته آینده";
  return {
    status: "success",
    data: {
      report_id: `${reportType}_e2e-test`,
      report_type: reportType,
      language: "fa",
      generated_at: "2026-12-25T12:00:00.000Z",
      period: { start_date: "2026-12-19", end_date: "2026-12-25", label: "بازه آزمایشی" },
      weekly_progress: {
        completion_rate: 80,
        previous_completion_rate: 70,
        change_percentage_points: 10,
        trend: "improving",
        analysis: "نرخ تکمیل در این بازه ۸۰ درصد بود.",
      },
      successful_habits: [{
        habit_id: 3,
        title: "مطالعه روزانه",
        visibility: "personal",
        completion_rate: 80,
        analysis: "این عادت در بیشتر موعدهای این بازه انجام شده است.",
        recommendation: "زمان مطالعه را در برنامه روزانه ثابت نگه دار.",
      }],
      struggling_habits: [{
        habit_id: 4,
        title: "ورزش",
        visibility: "personal",
        completion_rate: 30,
        cause_analysis: "علت از داده‌های موجود مشخص نیست.",
        improvement_recommendation: "هر بار با یک جلسه کوتاه شروع کن.",
      }],
      other_habits: [],
      overall_analysis: {
        summary: "جمع‌بندی آزمایشی عملکرد عادت‌ها.",
        general_recommendation: "روی عادت‌های فعلی تمرکز کن.",
        action_items: ["یک زمان مشخص برای مطالعه تعیین کن."],
        next_week_recommendations: [
          `برای ${periodTitle} یک هدف کوچک و قابل‌اندازه‌گیری تعیین کن.`,
          "نتیجه انجام عادت‌ها را ثبت کن.",
          "برنامه فعلی را بدون افزودن عادت جدید ادامه بده.",
        ],
      },
    },
  };
}

test.describe("Growth reports - AI and habit list interactions", () => {
  test("does not show AI-only fields before generation and displays the mocked result after loading", async ({ page, reportsApi }) => {
    let releaseResponse!: () => void;
    const responseGate = new Promise<void>((resolve) => { releaseResponse = resolve; });
    let aiRequests = 0;

    await page.route(AI_WEBHOOK, async (route) => {
      aiRequests += 1;
      await responseGate;
      await route.fulfill({ status: 200, contentType: "application/json", json: aiResponse("daily") });
    });

    await page.goto("/reports");
    await expect(page.getByRole("heading", { name: "گزارش رشد تو" })).toBeVisible();

    // AI sections must stay hidden until the user explicitly requests an analysis.
    await expect(page.getByRole("heading", { name: "تحلیل هوشمند عادت‌های تو" })).toHaveCount(0);
    await expect(page.getByText("جمع‌بندی آزمایشی عملکرد عادت‌ها.")).toHaveCount(0);

    await page.getByRole("button", { name: "تولید تحلیل هوشمند" }).click();
    await expect(page.getByRole("status")).toContainText("در حال آماده‌سازی تحلیل هوشمند");
    await expect(page.getByRole("heading", { name: "تحلیل هوشمند عادت‌های تو" })).toHaveCount(0);
    await expect.poll(() => aiRequests).toBe(1);

    releaseResponse();
    await expect(page.getByRole("heading", { name: "تحلیل هوشمند عادت‌های تو" })).toBeVisible();
    await expect(page.getByText("جمع‌بندی آزمایشی عملکرد عادت‌ها.")).toBeVisible();
    expect(reportsApi.authenticatedReads).toBeGreaterThanOrEqual(2);
  });

  test("discards prior AI output when a new single day is applied and keeps custom AI disabled by default", async ({ page, reportsApi }) => {
    const observedDays: string[] = [];
    await page.route(AI_WEBHOOK, async (route) => {
      const payload = route.request().postDataJSON();
      expect(payload.report_type).toBe("daily");
      expect(payload.period.start_date).toBe(payload.period.end_date);
      observedDays.push(payload.period.start_date);
      await route.fulfill({ status: 200, contentType: "application/json", json: aiResponse("daily") });
    });

    await page.goto("/reports");
    const generate = page.getByRole("button", { name: "تولید تحلیل هوشمند" });
    await expect(generate).toBeEnabled();
    await generate.click();
    await expect(page.getByText("برای فردا یک هدف کوچک و قابل‌اندازه‌گیری تعیین کن.")).toBeVisible();
    await selectReportRange(page, "۱۰ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByText("جمع‌بندی آزمایشی عملکرد عادت‌ها.")).toHaveCount(0);
    await expect(generate).toBeEnabled();
    await generate.click();
    await expect(page.getByText("برای فردا یک هدف کوچک و قابل‌اندازه‌گیری تعیین کن.")).toBeVisible();
    expect(observedDays).toEqual(["1405-09-11", "1405-09-10"]);
    await selectReportRange(page, "۷ آذر ۱۴۰۵", "۱۰ آذر ۱۴۰۵");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۲۵٪" })).toBeVisible();
    await expect(generate).toBeDisabled();
    expect(observedDays).toHaveLength(2);
    expect(reportsApi.queries).toContainEqual({ period: "daily", date: "1405-09-10" });
  });

  test("keeps daily habit details local and sends every habit to AI", async ({ page, reportsApi }) => {
    reportsApi.mixedTimeline = true;
    await page.route(AI_WEBHOOK, async (route) => {
      const payload = route.request().postDataJSON();
      expect(payload.report_type).toBe("daily");
      expect(payload.habits.map((habit: { habit_id: number }) => habit.habit_id)).toEqual([3, 4]);
      await route.fulfill({ status: 200, contentType: "application/json", json: aiResponse("daily") });
    });
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const reads = reportsApi.authenticatedReads;
    await page.getByRole("button", { name: "جزئیات ورزش", exact: true }).click();
    await expect(page.getByRole("region", { name: "جزئیات ورزش" }).getByText("بدون برنامه", { exact: true })).toBeVisible();
    expect(reportsApi.authenticatedReads).toBe(reads);
    await expect(page.getByRole("region", { name: "خلاصه عملکرد" }).getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    await page.getByRole("button", { name: "تولید تحلیل هوشمند" }).click();
    await expect(page.getByText("جمع‌بندی آزمایشی عملکرد عادت‌ها.")).toBeVisible();
    expect(reportsApi.queries).toContainEqual({ period: "daily", date: "1405-09-11" });
    expect(reportsApi.queries).toContainEqual({ period: "daily", date: "1405-09-10" });
    expect(reportsApi.queries.some((query) => query.habit_id)).toBe(false);
    // Switching habit details never resets an existing general AI result.
    await page.getByRole("button", { name: "جزئیات مطالعه روزانه", exact: true }).click();
    await expect(page.getByText("جمع‌بندی آزمایشی عملکرد عادت‌ها.")).toBeVisible();
  });

  test("generates the existing daily AI analysis before downloading the complete PDF", async ({ page, reportsApi }) => {
    let aiRequests = 0;
    await page.route(AI_WEBHOOK, async (route) => {
      aiRequests += 1;
      const payload = route.request().postDataJSON();
      expect(payload.report_type).toBe("daily");
      expect(payload.period.start_date).toBe("1405-09-11");
      expect(payload.period.end_date).toBe("1405-09-11");
      await route.fulfill({ status: 200, contentType: "application/json", json: aiResponse("daily") });
    });
    await page.goto("/reports");
    await expect(page.getByRole("img", { name: "نرخ موفقیت ۱۰۰٪" })).toBeVisible();
    const downloaded = page.waitForEvent("download");
    await page.getByRole("button", { name: "PDF", exact: true }).click();
    const pdf = await downloaded;
    expect(pdf.suggestedFilename()).toBe("Habitree-daily-1405-09-11.pdf");
    expect(aiRequests).toBe(1);
    expect(reportsApi.authenticatedReads).toBeGreaterThanOrEqual(2);
    await expect(page.getByText("جمع‌بندی آزمایشی عملکرد عادت‌ها.")).toBeVisible();
  });

  test("shows an error when the AI service fails", async ({ page, reportsApi }) => {
    let aiRequests = 0;
    await page.route(AI_WEBHOOK, async (route) => {
      aiRequests += 1;
      await route.fulfill({ status: 503, contentType: "application/json", json: { message: "mock failure" } });
    });

    await page.goto("/reports");
    const generateButton = page.getByRole("button", { name: "تولید تحلیل هوشمند" });
    await expect(generateButton).toBeEnabled();
    expect(reportsApi.authenticatedReads).toBeGreaterThan(0);
    await generateButton.click();
    await expect(page.getByRole("alert")).toContainText("ارتباط با سرویس گزارش هوشمند برقرار نشد");
    await expect(page.getByRole("heading", { name: "تحلیل هوشمند عادت‌های تو" })).toHaveCount(0);
    expect(aiRequests).toBe(1);
  });

  test("lets a user access habits beyond the initially displayed list", async ({ page, reportsApi }) => {
    reportsApi.habitCount = 7;
    await page.goto("/reports");
    const table = page.getByRole("region", { name: "جدول عملکرد عادت‌ها" });
    await expect(table.getByRole("button", { name: "جزئیات مطالعه روزانه" })).toBeVisible();
    await expect(table.getByRole("button", { name: "جزئیات عادت آزمایشی 7" })).toHaveCount(0);
    await page.getByRole("button", { name: /نمایش.*عادت دیگر/ }).click();
    await expect(table.getByRole("button", { name: "جزئیات عادت آزمایشی 7" })).toBeVisible();
    await page.getByRole("button", { name: "نمایش کمتر" }).click();
    await expect(table.getByRole("button", { name: "جزئیات مطالعه روزانه" })).toBeVisible();
    await expect(table.getByRole("button", { name: "جزئیات عادت آزمایشی 7" })).toHaveCount(0);
  });
});
