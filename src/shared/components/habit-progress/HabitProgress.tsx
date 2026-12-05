import { Check } from "lucide-react";
import "./habit-progress.css";

const fa = (value: number) => value.toLocaleString("fa-IR");

interface HabitCheckButtonProps {
  completedToday: boolean;
  hasLog: boolean;
  busy?: boolean;
  disabled?: boolean;
  actionLabel: string;
  accessibleLabel: string;
  onToggleComplete: () => void;
}

export function HabitCheckButton({
  completedToday,
  hasLog,
  busy,
  disabled,
  actionLabel,
  accessibleLabel,
  onToggleComplete,
}: HabitCheckButtonProps) {
  return (
    <button
      type="button"
      className={`habit-check${completedToday ? " checked" : ""}`}
      aria-label={accessibleLabel}
      title={actionLabel}
      disabled={disabled}
      onClick={onToggleComplete}
    >
      <span className="habit-check-circle" aria-hidden="true">
        {completedToday && <Check size={14} strokeWidth={3} />}
      </span>
      <span>
        {busy
          ? "در حال ثبت…"
          : completedToday
          ? "انجام شد"
          : hasLog
          ? "لغو ثبت ناموفق"
          : "انجام امروز"}
      </span>
    </button>
  );
}

interface HabitProgressProps {
  title: string;
  percent: number;
  completed: number;
  total: number;
}

export function HabitProgress({ title, percent, completed, total }: HabitProgressProps) {
  return (
    <div className="habit-progress" dir="rtl">
      <div className="habit-progress-label">
        <strong>{fa(percent)}٪</strong>
      </div>
      <div
        className="habit-progress-track"
        role="progressbar"
        aria-label={`پیشرفت کل ${title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="habit-progress-details">
        <span>
          {fa(completed)} از {fa(total)} نوبت
        </span>
      </div>
    </div>
  );
}
