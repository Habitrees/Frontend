import axios from "axios";
import { useEffect, useState } from "react";
import { ZodError } from "zod";
import { getGrowthReport } from "../services/reports.service";
import type { GrowthReport, ReportQuery } from "../types";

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
    if (error.response?.status === 400) return "بازه انتخاب‌شده معتبر نیست.";
    if (!error.response) return "ارتباط با سرور برقرار نشد.";
  }
  return "دریافت گزارش ناموفق بود. دوباره تلاش کن.";
}

export function useGrowthReport({ period, date }: ReportQuery) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ReportState | null>(null);
  const key = `${period}:${date ?? "today"}`;

  useEffect(() => {
    const controller = new AbortController();
    void getGrowthReport({ period, date }, controller.signal)
      .then((report) => {
        if (controller.signal.aborted) return;
        setState({ key, attempt, report, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ key, attempt, report: null, error: errorMessage(error) });
      });
    return () => controller.abort();
  }, [period, date, key, attempt]);

  const current = state?.key === key && state.attempt === attempt ? state : null;
  return {
    report: current?.report ?? null,
    error: current?.error ?? null,
    loading: current === null,
    reload: () => setAttempt((value) => value + 1),
  };
}
