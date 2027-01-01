import { useState } from "react";
import axios from "axios";

import { getGrowthReportDto } from "../services/reports.service";
import { generateAIReport, supportsAIReportMode } from "../services/aiReport.service";
import type { AIReportResponse } from "../services/aiReport.service";
import type { ReportQuery } from "../types";

export function useAIReport() {
  const [report, setReport] = useState<AIReportResponse["data"] | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async (query: ReportQuery) => {
    if (loading || !supportsAIReportMode(query.period)) return null;

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const currentDto = await getGrowthReportDto(query);
      let previousCompletionRate: number | null = null;

      try {
        const range = currentDto.range;
        const previousQuery: ReportQuery | null = query.period === "custom"
          ? range.previous_start_date && range.previous_end_date
            ? { period: "custom", start_date: range.previous_start_date, end_date: range.previous_end_date, habit_id: query.habit_id }
            : null
          : { period: query.period, date: range.previous_date, habit_id: query.habit_id };
        if (previousQuery) {
          const previousDto = await getGrowthReportDto(previousQuery);
          previousCompletionRate = previousDto.summary.success_rate;
        }
      } catch {
        // A missing comparison does not prevent generation for the selected range.
        previousCompletionRate = null;
      }

      // ارسال فقط یک درخواست به سرویس AI
      const result = await generateAIReport(currentDto, previousCompletionRate);

      setReport(result.data);
      return result.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          setError("برای دریافت گزارش هوشمند دوباره وارد حساب کاربری شو.");
        } else if (err.response?.status === 429) {
          setError("تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کن.");
        } else {
          setError("ارتباط با سرویس گزارش هوشمند برقرار نشد.");
        }
      } else {
        setError("تولید گزارش هوشمند با خطا مواجه شد.");
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setReport(null);
    setError(null);
  };

  return {
    report,
    loading,
    error,
    generate,
    reset,
  };
}
