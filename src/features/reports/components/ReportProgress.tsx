import { formatPercent } from "../utils/reportFormat";

export function ReportProgress({ value, label }: { value: number | null; label: string }) {
  if (value === null) return <span>—</span>;
  const safeValue = Math.max(0, Math.min(100, value));
  return (
    <div className="reports-progress">
      <span>{formatPercent(value)}</span>
      <div role="progressbar" aria-label={label} aria-valuenow={safeValue} aria-valuemin={0} aria-valuemax={100} className="reports-progress-track">
        <div style={{ width: `${safeValue}%` }} />
      </div>
    </div>
  );
}
