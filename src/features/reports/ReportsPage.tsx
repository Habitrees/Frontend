import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { ReportsHeader } from "./components/ReportsHeader";
import { ReportControls } from "./components/ReportControls";
import { ReportSummaryCards } from "./components/ReportSummaryCards";
import { ReportChart } from "./components/ReportChart";
import { ReportHabitTable } from "./components/ReportHabitTable";
import { ReportHighlights } from "./components/ReportHighlights";
import { useGrowthReport } from "./hooks/useGrowthReport";
import { useAIReport } from "./hooks/useAIReport";
import { supportsAIReportMode } from "./services/aiReport.service";
import type { ReportQuery } from "./types";
import "./reports.css";

export function ReportsPage() {
  const [query, setQuery] = useState<ReportQuery>(() => ({
    period: "daily",
  }));

  const { report, timezone, loading, error, reload } = useGrowthReport(query);
  const ai = useAIReport();
  const analysisAvailable = supportsAIReportMode(query.period);

  // مرجع بخش نتیجه تحلیل هوشمند برای اسکرول خودکار
  const aiResultRef = useRef<HTMLDivElement>(null);
  const aiLoadingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ai.loading) return;

    requestAnimationFrame(() => {
      aiLoadingRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }, [ai.loading]);

  // پس از دریافت موفق پاسخ AI، صفحه به ابتدای تحلیل اسکرول می‌شود.
  useEffect(() => {
    if (!ai.report || ai.loading) return;

    const frameId = requestAnimationFrame(() => {
      aiResultRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });

    return () => cancelAnimationFrame(frameId);
  }, [ai.report, ai.loading]);

  const handleQueryChange = (nextQuery: ReportQuery) => {
    if (ai.loading) return;

    ai.reset();
    setQuery(nextQuery);
  };

  return (
    <div className="reports-page" dir="rtl">
      <ReportsHeader />

      <main className="reports-main">
        <section className="reports-hero" aria-labelledby="reports-page-title">
          <div className="reports-hero-copy">
            <span className="reports-eyebrow">
              <Sparkles size={15} aria-hidden="true" />
              مسیر رشد تو
            </span>

            <h1 id="reports-page-title">گزارش رشد تو</h1>

            <p>
              نگاهی روشن به عادت‌هایی که ساختی و قدم‌هایی که می‌توانی بعدی
              برداری.
            </p>
          </div>

          <div className="reports-hero-decoration" aria-hidden="true">
            <span className="reports-leaf reports-leaf-one" />
            <span className="reports-leaf reports-leaf-two" />
            <span className="reports-leaf reports-leaf-three" />
          </div>
        </section>

        <ReportControls
          query={query}
          report={report}
          timezone={timezone}
          aiReport={ai.report}
          aiLoading={ai.loading}
          aiError={ai.error}
          analysisAvailable={analysisAvailable}
          onRequestAnalysis={() => report && analysisAvailable
            ? ai.generate(query.period === "custom" ? query : { ...query, date: report.date })
            : Promise.resolve(null)}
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
            {/* اطلاعات اصلی گزارش */}
            <ReportSummaryCards summary={report.summary} />

            <ReportChart key={`${report.startDate}:${report.endDate}`} report={report} />

            <ReportHabitTable key={`${report.startDate}:${report.endDate}`} report={report} />

            {/* بخش شروع تحلیل هوشمند */}
            <section
              className="reports-ai-launch"
              aria-labelledby="ai-report-title"
            >
              <div className="reports-ai-launch-copy">
                <span className="reports-ai-icon">
                  <Sparkles size={19} aria-hidden="true" />
                </span>

                <div>
                  <h2 id="ai-report-title">
                    تحلیل هوشمند {query.period === "daily" ? "روزانه" : "این بازه"}
                  </h2>

                  <p>
                    عادت‌های مهمت را بررسی کن و برای ادامه مسیر پیشنهادهای مشخص
                    بگیر.
                  </p>
                </div>
              </div>

              <Button
                className="reports-generate-button"
                variant="secondary"
                disabled={!analysisAvailable || ai.loading || loading}
                onClick={() =>
                  void ai.generate(query.period === "custom" ? query : { ...query, date: report.date })
                }
              >
                <Sparkles size={16} aria-hidden="true" />

                {ai.loading
                  ? "در حال تحلیل عادت‌ها…"
                  : ai.report
                    ? "تولید دوباره تحلیل"
                    : "تولید تحلیل هوشمند"}
              </Button>

              {!analysisAvailable && (
                <p className="text-caption text-login-muted">تحلیل هوشمند بازه دلخواه پس از اتصال سرویس فعال می‌شود. گزارش آماری و PDF در دسترس هستند.</p>
              )}

              {ai.error && (
                <p role="alert" className="reports-ai-error">
                  {ai.error}
                </p>
              )}
            </section>

            {/* انیمیشن زمان تولید گزارش */}
            {ai.loading && (
              <section
                ref={aiLoadingRef}
                className="reports-ai-loading reports-card"
                role="status"
                aria-live="polite"
              >
                <div className="reports-ai-loading-icon">
                  <LoaderCircle size={28} aria-hidden="true" />
                </div>

                <div className="reports-ai-loading-copy">
                  <h2>در حال آماده‌سازی تحلیل هوشمند</h2>

                  <p>
                    عملکرد عادت‌ها در حال بررسی است؛ این کار ممکن است چند لحظه
                    طول بکشد.
                  </p>

                  <div className="reports-ai-loading-track" aria-hidden="true">
                    <span />
                  </div>
                </div>
              </section>
            )}

            {/* نتیجه تحلیل هوشمند */}
            {ai.report && (
              <div
                ref={aiResultRef}
                className="reports-ai-result"
                aria-live="polite"
              >
                <ReportHighlights
                  habits={report.habits}
                  aiReport={ai.report}
                  period={query.period}
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
