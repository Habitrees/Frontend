import { useState } from "react";
import axios from "axios";

import { api } from "../../../shared/api/axios";
import { generateAIReport } from "../services/aiReport.service";
import type { AIReportResponse } from "../services/aiReport.service";
import { growthReportSchema } from "../services/reportsDto";
import type { ReportQuery } from "../types";

export function useAIReport() {
  const [report, setReport] = useState<AIReportResponse["data"] | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async (query: ReportQuery) => {
    if (loading) return;

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      // دریافت اطلاعات دوره انتخاب‌شده
      const currentResponse = await api.get<unknown>("/reports/growth/", {
        params: query,
      });

      const currentDto = growthReportSchema.parse(currentResponse.data);

      let previousCompletionRate: number | null = null;

      // دریافت گزارش دوره قبل، متناسب با نوع گزارش
      try {
        const previousResponse = await api.get<unknown>("/reports/growth/", {
          params: {
            period: query.period,
            date: currentDto.range.previous_date,
          },
        });

        const previousDto = growthReportSchema.parse(previousResponse.data);

        if (previousDto.period === query.period) {
          previousCompletionRate = previousDto.summary.success_rate;
        }
      } catch {
        // نبود اطلاعات دوره قبل مانع تولید گزارش AI نیست.
        previousCompletionRate = null;
      }

      // ارسال فقط یک درخواست به سرویس AI
      const result = await generateAIReport(currentDto, previousCompletionRate);

      setReport(result.data);
    } catch (err: unknown) {
      console.error("AI Report Error:", err);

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
