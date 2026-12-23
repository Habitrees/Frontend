import type { GrowthReport, StreakUnit } from "../types";
import { formatReportDate } from "../utils/reportDate";
import type { GrowthReportDto } from "./reportsDto";

const streakUnits: Record<"روز" | "هفته" | "ماه", StreakUnit> = {
  روز: "day",
  هفته: "week",
  ماه: "month",
};

export function mapGrowthReport(dto: GrowthReportDto): GrowthReport {
  const { range, summary } = dto;
  const start = formatReportDate(range.start_date);
  const end = formatReportDate(range.end_date);

  return {
    date: dto.date,
    rangeLabel: start === end ? start : `${start} تا ${end}`,
    endDate: range.end_date,
    previousDate: range.previous_date,
    nextDate: range.next_date,
    timezone: range.timezone,
    summary: {
      successRate: summary.success_rate,
      currentStreak: summary.current_streak.value,
      currentStreakUnit: streakUnits[summary.current_streak.unit],
      bestStreak: summary.best_streak.value,
      bestStreakUnit: streakUnits[summary.best_streak.unit],
      activeHabits: summary.active_habits,
      pendingCount: summary.pending_count,
      successCount: summary.success_count,
      failureCount: summary.failure_count,
      dueCount: summary.due_count,
    },
    chart: dto.chart.points.map((point) => ({
      key: point.key,
      date: point.date,
      label: point.label,
      completed: point.success,
      incomplete: point.failure,
      pending: point.pending,
    })),
    habits: dto.habits.map((habit) => ({
      id: String(habit.id),
      title: habit.title,
      successRate: habit.success_rate,
      completed: habit.success_count,
      failed: habit.failure_count,
      pending: habit.pending_count,
      planned: habit.due_count,
      currentStreak: habit.current_streak,
      bestStreak: habit.best_streak,
      streakUnit: streakUnits[habit.streak_unit],
    })),
  };
}
