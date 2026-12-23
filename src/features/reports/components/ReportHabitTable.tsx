import { ListChecks } from "lucide-react";
import type { ReportHabit } from "../types";
import { formatNumber } from "../utils/reportFormat";
import { ReportProgress } from "./ReportProgress";
import { ReportStreak } from "./ReportStreak";

export function ReportHabitTable({ habits }: { habits: ReportHabit[] }) {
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
              {habits.map((habit) => (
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
    </section>
  );
}
