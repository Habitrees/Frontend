import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { jalaliMonthDays, jalaliMonthTitle, jalaliToDate, weekdayNames } from "../../../shared/utils/jalaliDate";
import { formatReportDate } from "../utils/reportDate";

const calendarNumber = new Intl.NumberFormat("fa-IR", { useGrouping: false });

interface CalendarMonth {
  year: number;
  month: number;
}

function monthFor(date: string): CalendarMonth {
  const [year, month] = date.split("-").map(Number);
  return { year, month };
}

function monthIndex({ year, month }: CalendarMonth): number {
  return year * 12 + month - 1;
}

function moveMonth(value: CalendarMonth, change: number): CalendarMonth {
  const index = monthIndex(value) + change;
  return { year: Math.floor(index / 12), month: index % 12 + 1 };
}

function dateKey({ year, month }: CalendarMonth, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

interface ReportRangePickerProps {
  id: string;
  label: string;
  value: string;
  today: string;
  onSelect: (date: string) => void;
  onClose: () => void;
}

/** Report-only historical calendar. Each endpoint opens its own month/year. */
export function ReportRangePicker({ id, label, value, today, onSelect, onClose }: ReportRangePickerProps) {
  const [month, setMonth] = useState(() => monthFor(value));
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const current = monthFor(today);
  const { year, month: number } = month;
  const title = `${jalaliMonthTitle(year, number)} ${calendarNumber.format(year)}`;
  const offset = (jalaliToDate(year, number, 1).getDay() + 1) % 7;
  const days = jalaliMonthDays(year, number);
  const cells = Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, index) => index - offset + 1);
  const firstQuickYear = Math.max(1, Math.min(year, current.year - 100));
  const years = Array.from({ length: current.year - firstQuickYear + 1 }, (_, index) => current.year - index);

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  function changeYear(nextYear: number) {
    setMonth({ year: nextYear, month: nextYear === current.year ? Math.min(number, current.month) : number });
  }

  return (
    <div id={id} role="dialog" aria-labelledby={titleId} tabIndex={-1} ref={panelRef} className="reports-range-panel">
      <header className="reports-range-heading">
        <div>
          <h2 id={titleId}>{label}</h2>
          <p>{formatReportDate(value)}</p>
        </div>
        <button type="button" aria-label="بستن تقویم" className="reports-calendar-icon-button" onClick={onClose}>
          <X size={19} aria-hidden="true" />
        </button>
      </header>
      <div className="reports-calendar-navigation">
        <button type="button" className="reports-calendar-icon-button" aria-label="ماه قبل"
          disabled={monthIndex(month) <= 12}
          onClick={() => setMonth((previous) => moveMonth(previous, -1))}>
          <ChevronRight size={21} aria-hidden="true" />
        </button>
        <div className="reports-calendar-jump">
          <select aria-label="ماه تقویم" value={number} onChange={(event) => setMonth({ year, month: Number(event.target.value) })}>
            {Array.from({ length: year === current.year ? current.month : 12 }, (_, index) => index + 1).map((item) =>
              <option key={item} value={item}>{jalaliMonthTitle(year, item)}</option>)}
          </select>
          <select aria-label="سال تقویم" value={year} onChange={(event) => changeYear(Number(event.target.value))}>
            {years.map((item) => <option key={item} value={item}>{calendarNumber.format(item)}</option>)}
          </select>
        </div>
        <button type="button" className="reports-calendar-icon-button" aria-label="ماه بعد"
          disabled={monthIndex(month) >= monthIndex(current)}
          onClick={() => setMonth((previous) => moveMonth(previous, 1))}>
          <ChevronLeft size={21} aria-hidden="true" />
        </button>
      </div>

      <section aria-label={`تقویم ${title}`} className="reports-calendar-month">
        <div className="reports-calendar-weekdays" aria-hidden="true">
          {weekdayNames().map((day) => <span key={day}>{day.slice(0, 1)}</span>)}
        </div>
        <div className="reports-calendar-grid">
          {cells.map((day) => {
            if (day < 1 || day > days) return <span key={day} aria-hidden="true" />;
            const date = dateKey(month, day);
            return (
              <button key={day} type="button" className="reports-calendar-day"
                aria-label={`${calendarNumber.format(day)} ${title}`}
                aria-pressed={date === value} aria-current={date === today ? "date" : undefined}
                data-selected={date === value || undefined}
                disabled={date > today} onClick={() => onSelect(date)}>
                {calendarNumber.format(day)}
              </button>
            );
          })}
        </div>
      </section>
      <footer className="reports-calendar-footer">
        <span className="text-fine text-login-muted">روز موردنظر را انتخاب کن.</span>
        <button type="button" className="reports-calendar-today" onClick={() => onSelect(today)}>
          <CalendarDays size={15} aria-hidden="true" /> امروز
        </button>
      </footer>
    </div>
  );
}
