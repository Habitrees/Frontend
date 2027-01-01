import { test as base, expect } from "@playwright/test";
import type { ReportPeriod } from "../../src/features/reports/types";
import { reportRangeDays, shiftReportDate } from "../../src/features/reports/utils/reportDate";
import type { GrowthReportDto } from "../../src/features/reports/services/reportsDto";

const ACCESS = "report-fixture-access";
const CSRF = "report-fixture-csrf";
export const REPORT_TODAY = "1405-09-11";
const PREVIOUS = "1405-09-04";

export function growthReport(period: ReportPeriod, date = REPORT_TODAY): GrowthReportDto {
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
      previous_date: period === "daily" ? shiftReportDate(date, -1) : period === "monthly" ? (previousMonth ? "1405-07-11" : "1405-08-11") : "1405-09-04",
      next_date: prior ? REPORT_TODAY : period === "daily" ? shiftReportDate(date, 1) : period === "monthly" ? (previousMonth ? REPORT_TODAY : "1405-10-11") : "1405-09-18",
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

export function customGrowthReport(start: string, end: string): GrowthReportDto {
  const report = growthReport("weekly", end);
  const days = reportRangeDays(start, end);
  const success = 1;
  const failure = days - 1;
  const rate = Math.round(success / days * 1000) / 10;
  return {
    ...report, period: "custom", date: end,
    range: {
      start_date: start, end_date: end, timezone: "Asia/Tehran",
      previous_date: shiftReportDate(start, -days),
      next_date: shiftReportDate(end, 1),
      previous_start_date: shiftReportDate(start, -days),
      previous_end_date: shiftReportDate(start, -1),
      next_start_date: shiftReportDate(end, 1),
      next_end_date: shiftReportDate(end, days),
    },
    summary: { ...report.summary, success_rate: rate, success_count: success,
      failure_count: failure, pending_count: 0, due_count: days },
    chart: {
      ...report.chart, axis: "days",
      points: Array.from({ length: days }, (_, index) => {
        const date = shiftReportDate(start, index);
        return { key: date, label: date, date, success: index === 0 ? 1 : 0,
          failure: index === 0 ? 0 : 1, pending: 0 };
      }),
    },
    habits: report.habits.map((habit) => ({ ...habit, success_rate: rate, success_count: success,
      failure_count: failure, pending_count: 0, due_count: days })),
  };
}

interface ReportsApi {
  queries: { period: string | null; date: string | null; start_date?: string | null; end_date?: string | null; habit_id?: string }[];
  authenticatedReads: number;
  refreshes: number;
  failure: 403 | 500 | "invalid" | "empty" | null;
  mixedTimeline: boolean;
  habitCount: number;
  habitFailure: 403 | 500 | null;
}

export const test = base.extend<{ reportsApi: ReportsApi }>({
  reportsApi: async ({ page }, provide) => {
    await page.clock.setFixedTime(new Date("2026-12-02T12:00:00Z"));
    const api: ReportsApi = { queries: [], authenticatedReads: 0, refreshes: 0, failure: null, mixedTimeline: false, habitCount: 1, habitFailure: null };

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
      const start = url.searchParams.get("start_date");
      const end = url.searchParams.get("end_date");
      const habitId = url.searchParams.get("habit_id");
      api.queries.push({ ...(start || end ? { period, date, start_date: start, end_date: end } : { period, date }), ...(habitId ? { habit_id: habitId } : {}) });
      if (habitId && api.habitFailure) return route.fulfill({ status: api.habitFailure, json: {} });
      if (api.failure === 403 || api.failure === 500) return route.fulfill({ status: api.failure, json: {} });
      if (api.failure === "invalid") return route.fulfill({ json: { summary: "invalid" } });
      let result: GrowthReportDto;
      if (start || end) {
        if (!start || !end || period || date || start > end || reportRangeDays(start, end) > 366) {
          return route.fulfill({ status: 400, json: {} });
        }
        result = customGrowthReport(start, end);
      } else {
        if (period !== "weekly" && period !== "monthly" && period !== "daily") {
          return route.fulfill({ status: 400, json: {} });
        }
        result = growthReport(period, date ?? REPORT_TODAY);
      }
      if (api.mixedTimeline && result.period === "custom" && result.chart.points.length === 4) {
        result.chart.points = result.chart.points.map((point, index) => ({
          ...point, success: index === 0 ? 1 : 0, failure: index === 1 ? 1 : 0, pending: index === 2 ? 1 : 0,
        }));
        result.summary = { ...result.summary, success_rate: 50, success_count: 1, failure_count: 1, pending_count: 1, due_count: 3 };
        result.habits = result.habits.map((habit) => ({
          ...habit, success_rate: 50, success_count: 1, failure_count: 1, pending_count: 1, due_count: 3,
        }));
      }
      if (api.mixedTimeline) {
        const sport = { ...result.habits[0], id: 4, title: "ورزش", success_count: 0, failure_count: 0,
          pending_count: 0, due_count: 0, success_rate: 0, current_streak: 0, best_streak: 0 };
        const { id, title, habit_kind, goal_type, period_type, visibility, challenge_status, participation_status } = sport;
        result.options.habits.push({ id, title, habit_kind, goal_type, period_type, visibility, challenge_status, participation_status });
        result.habits.push(sport);
        result.summary = { ...result.summary, active_habits: 2, total_habits: 2 };
        if (result.period === "daily") result.chart.points.push({ key: "4", label: sport.title, success: 0, failure: 0, pending: 0 });
      }
      // Extra unplanned habits exercise the list without changing success totals.
      if (api.habitCount > 1) {
        const first = result.habits[0];
        for (let index = 1; index < api.habitCount; index += 1) {
          const habit = { ...first, id: index + 10, title: `عادت آزمایشی ${index + 1}`,
            success_count: 0, failure_count: 0, pending_count: 0, due_count: 0, success_rate: 0,
            current_streak: 0, best_streak: 0 };
          result.habits.push(habit);
          const { id, title, habit_kind, goal_type, period_type, visibility, challenge_status, participation_status } = habit;
          result.options.habits.push({ id, title, habit_kind, goal_type, period_type, visibility, challenge_status, participation_status });
          if (result.period === "daily") result.chart.points.push({ key: String(id), label: title, success: 0, failure: 0, pending: 0 });
        }
        result.summary.active_habits = result.habits.length;
        result.summary.total_habits = result.habits.length;
      }
      if (habitId) {
        const selected = result.habits.find((habit) => String(habit.id) === habitId);
        if (!selected) return route.fulfill({ status: 404, json: {} });
        result.filters.habit_id = selected.id;
        result.habits = [selected];
        result.summary = { ...result.summary, active_habits: 1, total_habits: 1 };
        if (result.period === "daily") result.chart.points = result.chart.points.filter((point) => point.key === habitId);
        if (selected.id === 4) {
          result.chart.points = result.chart.points.map((point) => ({ ...point, success: 0, failure: 0, pending: 0 }));
          result.summary = { ...result.summary, success_rate: 0, success_count: 0, failure_count: 0, pending_count: 0, due_count: 0,
            current_streak: { value: 0, unit: "روز", habit_id: null, habit_title: null },
            best_streak: { value: 0, unit: "روز", habit_id: null, habit_title: null } };
        }
      }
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
