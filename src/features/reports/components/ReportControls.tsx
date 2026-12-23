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
  query: ReportQuery;
  report: GrowthReport | null;
  onChange: (next: ReportQuery) => void;
}

export function ReportControls({ query, report, onChange }: ReportControlsProps) {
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
            <Button className="reports-export" variant="secondary" disabled title="هنوز API خروجی PDF در دسترس نیست">PDF</Button>
            <Button className="reports-export" variant="secondary" disabled title="هنوز API خروجی CSV در دسترس نیست">CSV</Button>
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
        <p className="text-fine text-login-muted text-start">خروجی PDF و CSV پس از اتصال سرویس فعال می‌شود.</p>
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
