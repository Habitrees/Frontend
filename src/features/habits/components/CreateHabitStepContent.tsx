import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertCircle,
  Bell,
  Clock3,
  Sprout,
} from "lucide-react";
import { Input } from "../../../shared/components/Input";
import { ChoiceGroup } from "../../../shared/components/ChoiceGroup";
import { FormStepHeading } from "../../../shared/components/FormStepHeading";
import { WeekdaySelector } from "../../../shared/components/WeekdaySelector";
import { PersianDatePicker } from "../../../shared/components/PersianDatePicker";
import type {
  CreateHabitFieldErrors,
  CreateHabitFormValues,
  HabitCadence,
  HabitPlant,
  HabitPolarity,
  StreakMode,
} from "../types";
import { PlantIllustration } from "./PlantIllustration";
import { plantLabels } from "./plantLabels";
import { parseLocalizedNumber } from "../utils/parseLocalizedNumber";

interface CreateHabitStepContentProps {
  step: number;
  values: CreateHabitFormValues;
  fieldErrors: CreateHabitFieldErrors;
  onFieldChange: <K extends keyof CreateHabitFormValues>(
    name: K,
    value: CreateHabitFormValues[K],
  ) => void;
}

const cadenceLabels: Record<HabitCadence, string> = {
  daily: "روزانه",
  weekly: "هفتگی",
  monthly: "ماهانه",
};

const persianDateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
const persianDigits = new Intl.NumberFormat("fa-IR", { useGrouping: false });

function persianDate(value: string): string {
  const date = parseDateKey(value);
  return date ? persianDateFormatter.format(date) : "";
}

function parseDateKey(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(year, month - 1, day, 12);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  )
    return null;
  return date;
}

function formatTime(value: string): string {
  const [hour, minute] = value.split(":");
  if (hour === undefined || minute === undefined) return value;
  return `${persianDigits.format(Number(hour)).padStart(2, "۰")}:${persianDigits.format(Number(minute)).padStart(2, "۰")}`;
}

function FieldError({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <p id={id} className="create-habit-field-error" role="alert">
      <AlertCircle size={14} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function FieldHint({ children }: { children: ReactNode }) {
  return <p className="create-habit-field-hint">{children}</p>;
}

/**
 * Keeps an inline picker fully visible inside the wizard's scroll area.
 * The panel is rendered in place; we only nudge the closest scroller.
 */
function scrollPanelIntoView(panel: HTMLElement | null, smooth = true) {
  if (!panel) return;
  const scroller = panel.closest<HTMLElement>(".create-habit-content");
  if (!scroller) return;

  const panelRect = panel.getBoundingClientRect();
  const scrollerRect = scroller.getBoundingClientRect();
  const behavior: ScrollBehavior =
    smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "smooth"
      : "auto";

  // A panel taller than the scroll area is pinned to its top edge instead.
  if (panelRect.height > scrollerRect.height - 16) {
    const topDelta = panelRect.top - scrollerRect.top - 8;
    if (topDelta > 0) {
      scroller.scrollTo({ top: scroller.scrollTop + topDelta, behavior });
    }
    return;
  }

  const bottomOverflow = panelRect.bottom - scrollerRect.bottom + 10;
  const topOverflow = scrollerRect.top - panelRect.top + 10;

  let delta = 0;
  if (bottomOverflow > 0) delta = bottomOverflow;
  else if (topOverflow > 0) delta = -topOverflow;
  if (!delta) return;

  scroller.scrollTo({ top: scroller.scrollTop + delta, behavior });
}

/** Inline pickers re-anchor themselves on mount and whenever the layout changes. */
function useInlinePickerScroll(open: boolean) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;

    const settle = (smooth: boolean) => {
      scrollPanelIntoView(panelRef.current, smooth);
    };
    const frame = requestAnimationFrame(() => settle(true));
    const handleResize = () => settle(false);
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => settle(false));

    if (panelRef.current) observer?.observe(panelRef.current);
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [open]);

  return panelRef;
}

function TimePicker({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useInlinePickerScroll(open);
  const [draftHour, setDraftHour] = useState(
    value ? value.split(":")[0] : "09",
  );
  const [draftMinute, setDraftMinute] = useState(
    value ? value.split(":")[1] : "00",
  );
  const hours = Array.from({ length: 24 }, (_, index) =>
    String(index).padStart(2, "0"),
  );
  const minutes = Array.from({ length: 60 }, (_, index) =>
    String(index).padStart(2, "0"),
  );
  const quickTimes = [
    { label: "صبح", value: "08:00" },
    { label: "ظهر", value: "12:00" },
    { label: "عصر", value: "18:00" },
    { label: "شب", value: "21:00" },
  ];

  const openPicker = () => {
    if (!open) {
      setDraftHour(value ? value.split(":")[0] : "09");
      setDraftMinute(value ? value.split(":")[1] : "00");
    }
    setOpen((current) => !current);
  };

  const selectQuickTime = (time: string) => {
    const [hour, minute] = time.split(":");
    setDraftHour(hour);
    setDraftMinute(minute);
  };

  return (
    <div className="create-habit-time-field">
      <span className="create-habit-field-label">زمان یادآوری</span>
      <button
        type="button"
        className={`create-habit-picker-trigger${error ? " has-error" : ""}`}
        onClick={openPicker}
        aria-expanded={open}
        aria-controls="create-habit-time-panel"
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? "create-habit-reminder-time-error" : undefined
        }
      >
        <span className={value ? "" : "is-placeholder"}>
          {value ? formatTime(value) : "زمانی برای یادآوری انتخاب کن"}
        </span>
        <Clock3 size={17} aria-hidden="true" />
      </button>
      {error && (
        <FieldError id="create-habit-reminder-time-error">{error}</FieldError>
      )}

      {open && (
        <section
          ref={panelRef}
          id="create-habit-time-panel"
          className="create-habit-time-panel"
          aria-label="انتخاب ساعت یادآوری"
          dir="rtl"
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            setOpen(false);
          }}
        >
          <div className="create-habit-time-panel-heading">
            <div>
              <strong>چه ساعتی یادآوری کنم؟</strong>
              <span>زمان را به دلخواه تنظیم کن.</span>
            </div>
            <div className="create-habit-time-preview" aria-live="polite">
              {formatTime(`${draftHour}:${draftMinute}`)}
            </div>
          </div>

          <div className="create-habit-time-columns">
            <section
              className="create-habit-time-column"
              aria-label="انتخاب ساعت"
            >
              <h4>ساعت</h4>
              <div className="create-habit-time-options hours">
                {hours.map((hour) => (
                  <button
                    key={hour}
                    type="button"
                    data-time-hour={hour}
                    aria-pressed={draftHour === hour}
                    className={draftHour === hour ? "is-selected" : ""}
                    onClick={() => setDraftHour(hour)}
                  >
                    {formatTime(`${hour}:00`).split(":")[0]}
                  </button>
                ))}
              </div>
            </section>
            <section
              className="create-habit-time-column"
              aria-label="انتخاب دقیقه"
            >
              <h4>دقیقه</h4>
              <div className="create-habit-time-options minutes">
                {minutes.map((minute) => (
                  <button
                    key={minute}
                    type="button"
                    data-time-minute={minute}
                    aria-pressed={draftMinute === minute}
                    className={draftMinute === minute ? "is-selected" : ""}
                    onClick={() => setDraftMinute(minute)}
                  >
                    {formatTime(`00:${minute}`).split(":")[1]}
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div
            className="create-habit-time-quick"
            aria-label="زمان‌های پیشنهادی"
          >
            {quickTimes.map((time) => (
              <button
                key={time.value}
                type="button"
                aria-pressed={draftHour + ":" + draftMinute === time.value}
                onClick={() => selectQuickTime(time.value)}
              >
                {time.label} {formatTime(time.value)}
              </button>
            ))}
          </div>

          <div className="create-habit-time-actions">
            <button
              type="button"
              className="is-secondary"
              onClick={() => setOpen(false)}
            >
              انصراف
            </button>
            <button
              type="button"
              className="is-primary"
              onClick={() => {
                onChange(`${draftHour}:${draftMinute}`);
                setOpen(false);
              }}
            >
              ثبت ساعت
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function BasicsStep({
  values,
  fieldErrors,
  onFieldChange,
}: CreateHabitStepContentProps) {
  return (
    <>
      <FormStepHeading
        title="بذر عادتت را بکار"
      />
      <div className="create-habit-fields">
        <Input
          id="create-habit-title"
          label="نام عادت"
          value={values.title}
          onChange={(event) => onFieldChange("title", event.target.value)}
          error={fieldErrors.title}
          placeholder="مثلاً مطالعه روزانه"
          maxLength={80}
          autoComplete="off"
        />
        <Input
          id="create-habit-description"
          label="توضیحات"
          value={values.description}
          onChange={(event) => onFieldChange("description", event.target.value)}
          error={fieldErrors.description}
          placeholder="مثلاً هر شب ۲۰ دقیقه کتاب بخوانم"
          maxLength={120}
        />
        <ChoiceGroup<HabitPolarity>
          label="نوع عادت"
          value={values.polarity}
          onChange={(value) => onFieldChange("polarity", value)}
          options={[
            { value: "positive", label: "مثبت · ساختن" },
            { value: "negative", label: "منفی · ترک کردن" },
          ]}
        />
        <PersianDatePicker
          value={values.startDate}
          confirmed={values.startDateConfirmed}
          error={fieldErrors.startDate || fieldErrors.startDateConfirmed}
          onChange={(value) => onFieldChange("startDate", value)}
        />
      </div>
    </>
  );
}

function GoalStep({
  values,
  fieldErrors,
  onFieldChange,
}: CreateHabitStepContentProps) {
  const parsedTarget = parseLocalizedNumber(values.target);
  const goalDescription =
    values.goalType === "binary"
      ? "انجام عادت"
      : values.target.trim() && Number.isFinite(parsedTarget)
        ? `${parsedTarget.toLocaleString("fa-IR")} ${values.unit.trim() || "واحد"}`
        : "هدف تعیین نشده";
  const scheduleDescription =
    values.cadence === "daily"
      ? "هر روز هفته"
      : values.cadence === "weekly"
        ? `${values.weekdays.length.toLocaleString("fa-IR")} روز در هفته`
        : values.monthDay.trim() &&
            Number.isInteger(parseLocalizedNumber(values.monthDay))
          ? `روز ${parseLocalizedNumber(values.monthDay).toLocaleString("fa-IR")} هر ماه`
          : "روز انتخاب‌نشده هر ماه";

  return (
    <>
      <FormStepHeading
        title="هدفت را مشخص کن"
      />
      <div className="create-habit-fields">
        <ChoiceGroup
          label="نوع هدف"
          value={values.goalType}
          onChange={(value) =>
            onFieldChange(
              "goalType",
              value as CreateHabitFormValues["goalType"],
            )
          }
          columns={3}
          options={[
            { value: "duration", label: "زمانی" },
            { value: "count", label: "تعدادی" },
            { value: "binary", label: "انجام / عدم انجام" },
          ]}
        />
        {values.goalType !== "binary" && (
          <div className="create-habit-grid-two">
            <Input
              id="create-habit-target"
              label="مقدار هدف"
              value={values.target}
              onChange={(event) => onFieldChange("target", event.target.value)}
              inputMode="decimal"
              error={fieldErrors.target}
              placeholder="مثلاً ۲۰"
              hint="مقداری که باید در هر نوبت انجام بدی."
            />
            <Input
              id="create-habit-unit"
              label="واحد"
              value={values.unit}
              onChange={(event) => onFieldChange("unit", event.target.value)}
              maxLength={20}
              error={fieldErrors.unit}
              placeholder={
                values.goalType === "duration" ? "مثلاً دقیقه" : "مثلاً بار"
              }
            />
          </div>
        )}
        <Input
          id="create-habit-duration-days"
          label="مدت دوره (روز)"
          value={values.durationDays}
          onChange={(event) => onFieldChange("durationDays", event.target.value)}
          inputMode="numeric"
          placeholder="پیش‌فرض: ۴۰ روز"
          hint="تعداد نوبت‌ها از مدت دوره و برنامهٔ تکرار حساب می‌شه."
          error={fieldErrors.durationDays}
        />
        <div className="create-habit-fieldset">
          <span className="create-habit-legend">برنامه تکرار</span>
          <ChoiceGroup<HabitCadence>
            label=""
            value={values.cadence}
            onChange={(value) => onFieldChange("cadence", value)}
            columns={3}
            options={[
              { value: "daily", label: "روزانه" },
              { value: "weekly", label: "هفتگی" },
              { value: "monthly", label: "ماهانه" },
            ]}
          />
        </div>
        <div className="create-habit-schedule-box">
          <p>
            {scheduleDescription} <span>·</span> {goalDescription}
          </p>
          {values.cadence === "monthly" ? (
            <div className="create-habit-month-field">
              <label htmlFor="create-habit-month-day">روز ماه</label>
              <input
                id="create-habit-month-day"
                type="text"
                inputMode="numeric"
                placeholder="مثلاً ۵"
                value={values.monthDay}
                onChange={(event) =>
                  onFieldChange("monthDay", event.target.value)
                }
                aria-invalid={Boolean(fieldErrors.monthDay)}
                aria-describedby={
                  fieldErrors.monthDay
                    ? "create-habit-month-day-error"
                    : undefined
                }
              />
            </div>
          ) : (
            <>
              <WeekdaySelector
                cadence={values.cadence}
                selectedDays={values.weekdays}
                onChange={(days) => onFieldChange("weekdays", days)}
              />
              {fieldErrors.weekdays && (
                <FieldError>{fieldErrors.weekdays}</FieldError>
              )}
            </>
          )}
          {fieldErrors.monthDay && (
            <FieldError id="create-habit-month-day-error">
              {fieldErrors.monthDay}
            </FieldError>
          )}
        </div>
      </div>
    </>
  );
}

function RulesStep({
  values,
  fieldErrors,
  onFieldChange,
}: CreateHabitStepContentProps) {
  const streakText =
    values.streakMode === "flexible"
      ? "با یک روز استراحت در هفته، زنجیره‌ات حفظ می‌شود. در حالت سخت‌گیرانه، هر روز باید هدفت کامل شود."
      : "برای حفظ زنجیره، باید در تمام روزهای برنامه‌ریزی‌شده هدفت را کامل کنی.";

  return (
    <>
      <FormStepHeading
        title="با ریتم خودت ادامه بده"
      />
      <div className="create-habit-fields">
        <ChoiceGroup<StreakMode>
          label="قانون زنجیره"
          value={values.streakMode}
          onChange={(value) => onFieldChange("streakMode", value)}
          options={[
            { value: "strict", label: "سخت‌گیرانه" },
            { value: "flexible", label: "انعطاف‌پذیر" },
          ]}
        />
        <div className="create-habit-info-box">
          <strong>
            {values.streakMode === "flexible"
              ? "استمرار، نه کمال"
              : "تعهد به برنامه"}
          </strong>
          <p>{streakText}</p>
        </div>
        <div className="create-habit-reminder-card">
          <div className="create-habit-reminder-icon">
            <Bell size={18} aria-hidden="true" />
          </div>
          <div className="create-habit-reminder-copy">
            <strong>یادآوری روزانه</strong>
            <p>یک تلنگر مهربان برای وقت انجام عادت</p>
          </div>
          <label className="create-habit-switch">
            <input
              type="checkbox"
              checked={values.reminderEnabled}
              onChange={(event) =>
                onFieldChange("reminderEnabled", event.target.checked)
              }
              aria-label="فعال‌سازی یادآوری"
            />
            <span aria-hidden="true" />
          </label>
        </div>
        <TimePicker
          value={values.reminderTime}
          error={values.reminderEnabled ? fieldErrors.reminderTime : undefined}
          onChange={(value) => onFieldChange("reminderTime", value)}
        />
        {!values.reminderEnabled && (
          <FieldHint>برای فعال‌شدن یادآوری، کلید بالا را روشن کن.</FieldHint>
        )}
      </div>
    </>
  );
}

function PlantStep({
  values,
  fieldErrors,
  onFieldChange,
}: CreateHabitStepContentProps) {
  const plants: HabitPlant[] = ["pothos", "sansevieria", "orchid"];
  const cadence = cadenceLabels[values.cadence];
  const measurement =
    values.goalType === "binary"
      ? "انجام / عدم انجام"
      : `${parseLocalizedNumber(values.target).toLocaleString("fa-IR")} ${values.unit}`;
  const streak =
    values.streakMode === "flexible" ? "انعطاف‌پذیر" : "سخت‌گیرانه";

  return (
    <>
      <FormStepHeading
        title="همراه سبزت را انتخاب کن"
      />
      <div className="create-habit-fields">
        <div
          className="create-habit-plant-grid"
          role="group"
          aria-label="انتخاب گیاه"
        >
          {plants.map((plant) => (
            <button
              key={plant}
              type="button"
              aria-pressed={values.plant === plant}
              className={`create-habit-plant-card${values.plant === plant ? " is-selected" : ""}`}
              onClick={() => onFieldChange("plant", plant)}
            >
              <PlantIllustration
                type={plant}
                className="create-habit-plant-art"
              />
              <strong>{plantLabels[plant]}</strong>
              <span>
                {values.plant === plant ? "انتخاب شده" : "انتخاب گیاه"}
              </span>
            </button>
          ))}
        </div>
        <Input
          id="create-habit-plant-name"
          label="نام گیاه"
          value={values.plantName}
          onChange={(event) => onFieldChange("plantName", event.target.value)}
          error={fieldErrors.plantName}
          placeholder="مثلاً برگ آرامش"
          maxLength={40}
        />
        <section
          className="create-habit-summary"
          aria-labelledby="create-habit-summary-title"
        >
          <h4 id="create-habit-summary-title">
            خلاصه عادت تو <Sprout size={17} aria-hidden="true" />
          </h4>
          <div className="create-habit-summary-line">
            <strong>{values.title.trim() || "عادت تازه"}</strong>
            <span>
              {values.polarity === "positive" ? "عادت مثبت" : "ترک عادت"}
            </span>
          </div>
          <p>{values.description.trim() || `${measurement} · ${cadence}`}</p>
          <p>
            {measurement} · {cadence} · شروع: {persianDate(values.startDate)}
            {values.durationDays.trim() && ` · مدت دوره: ${parseLocalizedNumber(values.durationDays).toLocaleString("fa-IR")} روز`}
          </p>
          <p>
            زنجیره {streak} ·{" "}
            {values.reminderEnabled
              ? `یادآوری ساعت ${values.reminderTime ? formatTime(values.reminderTime) : "انتخاب نشده"}`
              : "بدون یادآوری"}
          </p>
          <p>
            گیاه انتخابی: {plantLabels[values.plant]}
            {values.plantName.trim() ? ` · ${values.plantName.trim()}` : ""}
          </p>
        </section>
      </div>
    </>
  );
}

export function CreateHabitStepContent(props: CreateHabitStepContentProps) {
  if (props.step === 0) return <BasicsStep {...props} />;
  if (props.step === 1) return <GoalStep {...props} />;
  if (props.step === 2) return <RulesStep {...props} />;
  return <PlantStep {...props} />;
}
