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
import type { ReportQuery } from "./types";
import "./reports.css";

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
            <ReportHighlights habits={report.habits} />

            {query.period === "weekly" && (
              <section className="reports-card grid gap-4">
                <h2>گزارش هوشمند هفتگی</h2>

                <p className="text-caption text-login-muted">
                  تحلیل عملکرد عادت‌ها و دریافت پیشنهادهای هوشمند برای هفته
                  آینده.
                </p>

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
                  {ai.loading ? "در حال تحلیل عادت‌ها…" : "تولید گزارش هوشمند"}
                </Button>

                {ai.error && (
                  <p role="alert" className="text-feedback-error">
                    {ai.error}
                  </p>
                )}

                {ai.report && (
                  <div className="grid gap-4">
                    <div>
                      <h3>پیشرفت هفتگی</h3>
                      <p>{ai.report.weekly_progress.analysis}</p>
                    </div>

                    <div>
                      <h3>عادت‌های موفق</h3>

                      {ai.report.successful_habits.map((habit) => (
                        <div key={habit.habit_id} className="grid gap-2">
                          <strong>{habit.title}</strong>
                          <p>میزان موفقیت: {habit.completion_rate}٪</p>
                          <p>{habit.analysis}</p>
                          <p>{habit.recommendation}</p>
                        </div>
                      ))}
                    </div>

                    <div>
                      <h3>عادت‌های نیازمند بهبود</h3>

                      {ai.report.struggling_habits.map((habit) => (
                        <div key={habit.habit_id} className="grid gap-2">
                          <strong>{habit.title}</strong>
                          <p>میزان موفقیت: {habit.completion_rate}٪</p>
                          <p>{habit.cause_analysis}</p>
                          <p>{habit.improvement_recommendation}</p>
                        </div>
                      ))}
                    </div>

                    <div>
                      <h3>جمع‌بندی کلی</h3>
                      <p>{ai.report.overall_analysis.summary}</p>
                      <p>{ai.report.overall_analysis.general_recommendation}</p>
                    </div>

                    <div>
                      <h3>پیشنهادهای هفته آینده</h3>
                      <ul>
                        {ai.report.overall_analysis.action_items.map(
                          (item, index) => (
                            <li key={index}>{item}</li>
                          ),
                        )}
                      </ul>
                    </div>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
