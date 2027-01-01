import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "../../../shared/components/Button";
import { useGrowthReport } from "../hooks/useGrowthReport";
import type { GrowthReport, ReportChartPoint, ReportHabit, ReportQuery } from "../types";
import { formatReportDate } from "../utils/reportDate";
import { formatNumber } from "../utils/reportFormat";
import { buildHabitContinuity, habitStatusLevels, reportDayStatus, type HabitContinuityPoint } from "../utils/reportTrend";
import { ReportAxisHint } from "./ReportAxisHint";

const statuses = [
  { key: "successful", label: "انجام‌شده", color: "var(--sage-dark)", level: habitStatusLevels.successful },
  { key: "waiting", label: "در انتظار", color: "var(--login-muted)", level: habitStatusLevels.waiting },
  { key: "unsuccessful", label: "انجام‌نشده", color: "var(--brand)", level: habitStatusLevels.unsuccessful },
] as const;

function axisDate(date: string) {
  const [, month, day] = date.split("-");
  return `${formatNumber(Number(day))}/${formatNumber(Number(month))}`;
}

function ContinuityTooltip({ point }: { point: HabitContinuityPoint }) {
  return (
    <div className="reports-trend-tooltip" dir="rtl" role="tooltip">
      <strong>{formatReportDate(point.date)}</strong>
      <span>{reportDayStatus(point)}</span>
    </div>
  );
}

function ContinuityPlot({ points }: { points: ReportChartPoint[] }) {
  const data = buildHabitContinuity(points);
  const hasPlanned = data.some((point) => point.completed + point.incomplete + point.pending > 0);

  if (!hasPlanned) return <p className="reports-empty">در این بازه نوبتی برای این عادت برنامه‌ریزی نشده است.</p>;

  return (
    <>
      <div className="reports-continuity-plot" dir="ltr">
        <ReportAxisHint axis="vertical" label="محور عمودی: وضعیت عادت"
          description="نقطه‌ها نشان می‌دهند عادت انجام شده، انجام نشده یا هنوز در انتظار است." />
        <ResponsiveContainer width="100%" height={220} minWidth={0}>
          <LineChart data={data} margin={{ top: 12, right: 12, bottom: 6, left: 0 }} accessibilityLayer>
            <CartesianGrid horizontal vertical={false} stroke="var(--habits-border)" strokeDasharray="4 4" />
            <XAxis dataKey="date" tickFormatter={(value) => axisDate(String(value))}
              tick={{ fontSize: 11, fill: "var(--login-muted)" }} interval="preserveStartEnd" minTickGap={16} tickLine={false} />
            <YAxis domain={[-0.25, 2.25]} ticks={[0, 1, 2]} width={76}
              tickFormatter={(value) => statuses.find((status) => status.level === value)?.label ?? ""}
              tick={{ fontSize: 10, fill: "var(--login-muted)" }} tickLine={false} axisLine={false} />
            <Tooltip filterNull={false} content={({ active, payload }) => {
              const point = payload?.[0]?.payload as HabitContinuityPoint | undefined;
              return active && point ? <ContinuityTooltip point={point} /> : null;
            }} />
            <Line type="linear" dataKey="continuity" stroke="var(--sage-dark)" strokeWidth={2.5}
              dot={false} activeDot={false} connectNulls={false} isAnimationActive={false} />
            {statuses.map(({ key, label, color }) => (
              <Line key={key} dataKey={key} name={label} stroke={color} strokeWidth={0}
                dot={{ r: data.length > 90 ? 2 : 4, fill: color, strokeWidth: 0 }} activeDot={{ r: 5, fill: color }}
                connectNulls={false} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
        <ReportAxisHint axis="horizontal" label="محور افقی: تاریخ روزها"
          description="روزهای بازه انتخابی از قدیمی‌تر به جدیدتر؛ روزهای بدون برنامه نقطه ندارند." />
      </div>
      <p className="text-fine text-login-muted">خط سبز نوبت‌های موفق پشت‌سرهم را وصل می‌کند. ناموفق یا در انتظار، خط را قطع می‌کند؛ روز بدون برنامه نه.</p>
      <details className="reports-trend-details">
        <summary>وضعیت روزها</summary>
        <div className="reports-trend-table-scroll" role="region" aria-label="وضعیت روزانه عادت" tabIndex={0}>
          <table className="reports-continuity-table">
            <caption className="sr-only">وضعیت عادت در تاریخ‌های بازه</caption>
            <thead><tr><th scope="col">تاریخ</th><th scope="col">وضعیت</th></tr></thead>
            <tbody>{data.map((point) => <tr key={point.key}><th scope="row">{formatReportDate(point.date)}</th><td>{reportDayStatus(point)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </>
  );
}

export function ReportHabitContinuity({ report, habit }: { report: GrowthReport; habit: ReportHabit }) {
  const singleDay = report.startDate === report.endDate;
  const habitId = Number(habit.id);
  const query: ReportQuery | null = singleDay ? null
    : { period: "custom", start_date: report.startDate, end_date: report.endDate, habit_id: habitId };
  const filtered = useGrowthReport(query);

  if (singleDay) {
    const status = reportDayStatus({ key: habit.id, label: habit.title, completed: habit.completed, incomplete: habit.failed, pending: habit.pending });
    return <p className="reports-habit-day-status">{formatReportDate(report.date)} · <strong>{status}</strong></p>;
  }
  if (filtered.loading) return <p role="status" className="reports-empty">در حال دریافت جزئیات عادت…</p>;
  if (filtered.error) return (
    <div className="reports-chart-error">
      <p role="alert" className="reports-range-error">{filtered.error}</p>
      <Button variant="secondary" onClick={filtered.reload}>تلاش دوباره نمودار</Button>
    </div>
  );
  if (!filtered.report) return null;
  return <ContinuityPlot points={filtered.report.chart} />;
}
