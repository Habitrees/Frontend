import axios from "axios";
import { useEffect, useState } from "react";
import { ZodError } from "zod";
import { getGrowthReport } from "../services/reports.service";
import type { GrowthReport, ReportHabitOption, ReportQuery } from "../types";
import { reportQueryKey } from "../utils/reportQuery";

interface ReportState {
  key: string;
  attempt: number;
  report: GrowthReport | null;
  error: string | null;
}

function errorMessage(error: unknown): string {
  if (error instanceof ZodError) return "ساختار پاسخ گزارش معتبر نیست. دوباره تلاش کن.";
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) return "برای مشاهده گزارش، دوباره وارد حساب کاربری شو.";
    if (error.response?.status === 403) return "دسترسی به گزارش مجاز نیست.";
    if (error.response?.status === 404) return "عادت انتخاب‌شده یافت نشد.";
    if (error.response?.status === 400) return "بازه انتخاب‌شده معتبر نیست.";
    if (!error.response) return "ارتباط با سرور برقرار نشد.";
  }
  return "دریافت گزارش ناموفق بود. دوباره تلاش کن.";
}

export function useGrowthReport(query: ReportQuery | null) {
  const period = query?.period;
  const habitId = query?.habit_id;
  const date = query?.period === "custom" ? undefined : query?.date;
  const startDate = query?.period === "custom" ? query.start_date : undefined;
  const endDate = query?.period === "custom" ? query.end_date : undefined;
  const [metadata, setMetadata] = useState<{ habits: ReportHabitOption[]; timezone: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ReportState | null>(null);
  const key = query ? reportQueryKey(query) : null;

  useEffect(() => {
    if (!period || !key) return;
    const controller = new AbortController();
    const selected: ReportQuery = period === "custom"
      ? { period, start_date: startDate!, end_date: endDate!, habit_id: habitId }
      : { period, date, habit_id: habitId };
    void getGrowthReport(selected, controller.signal)
      .then((report) => {
        if (controller.signal.aborted) return;
        setMetadata({ habits: report.habitOptions, timezone: report.timezone });
        setState({ key, attempt, report, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ key, attempt, report: null, error: errorMessage(error) });
      });
    return () => controller.abort();
  }, [period, date, startDate, endDate, habitId, key, attempt]);

  const current = state && state.key === key && state.attempt === attempt ? state : null;
  return {
    report: current?.report ?? null,
    habitOptions: metadata?.habits ?? [],
    timezone: metadata?.timezone,
    error: current?.error ?? null,
    loading: key !== null && current === null,
    reload: () => setAttempt((value) => value + 1),
  };
}
