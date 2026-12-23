import { CheckCircle2, ListChecks } from "lucide-react";
import type { ReportSummary } from "../types";
import { formatNumber, formatPercent } from "../utils/reportFormat";
import { ReportStreak } from "./ReportStreak";

export function ReportSummaryCards({ summary }: { summary: ReportSummary }) {
  return (
    <section className="reports-summary" aria-label="خلاصه عملکرد">
      <article className="reports-card reports-stat" aria-label="موفقیت این بازه">
        <div className="reports-stat-value reports-stat-green">
          <CheckCircle2 size={20} aria-hidden="true" />
          <strong>{formatPercent(summary.successRate)}</strong>
        </div>
        <p className="text-caption text-login-muted">موفقیت این بازه</p>
      </article>
      <article className="reports-card reports-stat" aria-label="روند فعلی">
        <div className="reports-stat-value">
          <ReportStreak value={summary.currentStreak} unit={summary.currentStreakUnit} />
        </div>
        <p className="text-caption text-login-muted">روند فعلی</p>
      </article>
      <article className="reports-card reports-stat" aria-label="بهترین روند">
        <div className="reports-stat-value">
          <ReportStreak value={summary.bestStreak} unit={summary.bestStreakUnit} />
        </div>
        <p className="text-caption text-login-muted">بهترین روند</p>
      </article>
      <article className="reports-card reports-stat" aria-label="عادت‌های فعال">
        <div className="reports-stat-value reports-stat-green">
          <ListChecks size={20} aria-hidden="true" />
          <strong>{formatNumber(summary.activeHabits)} عادت</strong>
        </div>
        <p className="text-caption text-login-muted">عادت‌های فعال</p>
      </article>
    </section>
  );
}
