import { expect, growthReport, REPORT_TODAY, test } from "./fixtures/reports-api";
import { mockAuthenticatedSession } from "./fixtures/auth-session";

const AI_WEBHOOK = "https://habitree-n8n.liara.run/webhook/habitree-weekly-ai-report";

function aiResponse(reportType: "daily" | "weekly" | "monthly" = "weekly") {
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
      await route.fulfill({ status: 200, contentType: "application/json", json: aiResponse("weekly") });
    });

    await page.goto("/reports");
    await expect(page.getByRole("heading", { name: "گزارش رشد تو" })).toBeVisible();

    // AI sections must stay hidden until the user explicitly requests an analysis.
    await expect(page.getByRole("heading", { name: "تحلیل هوشمند عادت‌های تو" })).toHaveCount(0);
    await expect(page.getByText("جمع‌بندی آزمایشی عملکرد عادت‌ها.")).toHaveCount(0);
    await expect(page.getByText("پیشنهادهای هفته آینده")).toHaveCount(0);

    await page.getByRole("button", { name: "تولید تحلیل هوشمند" }).click();
    await expect(page.getByRole("status")).toContainText("در حال آماده‌سازی تحلیل هوشمند");
    await expect(page.getByRole("heading", { name: "تحلیل هوشمند عادت‌های تو" })).toHaveCount(0);
    await expect.poll(() => aiRequests).toBe(1);

    releaseResponse();
    await expect(page.getByRole("heading", { name: "تحلیل هوشمند عادت‌های تو" })).toBeVisible();
    await expect(page.getByText("جمع‌بندی آزمایشی عملکرد عادت‌ها.")).toBeVisible();
    await expect(page.getByText("زمان مطالعه را در برنامه روزانه ثابت نگه دار.")).toBeVisible();
    await expect(page.getByText("هر بار با یک جلسه کوتاه شروع کن.")).toBeVisible();
    await expect(page.getByText("برای هفته آینده یک هدف کوچک و قابل‌اندازه‌گیری تعیین کن.")).toBeVisible();
    await expect(page.getByRole("status")).toHaveCount(0);
    expect(reportsApi.authenticatedReads).toBeGreaterThanOrEqual(2);
  });

  test("keeps AI output period-specific for daily and monthly reports", async ({ page, reportsApi }) => {
    let mockedPeriod: "daily" | "monthly" = "daily";
    await page.route(AI_WEBHOOK, async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", json: aiResponse(mockedPeriod) });
    });

    await page.goto("/reports");
    const generateButton = page.getByRole("button", { name: "تولید تحلیل هوشمند" });
    await expect(generateButton).toBeEnabled();
    expect(reportsApi.authenticatedReads).toBeGreaterThan(0);
    await page.getByRole("button", { name: "روزانه" }).click();
    await expect(generateButton).toBeEnabled();
    await generateButton.click();
    await expect(page.getByText("برای فردا یک هدف کوچک و قابل‌اندازه‌گیری تعیین کن.")).toBeVisible();

    mockedPeriod = "monthly";
    await page.getByRole("button", { name: "ماهانه" }).click();
    await expect(generateButton).toBeEnabled();
    await generateButton.click();
    await expect(page.getByText("برای ماه آینده یک هدف کوچک و قابل‌اندازه‌گیری تعیین کن.")).toBeVisible();
  });

  test("does not send a real AI request when the mocked AI service fails", async ({ page, reportsApi }) => {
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

test("shows only five habits initially and expands/collapses the remaining habits", async ({ page }) => {
  await mockAuthenticatedSession(page);
  await page.route("**/api/reports/growth/**", async (route) => {
    const url = new URL(route.request().url());
    const period = (url.searchParams.get("period") ?? "weekly") as "daily" | "weekly" | "monthly";
    const report = growthReport(period, url.searchParams.get("date") ?? REPORT_TODAY);
    const baseHabit = report.habits[0];
    const habits = Array.from({ length: 7 }, (_, index) => ({
      ...baseHabit,
      id: index + 3,
      title: index === 0 ? "مطالعه روزانه" : `عادت آزمایشی ${index + 1}`,
    }));
    report.habits = habits;
    report.options.habits = habits.map(({ id, title, habit_kind, goal_type, period_type, visibility, challenge_status, participation_status }) => ({
      id, title, habit_kind, goal_type, period_type, visibility, challenge_status, participation_status,
    }));
    report.summary.total_habits = habits.length;
    report.summary.active_habits = habits.length;
    await route.fulfill({ status: 200, contentType: "application/json", json: report });
  });

  await page.goto("/reports");
  const table = page.getByRole("region", { name: "جدول عملکرد عادت‌ها" }).getByRole("table");
  await expect(table.locator("tbody tr")).toHaveCount(5);
  const showMore = page.getByRole("button", { name: /نمایش.*عادت دیگر/ });
  await expect(showMore).toBeVisible();
  await showMore.click();
  await expect(table.locator("tbody tr")).toHaveCount(7);
  const showLess = page.getByRole("button", { name: "نمایش کمتر" });
  await expect(showLess).toHaveAttribute("aria-expanded", "true");
  await showLess.click();
  await expect(table.locator("tbody tr")).toHaveCount(5);
});

});
