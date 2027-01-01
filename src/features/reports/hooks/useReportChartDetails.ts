import { useEffect, useState } from "react";
import { getGrowthReport } from "../services/reports.service";
import type { ReportChartPoint, ReportMode } from "../types";

export type ChartDayDetails =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; points: ReportChartPoint[] };

export function useReportChartDetails(period: ReportMode, point: ReportChartPoint | undefined): ChartDayDetails | null {
  const date = period === "weekly" || period === "custom" ? point?.date : undefined;
  const [results, setResults] = useState<Record<string, ChartDayDetails>>({});
  const result = date ? results[date] : undefined;

  useEffect(() => {
    if (!date || result) return;
    const controller = new AbortController();

    // Wait until the pointer settles; abort a pending read when changing columns.
    const timeout = window.setTimeout(() => {
      void getGrowthReport({ period: "daily", date }, controller.signal)
        .then((report) => {
          if (controller.signal.aborted) return;
          setResults((previous) => ({
            ...previous,
            [date]: { status: "ready", points: report.chart },
          }));
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setResults((previous) => ({ ...previous, [date]: { status: "error" } }));
        });
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [date, result]);

  return date ? result ?? { status: "loading" } : null;
}
