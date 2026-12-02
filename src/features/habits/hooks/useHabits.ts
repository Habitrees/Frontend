import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import type { HabitsListRepository, HabitsListResult, HabitsQuery } from '../services/habitsRepository';
import type { HabitCardData } from '../services/habitsMapper';

function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'ارتباط با سرور برقرار نشد. اجرای بک‌اند و تنظیمات اتصال را بررسی کن.';
    if (error.response.status === 401) return 'برای مشاهده عادت‌ها ابتدا وارد حساب کاربری شو.';
    if (error.response.status === 403) return 'دسترسی یا اعتبار نشست تأیید نشد. تنظیمات احراز هویت و CSRF را بررسی کن.';
    if (error.response.status === 404) return 'مسیر API عادت‌ها پیدا نشد.';
  }
  return 'دریافت عادت‌ها با خطا مواجه شد.';
}
function logErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (!status || status >= 500) return 'نتیجه ثبت عملکرد مشخص نیست. ابتدا فهرست را دوباره دریافت کن.';
    if (status === 401 || status === 403) return 'نشست یا دسترسی تأیید نشد. دوباره وارد حساب شو و فهرست را تازه کن.';
    if (status === 400) return 'بک‌اند ثبت یا لغو عملکرد را برای این تاریخ نپذیرفت. فهرست را دوباره دریافت کن.';
    if (status === 404) return 'عادت یا مسیر ثبت عملکرد پیدا نشد. فهرست را تازه کن.';
  }
  return 'عملیات ثبت عملکرد تأیید نشد. ابتدا فهرست را دوباره دریافت کن.';
}

interface ListState {
  key: string;
  attempt: number;
  result: HabitsListResult | null;
  error: string | null;
}

export function useHabits(repository: HabitsListRepository, { filter, ordering }: HabitsQuery) {
  const [attempt, setAttempt] = useState(0);
  const mutationLock = useRef(false);
  const [writingId, setWritingId] = useState<string | null>(null);
  const [refreshHabitId, setRefreshHabitId] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  // Only a different filter/order changes the identity of the list. A re-fetch
  // after a check-in must not unmount the existing keyed cards.
  const key = `${filter}:${ordering}`;
  const [state, setState] = useState<ListState | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    void repository.getHabits({ filter, ordering }, controller.signal).then(result => {
      if (!controller.signal.aborted) setState({ key, attempt, result, error: null });
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      const unauthorized = axios.isAxiosError(error) &&
        (error.response?.status === 401 || error.response?.status === 403);
      setState(previous => ({
        key, attempt,
        // Keep the last confirmed list on a transient error, but not after
        // access is denied. Disable mutations until a fresh GET succeeds.
        result: !unauthorized && previous?.key === key ? previous.result : null,
        error: errorMessage(error),
      }));
    });
    return () => controller.abort();
  }, [repository, filter, ordering, key, attempt]);

  const current = state?.key === key ? state : null;
  const pending = current === null || current.attempt !== attempt;
  const loading = pending && !current?.result;
  const refreshing = pending && !!current?.result;
  const busyHabitId = writingId ?? (pending ? refreshHabitId : null);
  const error = pending ? null : current?.error ?? null;
  const actionsDisabled = busyHabitId !== null || pending || !!error || !!mutationError;

  function reload() {
    if (mutationLock.current) return;
    setMutationError(null);
    setRefreshHabitId(null);
    setAttempt(value => value + 1);
  }

  async function toggleToday(habit: HabitCardData): Promise<HabitCardData | null> {
    const canChange = habit.today.due && (habit.status === 'active' ||
      (habit.status === 'completed' && habit.today.hasLog));
    if (mutationLock.current || actionsDisabled || !current?.result || !canChange) return null;

    mutationLock.current = true;
    setWritingId(habit.id);
    setMutationError(null);
    try {
      // Do not overwrite an existing (including unsuccessful) measurement.
      const updated = habit.today.hasLog
        ? await repository.undoToday(habit.id, habit.today.date)
        : await repository.recordToday(habit.id, habit.today.date);
      // Keep the last server-confirmed list mounted until the new full list
      // arrives. Counts, progress, streak and sorting are updated together.
      setRefreshHabitId(habit.id);
      setAttempt(value => value + 1);
      return updated;
    } catch (error: unknown) {
      setMutationError(logErrorMessage(error));
      return null;
    } finally {
      mutationLock.current = false;
      setWritingId(null);
    }
  }

  return {
    habits: current?.result?.habits ?? [], counts: current?.result?.counts ?? null,
    hasData: !!current?.result, loading, refreshing, error, reload,
    busyHabitId, actionsDisabled, mutationError, toggleToday,
  };
}
