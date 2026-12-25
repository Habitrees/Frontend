import { Sparkles } from "lucide-react";
import { Button } from "../../../shared/components/Button";
import type { ReportHabit } from "../types";
import type { AIReportResponse } from "../services/aiReport.service";
import { formatNumber } from "../utils/reportFormat";
import { ReportProgress } from "./ReportProgress";

interface ReportHighlightsProps {
  habits: ReportHabit[];
  aiReport?: AIReportResponse["data"] | null;
}

export function ReportHighlights({
  habits,
  aiReport = null,
}: ReportHighlightsProps) {
  const top = habits
    .filter((habit) => habit.completed + habit.failed > 0)
    .sort((a, b) => b.successRate - a.successRate)
    .slice(0, 5);

  const aiSummary = aiReport?.overall_analysis.summary;
  const aiAnalysis = aiReport?.weekly_progress.analysis;

  const nextAction =
    aiReport?.overall_analysis.action_items?.[0] ??
    aiReport?.overall_analysis.general_recommendation;

  return (
    <div className="reports-highlights">
      <div className="grid gap-4 min-w-0">
        {/* تحلیل هوشمند باغچه */}
        <section
          className="reports-card reports-ai"
          aria-labelledby="report-ai-title"
        >
          <h2 id="report-ai-title" className="flex items-center gap-2">
            <Sparkles size={20} aria-hidden="true" />
            تحلیل هوشمند باغچه تو
          </h2>

          {aiReport ? (
            <div className="grid gap-3">
              {aiSummary && <p className="font-semibold">{aiSummary}</p>}

              {aiAnalysis && <p>{aiAnalysis}</p>}
            </div>
          ) : (
            <p className="text-login-muted">
              با تولید گزارش هوشمند، تحلیل عملکرد عادت‌هایت در این قسمت نمایش
              داده می‌شود.
            </p>
          )}
        </section>

        {/* قدم کوچک بعدی */}
        <section className="reports-card" aria-labelledby="report-next-title">
          <h2 id="report-next-title">قدم کوچک بعدی</h2>

          {nextAction ? (
            <p>{nextAction}</p>
          ) : (
            <p className="text-login-muted">
              پس از تولید گزارش هوشمند، یک اقدام کوچک و متناسب با وضعیت
              عادت‌هایت اینجا نمایش داده می‌شود.
            </p>
          )}

          <div className="flex justify-end mt-4">
            <Button
              className="reports-reminder"
              variant="secondary"
              disabled
              title="اتصال تنظیم یادآور در آینده"
            >
              تنظیم یادآوری
            </Button>
          </div>

          <p className="text-fine text-login-muted">
            تنظیم یادآوری پس از اتصال سرویس فعال می‌شود.
          </p>
        </section>
      </div>

      {/* عادت‌های پیشتاز */}
      <section
        className="reports-card reports-ranking"
        aria-labelledby="report-top-title"
      >
        <h2 id="report-top-title">عادت‌های پیشتاز</h2>

        <p className="text-caption text-login-muted">
          رتبه‌بندی بر اساس نرخ موفقیت این بازه
        </p>

        {top.length === 0 ? (
          <p className="reports-empty">
            هنوز داده‌ای برای رتبه‌بندی وجود ندارد.
          </p>
        ) : (
          <ol className="grid gap-4">
            {top.map((habit, index) => (
              <li key={habit.id} className="flex items-start gap-3">
                <span className="reports-rank-number" aria-hidden="true">
                  {formatNumber(index + 1)}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words">{habit.title}</p>

                  <ReportProgress
                    value={habit.successRate}
                    label={`نرخ موفقیت عادت پیشتاز ${habit.title}`}
                  />
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
