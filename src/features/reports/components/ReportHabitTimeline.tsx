import { useId, useState } from "react";
import { Check, Clock3, Minus, X, CircleDot } from "lucide-react";
import type { ReportChartPoint } from "../types";
import { formatReportDate } from "../utils/reportDate";
import { formatNumber } from "../utils/reportFormat";
import { jalaliMonthTitle } from "../../../shared/utils/jalaliDate";

type Status = "success" | "failure" | "pending" | "unscheduled" | "mixed";

const statuses = {
  success: { label: "انجام‌شده", icon: Check },
  failure: { label: "انجام‌نشده", icon: X },
  pending: { label: "در انتظار", icon: Clock3 },
  unscheduled: { label: "بدون برنامه", icon: Minus },
  mixed: { label: "وضعیت ترکیبی", icon: CircleDot },
};

function statusOf(point: ReportChartPoint): Status {
  const present = [point.completed, point.incomplete, point.pending].filter((count) => count > 0).length;
  if (present > 1) return "mixed";
  if (point.completed > 0) return "success";
  if (point.incomplete > 0) return "failure";
  return point.pending > 0 ? "pending" : "unscheduled";
}

function describe(point: ReportChartPoint): string {
  return `${point.label}، ${statuses[statusOf(point)].label}؛ ${formatNumber(point.completed)} انجام‌شده، ${formatNumber(point.incomplete)} انجام‌نشده، ${formatNumber(point.pending)} در انتظار`;
}

const yearFormatter = new Intl.NumberFormat("fa-IR", { useGrouping: false });

function monthTitle(key: string): string {
  const [year, month] = key.split("-").map(Number);
  return `${jalaliMonthTitle(year, month)} ${yearFormatter.format(year)}`;
}

export function ReportHabitTimeline({ points }: { points: ReportChartPoint[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const detailsId = useId();
  const months = new Map<string, (ReportChartPoint & { date: string })[]>();
  const dated = points.filter((point): point is ReportChartPoint & { date: string } => Boolean(point.date))
    .sort((a, b) => a.date.localeCompare(b.date));
  for (const point of dated) {
    const key = point.date.slice(0, 7);
    const month = months.get(key) ?? [];
    month.push(point);
    months.set(key, month);
  }

  if (dated.length === 0) return <p className="reports-empty">برای این بازه داده‌ای برای نمودار وجود ندارد.</p>;
  const hasMixed = dated.some((point) => statusOf(point) === "mixed");

  return (
    <>
      <div className="reports-timeline-legend">
        {(Object.keys(statuses) as Status[]).filter((status) => status !== "mixed" || hasMixed).map((status) => {
          const Icon = statuses[status].icon;
          return <span key={status}><i className="reports-timeline-key" data-status={status}><Icon size={13} aria-hidden="true" /></i>{statuses[status].label}</span>;
        })}
      </div>
      <div className="reports-timeline-months">
        {Array.from(months, ([key, month]) => {
          const activePoint = month.find((point) => point.key === selected);
          return (
            <section key={key} className="reports-timeline-month" aria-label={monthTitle(key)}>
              <h3>{monthTitle(key)}</h3>
              <ol className="reports-timeline-days">
                {month.map((point) => {
                  const status = statusOf(point);
                  const Icon = statuses[status].icon;
                  return (
                    <li key={point.key}>
                      <button type="button" className="reports-timeline-day" data-status={status}
                        aria-label={describe(point)} title={describe(point)}
                        aria-pressed={selected === point.key}
                        aria-controls={selected === point.key ? detailsId : undefined}
                        onClick={() => setSelected((current) => current === point.key ? null : point.key)}>
                        <span>{formatNumber(Number(point.date.slice(-2)))}</span>
                        <Icon size={15} aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ol>
              {activePoint && (
                <div id={detailsId} className="reports-timeline-detail" role="status">
                  <strong>{formatReportDate(activePoint.date)}</strong>
                  <span>{statuses[statusOf(activePoint)].label}</span>
                  <span>{formatNumber(activePoint.completed)} انجام‌شده · {formatNumber(activePoint.incomplete)} انجام‌نشده · {formatNumber(activePoint.pending)} در انتظار</span>
                </div>
              )}
            </section>
          );
        })}
      </div>
      <table className="sr-only">
        <caption>داده‌های نمودار عملکرد</caption>
        <thead><tr><th scope="col">تاریخ</th><th scope="col">وضعیت</th><th scope="col">انجام‌شده</th><th scope="col">انجام‌نشده</th><th scope="col">در انتظار</th></tr></thead>
        <tbody>{dated.map((point) => (
          <tr key={point.key}>
            <th scope="row">{point.label}</th><td>{statuses[statusOf(point)].label}</td>
            <td>{formatNumber(point.completed)}</td><td>{formatNumber(point.incomplete)}</td><td>{formatNumber(point.pending)}</td>
          </tr>
        ))}</tbody>
      </table>
    </>
  );
}
