import { useState } from "react";
import { Button } from "../../shared/components/Button";
import { ReportsHeader } from "./components/ReportsHeader";
import { ReportControls } from "./components/ReportControls";
import { ReportSummaryCards } from "./components/ReportSummaryCards";
import { ReportChart } from "./components/ReportChart";
import { ReportHabitTable } from "./components/ReportHabitTable";
import { ReportHighlights } from "./components/ReportHighlights";
import { useGrowthReport } from "./hooks/useGrowthReport";
import type { ReportQuery } from "./types";
import "./reports.css";

export function ReportsPage() {
  const [query, setQuery] = useState<ReportQuery>(() => ({
    period: "weekly",
  }));
  const { report, loading, error, reload } = useGrowthReport(query);

  return (
    <div className="reports-page" dir="rtl">
      <ReportsHeader />
      <main className="reports-main">
        <div className="grid gap-2">
          <h1>گزارش رشد تو</h1>
          <p className="text-caption text-login-muted">قدم‌های کوچک تو، هر روز فرصت بیشتری برای رشد می‌سازند.</p>
        </div>
        <ReportControls query={query} report={report} onChange={setQuery} />
        {loading && <p role="status" className="reports-card text-center">در حال دریافت گزارش…</p>}
        {error && (
          <div className="reports-card grid gap-4">
            <p role="alert" className="text-feedback-error">{error}</p>
            <Button variant="secondary" className="max-w-40" onClick={reload}>تلاش دوباره</Button>
          </div>
        )}
        {report && (
          <>
            <ReportSummaryCards summary={report.summary} />
            <ReportChart points={report.chart} summary={report.summary} period={query.period} />
            <ReportHabitTable habits={report.habits} />
            <ReportHighlights habits={report.habits} />
          </>
        )}
      </main>
    </div>
  );
}
