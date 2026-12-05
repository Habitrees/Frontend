import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AlertCircle,
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Sprout,
} from "lucide-react";
import { Input } from "../../../shared/components/Input";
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

const weekdays = [
  { label: "ش", name: "شنبه", value: 6 },
  { label: "ی", name: "یکشنبه", value: 0 },
  { label: "د", name: "دوشنبه", value: 1 },
  { label: "س", name: "سه‌شنبه", value: 2 },
  { label: "چ", name: "چهارشنبه", value: 3 },
  { label: "پ", name: "پنجشنبه", value: 4 },
  { label: "ج", name: "جمعه", value: 5 },
];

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
const persianMonthFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  month: "long",
  year: "numeric",
});
const persianPartsFormatter = new Intl.DateTimeFormat(
  "en-US-u-ca-persian-nu-latn",
  {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  },
);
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

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, amount: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + amount,
    12,
  );
}

function getPersianParts(date: Date): {
  year: number;
  month: number;
  day: number;
} {
  const parts = persianPartsFormatter.formatToParts(date);
  return {
    year: Number(parts.find((part) => part.type === "year")?.value),
    month: Number(parts.find((part) => part.type === "month")?.value),
    day: Number(parts.find((part) => part.type === "day")?.value),
  };
}

function getPersianMonthStart(year: number, month: number): Date {
  const normalizedYear = year + Math.floor((month - 1) / 12);
  const normalizedMonth = ((((month - 1) % 12) + 12) % 12) + 1;
  const offset =
    normalizedMonth <= 6
      ? (normalizedMonth - 1) * 31
      : 186 + (normalizedMonth - 7) * 30;
  const estimate = new Date(normalizedYear + 621, 2, 20 + offset, 12);

  for (let distance = -12; distance <= 12; distance += 1) {
    const candidate = addDays(estimate, distance);
    const parts = getPersianParts(candidate);
    if (
      parts.year === normalizedYear &&
      parts.month === normalizedMonth &&
      parts.day === 1
    ) {
      return candidate;
    }
  }

  return estimate;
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

function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  columns = 2,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  columns?: 2 | 3;
}) {
  return (
    <fieldset className="create-habit-fieldset">
      {label && <legend>{label}</legend>}
      <div className={`create-habit-choices columns-${columns}`}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            className={`create-habit-choice${value === option.value ? " is-selected" : ""}`}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function StepHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="create-habit-step-heading">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function PersianCalendarPicker({
  value,
  confirmed,
  error,
  onChange,
}: {
  value: string;
  confirmed: boolean;
  error?: string;
  onChange: (value: string) => void;
}) {
  const selectedDate = parseDateKey(value) ?? new Date();
  const selectedParts = getPersianParts(selectedDate);
  const [open, setOpen] = useState(false);
  const panelRef = useInlinePickerScroll(open);
  const [view, setView] = useState({
    year: selectedParts.year,
    month: selectedParts.month,
  });

  const monthStart = useMemo(
    () => getPersianMonthStart(view.year, view.month),
    [view.year, view.month],
  );
  const nextMonthStart = useMemo(
    () => getPersianMonthStart(view.year, view.month + 1),
    [view.year, view.month],
  );
  const monthLength = Math.round(
    (nextMonthStart.getTime() - monthStart.getTime()) / 86_400_000,
  );
  const firstWeekdayOffset = (monthStart.getDay() + 1) % 7;
  const cellCount = Math.ceil((firstWeekdayOffset + monthLength) / 7) * 7;
  const todayKey = dateKey(new Date());
  const monthTitle = persianMonthFormatter.format(monthStart);
  const cells = Array.from({ length: cellCount }, (_, index) => {
    const day = index - firstWeekdayOffset + 1;
    if (day < 1 || day > monthLength) return null;
    const date = addDays(monthStart, day - 1);
    return { day, key: dateKey(date) };
  });

  const moveMonth = (amount: number) => {
    let year = view.year;
    let month = view.month + amount;
    if (month < 1) {
      month = 12;
      year -= 1;
    }
    if (month > 12) {
      month = 1;
      year += 1;
    }
    setView({ year, month });
  };

  const chooseDate = (key: string) => {
    if (key < todayKey) return;
    onChange(key);
    setOpen(false);
  };

  const toggleCalendar = () => {
    if (open) {
      setOpen(false);
      return;
    }

    // Reopening always starts at the month of the current value.
    setView({ year: selectedParts.year, month: selectedParts.month });
    setOpen(true);
  };

  return (
    <div className="create-habit-date-field">
      <span className="create-habit-field-label">تاریخ شروع</span>
      <button
        type="button"
        className={`create-habit-picker-trigger${error ? " has-error" : ""}`}
        onClick={toggleCalendar}
        aria-expanded={open}
        aria-controls="create-habit-calendar-panel"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "create-habit-start-date-error" : undefined}
      >
        <span className={confirmed ? "" : "is-placeholder"}>
          {confirmed ? persianDate(value) : "تاریخ شروع را انتخاب کن"}
        </span>
        <CalendarDays size={17} aria-hidden="true" />
      </button>

      {error && (
        <FieldError id="create-habit-start-date-error">{error}</FieldError>
      )}
      {!error && !confirmed && (
        <FieldHint>روز شروع عادتت را از تقویم انتخاب کن.</FieldHint>
      )}

      {open && (
        <section
          ref={panelRef}
          id="create-habit-calendar-panel"
          className="create-habit-calendar-panel"
          aria-label="تقویم انتخاب تاریخ"
          dir="rtl"
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            setOpen(false);
          }}
        >
          <div className="create-habit-calendar-header">
            <button
              type="button"
              onClick={() => moveMonth(-1)}
              aria-label="ماه قبل"
            >
              <ChevronRight size={18} />
            </button>
            <strong>{monthTitle}</strong>
            <button
              type="button"
              onClick={() => moveMonth(1)}
              aria-label="ماه بعد"
            >
              <ChevronLeft size={18} />
            </button>
          </div>
          <div className="create-habit-calendar-body">
            <div
              className="create-habit-calendar-grid create-habit-calendar-weekdays"
              aria-hidden="true"
            >
              {weekdays.map((day) => (
                <span key={day.value}>{day.label}</span>
              ))}
            </div>
            <div className="create-habit-calendar-grid">
              {cells.map((cell, index) =>
                cell ? (
                  <button
                    key={cell.key}
                    type="button"
                    data-date={cell.key}
                    aria-label={`${persianDigits.format(cell.day)} ${monthTitle}`}
                    aria-pressed={confirmed && cell.key === value}
                    disabled={cell.key < todayKey}
                    className={`create-habit-calendar-day${confirmed && cell.key === value ? " is-selected" : ""}${cell.key === todayKey ? " is-today" : ""}`}
                    onClick={() => chooseDate(cell.key)}
                  >
                    {persianDigits.format(cell.day)}
                  </button>
                ) : (
                  <span
                    key={`empty-${index}`}
                    className="create-habit-calendar-empty"
                  />
                ),
              )}
            </div>
          </div>
          <div className="create-habit-calendar-footer">
            <span>شروع عادت از روز انتخاب‌شده</span>
            <button type="button" onClick={() => chooseDate(todayKey)}>
              امروز
            </button>
          </div>
        </section>
      )}
    </div>
  );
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
      <StepHeading
        title="بذر عادتت را بکار"
        description="برای شروع، کمی از عادت تازه‌ات بگو."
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
        <PersianCalendarPicker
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
  const toggleWeekday = (day: number) => {
    const next = values.weekdays.includes(day)
      ? values.weekdays.filter((item) => item !== day)
      : [...values.weekdays, day];
    onFieldChange(
      "weekdays",
      weekdays.map((item) => item.value).filter((item) => next.includes(item)),
    );
  };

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
      <StepHeading
        title="هدفت را مشخص کن"
        description={`${values.title || "عادت تازه"}؛ یک هدف کوچک و قابل انجام.`}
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
              <div className="create-habit-weekdays" aria-label="روزهای هفته">
                {weekdays.map((day) => {
                  const selected =
                    values.cadence === "daily" ||
                    values.weekdays.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      aria-label={day.name}
                      aria-pressed={selected}
                      disabled={values.cadence === "daily"}
                      className={selected ? "is-selected" : ""}
                      onClick={() => toggleWeekday(day.value)}
                    >
                      {day.name}
                    </button>
                  );
                })}
              </div>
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
      <StepHeading
        title="با ریتم خودت ادامه بده"
        description={`قانون زنجیره و زمان یادآوری «${values.title || "عادت تازه"}» را انتخاب کن.`}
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
      <StepHeading
        title="همراه سبزت را انتخاب کن"
        description="با هر بار انجام عادت، گیاهت یک قدم رشد می‌کند."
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
