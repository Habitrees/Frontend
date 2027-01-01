import { ListChecks } from "lucide-react";
import type { CSSProperties } from "react";
import type { ReportSummary } from "../types";
import { formatNumber, formatPercent } from "../utils/reportFormat";
import { ReportStreak } from "./ReportStreak";

export function ReportSummaryCards({ summary }: { summary: ReportSummary }) {
  const rate = Math.max(0, Math.min(100, summary.successRate ?? 0));
  const ringStyle = {
    "--report-progress": `${rate}%`,
  } as CSSProperties;

  return (
    <section className="reports-overview" aria-label="خلاصه عملکرد">
      <article className="reports-overview-main reports-card">
        <div className="reports-overview-copy">
          <h2>خلاصه عملکرد</h2>
          <p>در این بازه، {formatNumber(summary.successCount)} نوبت از {formatNumber(summary.dueCount)} نوبت برنامه‌ریزی‌شده انجام شده است.</p>
        </div>
        <div className="reports-progress-ring" style={ringStyle} role="img" aria-label={`نرخ موفقیت ${formatPercent(summary.successRate)}`}>
          <div><strong>{formatPercent(summary.successRate)}</strong><span>نرخ موفقیت</span></div>
        </div>
      </article>

      <div className="reports-overview-stats">
        <article className="reports-card reports-mini-stat">
          <span className="reports-mini-icon reports-mini-icon-sage"><ListChecks size={18} aria-hidden="true" /></span>
          <div><strong>{formatNumber(summary.activeHabits)}</strong><span>عادت فعال</span></div>
        </article>
        <article className="reports-card reports-mini-stat">
          <span className="reports-mini-icon reports-mini-icon-sage"><span aria-hidden="true">🔥</span></span>
          <div><strong><ReportStreak value={summary.currentStreak} unit={summary.currentStreakUnit} /></strong><span>زنجیره فعلی تا امروز</span></div>
        </article>
        <article className="reports-card reports-mini-stat">
          <span className="reports-mini-icon"><span aria-hidden="true">🏅</span></span>
          <div><strong><ReportStreak value={summary.bestStreak} unit={summary.bestStreakUnit} /></strong><span>بهترین زنجیره کل سابقه</span></div>
        </article>
      </div>
    </section>
  );
}
