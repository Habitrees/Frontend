import { z } from 'zod';

// ChallengeReadSerializer and ChallengeListSerializer in Django.
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const count = z.number().int().nonnegative();
const scheduleSchema = z.object({
  period_type: z.enum(['daily', 'weekly', 'monthly']),
  start_date: date,
  end_date: date.nullable(),
  duration_days: count.nullable(),
  timezone: z.string(),
  schedule_rule: z.object({
    weekdays: z.array(z.number().int().min(0).max(6)).optional(),
    month_day: z.number().int().min(1).max(31).optional(),
  }),
});
export const challengeSchema = z.object({
  id: z.number().int(), title: z.string(), description: z.string(),
  habit_kind: z.enum(['positive', 'negative']), visibility: z.string(),
  created_at: z.string(), status: z.string(),
  goal: z.object({ goal_type: z.string(), target_value: z.string().nullable(), unit: z.string().nullable(), comparison: z.string().nullable(), binary_success: z.boolean().nullable() }),
  schedule: scheduleSchema,
  rules: z.object({ streak_policy: z.string(), policy_config: z.record(z.string(), z.unknown()) }),
  plant: z.object({ id: z.number().int(), species: z.string(), nickname: z.string(), show_in_garden: z.boolean(), garden_selected_at: z.string().nullable(), stage: z.object({ stage_index: z.number().int().min(1).max(5), stage_code: z.string() }) }),
  reminder: z.object({ enabled: z.boolean(), local_time: z.string().nullable(), timezone: z.string(), message: z.string() }),
  participation_id: z.number().int(), participation_status: z.string(),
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
