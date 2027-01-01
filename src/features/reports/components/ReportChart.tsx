import { useId, useRef, useState } from "react";
import type { GrowthReport, ReportChartPoint } from "../types";
import { formatNumber } from "../utils/reportFormat";
import { ReportAxisHint } from "./ReportAxisHint";
import { ReportChartTooltip } from "./ReportChartTooltip";
import { ReportHabitTrend } from "./ReportHabitTrend";

const series = [
  { key: "completed", label: "انجام‌شده", className: "reports-completed" },
  { key: "incomplete", label: "انجام‌نشده", className: "reports-incomplete" },
  { key: "pending", label: "در انتظار", className: "reports-pending" },
] as const;

type Status = typeof series[number]["key"];

type Counts = Record<Status, number>;

function DailyChart({ counts, points }: { counts: Counts; points: ReportChartPoint[] }) {
  const [active, setActive] = useState<{ key: Status; left: number } | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const max = Math.max(1, ...Object.values(counts));
  const step = Math.max(1, Math.ceil(max / 4));
  const scale = step * 4;
  const activeSeries = series.find((item) => item.key === active?.key);

  function show(key: Status, trigger: HTMLButtonElement) {
    const plot = plotRef.current?.getBoundingClientRect();
    if (!plot) return;
    const bar = trigger.getBoundingClientRect();
    const tooltipWidth = Math.min(220, plot.width - 16);
    setActive({ key, left: Math.max(8, Math.min(bar.left + bar.width / 2 - plot.left - tooltipWidth / 2, plot.width - tooltipWidth - 8)) });
  }

  return (
    <>
      <ReportAxisHint axis="vertical" label="محور عمودی: تعداد نوبت‌ها"
        description="تعداد نوبت‌های هر وضعیت در روز انتخابی؛ عددها تعداد هستند، نه درصد." />
      <div ref={plotRef} className="reports-chart-interactive reports-daily-chart" onMouseLeave={() => setActive(null)}
        onKeyDown={(event) => { if (event.key === "Escape") setActive(null); }}>
        <div className="reports-axis" aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => <span key={index}>{formatNumber(scale - step * index)}</span>)}
        </div>
        <div className="reports-daily-bars">
          {series.map(({ key, label, className }) => (
            <button key={key} type="button" className="reports-bar-group" aria-label={`${label}، ${formatNumber(counts[key])} نوبت`}
              aria-describedby={active?.key === key ? tooltipId : undefined}
              onMouseEnter={(event) => show(key, event.currentTarget)} onFocus={(event) => show(key, event.currentTarget)}
              onClick={(event) => show(key, event.currentTarget)} onBlur={() => setActive(null)}>
              <span className="reports-bar-pair" aria-hidden="true">
                <span className={`reports-bar ${className}`} style={{ height: `${counts[key] / scale * 100}%` }}>
                  <span>{formatNumber(counts[key])}</span>
                </span>
              </span>
              <span className="reports-bar-label">{label}</span>
            </button>
          ))}
        </div>
        {active && activeSeries && <ReportChartTooltip id={tooltipId} label={activeSeries.label} count={counts[active.key]}
          points={points} status={active.key} left={active.left} />}
      </div>
      <ReportAxisHint axis="horizontal" label="محور افقی: وضعیت نوبت‌ها"
        description="سه وضعیت نوبت‌ها در روز انتخابی: انجام‌شده، انجام‌نشده و در انتظار." />
      <table className="sr-only">
        <caption>داده‌های نمودار عملکرد</caption>
        <thead><tr><th scope="col">وضعیت</th><th scope="col">تعداد نوبت</th></tr></thead>
        <tbody>{series.map(({ key, label }) => <tr key={key}><th scope="row">{label}</th><td>{formatNumber(counts[key])}</td></tr>)}</tbody>
      </table>
    </>
  );
}

export function ReportChart({ report }: { report: GrowthReport }) {
  const singleDay = report.startDate === report.endDate;
  const counts = { completed: report.summary.successCount, incomplete: report.summary.failureCount, pending: report.summary.pendingCount };
  const empty = singleDay ? report.summary.dueCount === 0 : report.habits.length === 0;

  return (
    <section className="reports-card reports-chart" aria-labelledby="report-chart-title">
      <div className="reports-chart-heading">
        <div className="reports-chart-heading-copy">
          <h2 id="report-chart-title">{singleDay ? "وضعیت نوبت‌های روز انتخابی" : "روند پایبندی عادت‌ها"}</h2>
          <p className="text-caption text-login-muted">{singleDay
            ? "تعداد نوبت‌های هر وضعیت در روز انتخابی"
            : "در هر روز چه درصدی از عادت‌ها انجام شده‌اند؟"}</p>
        </div>
      </div>
      {empty ? <p className="reports-empty">برای این بازه داده‌ای برای نمودار وجود ندارد.</p>
        : singleDay ? <DailyChart counts={counts} points={report.chart} />
        : <ReportHabitTrend points={report.chart} />}
    </section>
  );
}
