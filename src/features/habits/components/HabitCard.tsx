import { useRef, useState } from "react";
import { CalendarDays, Check, Flame, Sprout, Trash2 } from "lucide-react";
import { motion, useIsPresent } from "motion/react";
import type { HabitCardData } from "../services/habitsMapper";
import { decorativeAssets } from "./habitAssets";

const fa = (value: number) => value.toLocaleString("fa-IR");
const streakUnits = { day: "روز", week: "هفته", month: "ماه" } as const;
const plantNames: Record<string, string> = {
  pothos: "پتوس",
  sansevieria: "سانسوریا",
  orchid: "ارکیده",
};
const stages: Record<string, string> = {
  seed: "بذر",
  sprout: "جوانه",
  small_plant: "گیاه کوچک",
  growing: "در حال رشد",
  complete: "گیاه کامل",
};

function UpcomingLabel({ habit }: { habit: HabitCardData }) {
  const next = habit.nextOccurrence;
  if (!next)
    return (
      <span className="habit-check-unavailable">نوبت دیگری در برنامه نیست</span>
    );
  return (
    <span className="habit-check-unavailable flex flex-col items-center gap-1">
      {habit.status === "upcoming" && <span>هنوز شروع نشده</span>}
      <span className="habit-upcoming">
        <CalendarDays size={13} aria-hidden="true" />
        <span>
          {next.daysAway === 1
            ? "فردا"
            : `${fa(next.daysAway)} روز تا موعد بعدی`}
        </span>
      </span>
      <span>نوبت بعد: {next.label}</span>
    </span>
  );
}

interface HabitCardProps {
  habit: HabitCardData;
  busy: boolean;
  moving: boolean;
  recordDisabled: boolean;
  onToggleComplete: () => void;
  onRequestDelete: () => void;
}

/** One-click daily check-in; every visible metric comes from the API. */
export function HabitCard({
  habit,
  busy,
  moving,
  recordDisabled,
  onToggleComplete,
  onRequestDelete,
}: HabitCardProps) {
  const isPresent = useIsPresent();
  const [actionsOpen, setActionsOpen] = useState(false);
  const actionsRef = useRef<HTMLButtonElement>(null);
  const actionsId = `habit-actions-${habit.id}`;
  const completedToday = habit.today.done;
  const unit = streakUnits[habit.stats.unit];
  const percent = habit.stats.percent;
  const plant = plantNames[habit.plant.species] ?? habit.plant.species;
  const stage =
    stages[habit.plant.stage.stage_code] ??
    `مرحله ${fa(habit.plant.stage.stage_index)}`;
  const plantLabel = `${plant}، ${stage}`;
  const canChange =
    habit.today.due &&
    (habit.status === "active" ||
      (habit.status === "completed" && habit.today.hasLog));
  const actionLabel = habit.today.hasLog
    ? completedToday
      ? "لغو ثبت عملکرد امروز"
      : "لغو ثبت ناموفق امروز"
    : "ثبت عملکرد امروز";
  return (
    <motion.article
      layout="position"
      exit={{ opacity: 0, y: 12 }}
      transition={{
        layout: { type: "spring", stiffness: 340, damping: 36, mass: 0.85 },
      }}
      className={`habit-card${completedToday ? " is-checked" : ""}${
        habit.status === "completed" ? " is-completed" : ""
      }${busy ? " is-busy" : ""}${moving ? " is-moving" : ""}${actionsOpen ? " has-open-menu" : ""}`}
      data-testid="habit-card"
      dir="rtl"
      aria-label={habit.title}
      aria-busy={busy}
    >
      <div className="habit-identity">
        <span
          className="habit-plant habit-plant-placeholder"
          role="img"
          aria-label={plantLabel}
          title={plantLabel}
        >
          <Sprout aria-hidden="true" />
        </span>
        <div className="habit-identity-copy">
          <h3>{habit.title}</h3>
          {habit.subtitle && <span className="habit-description">{habit.subtitle}</span>}
          {habit.goalPerOccurrence && <span className="habit-description">هدف هر نوبت: {habit.goalPerOccurrence}</span>}
          <span className="habit-scope">عادت شخصی</span>
          <span className="habit-description">{plantLabel}</span>
        </div>
      </div>
      <div className="habit-check-area">
        {canChange ? (
          <button
            type="button"
            className={`habit-check${completedToday ? " checked" : ""}`}
            aria-label={`${actionLabel} برای ${habit.title}${
              habit.status === "completed" ? "؛ دوره تکمیل شد" : ""
            }`}
            title={actionLabel}
            disabled={!isPresent || recordDisabled || busy}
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
                : habit.today.hasLog
                ? "لغو ثبت ناموفق"
                : "انجام امروز"}
            </span>
          </button>
        ) : !habit.today.due &&
          (habit.status === "active" || habit.status === "upcoming") ? (
          <UpcomingLabel habit={habit} />
        ) : (
          <span className="habit-check-unavailable">
            {habit.status === "completed"
              ? "دوره تکمیل شد"
              : habit.status === "expired"
              ? "دوره پایان یافته"
              : habit.status === "upcoming"
              ? "هنوز شروع نشده"
              : "موعد امروز نیست"}
          </span>
        )}
      </div>
      <div className="habit-progress" dir="rtl">
        <div className="habit-progress-label">
          <strong>{fa(percent)}٪</strong>
        </div>
        <div
          className="habit-progress-track"
          role="progressbar"
          aria-label={`پیشرفت کل ${habit.title}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <div className="habit-progress-details">
          <span>
            {fa(habit.stats.completed)} از {fa(habit.stats.total)} نوبت
          </span>
        </div>
      </div>
      <div
        className="habit-streak"
        aria-label={`${fa(habit.stats.streak)} ${unit} پیوسته`}
        title={`بهترین استمرار: ${fa(habit.stats.best)} ${unit}`}
      >
        <Flame size={19} aria-hidden="true" />
        <span>
          {fa(habit.stats.streak)} {unit}
        </span>
      </div>
      <div className="habit-actions"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setActionsOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !actionsOpen) return;
          event.preventDefault();
          setActionsOpen(false);
          actionsRef.current?.focus();
        }}>
        <button
          ref={actionsRef}
          className="habit-menu-trigger"
          type="button"
          disabled={!isPresent || recordDisabled || busy}
          aria-label={`گزینه‌های عادت ${habit.title}`}
          aria-expanded={actionsOpen}
          aria-controls={actionsId}
          onClick={() => setActionsOpen((open) => !open)}
        >
          <img src={decorativeAssets.menu} alt="" className="rotate-90" />
        </button>
        <div id={actionsId} className="habit-menu-panel" hidden={!actionsOpen}>
          <button type="button" disabled={!isPresent || recordDisabled || busy} onClick={() => {
            actionsRef.current?.focus();
            setActionsOpen(false);
            onRequestDelete();
          }}>
            <Trash2 size={17} aria-hidden="true" /> حذف عادت
          </button>
        </div>
      </div>
    </motion.article>
  );
}
