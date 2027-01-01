import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ChevronUp, ListChecks, X } from "lucide-react";
import type { GrowthReport } from "../types";
import { formatNumber } from "../utils/reportFormat";
import { ReportProgress } from "./ReportProgress";
import { ReportStreak } from "./ReportStreak";
import { ReportHabitContinuity } from "./ReportHabitContinuity";

export function ReportHabitTable({ report }: { report: GrowthReport }) {
  const habits = report.habits;
  const [expanded, setExpanded] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const panelId = useId();
  const headingId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const selectedHabit = habits.find((habit) => habit.id === selectedId);

  useEffect(() => {
    if (selectedId !== null) headingRef.current?.focus();
  }, [selectedId]);

  function closeDetails() {
    setSelectedId(null);
    triggerRef.current?.focus();
  }
  const initialVisibleCount = 5;
  const visibleHabits = expanded ? habits : habits.slice(0, initialVisibleCount);
  const hasMore = habits.length > initialVisibleCount;

  return (
    <section className="reports-card" aria-labelledby="reports-habits-title">
      <div className="reports-section-heading">
        <h2 id="reports-habits-title">عملکرد هر عادت</h2>
        <span className="text-caption text-login-muted">{formatNumber(habits.length)} عادت در این بازه</span>
      </div>
      {habits.length > 0 && <p className="reports-habit-table-hint text-fine text-login-muted">برای دیدن زمان انجام و استمرار هر عادت، نام آن را انتخاب کن.</p>}
      {habits.length === 0 ? (
        <p className="reports-empty">در این بازه عادتی برای نمایش وجود ندارد.</p>
      ) : (
        <div className="reports-table-scroll" role="region" aria-label="جدول عملکرد عادت‌ها" tabIndex={0}>
          <table className="reports-table">
            <thead>
              <tr>
                <th scope="col">عادت</th>
                <th scope="col">نرخ موفقیت</th>
                <th scope="col">انجام / برنامه</th>
                <th scope="col" title="زنجیره فعلی تا امروز">زنجیره فعلی</th>
                <th scope="col" title="بهترین زنجیره در کل سابقه عادت">بهترین زنجیره</th>
              </tr>
            </thead>
            <tbody>
              {visibleHabits.map((habit) => (
                <tr key={habit.id} className={selectedId === habit.id ? "reports-habit-selected" : undefined}>
                  <th scope="row">
                    <button type="button" className="reports-habit-detail-trigger"
                      aria-label={`جزئیات ${habit.title}`} aria-expanded={selectedId === habit.id}
                      aria-controls={selectedId === habit.id ? panelId : undefined}
                      onClick={(event) => {
                        triggerRef.current = event.currentTarget;
                        if (selectedId === habit.id) closeDetails();
                        else setSelectedId(habit.id);
                      }}>
                      <ListChecks size={18} aria-hidden="true" />
                      <span>{habit.title}</span>
                      <ChevronDown size={16} aria-hidden="true" className="reports-habit-detail-chevron" />
                    </button>
                  </th>
                  <td><ReportProgress value={habit.successRate} label={`نرخ موفقیت ${habit.title}`} /></td>
                  <td>{formatNumber(habit.completed)} از {formatNumber(habit.planned)}</td>
                  <td><ReportStreak value={habit.currentStreak} unit={habit.streakUnit} /></td>
                  <td><ReportStreak value={habit.bestStreak} unit={habit.streakUnit} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {hasMore && (
        <button
          type="button"
          className="reports-show-more"
          aria-expanded={expanded}
          onClick={() => {
            if (expanded && selectedHabit && !habits.slice(0, initialVisibleCount).some((habit) => habit.id === selectedId)) setSelectedId(null);
            setExpanded((current) => !current);
          }}
        >
          {expanded ? (
            <>نمایش کمتر <ChevronUp size={17} aria-hidden="true" /></>
          ) : (
            <>نمایش {formatNumber(habits.length - initialVisibleCount)} عادت دیگر <ChevronDown size={17} aria-hidden="true" /></>
          )}
        </button>
      )}
      {selectedHabit && (
        <section id={panelId} className="reports-habit-detail-panel" aria-labelledby={headingId}>
          <div className="reports-habit-detail-heading">
            <h3 id={headingId} ref={headingRef} tabIndex={-1}>جزئیات {selectedHabit.title}</h3>
            <button type="button" className="reports-habit-detail-close" aria-label="بستن جزئیات عادت" onClick={closeDetails}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <ReportHabitContinuity key={selectedHabit.id} report={report} habit={selectedHabit} />
        </section>
      )}
    </section>
  );
}
