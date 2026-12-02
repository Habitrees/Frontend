import type { ChallengeScheduleDto } from '../services/challengesDto';

// Port of the break-year calculation in Django challenges/calendar_utils.py.
// UTC is used as a civil-day counter, not as the habit's time zone: local_date
// already represents today in that zone according to Django.
const DAY = 86_400_000;
const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
const div = Math.trunc;
function yearStart(year: number): number {
  if (year < BREAKS[0] || year >= BREAKS[BREAKS.length - 1]) throw new RangeError('Unsupported Jalali year');
  const gy = year + 621;
  let previous = BREAKS[0];
  let leapJ = -14;
  let jump = 0;
  for (const boundary of BREAKS.slice(1)) {
    jump = boundary - previous;
    if (year < boundary) break;
    leapJ += div(jump / 33) * 8 + div((jump % 33) / 4);
    previous = boundary;
  }
  const n = year - previous;
  leapJ += div(n / 33) * 8 + div(((n % 33) + 3) / 4);
  if (jump % 33 === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy / 4) - div((div(gy / 100) + 1) * 3 / 4) - 150;
  return Date.UTC(gy, 2, 20 + leapJ - leapG) / DAY;
}
function monthStart(year: number, month: number): number {
  return yearStart(year) + (month <= 7 ? (month - 1) * 31 : 186 + (month - 7) * 30);
}
function monthLength(year: number, month: number): number {
  if (month <= 6) return 31;
  if (month < 12) return 30;
  return yearStart(year + 1) - monthStart(year, 12);
}
function parseDate(date: string): number {
  const [year, month, day] = date.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > monthLength(year, month)) throw new RangeError('Invalid Jalali date');
  return monthStart(year, month) + day - 1;
}
function parts(day: number): [number, number, number] {
  let year = new Date(day * DAY).getUTCFullYear() - 621;
  if (day < yearStart(year)) year--;
  else if (day >= yearStart(year + 1)) year++;
  const offset = day - yearStart(year);
  const month = offset < 186 ? 1 + div(offset / 31) : 7 + div((offset - 186) / 30);
  return [year, month, day - monthStart(year, month) + 1];
}
const weekday = (day: number) => (new Date(day * DAY).getUTCDay() + 1) % 7;
const weekdays = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export interface ScheduledOccurrence { label: string; daysAway: number }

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
