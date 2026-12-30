import { useEffect, useRef, useState } from "react";
import type { AIReportResponse } from "../services/aiReport.service";
import { CalendarCheck, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../../../shared/components/Button";
import type { GrowthReport, ReportPeriod, ReportQuery } from "../types";
import { formatReportDate, todayReportDate } from "../utils/reportDate";

const periods: { value: ReportPeriod; label: string }[] = [
  { value: "weekly", label: "هفتگی" },
  { value: "monthly", label: "ماهانه" },
  { value: "daily", label: "روزانه" },
];

interface ReportControlsProps {
  aiReport: AIReportResponse["data"] | null;
  aiLoading: boolean;
  onRequestAnalysis: () => void;
  query: ReportQuery;
  report: GrowthReport | null;
  onChange: (next: ReportQuery) => void;
}

export function ReportControls({ query, report, onChange, aiReport, aiLoading, onRequestAnalysis }: ReportControlsProps) {
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const pending = useRef<GrowthReport | null>(null);

  async function exportPdf(snapshot: GrowthReport, analysis: AIReportResponse["data"]) {
    setSaving(true);
    try {
      const { downloadReport } = await import("./downloadReport");
      await downloadReport(snapshot, analysis);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    if (aiLoading || !pending.current) return;
    const snapshot = pending.current;
    pending.current = null;
    if (snapshot === report && aiReport) void exportPdf(snapshot, aiReport);
  }, [aiLoading, aiReport, report]);

  function savePdf() {
    if (!report || saving || aiLoading) return;
    setFailed(false);
    if (aiReport) {
      void exportPdf(report, aiReport);
    } else {
      pending.current = report;
      onRequestAnalysis();
    }
  }

  const today = report ? todayReportDate(report.timezone) : null;
  const isCurrentRange = query.date === undefined
    || (report !== null && today !== null && report.date <= today && today <= report.endDate);
  const canGoForward = report !== null && today !== null && report.endDate < today;
  const nextDate = report && today ? (report.nextDate > today ? today : report.nextDate) : undefined;
  function shift(date: string | undefined) {
    if (date) onChange({ ...query, date });
  }

  return (
    <section className="reports-controls" aria-label="بازه گزارش">
      <div className="reports-toolbar-group">
        <div className="reports-toolbar flex flex-wrap items-center justify-between gap-2">
          <div className="reports-export-actions flex items-center gap-2" role="group" aria-label="خروجی گزارش">
            <Button className="reports-export" variant="secondary" disabled={!report || saving || aiLoading} title={aiReport ? "دانلود گزارش کامل" : "ابتدا تحلیل هوشمند تولید می‌شود و سپس فایل دانلود می‌شود"} onClick={savePdf}>
              {saving ? "در حال ساخت…" : "PDF"}
            </Button>
          </div>
          <div className="reports-date-controls flex items-center gap-2">
            <div className="reports-date flex items-center gap-2">
              <button type="button" aria-label="بازه قبل" onClick={() => shift(report?.previousDate)} disabled={!report}>
                <ChevronRight size={17} aria-hidden="true" />
              </button>
              <CalendarDays size={17} aria-hidden="true" />
              <span aria-live="polite">{report?.rangeLabel ?? (query.date ? formatReportDate(query.date) : "بازه جاری")}</span>
              <button
                type="button"
                aria-label="بازه بعد"
                onClick={() => shift(nextDate)}
                disabled={!canGoForward}
              >
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
            </div>
            <Button
              className="reports-today"
              variant="ready"
              onClick={() => {
                if (!isCurrentRange) onChange({ period: query.period });
              }}
            >
              <CalendarCheck size={17} aria-hidden="true" />
              امروز
            </Button>
          </div>
        </div>
        {failed && <p role="alert" className="text-fine text-feedback-error">ساخت فایل PDF ناموفق بود. دوباره تلاش کن.</p>}
      </div>
      <div className="reports-periods grid grid-cols-3 gap-2" role="group" aria-label="نوع گزارش">
        {periods.map(({ value, label }) => (
          <Button
            key={value}
            variant="secondary"
            className="reports-period"
            aria-pressed={query.period === value}
            onClick={() => {
              if (value !== query.period) onChange({ period: value, date: report?.date ?? query.date });
            }}
          >
            {label}
          </Button>
        ))}
      </div>
    </section>
  );
}
