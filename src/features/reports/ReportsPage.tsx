import { useState } from "react";
import { Button } from "../../shared/components/Button";
import { ReportsHeader } from "./components/ReportsHeader";
import { ReportControls } from "./components/ReportControls";
import { ReportSummaryCards } from "./components/ReportSummaryCards";
import { ReportChart } from "./components/ReportChart";
import { ReportHabitTable } from "./components/ReportHabitTable";
import { ReportHighlights } from "./components/ReportHighlights";
import { useGrowthReport } from "./hooks/useGrowthReport";
import { useAIReport } from "./hooks/useAIReport";
import type { ReportPeriod, ReportQuery } from "./types";
import "./reports.css";

const recommendationTitles: Record<ReportPeriod, string> = {
  daily: "پیشنهادهای فردا",
  weekly: "پیشنهادهای هفته آینده",
  monthly: "پیشنهادهای ماه آینده",
};

const periodLabels: Record<ReportPeriod, string> = {
  daily: "روزانه",
  weekly: "هفتگی",
  monthly: "ماهانه",
};

export function ReportsPage() {
  const [query, setQuery] = useState<ReportQuery>(() => ({
    period: "weekly",
  }));

  const { report, loading, error, reload } = useGrowthReport(query);

  const ai = useAIReport();

  const handleQueryChange = (nextQuery: ReportQuery) => {
    if (ai.loading) return;

    ai.reset();
    setQuery(nextQuery);
  };

  return (
    <div className="reports-page" dir="rtl">
      <ReportsHeader />

      <main className="reports-main">
        <div className="grid gap-2">
          <h1>گزارش رشد تو</h1>
          <p className="text-caption text-login-muted">
            قدم‌های کوچک تو، هر روز فرصت بیشتری برای رشد می‌سازند.
          </p>
        </div>

        <ReportControls
          query={query}
          report={report}
          onChange={handleQueryChange}
        />

        {loading && (
          <p role="status" className="reports-card text-center">
            در حال دریافت گزارش…
          </p>
        )}

        {error && (
          <div className="reports-card grid gap-4">
            <p role="alert" className="text-feedback-error">
              {error}
            </p>

            <Button variant="secondary" className="max-w-40" onClick={reload}>
              تلاش دوباره
            </Button>
          </div>
        )}

        {report && (
          <>
            <ReportSummaryCards summary={report.summary} />

            <ReportChart
              points={report.chart}
              summary={report.summary}
              period={query.period}
            />

            <ReportHabitTable habits={report.habits} />

            <ReportHighlights habits={report.habits} aiReport={ai.report} />

            <section
              className="reports-card grid gap-4"
              aria-labelledby="ai-report-title"
            >
              <div className="grid gap-2">
                <h2 id="ai-report-title">
                  گزارش هوشمند {periodLabels[query.period]}
                </h2>

                <p className="text-caption text-login-muted">
                  تحلیل عادت‌های منتخب و دریافت پیشنهادهای متناسب با بازه گزارش.
                </p>
              </div>

              <Button
                variant="secondary"
                className="max-w-60"
                disabled={ai.loading || loading}
                onClick={() =>
                  ai.generate({
                    ...query,
                    date: report.date,
                  })
                }
              >
                {ai.loading
                  ? "در حال تحلیل عادت‌ها…"
                  : ai.report
                    ? "تولید مجدد گزارش هوشمند"
                    : "تولید گزارش هوشمند"}
              </Button>

              {ai.error && (
                <p role="alert" className="text-feedback-error">
                  {ai.error}
                </p>
              )}

              {ai.report && (
                <div className="grid gap-5">
                  <div className="grid gap-2">
                    <h3>تحلیل پیشرفت</h3>

                    <p>{ai.report.weekly_progress.analysis}</p>

                    <p className="text-caption text-login-muted">
                      نرخ تکمیل: {ai.report.weekly_progress.completion_rate}٪
                    </p>
                  </div>

                  {ai.report.successful_habits.length > 0 && (
                    <div className="grid gap-3">
                      <h3>عادت‌های موفق</h3>

                      {ai.report.successful_habits.map((habit, index) => (
                        <article
                          key={`${habit.habit_id}-${index}`}
                          className="reports-card grid gap-2"
                        >
                          <strong>{habit.title}</strong>

                          <span className="text-caption text-login-muted">
                            {habit.visibility === "personal"
                              ? "عادت شخصی"
                              : "عادت گروهی"}
                            {" · "}
                            نرخ موفقیت: {habit.completion_rate}٪
                          </span>

                          <p>{habit.analysis}</p>

                          <p>{habit.recommendation}</p>
                        </article>
                      ))}
                    </div>
                  )}

                  {ai.report.struggling_habits.length > 0 && (
                    <div className="grid gap-3">
                      <h3>عادت‌های نیازمند بهبود</h3>

                      {ai.report.struggling_habits.map((habit, index) => (
                        <article
                          key={`${habit.habit_id}-${index}`}
                          className="reports-card grid gap-2"
                        >
                          <strong>{habit.title}</strong>

                          <span className="text-caption text-login-muted">
                            {habit.visibility === "personal"
                              ? "عادت شخصی"
                              : "عادت گروهی"}
                            {" · "}
                            نرخ موفقیت: {habit.completion_rate}٪
                          </span>

                          <p>{habit.cause_analysis}</p>

                          <p>{habit.improvement_recommendation}</p>
                        </article>
                      ))}
                    </div>
                  )}

                  <div className="grid gap-2">
                    <h3>جمع‌بندی کلی</h3>

                    <p>{ai.report.overall_analysis.summary}</p>

                    <p>{ai.report.overall_analysis.general_recommendation}</p>
                  </div>

                  {ai.report.overall_analysis.action_items.length > 0 && (
                    <div className="grid gap-2">
                      <h3>اقدام‌های پیشنهادی</h3>

                      <ul className="list-disc pr-5 grid gap-2">
                        {ai.report.overall_analysis.action_items.map(
                          (item, index) => (
                            <li key={index}>{item}</li>
                          ),
                        )}
                      </ul>
                    </div>
                  )}

                  {ai.report.overall_analysis.next_week_recommendations.length >
                    0 && (
                    <div className="grid gap-2">
                      <h3>{recommendationTitles[query.period]}</h3>

                      <ul className="list-disc pr-5 grid gap-2">
                        {ai.report.overall_analysis.next_week_recommendations.map(
                          (item, index) => (
                            <li key={index}>{item}</li>
                          ),
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
