import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { ReportAxisHint } from "./ReportAxisHint";
import type { ReportChartPoint } from "../types";
import { formatReportDate } from "../utils/reportDate";
import { formatNumber, formatPercent } from "../utils/reportFormat";
import { buildReportTrend, reportDayStatus, type ReportTrendPoint } from "../utils/reportTrend";

function axisDate(value: string): string {
  const [, month, day] = value.split("-");
  return `${formatNumber(Number(day))}/${formatNumber(Number(month))}`;
}

function TrendTooltip({ point }: { point: ReportTrendPoint }) {
  return (
    <div className="reports-trend-tooltip" role="tooltip" dir="rtl">
      <strong>{formatReportDate(point.date)}</strong>
      <span>{reportDayStatus(point)}</span>
      <span>انجام‌شده: {formatNumber(point.completed)}</span>
      <span>انجام‌نشده: {formatNumber(point.incomplete)}</span>
      <span>در انتظار: {formatNumber(point.pending)}</span>
      <span>درصد انجام همان روز: {point.dayRate === null ? "—" : formatPercent(point.dayRate)}</span>
    </div>
  );
}

export function ReportHabitTrend({ points }: { points: ReportChartPoint[] }) {
  const data = buildReportTrend(points);
  const finalizedDays = data.filter((point) => point.dayRate !== null).length;
  const hasTrend = finalizedDays > 0;

  if (data.length === 0) return <p className="reports-empty">برای این بازه داده‌ای برای نمودار وجود ندارد.</p>;

  return (
    <>
      {hasTrend ? (
        <>
          <div className="reports-trend-plot" dir="ltr">
            <ReportAxisHint axis="vertical" label="محور عمودی: درصد انجام"
              description="درصد انجام همه عادت‌ها در هر روز؛ فقط نوبت‌های دارای نتیجه قطعی در محاسبه هستند." />
            <ResponsiveContainer width="100%" height={260} minWidth={0}>
              <LineChart data={data} margin={{ top: 12, right: 14, bottom: 6, left: 0 }} accessibilityLayer>
                <CartesianGrid stroke="var(--habits-border)" vertical={false} strokeDasharray="4 4" />
                <XAxis dataKey="date" tickFormatter={(value) => axisDate(String(value))} tick={{ fontSize: 11, fill: "var(--login-muted)" }}
                  minTickGap={22} interval="preserveStartEnd" tickLine={false} axisLine={{ stroke: "var(--habits-border)" }} />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} width={42}
                  tickFormatter={(value) => formatPercent(Number(value))} tick={{ fontSize: 11, fill: "var(--login-muted)" }} tickLine={false} axisLine={false} />
                <Tooltip filterNull={false} content={({ active, payload }) => {
                  const point = payload?.[0]?.payload as ReportTrendPoint | undefined;
                  return active && point ? <TrendTooltip point={point} /> : null;
                }} />
                <Line type="monotone" dataKey="dayRate" name="درصد انجام همان روز" stroke="var(--sage-dark)"
                  strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
                  dot={{ r: data.length > 90 ? 1.5 : 3.5, fill: "var(--sage-dark)", stroke: "var(--input-surface)", strokeWidth: 1 }}
                  activeDot={{ r: 4 }} connectNulls={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
            <ReportAxisHint axis="horizontal" label="محور افقی: تاریخ روزها"
              description="تاریخ شمسی روزهای بازه انتخابی، از قدیمی‌ترین روز در سمت چپ تا جدیدترین روز در سمت راست." />
          </div>
          <p className="text-fine text-login-muted">
            هر نقطه درصد انجام همان روز است. روزهای بدون نتیجه قطعی، نقطه ندارند.
          </p>
        </>
      ) : (
        <p className="reports-empty">در این بازه هنوز نوبتی با نتیجه قطعی ثبت نشده است.</p>
      )}
      <details className="reports-trend-details">
        <summary>جزئیات روزها</summary>
        <div className="reports-trend-table-scroll" role="region" aria-label="جزئیات روزانه روند" tabIndex={0}>
          <table className="reports-trend-table">
            <caption className="sr-only">داده‌های نمودار عملکرد</caption>
            <thead><tr><th scope="col">تاریخ</th><th scope="col">وضعیت</th><th scope="col">انجام‌شده</th><th scope="col">انجام‌نشده</th><th scope="col">در انتظار</th><th scope="col">نرخ روز</th></tr></thead>
            <tbody>{data.map((point) => (
              <tr key={point.key}>
                <th scope="row">{formatReportDate(point.date)}</th><td>{reportDayStatus(point)}</td>
                <td>{formatNumber(point.completed)}</td><td>{formatNumber(point.incomplete)}</td><td>{formatNumber(point.pending)}</td>
                <td>{point.dayRate === null ? "—" : formatPercent(point.dayRate)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </details>
    </>
  );
}
