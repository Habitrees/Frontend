import { CheckCircle2, ListChecks } from "lucide-react";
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
          <span className="reports-overview-kicker"><CheckCircle2 size={16} aria-hidden="true" /> وضعیت پیشرفت این بازه</span>
          <h2>قدم‌های تو نتیجه داده‌اند</h2>
          <p>در این بازه، {formatNumber(summary.successCount)} نوبت از {formatNumber(summary.dueCount)} نوبت انجام شده است.</p>
        </div>
        <div className="reports-progress-ring" style={ringStyle} role="img" aria-label={`نرخ موفقیت ${formatPercent(summary.successRate)}`}>
          <div><strong>{formatPercent(summary.successRate)}</strong><span>نرخ تکمیل</span></div>
        </div>
      </article>

      <div className="reports-overview-stats">
        <article className="reports-card reports-mini-stat">
          <span className="reports-mini-icon"><CheckCircle2 size={18} aria-hidden="true" /></span>
          <div><strong>{formatNumber(summary.successCount)}</strong><span>نوبت انجام‌شده</span></div>
        </article>
        <article className="reports-card reports-mini-stat">
          <span className="reports-mini-icon reports-mini-icon-sage"><ListChecks size={18} aria-hidden="true" /></span>
          <div><strong>{formatNumber(summary.activeHabits)}</strong><span>عادت فعال</span></div>
        </article>
        <article className="reports-card reports-mini-stat">
          <span className="reports-mini-icon reports-mini-icon-sage"><span aria-hidden="true">🔥</span></span>
          <div><strong><ReportStreak value={summary.currentStreak} unit={summary.currentStreakUnit} /></strong><span>زنجیره فعلی</span></div>
        </article>
        <article className="reports-card reports-mini-stat">
          <span className="reports-mini-icon"><span aria-hidden="true">🏅</span></span>
          <div><strong><ReportStreak value={summary.bestStreak} unit={summary.bestStreakUnit} /></strong><span>بهترین زنجیره</span></div>
        </article>
      </div>
    </section>
  );
}
