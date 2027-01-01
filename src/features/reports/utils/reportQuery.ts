import type { ReportDateRange, ReportQuery } from "../types";

export function reportQueryParams(query: ReportQuery) {
  const dates = query.period === "custom"
    ? { start_date: query.start_date, end_date: query.end_date }
    : { period: query.period, date: query.date };
  return { ...dates, ...(query.habit_id === undefined ? {} : { habit_id: query.habit_id }) };
}

export function reportQueryKey(query: ReportQuery): string {
  const interval = query.period === "custom"
    ? `custom:${query.start_date}:${query.end_date}`
    : `${query.period}:${query.date ?? "today"}`;
  return `${interval}:${query.habit_id ?? "all"}`;
}

export function queryForRange(range: ReportDateRange, habitId?: number): ReportQuery {
  const filter = habitId === undefined ? {} : { habit_id: habitId };
  return range.start_date === range.end_date
    ? { period: "daily", date: range.start_date, ...filter }
    : { period: "custom", ...range, ...filter };
}
