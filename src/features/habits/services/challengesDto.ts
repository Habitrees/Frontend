import { z } from 'zod';
import { isJalaliDate, parseDate } from '../utils/jalaliDate';

// ChallengeReadSerializer and ChallengeListSerializer in Django.
const date = z.string().refine(isJalaliDate, 'Invalid Jalali date');
const timezone = z.string().refine(value => {
  try { new Intl.DateTimeFormat('en', { timeZone: value }); return true; }
  catch { return false; }
}, 'Unsupported time zone');
const count = z.number().int().nonnegative();
const scheduleSchema = z.object({
  period_type: z.enum(['daily', 'weekly', 'monthly']),
  start_date: date,
  end_date: date.nullable(),
  duration_days: z.number().int().positive().max(730).nullable(),
  timezone,
  schedule_rule: z.strictObject({
    weekdays: z.array(z.number().int().min(0).max(6)).optional(),
    month_day: z.number().int().min(1).max(31).optional(),
  }),
}).superRefine((schedule, ctx) => {
  const { weekdays, month_day: monthDay } = schedule.schedule_rule;
  const validRule = schedule.period_type === 'daily' ? weekdays === undefined && monthDay === undefined
    : schedule.period_type === 'weekly' ? !!weekdays?.length && new Set(weekdays).size === weekdays.length && monthDay === undefined
    : monthDay !== undefined && weekdays === undefined;
  if (!validRule) ctx.addIssue({ code: 'custom', path: ['schedule_rule'], message: 'Invalid scheduling rule' });
  if (schedule.end_date && isJalaliDate(schedule.start_date) && isJalaliDate(schedule.end_date) &&
      parseDate(schedule.end_date) < parseDate(schedule.start_date)) {
    ctx.addIssue({ code: 'custom', path: ['end_date'], message: 'End date precedes start date' });
  }
});
export const challengeSchema = z.object({
  id: z.number().int(), title: z.string(), description: z.string(),
  habit_kind: z.enum(['positive', 'negative']), visibility: z.literal('personal'),
  created_at: z.string(), status: z.enum(['active', 'archived']),
  goal: z.object({ goal_type: z.enum(['time', 'count', 'binary']), target_value: z.string().nullable(), unit: z.string().nullable(), comparison: z.enum(['gte', 'lte', 'eq']).nullable(), binary_success: z.boolean().nullable() }),
  schedule: scheduleSchema,
  rules: z.object({ streak_policy: z.enum(['strict', 'flexible']), policy_config: z.record(z.string(), z.unknown()) }),
  plant: z.object({ id: z.number().int(), species: z.enum(['pothos', 'sansevieria', 'orchid']), nickname: z.string(), show_in_garden: z.boolean(), garden_selected_at: z.string().nullable(), stage: z.object({ stage_index: z.number().int().min(1).max(5), stage_code: z.enum(['seed', 'sprout', 'small_plant', 'growing', 'complete']) }) }),
  reminder: z.object({ enabled: z.boolean(), local_time: z.string().nullable(), timezone: z.string(), message: z.string() }),
  participation_id: z.number().int(), participation_status: z.enum(['active', 'completed', 'archived']),
  progress_percentage: z.number().min(0).max(100), completed_periods: count, total_periods: count,
  current_streak: count, best_streak: count, streak_unit: z.enum(['day', 'week', 'month']),
  local_date: date, due_today: z.boolean(), done_today: z.boolean(),
  today_log: z.object({ numeric_value: z.string().nullable(), binary_value: z.boolean().nullable(), note: z.string() }).nullable(),
  habit_status: z.enum(['active', 'completed', 'upcoming', 'expired']),
});
export const challengeListSchema = z.object({
  counts: z.object({ all: count, today: count, completed: count }),
  results: z.array(challengeSchema),
});
export type ChallengeDto = z.infer<typeof challengeSchema>;
export type ChallengeScheduleDto = z.infer<typeof scheduleSchema>;
export type ChallengeListDto = z.infer<typeof challengeListSchema>;
