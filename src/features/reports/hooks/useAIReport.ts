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

    if (query.period !== "weekly") {
      setError("گزارش هوشمند فعلاً فقط برای بازه هفتگی فعال است.");
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const currentResponse = await api.get<unknown>("/reports/growth/", {
        params: query,
      });

      const currentDto = growthReportSchema.parse(currentResponse.data);

      const previousResponse = await api.get<unknown>("/reports/growth/", {
        params: {
          period: "weekly",
          date: currentDto.range.previous_date,
        },
      });

      const previousDto = growthReportSchema.parse(previousResponse.data);

      const result = await generateAIReport(
        currentDto,
        previousDto.summary.success_rate,
      );

      setReport(result.data);
    } catch (err: unknown) {
      console.error("AI Report Error:", err);

      setError(
        axios.isAxiosError(err)
          ? "ارتباط با سرویس گزارش هوشمند برقرار نشد."
          : "تولید گزارش هوشمند با خطا مواجه شد.",
      );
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
