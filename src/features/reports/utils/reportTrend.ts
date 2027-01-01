import type { ReportChartPoint } from "../types";

export interface ReportTrendPoint extends ReportChartPoint {
  date: string;
  dayRate: number | null;
}

export interface HabitContinuityPoint extends ReportTrendPoint {
  successful: number | null;
  unsuccessful: number | null;
  waiting: number | null;
  continuity: number | null;
}

export const habitStatusLevels = { unsuccessful: 0, waiting: 1, successful: 2 } as const;

export function reportDayStatus(point: ReportChartPoint): string {
  const statuses = [
    point.completed > 0 ? "انجام‌شده" : null,
    point.incomplete > 0 ? "انجام‌نشده" : null,
    point.pending > 0 ? "در انتظار" : null,
  ].filter(Boolean);
  return statuses.length ? statuses.join("، ") : "بدون برنامه";
}

export function buildReportTrend(points: ReportChartPoint[]): ReportTrendPoint[] {
  return points.filter((point): point is ReportChartPoint & { date: string } => Boolean(point.date))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((point) => ({
      ...point,
      dayRate: point.completed + point.incomplete === 0 ? null
        : Math.round(point.completed / (point.completed + point.incomplete) * 1000) / 10,
    }));
}

/**
 * Visualization only: link consecutive successful scheduled occurrences.
 * Blank dates can be crossed; failed or pending occurrences stop the segment.
 * This is not the API's official (potentially flexible) streak.
 */
export function buildHabitContinuity(points: ReportChartPoint[]): HabitContinuityPoint[] {
  const data = buildReportTrend(points).map((point): HabitContinuityPoint => ({
    ...point,
    successful: point.completed > 0 ? habitStatusLevels.successful : null,
    unsuccessful: point.incomplete > 0 ? habitStatusLevels.unsuccessful : null,
    waiting: point.pending > 0 ? habitStatusLevels.waiting : null,
    continuity: null,
  }));
  let lastSuccessful: number | null = null;
  for (let i = 0; i < data.length; i += 1) {
    const point = data[i];
    if (point.incomplete > 0 || point.pending > 0) {
      lastSuccessful = null;
    } else if (point.completed > 0) {
      if (lastSuccessful !== null) {
        for (let j = lastSuccessful; j <= i; j += 1) data[j].continuity = habitStatusLevels.successful;
      }
      lastSuccessful = i;
    }
  }
  return data;
}
