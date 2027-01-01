import { BookOpen, CheckCircle2, Lightbulb, Sprout, Target, TriangleAlert } from "lucide-react";
import type { ReportHabit, ReportMode } from "../types";
import type { AIReportResponse } from "../services/aiReport.service";
import { formatNumber, formatPercent } from "../utils/reportFormat";
import { ReportProgress } from "./ReportProgress";

interface ReportHighlightsProps {
  habits: ReportHabit[];
  aiReport?: AIReportResponse["data"] | null;
  period: ReportMode;
}

const recommendationTitles: Record<ReportMode, string> = {
  daily: "پیشنهادهای فردا",
  weekly: "پیشنهادهای هفته آینده",
  monthly: "پیشنهادهای ماه آینده",
  custom: "پیشنهادهای بازه بعدی",
};

export function ReportHighlights({ habits, aiReport = null, period }: ReportHighlightsProps) {
  const top = habits
    .filter((habit) => habit.completed + habit.failed > 0)
    .sort((a, b) => b.successRate - a.successRate)
    .slice(0, 5);
  const successful = aiReport?.successful_habits ?? [];
  const struggling = aiReport?.struggling_habits ?? [];
  const analysis = aiReport?.overall_analysis;

  return (
    <div className="reports-ai-results">
      <section className="reports-ai-results-heading">
        <span className="reports-ai-icon"><Sprout size={20} aria-hidden="true" /></span>
        <div><h2>تحلیل هوشمند عادت‌های تو</h2><p>بررسی عادت‌های منتخب و پیشنهادهای متناسب با عملکرد این بازه</p></div>
      </section>

      <section className="reports-ai-habits-grid">
        <article className="reports-card reports-habit-group reports-success-group">
          <div className="reports-group-heading"><span className="reports-group-icon"><CheckCircle2 size={19} /></span><div><h3>عادت‌هایی که خوب پیش رفتند</h3><p>عادت‌هایی با عملکرد مناسب در این بازه</p></div></div>
          {successful.length ? <div className="reports-ai-habit-list">
            {successful.map((habit, index) => <article className="reports-ai-habit" key={`${habit.habit_id ?? habit.title}-${index}`}>
              <div className="reports-ai-habit-top"><div><strong>{habit.title}</strong><span>{habit.visibility === "personal" ? "عادت شخصی" : "عادت گروهی"}</span></div><b>{formatPercent(habit.completion_rate)}</b></div>
              <ReportProgress value={habit.completion_rate} label={`نرخ تکمیل ${habit.title}`} />
              {habit.analysis && <p>{habit.analysis}</p>}
              {habit.recommendation && <div className="reports-inline-tip"><Lightbulb size={16} /><span>{habit.recommendation}</span></div>}
            </article>)}
          </div> : <p className="reports-empty">در این بازه عادت موفقی برای نمایش انتخاب نشده است.</p>}
        </article>

        <article className="reports-card reports-habit-group reports-needs-group">
          <div className="reports-group-heading"><span className="reports-group-icon"><TriangleAlert size={19} /></span><div><h3>عادت‌هایی که نیاز به توجه دارند</h3><p>تحلیل وضعیت و پیشنهاد برای بهبود</p></div></div>
          {struggling.length ? <div className="reports-ai-habit-list">
            {struggling.map((habit, index) => <article className="reports-ai-habit" key={`${habit.habit_id ?? habit.title}-${index}`}>
              <div className="reports-ai-habit-top"><div><strong>{habit.title}</strong><span>{habit.visibility === "personal" ? "عادت شخصی" : "عادت گروهی"}</span></div><b>{formatPercent(habit.completion_rate)}</b></div>
              <ReportProgress value={habit.completion_rate} label={`نرخ تکمیل ${habit.title}`} />
              <div className="reports-insight-columns">
                <div><span className="reports-insight-label"><Target size={14} /> تحلیل وضعیت</span><p>{habit.cause_analysis || "علت از داده‌های موجود مشخص نیست."}</p></div>
                <div><span className="reports-insight-label"><Lightbulb size={14} /> پیشنهاد برای بهبود</span><p>{habit.improvement_recommendation || "برای این عادت یک اقدام کوچک و قابل‌اندازه‌گیری انتخاب کن."}</p></div>
              </div>
            </article>)}
          </div> : <p className="reports-empty">در این بازه عادت نیازمند بهبودی انتخاب نشده است.</p>}
        </article>
      </section>

      <section className="reports-ai-bottom-grid">
        <article className="reports-card reports-overall-analysis">
          <div className="reports-group-heading"><span className="reports-group-icon"><Sprout size={19} /></span><div><h3>تحلیل کلی و پیشنهادهای من</h3><p>جمع‌بندی عملکرد این بازه</p></div></div>
          {analysis?.summary && <p>{analysis.summary}</p>}
          {analysis?.general_recommendation && <div className="reports-general-tip"><Lightbulb size={17} /><p>{analysis.general_recommendation}</p></div>}
          {analysis?.action_items?.length ? <div className="reports-action-list"><h4>اقدام‌های پیشنهادی</h4><ul>{analysis.action_items.map((item, index) => <li key={index}>{item}</li>)}</ul></div> : null}
        </article>

        <article className="reports-card reports-next-steps">
          <div className="reports-group-heading"><span className="reports-group-icon"><BookOpen size={19} /></span><div><h3>{recommendationTitles[period]}</h3><p>قدم‌های کوچک و قابل اجرا</p></div></div>
          {analysis?.next_week_recommendations?.length ? <ol>{analysis.next_week_recommendations.map((item, index) => <li key={index}><span>{formatNumber(index + 1)}</span><p>{item}</p></li>)}</ol> : <p className="reports-empty">برای این بازه پیشنهاد مشخصی ثبت نشده است.</p>}
          <div className="reports-small-step">
            <strong>قدم کوچک بعدی</strong>
            <p>{analysis?.action_items?.[0] ?? analysis?.general_recommendation ?? "یک اقدام کوچک از پیشنهادهای بالا انتخاب کن و انجام آن را ثبت کن."}</p>
          </div>
        </article>
      </section>

      <section className="reports-card reports-ranking">
        <div className="reports-group-heading"><span className="reports-group-icon"><Sprout size={19} /></span><div><h3>عادت‌های پیشتاز</h3><p>رتبه‌بندی بر اساس نرخ موفقیت در این بازه</p></div></div>
        {top.length ? <ol className="reports-ranking-list">{top.map((habit, index) => <li key={habit.id}><span className="reports-rank-number">{formatNumber(index + 1)}</span><div className="reports-ranking-detail"><div><strong>{habit.title}</strong><b>{formatPercent(habit.successRate)}</b></div><ReportProgress value={habit.successRate} label={`نرخ موفقیت عادت ${habit.title}`} /></div></li>)}</ol> : <p className="reports-empty">هنوز داده‌ای برای رتبه‌بندی وجود ندارد.</p>}
      </section>
    </div>
  );
}
