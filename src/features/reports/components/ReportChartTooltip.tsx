import type { ReportChartPoint } from "../types";
import { formatNumber } from "../utils/reportFormat";

interface ReportChartTooltipProps {
  id: string;
  label: string;
  count: number;
  points: ReportChartPoint[];
  status: "completed" | "incomplete" | "pending";
  left: number;
}

/** Day-level counts and names are already in the daily response. */
export function ReportChartTooltip({ id, label, count, points, status, left }: ReportChartTooltipProps) {
  const habits = points.filter((point) => point[status] > 0);
  return (
    <div id={id} role="tooltip" className="reports-chart-tooltip" style={{ left }}>
      <div className="reports-tooltip-row">
        <strong className="reports-tooltip-title">{label}</strong>
        <strong>{formatNumber(count)}</strong>
      </div>
      {habits.length > 0 ? (
        <ul className="reports-tooltip-names">
          {habits.map((habit) => <li key={habit.key}>{habit.label}{habit[status] > 1 ? ` (${formatNumber(habit[status])})` : ""}</li>)}
        </ul>
      ) : <p className="reports-tooltip-note">نوبتی در این وضعیت وجود ندارد.</p>}
    </div>
  );
}
