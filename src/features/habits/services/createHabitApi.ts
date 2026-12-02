
import axios from 'axios';

import { api } from '../../../lib/api/axios';
import { getAccessToken } from '../../../lib/api/authToken';

import type {
  CreateHabitInput,
  HabitCadence,
  HabitPlant,
  HabitPolarity,
  StreakMode,
} from '../types';

export interface CreateHabitRequest {
  title: string;
  description: string;
  habit_kind: HabitPolarity;
  start_date: string;
  duration_days: null;
  goal_type: 'time' | 'count' | 'binary';
  target_value: string | null;
  unit: string;
  period_type: HabitCadence;
  schedule_rule: {
    weekdays?: number[];
    month_day?: number;
  };
  streak_policy: StreakMode;
  plant: {
    species: HabitPlant;
    nickname: string;
  };
  reminder: {
    enabled: boolean;
    local_time: string | null;
    message: string;
  };
}

/**
 * Converts Gregorian or already Jalali date to Jalali YYYY-MM-DD.
 */
function toJalaliDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());

  if (!match) {
    throw new Error('فرمت تاریخ شروع معتبر نیست.');
  }

  const [, year, month, day] = match;

  const numericYear = Number(year);
  const numericMonth = Number(month);
  const numericDay = Number(day);

  // Already Jalali
  if (numericYear >= 1300 && numericYear <= 1499) {
    return `${year}-${month}-${day}`;
  }

  const date = new Date(
    Date.UTC(numericYear, numericMonth - 1, numericDay)
  );

  // Validate Gregorian date
  if (
    date.getUTCFullYear() !== numericYear ||
    date.getUTCMonth() !== numericMonth - 1 ||
    date.getUTCDate() !== numericDay
  ) {
    throw new Error('تاریخ شروع معتبر نیست.');
  }

  const parts = new Intl.DateTimeFormat(
    'en-US-u-ca-persian-nu-latn',
    {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'UTC',
    }
  ).formatToParts(date);

  const getPart = (type: string): string =>
    parts.find((part) => part.type === type)?.value ?? '';

  const jalaliYear = getPart('year').padStart(4, '0');
  const jalaliMonth = getPart('month').padStart(2, '0');
  const jalaliDay = getPart('day').padStart(2, '0');

  return `${jalaliYear}-${jalaliMonth}-${jalaliDay}`;
}

/**
 * Converts the UI create-habit model into API request shape.
 */
export function toCreateHabitRequest(
  input: CreateHabitInput
): CreateHabitRequest {
  const goalType: CreateHabitRequest['goal_type'] =
    input.measurement.type === 'duration'
      ? 'time'
      : input.measurement.type === 'count'
        ? 'count'
        : 'binary';

  // Daily: no weekdays or month_day.
  // Weekly: selected weekdays.
  // Monthly: selected month_day.
  const scheduleRule: CreateHabitRequest['schedule_rule'] = {};

  if (input.cadence === 'weekly') {
    const weekdays = [...(input.schedule.weekdays ?? [])];

    if (weekdays.length === 0) {
      throw new Error(
        'برای عادت هفتگی حداقل یک روز انتخاب کن.'
      );
    }

    scheduleRule.weekdays = weekdays;
  }

  if (input.cadence === 'monthly') {
    const monthDay = input.schedule.monthDays?.[0];

    if (monthDay == null) {
      throw new Error(
        'برای عادت ماهانه روز موردنظر را انتخاب کن.'
      );
    }

    scheduleRule.month_day = monthDay;
  }

  return {
    title: input.title.trim(),

    description: (input.description ?? '').trim(),

    habit_kind: input.polarity,

    // Send Jalali date to backend
    start_date: toJalaliDate(input.startDate),

    duration_days: null,

    goal_type: goalType,

    target_value:
      input.measurement.type === 'binary'
        ? null
        : String(input.measurement.target),

    unit:
      input.measurement.type === 'binary'
        ? ''
        : input.measurement.unit,

    period_type: input.cadence,

    schedule_rule: scheduleRule,

    streak_policy: input.streakMode,

    plant: {
      species: input.plant,
      nickname: input.plantName.trim(),
    },

    reminder: {
      enabled: input.reminder.enabled,
      local_time: input.reminder.enabled
        ? input.reminder.time
        : null,
      message: '',
    },
  };
}

function getResponseMessage(data: unknown): string | null {
  if (typeof data === 'string' && data.trim()) {
    return data;
  }

  if (!data || typeof data !== 'object') {
    return null;
  }

  const record = data as Record<string, unknown>;

  if (
    typeof record.detail === 'string' &&
    record.detail.trim()
  ) {
    return record.detail;
  }

  if (
    typeof record.message === 'string' &&
    record.message.trim()
  ) {
    return record.message;
  }

  const messages = Object.entries(record).flatMap(
    ([field, value]) => {
      if (typeof value === 'string') {
        return [`${field}: ${value}`];
      }

      if (Array.isArray(value)) {
        return value
          .filter(
            (item): item is string =>
              typeof item === 'string'
          )
          .map((item) => `${field}: ${item}`);
      }

      return [];
    }
  );

  return messages.length ? messages.join(' ') : null;
}

function getCreateErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error
      ? error.message
      : 'ساخت عادت انجام نشد. دوباره تلاش کن.';
  }

  const status = error.response?.status;

  const serverMessage = getResponseMessage(
    error.response?.data
  );

  if (status === 401) {
    return 'توکن ورود معتبر نیست یا منقضی شده است. دوباره وارد حساب Habitree شو.';
  }

  if (status === 403) {
    return (
      serverMessage ||
      'حساب فعلی اجازه ساخت عادت را ندارد.'
    );
  }

  if (status === 400) {
    return (
      serverMessage ||
      'اطلاعات فرم با قوانین بک‌اند سازگار نیست. مقادیر را بررسی کن.'
    );
  }

  if (status && status >= 500) {
    return 'سرور هنگام ساخت عادت خطا داد. کمی بعد دوباره تلاش کن.';
  }

  if (!error.response) {
    return 'ارتباط با سرور برقرار نشد. اتصال اینترنت و تنظیمات API را بررسی کن.';
  }

  return (
    serverMessage ||
    `ساخت عادت ناموفق بود (خطای ${status ?? 'نامشخص'}).`
  );
}

/**
 * Sends create request to backend.
 */
export async function createHabitOnServer(
  input: CreateHabitInput
): Promise<void> {
  const token = getAccessToken();

  if (!token) {
    throw new Error(
      'توکن ورود پیدا نشد. ابتدا در همین مرورگر وارد حساب Habitree شو.'
    );
  }

  try {
    const payload = toCreateHabitRequest(input);

    await api.post(
      '/challenges/',
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (error) {
    throw new Error(
      getCreateErrorMessage(error),
      { cause: error }
    );
  }
}
