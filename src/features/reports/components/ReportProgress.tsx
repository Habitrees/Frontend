import { formatPercent } from "../utils/reportFormat";

export function ReportProgress({ value, label }: { value: number | null; label: string }) {
  if (value === null) return <span>—</span>;
  return (
    <div className="reports-progress">
      <span>{formatPercent(value)}</span>
      <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="reports-progress-track">
        <div style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
