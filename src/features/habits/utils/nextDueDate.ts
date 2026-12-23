import type { ChallengeScheduleDto } from '../services/challengesDto';

import { DAY, monthStart, monthLength, parseDate, parts } from './jalaliDate';

const weekday = (day: number) => (new Date(day * DAY).getUTCDay() + 1) % 7;
const weekdays = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export interface ScheduledOccurrence { label: string; daysAway: number }

/** Describe the validated read-API schedule; the weekday order is Saturday = 0. */
export function formatHabitSchedule(schedule: ChallengeScheduleDto): string | null {
  if (schedule.period_type === 'daily') return 'هر روز';
  if (schedule.period_type === 'weekly') {
    const selected = schedule.schedule_rule.weekdays ?? [];
    const days = weekdays.filter((_, index) => selected.includes(index));
    if (!days.length) return null;
    return days.length === weekdays.length ? 'هر روز هفته' : `هفتگی: ${days.join('، ')}`;
  }
  const monthDay = schedule.schedule_rule.month_day;
  return monthDay === undefined ? null : `روز ${monthDay.toLocaleString('fa-IR')} هر ماه`;
}

/** Display only: next scheduled date under the current version, never permission to log. */
export function nextDueDate(schedule: ChallengeScheduleDto, localDate: string): ScheduledOccurrence | null {
  const today = parseDate(localDate);
  const start = Math.max(today + 1, parseDate(schedule.start_date));
  const end = schedule.end_date === null ? Infinity : parseDate(schedule.end_date);
  if (start > end) return null;
  let next = start;
  if (schedule.period_type === 'weekly') {
    const selected = schedule.schedule_rule.weekdays;
    if (!selected?.length) throw new Error('Missing weekly schedule');
    const offset = Array.from({ length: 7 }, (_, i) => i).find(i => selected.includes(weekday(start + i)));
    if (offset === undefined) return null;
    next += offset;
  } else if (schedule.period_type === 'monthly') {
    const selected = schedule.schedule_rule.month_day;
    if (selected === undefined) throw new Error('Missing monthly schedule');
    let [year, month] = parts(start);
    next = monthStart(year, month) + Math.min(selected, monthLength(year, month)) - 1;
    if (next < start) {
      if (month === 12) { year++; month = 1; } else month++;
      next = monthStart(year, month) + Math.min(selected, monthLength(year, month)) - 1;
    }
  }
  if (next > end) return null;
  const [, month, day] = parts(next);
  return { label: `${weekdays[weekday(next)]} ${day.toLocaleString('fa-IR')} ${months[month - 1]}`, daysAway: next - today };
}
