import { z } from "zod";
import { reportRangeDays } from "../utils/reportDate";

// Shape from reports/services.py in Habitrees/Backend (develop).
// The OpenAPI schema exposes the nested values as untyped JSON fields.
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const count = z.number().int().nonnegative();
const rate = z.number().min(0).max(100);
const id = z.number().int().positive();
const streakUnit = z.enum(["روز", "هفته", "ماه"]);
const goalType = z.enum(["binary", "time", "count"]);
const habitKind = z.enum(["positive", "negative"]);
const visibility = z.enum(["personal", "group"]);
const period = z.enum(["daily", "weekly", "monthly"]);

const habitOptionSchema = z.object({
  id,
  title: z.string(),
  habit_kind: habitKind,
  goal_type: goalType,
  period_type: period,
  visibility,
  challenge_status: z.string(),
  participation_status: z.string(),
});

const streakSchema = z.object({
  value: count,
  unit: streakUnit,
  habit_id: id.nullable(),
  habit_title: z.string().nullable(),
});

const chartPointSchema = z.object({
  key: z.string(),
  date: date.optional(),
  label: z.string(),
  success: count,
  failure: count,
  pending: count,
});

export const growthReportSchema = z.object({
  period: z.enum(["daily", "weekly", "monthly", "custom"]),
  date,
  range: z.object({
    start_date: date,
    end_date: date,
    timezone: z.string(),
    previous_date: date,
    next_date: date,
    previous_start_date: date.optional(),
    previous_end_date: date.optional(),
    next_start_date: date.optional(),
    next_end_date: date.optional(),
  }),
  filters: z.object({
    habit_id: id.nullable(),
    habit_kind: z.enum(["all", "positive", "negative"]),
    goal_type: z.enum(["all", "binary", "time", "count"]),
    visibility: z.enum(["all", "personal", "group"]),
  }),
  options: z.object({
    habits: z.array(habitOptionSchema),
    habit_kinds: z.array(habitKind),
    goal_types: z.array(goalType),
    visibilities: z.array(visibility),
  }),
  summary: z.object({
    success_rate: rate,
    success_count: count,
    failure_count: count,
    pending_count: count,
    due_count: count,
    active_habits: count,
    completed_habits: count,
    total_habits: count,
    current_streak: streakSchema,
    best_streak: streakSchema,
  }),
  chart: z.object({
    axis: z.enum(["habits", "days", "weeks"]),
    series: z.array(z.object({ key: z.string(), label: z.string() })),
    points: z.array(chartPointSchema),
  }),
  habits: z.array(habitOptionSchema.extend({
    success_count: count,
    failure_count: count,
    pending_count: count,
    due_count: count,
    current_streak: count,
    best_streak: count,
    streak_unit: streakUnit,
    success_rate: rate,
  })),
}).superRefine((report, ctx) => {
  if (report.period !== "custom") return;
  const { range } = report;
  if (report.date !== range.end_date || range.start_date > range.end_date ||
      report.chart.axis !== "days" || !range.previous_start_date ||
      !range.previous_end_date || !range.next_start_date || !range.next_end_date) {
    ctx.addIssue({ code: "custom", message: "Invalid custom report range or navigation." });
    return;
  }

  // Custom reports contain exactly one point for every inclusive calendar day,
  // even when that day has no scheduled occurrences.
  const dates = report.chart.points.map((point) => point.date);
  let expectedDays: number;
  try {
    expectedDays = reportRangeDays(range.start_date, range.end_date);
  } catch {
    ctx.addIssue({ code: "custom", message: "Invalid Jalali report bounds." });
    return;
  }
  if (dates.length !== expectedDays || dates[0] !== range.start_date ||
      dates.at(-1) !== range.end_date ||
      dates.some((date, index) => !date || (index > 0 && date <= (dates[index - 1] ?? "")))) {
    ctx.addIssue({ code: "custom", message: "Missing or invalid daily chart points." });
  }
});

export type GrowthReportDto = z.infer<typeof growthReportSchema>;
