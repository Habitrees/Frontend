import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import type { HabitsListRepository, HabitsListResult, HabitsQuery } from '../services/habitsRepository';
import type { HabitCardData } from '../services/habitsMapper';
import { HabitSessionError } from '../services/habitSession';
import { DAY, parseDate } from '../utils/jalaliDate';

function isCurrentDay(habit: HabitCardData): boolean {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: habit.today.timezone,
    calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = (type: 'year' | 'month' | 'day') => Number(parts.find(p => p.type === type)?.value);
  return Date.UTC(part('year'), part('month') - 1, part('day')) / DAY === parseDate(habit.today.date);
}

function accessErrorMessage(error: unknown): string | null {
  if (error instanceof HabitSessionError) {
    switch (error.reason) {
      case 'expired': return 'نشست کاربری معتبر نیست یا منقضی شده است. دوباره وارد حساب شو.';
      case 'forbidden': return 'تمدید نشست رد شد. تنظیمات CSRF و احراز هویت را بررسی کن و دوباره تلاش کن.';
      case 'unavailable': return 'در حال حاضر امکان تأیید نشست وجود ندارد. اتصال به بک‌اند را بررسی کن و دوباره تلاش کن.';
      case 'invalid-response': return 'پاسخ API احراز هویت معتبر نبود. دوباره تلاش کن.';
      case 'unauthorized': return 'دسترسی پس از تمدید نشست تأیید نشد. دوباره وارد حساب شو.';
    }
  }
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) return 'برای مشاهده عادت‌ها ابتدا وارد حساب کاربری شو.';
    if (error.response?.status === 403) return 'دسترسی به این اطلاعات یا عملیات مجاز نیست. در صورت نیاز با حساب مجاز وارد شو.';
  }
  return null;
}

function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'ارتباط با سرور برقرار نشد. اجرای بک‌اند و تنظیمات اتصال را بررسی کن.';
    if (error.response.status === 404) return 'مسیر API عادت‌ها پیدا نشد.';
  }
  return 'دریافت عادت‌ها با خطا مواجه شد.';
}
function logErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (!status || status >= 500) return 'نتیجه ثبت عملکرد مشخص نیست. ابتدا فهرست را دوباره دریافت کن.';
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

export function useHabits(
  repository: HabitsListRepository,
  { filter, ordering }: HabitsQuery,
  onAccessDenied: () => void,
) {
  const [attempt, setAttempt] = useState(0);
  const mutationLock = useRef(false);
  const readController = useRef<AbortController | null>(null);
  const accessVersion = useRef(0);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [writingId, setWritingId] = useState<string | null>(null);
  const [refreshHabitId, setRefreshHabitId] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  // Only a different filter/order changes the identity of the list. A re-fetch
  // after a check-in must not unmount the existing keyed cards.
  const key = `${filter}:${ordering}`;
  const [state, setState] = useState<ListState | null>(null);
  const denyAccess = useCallback((message: string) => {
    // Invalidate in-flight reads and mutation results so that a late response
    // cannot restore the hidden list or a previous user's success message.
    accessVersion.current += 1;
    readController.current?.abort();
    setState(null);
    setAccessError(message);
    setMutationError(null);
    setRefreshHabitId(null);
    onAccessDenied();
  }, [onAccessDenied]);

  useEffect(() => {
    const controller = new AbortController();
    const version = accessVersion.current;
    readController.current = controller;
    void repository.getHabits({ filter, ordering }, controller.signal).then(result => {
      if (controller.signal.aborted || version !== accessVersion.current) return;
      setState({ key, attempt, result, error: null });
      setAccessError(null);
    }).catch((error: unknown) => {
      if (controller.signal.aborted || version !== accessVersion.current) return;
      const denied = accessErrorMessage(error);
      if (denied) {
        denyAccess(denied);
        return;
      }
      // A transient error on an otherwise authorized request can keep the
      // last confirmed list, but mutations stay disabled until a fresh GET.
      setState(previous => ({
        key, attempt,
        result: previous?.key === key ? previous.result : null,
        error: errorMessage(error),
      }));
      setAccessError(null);
    });
    return () => {
      controller.abort();
      if (readController.current === controller) readController.current = null;
    };
  }, [repository, filter, ordering, key, attempt, denyAccess]);

  const current = !accessError && state?.key === key ? state : null;
  const pending = current === null || current.attempt !== attempt;
  const loading = !accessError && pending && !current?.result;
  const refreshing = pending && !!current?.result;
  const busyHabitId = writingId ?? (pending ? refreshHabitId : null);
  const error = accessError ?? (pending ? null : current?.error ?? null);
  const actionsDisabled = busyHabitId !== null || pending || !!error || !!mutationError;

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible' || mutationLock.current || pending || accessError) return;
      setAttempt(value => value + 1);
    };
    const checkDay = () => {
      if (current?.result?.habits.some(habit => !isCurrentDay(habit))) refresh();
    };
    // Revalidate after returning to the tab, and when a loaded habit crosses midnight.
    document.addEventListener('visibilitychange', refresh);
    const interval = window.setInterval(checkDay, 60_000);
    const emptyInterval = window.setInterval(() => {
      if (current?.result && current.result.habits.length === 0 && current.result.counts.all > 0) refresh();
    }, 300_000);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.clearInterval(interval);
      window.clearInterval(emptyInterval);
    };
  }, [current, pending, accessError]);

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

    if (!isCurrentDay(habit)) {
      reload();
      return null;
    }
    const version = accessVersion.current;
    mutationLock.current = true;
    setWritingId(habit.id);
    setMutationError(null);
    try {
      // Do not overwrite an existing (including unsuccessful) measurement.
      const updated = habit.today.hasLog
        ? await repository.undoToday(habit.id, habit.today.date)
        : await repository.recordToday(habit.id, habit.today.date);
      if (version !== accessVersion.current) return null;
      // Keep the last server-confirmed list mounted until the new full list
      // arrives. Counts, progress, streak and sorting are updated together.
      setRefreshHabitId(habit.id);
      setAttempt(value => value + 1);
      return updated;
    } catch (error: unknown) {
      if (version !== accessVersion.current) return null;
      const denied = accessErrorMessage(error);
      if (denied) denyAccess(denied);
      else setMutationError(logErrorMessage(error));
      return null;
    } finally {
      mutationLock.current = false;
      setWritingId(null);
    }
  }

  async function deleteHabit(habitId: string): Promise<boolean> {
    if (mutationLock.current || actionsDisabled || !current?.result) return false;
    const version = accessVersion.current;
    mutationLock.current = true;
    setWritingId(habitId);
    try {
      await repository.deleteHabit(habitId);
      if (version !== accessVersion.current) return false;
      setRefreshHabitId(habitId);
      setAttempt(value => value + 1);
      return true;
    } catch (error: unknown) {
      if (version !== accessVersion.current) return false;
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      const denied = status === 403 ? null : accessErrorMessage(error);
      if (denied) denyAccess(denied);
      else if (status === 403) setMutationError('اجازهٔ حذف این عادت را نداری.');
      else setMutationError('حذف عادت تأیید نشد. ابتدا فهرست را دوباره دریافت کن.');
      return false;
    } finally {
      mutationLock.current = false;
      setWritingId(null);
    }
  }

  return {
    habits: current?.result?.habits ?? [], counts: current?.result?.counts ?? null,
    hasData: !!current?.result, loading, refreshing, error, reload,
    busyHabitId, actionsDisabled, mutationError, toggleToday, deleteHabit,
  };
}
