import type { ChallengeDto } from './challengesDto';
import { formatHabitSchedule, nextDueDate } from '../utils/nextDueDate';

export function mapChallenge(dto: ChallengeDto) {
  const { goal_type: goalType, target_value: targetValue, unit, binary_success: binarySuccess } = dto.goal;
  const target = targetValue?.trim() ? Number(targetValue) : NaN;
  const streakUnit = dto.schedule.period_type === 'weekly' ? 'day' : dto.streak_unit;
  return {
    id: String(dto.id), title: dto.title, subtitle: dto.description,
    goalPerOccurrence: goalType === 'binary'
      ? (binarySuccess === null ? 'انجام / عدم انجام' : binarySuccess ? 'انجام' : 'عدم انجام')
      : Number.isFinite(target) && unit?.trim()
        ? `${target.toLocaleString('fa-IR')} ${unit.trim()}` : null,
    scheduleLabel: formatHabitSchedule(dto.schedule),
    polarity: dto.habit_kind, status: dto.habit_status,
    today: { timezone: dto.schedule.timezone, date: dto.local_date, due: dto.due_today, done: dto.done_today, hasLog: dto.today_log !== null },
    stats: { percent: dto.progress_percentage, completed: dto.completed_periods, total: dto.total_periods, streak: dto.current_streak, best: dto.best_streak, unit: streakUnit },
    plant: dto.plant,
    nextOccurrence: (dto.habit_status === 'active' || dto.habit_status === 'upcoming') && !dto.due_today
      ? nextDueDate(dto.schedule, dto.local_date) : null,
  };
}
export type HabitCardData = ReturnType<typeof mapChallenge>;
