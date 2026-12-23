import { useId, useRef, useState } from "react";
import type { ReportChartPoint, ReportPeriod, ReportSummary } from "../types";
import { formatNumber } from "../utils/reportFormat";
import { ReportChartTooltip } from "./ReportChartTooltip";
import { useReportChartDetails } from "../hooks/useReportChartDetails";

interface ReportChartProps {
  points: ReportChartPoint[];
  summary: ReportSummary;
  period: ReportPeriod;
}

interface ActivePoint {
  key: string;
  left: number;
}

export function ReportChart({ points, summary, period }: ReportChartProps) {
  const maxValue = Math.max(1, ...points.flatMap(({ completed, incomplete }) => [completed, incomplete]));
  const step = Math.max(1, Math.ceil(maxValue / 5));
  const scale = step * 5;
  const [active, setActive] = useState<ActivePoint | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const activePoint = points.find((point) => point.key === active?.key);
  const details = useReportChartDetails(period, activePoint);

  function showPoint(key: string, trigger: HTMLButtonElement) {
    const plot = plotRef.current?.getBoundingClientRect();
    if (!plot) return;
    const column = trigger.getBoundingClientRect();
    const tooltipWidth = Math.min(220, plot.width - 16);
    const center = column.left + column.width / 2 - plot.left;
    const left = Math.max(8, Math.min(center - tooltipWidth / 2, plot.width - tooltipWidth - 8));
    setActive({ key, left });
  }

  return (
    <section className="reports-card reports-chart" aria-labelledby="report-chart-title">
      <div className="reports-section-heading">
        <h2 id="report-chart-title">روند عملکرد عادت‌ها</h2>
        <span className="text-caption text-login-muted">{formatNumber(summary.successCount)} از {formatNumber(summary.dueCount)} نوبت</span>
      </div>
      <div className="reports-legend">
        <span><i className="reports-completed" aria-hidden="true" /> انجام‌شده</span>
        <span><i className="reports-incomplete" aria-hidden="true" /> انجام‌نشده</span>
      </div>
      {points.length === 0 ? (
        <p className="reports-empty">برای این بازه داده‌ای برای نمودار وجود ندارد.</p>
      ) : (
        <>
          <div
            className="reports-chart-interactive"
            ref={plotRef}
            onMouseLeave={() => setActive(null)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setActive(null);
            }}
          >
            <div className="reports-chart-scroll" role="region" aria-label="نمودار میله‌ای عملکرد" tabIndex={0} onScroll={() => setActive(null)}>
              <div className="reports-plot">
                <div className="reports-axis" aria-hidden="true">
                  {Array.from({ length: 6 }, (_, index) => <span key={index}>{formatNumber(scale - step * index)}</span>)}
                </div>
                <div className="reports-bars" style={{ gridTemplateColumns: `repeat(${points.length}, minmax(52px, 1fr))` }}>
                  {points.map((point) => (
                    <button
                      type="button"
                      className="reports-bar-group"
                      key={point.key}
                      aria-label={point.label}
                      aria-describedby={active?.key === point.key ? tooltipId : undefined}
                      onMouseEnter={(event) => showPoint(point.key, event.currentTarget)}
                      onFocus={(event) => showPoint(point.key, event.currentTarget)}
                      onBlur={() => setActive(null)}
                      onClick={(event) => showPoint(point.key, event.currentTarget)}
                    >
                      <span className="reports-bar-pair" aria-hidden="true">
                        <span className="reports-bar reports-completed" style={{ height: `${point.completed / scale * 100}%` }}>
                          {point.completed > 0 && <span>{formatNumber(point.completed)}</span>}
                        </span>
                        <span className="reports-bar reports-incomplete" style={{ height: `${point.incomplete / scale * 100}%` }}>
                          {point.incomplete > 0 && <span>{formatNumber(point.incomplete)}</span>}
                        </span>
                      </span>
                      <span className="reports-bar-label">{point.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {active && activePoint && (
              <ReportChartTooltip id={tooltipId} point={activePoint} details={details} left={active.left} />
            )}
          </div>
          <table className="sr-only">
            <caption>داده‌های نمودار عملکرد</caption>
            <thead><tr><th scope="col">زمان</th><th scope="col">انجام‌شده</th><th scope="col">انجام‌نشده</th><th scope="col">در انتظار</th></tr></thead>
            <tbody>{points.map((point) => (
              <tr key={point.key}>
                <th scope="row">{point.label}</th>
                <td>{formatNumber(point.completed)}</td>
                <td>{formatNumber(point.incomplete)}</td>
                <td>{formatNumber(point.pending)}</td>
              </tr>
            ))}</tbody>
          </table>
        </>
      )}
      <p className="mt-4 text-fine text-login-muted">
        {formatNumber(summary.pendingCount)} نوبت در انتظار؛ نوبت‌های در انتظار در نرخ موفقیت و ستون انجام‌نشده لحاظ نشده‌اند.
      </p>
    </section>
  );
}
