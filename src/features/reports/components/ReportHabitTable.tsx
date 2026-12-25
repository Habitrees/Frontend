import { useState } from "react";
import { ChevronDown, ChevronUp, ListChecks } from "lucide-react";
import type { ReportHabit } from "../types";
import { formatNumber } from "../utils/reportFormat";
import { ReportProgress } from "./ReportProgress";
import { ReportStreak } from "./ReportStreak";

export function ReportHabitTable({ habits }: { habits: ReportHabit[] }) {
  const [expanded, setExpanded] = useState(false);
  const initialVisibleCount = 5;
  const visibleHabits = expanded ? habits : habits.slice(0, initialVisibleCount);
  const hasMore = habits.length > initialVisibleCount;

  return (
    <section className="reports-card" aria-labelledby="reports-habits-title">
      <div className="reports-section-heading">
        <h2 id="reports-habits-title">عملکرد هر عادت</h2>
        <span className="text-caption text-login-muted">{formatNumber(habits.length)} عادت در این بازه</span>
      </div>
      {habits.length === 0 ? (
        <p className="reports-empty">در این بازه عادتی برای نمایش وجود ندارد.</p>
      ) : (
        <div className="reports-table-scroll" role="region" aria-label="جدول عملکرد عادت‌ها" tabIndex={0}>
          <table className="reports-table">
            <thead>
              <tr>
                <th scope="col">عادت</th>
                <th scope="col">نرخ موفقیت</th>
                <th scope="col">انجام / هدف</th>
                <th scope="col">روند فعلی</th>
                <th scope="col">بهترین روند</th>
              </tr>
            </thead>
            <tbody>
              {visibleHabits.map((habit) => (
                <tr key={habit.id}>
                  <th scope="row">
                    <span className="flex items-center gap-2"><ListChecks size={18} aria-hidden="true" />{habit.title}</span>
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
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? (
            <>نمایش کمتر <ChevronUp size={17} aria-hidden="true" /></>
          ) : (
            <>نمایش {formatNumber(habits.length - initialVisibleCount)} عادت دیگر <ChevronDown size={17} aria-hidden="true" /></>
          )}
        </button>
      )}
    </section>
  );
}
