import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  formatJalaliDate,
  getJalaliParts,
  jalaliMonthDays,
  jalaliMonthTitle,
  jalaliToDate,
  localDateKey,
  weekdayNames,
} from "../utils/jalaliDate";
import "./PersianDatePicker.css";

const persianDigits = new Intl.NumberFormat("fa-IR", { useGrouping: false });

export function PersianDatePicker({
  value,
  error,
  confirmed = true,
  onChange,
}: {
  value: string;
  error?: string;
  confirmed?: boolean;
  onChange: (value: string) => void;
}) {
  const selectedDate = useMemo(() => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day, 12);
  }, [value]);
  const selectedParts = getJalaliParts(selectedDate);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState({ year: selectedParts.year, month: selectedParts.month });
  const panelRef = useRef<HTMLElement>(null);
  const monthStart = useMemo(() => jalaliToDate(month.year, month.month, 1), [month]);
  const monthLength = jalaliMonthDays(month.year, month.month);
  const offset = (monthStart.getDay() + 1) % 7;
  const cells = Array.from({ length: Math.ceil((offset + monthLength) / 7) * 7 }, (_, index) => {
    const day = index - offset + 1;
    return day < 1 || day > monthLength ? null : { day, date: jalaliToDate(month.year, month.month, day) };
  });
  const todayKey = localDateKey(new Date());
  const monthTitle = jalaliMonthTitle(month.year, month.month);

  useEffect(() => {
    if (!open || !panelRef.current) return;
    const panel = panelRef.current;
    const scroller = panel.closest<HTMLElement>(".create-habit-content, .overflow-y-auto");
    if (!scroller) return;

    const alignPanel = (smooth: boolean) => {
      const panelRect = panel.getBoundingClientRect();
      const scrollRect = scroller.getBoundingClientRect();
      const bottomOverflow = panelRect.bottom - scrollRect.bottom;
      const topOverflow = scrollRect.top - panelRect.top;
      const delta = bottomOverflow > 0 ? bottomOverflow : topOverflow > 0 ? -topOverflow : 0;
      if (delta) scroller.scrollTo({ top: scroller.scrollTop + delta, behavior: smooth ? "smooth" : "auto" });
    };

    const frame = requestAnimationFrame(() => alignPanel(true));
    const handleResize = () => alignPanel(false);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(handleResize);
    observer?.observe(panel);
    observer?.observe(scroller);
    window.addEventListener("resize", handleResize);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [open, month]);

  const moveMonth = (delta: number) => {
    let year = month.year;
    let nextMonth = month.month + delta;
    if (nextMonth < 1) { year -= 1; nextMonth = 12; }
    if (nextMonth > 12) { year += 1; nextMonth = 1; }
    setMonth({ year, month: nextMonth });
  };
  const toggleCalendar = () => {
    if (open) { setOpen(false); return; }
    setMonth({ year: selectedParts.year, month: selectedParts.month });
    setOpen(true);
  };
  const chooseDate = (date: Date) => {
    const key = localDateKey(date);
    if (key < todayKey) return;
    onChange(key);
    setOpen(false);
  };

  return (
    <div className="create-habit-date-field group-calendar-skin">
      <span className="create-habit-field-label">تاریخ شروع</span>
      <button
        type="button"
        className={`create-habit-picker-trigger${error ? " has-error" : ""}`}
        onClick={toggleCalendar}
        aria-expanded={open}
        aria-controls="shared-start-date-calendar"
        aria-label="انتخاب تاریخ شروع"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "shared-start-date-error" : undefined}
      >
        <span className={confirmed ? "" : "is-placeholder"}>
          {confirmed ? formatJalaliDate(value) : "تاریخ شروع را انتخاب کن"}
        </span>
        <CalendarDays size={17} aria-hidden="true" />
      </button>
      {error && <p id="shared-start-date-error" className="create-habit-field-error" role="alert"><AlertCircle size={14} aria-hidden="true" /><span>{error}</span></p>}
      {!error && !confirmed && <p className="create-habit-field-hint">روز شروع عادتت را از تقویم انتخاب کن.</p>}
      {open && (
        <section
          ref={panelRef}
          id="shared-start-date-calendar"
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
            <button type="button" onClick={() => moveMonth(-1)} aria-label="ماه قبل"><ChevronRight size={18} /></button>
            <strong>{monthTitle}</strong>
            <button type="button" onClick={() => moveMonth(1)} aria-label="ماه بعد"><ChevronLeft size={18} /></button>
          </div>
          <div className="create-habit-calendar-body">
            <div className="create-habit-calendar-grid create-habit-calendar-weekdays" aria-hidden="true">
              {weekdayNames().map((name) => <span key={name}>{name.slice(0, 1)}</span>)}
            </div>
            <div className="create-habit-calendar-grid">
              {cells.map((cell, index) => cell ? (
                <button
                  key={localDateKey(cell.date)}
                  type="button"
                  aria-label={`${persianDigits.format(cell.day)} ${monthTitle}`}
                  aria-pressed={confirmed && localDateKey(cell.date) === value}
                  disabled={localDateKey(cell.date) < todayKey}
                  className={`create-habit-calendar-day${confirmed && localDateKey(cell.date) === value ? " is-selected" : ""}${localDateKey(cell.date) === todayKey ? " is-today" : ""}`}
                  onClick={() => chooseDate(cell.date)}
                >
                  {persianDigits.format(cell.day)}
                </button>
              ) : <span key={`empty-${index}`} className="create-habit-calendar-empty" />)}
            </div>
          </div>
          <div className="create-habit-calendar-footer">
            <span>شروع عادت از روز انتخاب‌شده</span>
            <button type="button" onClick={() => chooseDate(new Date())}>امروز</button>
          </div>
        </section>
      )}
    </div>
  );
}
