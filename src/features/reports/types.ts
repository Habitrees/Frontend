export type ReportPeriod = "daily" | "weekly" | "monthly";
export type ReportMode = ReportPeriod | "custom";
export type StreakUnit = "day" | "week" | "month";

export interface PresetReportQuery {
  period: ReportPeriod;
  date?: string;
  habit_id?: number;
}

export interface ReportDateRange {
  start_date: string;
  end_date: string;
}

export interface CustomReportQuery extends ReportDateRange {
  period: "custom";
  habit_id?: number;
}

export type ReportQuery = PresetReportQuery | CustomReportQuery;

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

export interface ReportHabitOption {
  id: number;
  title: string;
  visibility: "personal" | "group";
}

export interface GrowthReport {
  habitId: number | null;
  habitOptions: ReportHabitOption[];
  period: ReportMode;
  date: string;
  startDate: string;
  rangeLabel: string;
  endDate: string;
  previousDate: string;
  nextDate: string;
  previousRange?: ReportDateRange;
  nextRange?: ReportDateRange;
  timezone: string;
  summary: ReportSummary;
  chart: ReportChartPoint[];
  habits: ReportHabit[];
}
