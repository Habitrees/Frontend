import { test as base, expect } from "@playwright/test";
import type { GrowthReportDto } from "../../src/features/reports/services/reportsDto";

const ACCESS = "report-fixture-access";
const CSRF = "report-fixture-csrf";
export const REPORT_TODAY = "1405-09-11";
const PREVIOUS = "1405-09-04";

export function growthReport(period: GrowthReportDto["period"], date = REPORT_TODAY): GrowthReportDto {
  const prior = date === PREVIOUS;
  const previousMonth = date === "1405-08-11";
  const habit = {
    id: 3,
    title: "مطالعه روزانه",
    habit_kind: "positive" as const,
    goal_type: "time" as const,
    period_type: "daily" as const,
    visibility: "personal" as const,
    challenge_status: "active",
    participation_status: "active",
  };
  const counts = period === "daily" ? { success: 1, failure: 0, pending: 0 } :
    { success: prior ? 2 : 4, failure: prior ? 2 : 1, pending: 1 };
  const rate = period === "daily" ? 100 : prior ? 50 : 80;
  const due = counts.success + counts.failure + counts.pending;
  const weeklyDates = prior
    ? ["1405-08-30", "1405-09-01", "1405-09-02", "1405-09-03", "1405-09-04", "1405-09-05", "1405-09-06"]
    : ["1405-09-07", "1405-09-08", "1405-09-09", "1405-09-10", "1405-09-11", "1405-09-12", "1405-09-13"];
  const streak = { value: 3, unit: "روز" as const, habit_id: 3, habit_title: habit.title };

  return {
    period,
    date,
    range: {
      start_date: period === "daily" ? date : period === "monthly" ? (previousMonth ? "1405-08-01" : "1405-09-01") : prior ? "1405-08-30" : "1405-09-07",
      end_date: period === "daily" ? date : period === "monthly" ? (previousMonth ? "1405-08-30" : "1405-09-30") : prior ? "1405-09-06" : "1405-09-13",
      timezone: "Asia/Tehran",
      previous_date: period === "daily" ? "1405-09-10" : period === "monthly" ? (previousMonth ? "1405-07-11" : "1405-08-11") : "1405-09-04",
      next_date: prior ? REPORT_TODAY : period === "daily" ? "1405-09-12" : period === "monthly" ? (previousMonth ? REPORT_TODAY : "1405-10-11") : "1405-09-18",
    },
    filters: { habit_id: null, habit_kind: "all", goal_type: "all", visibility: "all" },
    options: { habits: [habit], habit_kinds: ["positive", "negative"], goal_types: ["time", "count", "binary"], visibilities: ["personal", "group"] },
    summary: {
      success_rate: rate,
      success_count: counts.success,
      failure_count: counts.failure,
      pending_count: counts.pending,
      due_count: due,
      active_habits: 1,
      completed_habits: 0,
      total_habits: 1,
      current_streak: streak,
      best_streak: { ...streak, value: 7 },
    },
    chart: {
      axis: period === "weekly" ? "days" : period === "monthly" ? "weeks" : "habits",
      series: [{ key: "success", label: "انجام‌شده" }, { key: "failure", label: "انجام‌نشده" }],
      points: period === "weekly"
        ? ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"].map((label, index) => ({
          key: weeklyDates[index],
          date: weeklyDates[index],
          label: `${label} ${Number(weeklyDates[index].slice(-2)).toLocaleString("fa-IR")}`,
          success: index < counts.success ? 1 : 0,
          failure: index >= counts.success && index < counts.success + counts.failure ? 1 : 0,
          pending: index === counts.success + counts.failure ? 1 : 0,
        }))
        : period === "monthly"
          ? ["هفته ۱", "هفته ۲", "هفته ۳", "هفته ۴", "هفته ۵"].map((label, index) => ({
            key: `week-${index + 1}`, label, success: 0, failure: 0, pending: 0, ...(index === 0 ? counts : {}),
          }))
          : [{ key: String(habit.id), label: habit.title, ...counts }],
    },
    habits: [{
      ...habit,
      success_count: counts.success,
      failure_count: counts.failure,
      pending_count: counts.pending,
      due_count: due,
      current_streak: 3,
      best_streak: 7,
      streak_unit: "روز",
      success_rate: rate,
    }],
  };
}

interface ReportsApi {
  queries: { period: string | null; date: string | null }[];
  authenticatedReads: number;
  refreshes: number;
  failure: 403 | 500 | "invalid" | "empty" | null;
}

export const test = base.extend<{ reportsApi: ReportsApi }>({
  reportsApi: async ({ page }, provide) => {
    await page.clock.setFixedTime(new Date("2026-12-02T12:00:00Z"));
    const api: ReportsApi = { queries: [], authenticatedReads: 0, refreshes: 0, failure: null };

    await page.route((url) => url.pathname.startsWith("/api/"), async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname === "/api/auth/csrf/") {
        return route.fulfill({ json: { csrfToken: CSRF } });
      }
      if (url.pathname === "/api/auth/token/refresh/") {
        expect(request.method()).toBe("POST");
        expect(request.headers()["x-csrftoken"]).toBe(CSRF);
        api.refreshes++;
        return route.fulfill({ json: { access: ACCESS } });
      }
      if (url.pathname !== "/api/reports/growth/") return route.fulfill({ status: 404, json: {} });
      expect(request.method()).toBe("GET");
      if (request.headers().authorization !== `Bearer ${ACCESS}`) {
        return route.fulfill({ status: 401, json: { detail: "Unauthorized" } });
      }
      api.authenticatedReads++;
      const period = url.searchParams.get("period");
      const date = url.searchParams.get("date");
      api.queries.push({ period, date });
      if (api.failure === 403 || api.failure === 500) return route.fulfill({ status: api.failure, json: {} });
      if (api.failure === "invalid") return route.fulfill({ json: { summary: "invalid" } });
      if (period !== "weekly" && period !== "monthly" && period !== "daily") {
        return route.fulfill({ status: 400, json: {} });
      }
      const result = growthReport(period, date ?? REPORT_TODAY);
      if (api.failure === "empty") {
        result.habits = [];
        result.options.habits = [];
        result.chart.points = period === "daily" ? [] : result.chart.points.map((point) => ({ ...point, success: 0, failure: 0, pending: 0 }));
        result.summary = {
          success_rate: 0, success_count: 0, failure_count: 0, pending_count: 0, due_count: 0,
          active_habits: 0, completed_habits: 0, total_habits: 0,
          current_streak: { value: 0, unit: "روز", habit_id: null, habit_title: null },
          best_streak: { value: 0, unit: "روز", habit_id: null, habit_title: null },
        };
      }
      return route.fulfill({ json: result });
    });

    await provide(api);
  },
});

export { expect };
