import { CalendarDays, Flame, Sprout } from "lucide-react";
import { motion, useIsPresent } from "motion/react";
import { HabitCheckButton, HabitProgress } from "../../../shared/components/habit-progress/HabitProgress";
import type { HabitCardData } from "../services/habitsMapper";
import { PlantIllustration } from "./PlantIllustration";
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
  scope?: "personal" | "group";
  busy: boolean;
  moving: boolean;
  recordDisabled: boolean;
  onToggleComplete: () => void;
}

/** One-click daily check-in; every visible metric comes from the API. */
export function HabitCard({
  habit,
  scope = "personal",
  busy,
  moving,
  recordDisabled,
  onToggleComplete,
}: HabitCardProps) {
  const Heading = scope === "group" ? "h2" : "h3";
  const isPresent = useIsPresent();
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
      }${busy ? " is-busy" : ""}${moving ? " is-moving" : ""}`}
      data-testid="habit-card"
      dir="rtl"
      aria-label={habit.title}
      aria-busy={busy}
    >
      <div className="habit-identity">
        {scope === "group" ? (
          <span className="grid h-[46px] w-[42px] shrink-0 place-items-center rounded-xl bg-sage-soft">
            <PlantIllustration type={habit.plant.species} width={32} height={32} />
          </span>
        ) : (
          <span className="habit-plant habit-plant-placeholder" role="img" aria-label={plantLabel} title={plantLabel}>
            <Sprout aria-hidden="true" />
          </span>
        )}
        <div className="habit-identity-copy">
          <Heading>{habit.title}</Heading>
          <span className="habit-description">{habit.subtitle}</span>
          {scope === "personal" && (
            <>
              <span className="habit-scope">عادت شخصی</span>
              <span className="habit-description">{plantLabel}</span>
            </>
          )}
        </div>
      </div>
      <div className="habit-check-area">
        {canChange ? (
          <HabitCheckButton
            completedToday={completedToday}
            hasLog={habit.today.hasLog}
            busy={busy}
            disabled={!isPresent || recordDisabled || busy}
            actionLabel={actionLabel}
            accessibleLabel={`${actionLabel} برای ${habit.title}${habit.status === "completed" ? "؛ دوره تکمیل شد" : ""}`}
            onToggleComplete={onToggleComplete}
          />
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
      <HabitProgress title={habit.title} percent={percent} completed={habit.stats.completed} total={habit.stats.total} />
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
      <div className="habit-actions">
        <button
          className="habit-menu-trigger"
          type="button"
          disabled
          aria-label={`عملیات ${habit.title} فعلاً غیرفعال است`}
        >
          <img src={decorativeAssets.menu} alt="" className="rotate-90" />
        </button>
      </div>
    </motion.article>
  );
}
