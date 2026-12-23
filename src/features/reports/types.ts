export type ReportPeriod = "daily" | "weekly" | "monthly";
export type StreakUnit = "day" | "week" | "month";

export interface ReportQuery {
  period: ReportPeriod;
  date?: string;
}

export interface ReportSummary {
  successRate: number;
  currentStreak: number;
  currentStreakUnit: StreakUnit;
  bestStreak: number;
  bestStreakUnit: StreakUnit;
  activeHabits: number;
  pendingCount: number;
  successCount: number;
  failureCount: number;
  dueCount: number;
}

export interface ReportChartPoint {
  key: string;
  date?: string;
  label: string;
  completed: number;
  incomplete: number;
  pending: number;
}

export interface ReportHabit {
  id: string;
  title: string;
  successRate: number;
  completed: number;
  failed: number;
  pending: number;
  planned: number;
  currentStreak: number;
  bestStreak: number;
  streakUnit: StreakUnit;
}

export interface GrowthReport {
  date: string;
  rangeLabel: string;
  endDate: string;
  previousDate: string;
  nextDate: string;
  timezone: string;
  summary: ReportSummary;
  chart: ReportChartPoint[];
  habits: ReportHabit[];
}
