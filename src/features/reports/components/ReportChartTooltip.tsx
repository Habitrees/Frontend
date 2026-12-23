import type { ReportChartPoint } from "../types";
import { formatNumber } from "../utils/reportFormat";
import type { ChartDayDetails } from "../hooks/useReportChartDetails";

interface ReportChartTooltipProps {
  point: ReportChartPoint;
  details: ChartDayDetails | null;
  left: number;
  id: string;
}

export function ReportChartTooltip({ point, details, left, id }: ReportChartTooltipProps) {
  const completed = details?.status === "ready" ? details.points.filter((habit) => habit.completed > 0) : [];
  const incomplete = details?.status === "ready" ? details.points.filter((habit) => habit.incomplete > 0) : [];
  const pending = details?.status === "ready" ? details.points.filter((habit) => habit.pending > 0) : [];
  const matches = details?.status === "ready"
    && completed.reduce((sum, habit) => sum + habit.completed, 0) === point.completed
    && incomplete.reduce((sum, habit) => sum + habit.incomplete, 0) === point.incomplete
    && pending.reduce((sum, habit) => sum + habit.pending, 0) === point.pending;

  return (
    <div id={id} role="tooltip" className="reports-chart-tooltip" style={{ left }}>
      <strong className="reports-tooltip-title">{point.label}</strong>
      <div className="reports-tooltip-row">
        <span><i className="reports-completed" aria-hidden="true" /> انجام‌شده</span>
        <strong>{formatNumber(point.completed)}</strong>
      </div>
      {matches && completed.length > 0 && (
        <ul className="reports-tooltip-names">
          {completed.map((habit) => <li key={habit.key}>{habit.label}</li>)}
        </ul>
      )}
      <div className="reports-tooltip-row">
        <span><i className="reports-incomplete" aria-hidden="true" /> انجام‌نشده</span>
        <strong>{formatNumber(point.incomplete)}</strong>
      </div>
      {matches && incomplete.length > 0 && (
        <ul className="reports-tooltip-names">
          {incomplete.map((habit) => <li key={habit.key}>{habit.label}</li>)}
        </ul>
      )}
      {point.pending > 0 && (
        <div className="reports-tooltip-row">
          <span>در انتظار</span><strong>{formatNumber(point.pending)}</strong>
        </div>
      )}
      {matches && pending.length > 0 && (
        <ul className="reports-tooltip-names">
          {pending.map((habit) => <li key={habit.key}>{habit.label}</li>)}
        </ul>
      )}
      {details?.status === "loading" && <p className="reports-tooltip-note" role="status">دریافت نام عادت‌ها…</p>}
      {details?.status === "error" && <p className="reports-tooltip-note">نام عادت‌های این روز در دسترس نیست.</p>}
      {details?.status === "ready" && !matches && <p className="reports-tooltip-note">اطلاعات روز تغییر کرده است؛ جزئیات با گزارش فعلی مطابقت ندارد.</p>}
    </div>
  );
}
