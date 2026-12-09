import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { formatJalaliDate, getJalaliParts, jalaliMonthDays, jalaliMonthTitle, jalaliToDate, localDateKey, weekdayNames } from "../utils/jalaliDate";
import type { GroupFieldErrors, GroupFormValues } from "../types/createGroup.types";
import { Choice, Field, StepHeading } from "./GroupFormElements";
import { inputClass } from "../utils/createGroupStyles";

const persianNumber = new Intl.NumberFormat("fa-IR", { useGrouping: false });

interface Props { values: GroupFormValues; errors: GroupFieldErrors; onChange: <K extends keyof GroupFormValues>(field: K, value: GroupFormValues[K]) => void }
export function HabitInfoStep({ values, errors, onChange }: Props) {
  return <section className="space-y-3" aria-labelledby="step-title">
    <StepHeading title="عادت گروه را معرفی کن" description="برای شروع، عادت گروه را با هم تعریف کنید." />
    <div className="space-y-2.5">
        <Field id="habit-title" label="نام عادت گروه" error={errors.title}><input id="habit-title" required value={values.title} onChange={(event) => onChange("title", event.target.value)} maxLength={80} placeholder="مثلاً مطالعه روزانه" className={inputClass(errors.title)} aria-invalid={Boolean(errors.title)} /></Field>
        <Field id="habit-description" label="توضیحات" error={errors.description}><textarea id="habit-description" value={values.description} onChange={(event) => onChange("description", event.target.value)} maxLength={120} rows={2} placeholder="هر شب، پیش از خواب کتاب می‌خوانیم." className={`${inputClass(errors.description)} h-auto min-h-16 py-2`} aria-invalid={Boolean(errors.description)} /></Field>
        <Field id="group-habit-duration" label="مدت دوره (روز)" error={errors.durationDays}>
          <input id="group-habit-duration" inputMode="numeric" value={values.durationDays} onChange={(event) => onChange("durationDays", event.target.value)} placeholder="پیش‌فرض: ۴۰ روز" className={inputClass(errors.durationDays)} aria-invalid={Boolean(errors.durationDays)} aria-describedby={errors.durationDays ? undefined : "group-habit-duration-hint"} />
          {!errors.durationDays && <span id="group-habit-duration-hint" className="mt-1 block text-xs leading-5 text-(--habits-muted)">تعداد نوبت‌ها از مدت دوره و برنامهٔ تکرار حساب می‌شود.</span>}
        </Field>
        <fieldset><legend className="mb-2 text-sm font-bold text-(--habits-ink)">نوع عادت گروه</legend><div className="grid grid-cols-2 gap-2"><Choice label="مثبت · ساختن" active={values.polarity === "positive"} onClick={() => onChange("polarity", "positive")} /><Choice label="منفی · ترک کردن" active={values.polarity === "negative"} onClick={() => onChange("polarity", "negative")} /></div></fieldset>
        <JalaliCalendar value={values.startDate} error={errors.startDate} onChange={(value) => onChange("startDate", value)} />
    </div>
  </section>;
}

function JalaliCalendar({ value, error, onChange }: { value: string; error?: string; onChange: (value: string) => void }) {
  const selected = new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)), 12);
  const selectedParts = getJalaliParts(selected);
  const [month, setMonth] = useState({ year: selectedParts.year, month: selectedParts.month });
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open || !panelRef.current) return;
    const panel = panelRef.current;
    const scroller = panel.closest<HTMLElement>(".overflow-y-auto");
    if (!scroller) return;
    const frame = requestAnimationFrame(() => {
      const panelRect = panel.getBoundingClientRect();
      const scrollRect = scroller.getBoundingClientRect();
      const bottomOverflow = panelRect.bottom - scrollRect.bottom + 10;
      const topOverflow = scrollRect.top - panelRect.top + 10;
      const delta = bottomOverflow > 0 ? bottomOverflow : topOverflow > 0 ? -topOverflow : 0;
      if (delta) scroller.scrollTo({ top: scroller.scrollTop + delta, behavior: "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, month]);
  const monthStart = jalaliToDate(month.year, month.month, 1);
  const monthLength = jalaliMonthDays(month.year, month.month);
  const offset = (monthStart.getDay() + 1) % 7;
  const cells = Array.from({ length: Math.ceil((offset + monthLength) / 7) * 7 }, (_, index) => {
    const day = index - offset + 1;
    return day < 1 || day > monthLength ? null : { day, date: jalaliToDate(month.year, month.month, day) };
  });
  const move = (delta: number) => { let year = month.year; let next = month.month + delta; if (next < 1) { year--; next = 12; } if (next > 12) { year++; next = 1; } setMonth({ year, month: next }); };
  const todayKey = localDateKey(new Date());
  const toggle = () => {
    if (open) { setOpen(false); return; }
    setMonth({ year: selectedParts.year, month: selectedParts.month });
    setOpen(true);
  };
  const choose = (date: Date) => {
    const key = localDateKey(date);
    if (key < todayKey) return;
    onChange(key);
    setOpen(false);
  };
  return <div className="min-w-0">
    <span className="mb-1.5 block text-sm font-medium text-(--habits-ink)">تاریخ شروع</span>
    <button type="button" aria-expanded={open} aria-controls="group-start-date-calendar" onClick={toggle} className={`${inputClass(error)} flex items-center justify-between text-right transition hover:border-(--habits-primary) ${open ? "border-(--habits-primary)" : ""}`} aria-label="انتخاب تاریخ شروع" aria-invalid={Boolean(error)} aria-describedby={error ? "start-date-error" : undefined}>
      <span>{formatJalaliDate(value) || "تاریخ شروع را انتخاب کن"}</span><CalendarDays size={18} aria-hidden="true" />
    </button>
    {error && <p id="start-date-error" role="alert" className="mt-1 text-sm text-(--feedback-error)">{error}</p>}
    {open && <section ref={panelRef} id="group-start-date-calendar" className="mt-2 flex w-full min-w-0 flex-col rounded-2xl border border-(--habits-border) bg-background p-3 shadow-lg sm:p-4" aria-label="تقویم انتخاب تاریخ" dir="rtl" onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); setOpen(false); } }}>
      <header className="mb-3 grid grid-cols-[38px_minmax(0,1fr)_38px] items-center gap-2 text-center text-brand-dark">
        <button type="button" onClick={() => move(-1)} aria-label="ماه قبل" className="grid size-9 place-items-center rounded-xl border border-(--habits-border) text-(--habits-primary) hover:bg-(--habits-soft)"><ChevronRight size={18} /></button>
        <strong className="text-sm font-extrabold">{jalaliMonthTitle(month.year, month.month)} {persianNumber.format(month.year)}</strong>
        <button type="button" onClick={() => move(1)} aria-label="ماه بعد" className="grid size-9 place-items-center rounded-xl border border-(--habits-border) text-(--habits-primary) hover:bg-(--habits-soft)"><ChevronLeft size={18} /></button>
      </header>
      <div className="mx-auto w-full max-w-[420px]">
        <div className="mb-1 grid grid-cols-7 gap-1.5 text-center" aria-hidden="true">{weekdayNames().map((name) => <span key={name} className="grid min-h-7 place-items-center text-[11px] font-bold text-(--habits-muted)">{name.slice(0, 1)}</span>)}</div>
        <div className="grid grid-cols-7 gap-1.5">{cells.map((cell, index) => {
          if (!cell) return <span key={`empty-${index}`} className="grid min-h-10" />;
          const key = localDateKey(cell.date);
          const isToday = key === todayKey;
          const selectedDate = key === value;
          return <button key={key} type="button" aria-label={`${cell.day.toLocaleString("fa-IR")} ${jalaliMonthTitle(month.year, month.month)}`} aria-pressed={selectedDate} disabled={key < todayKey} onClick={() => choose(cell.date)} className={`grid min-h-10 min-w-0 place-items-center rounded-[11px] border border-transparent text-[13px] transition focus-visible:outline-2 focus-visible:outline-(--habits-primary) ${selectedDate ? "border-(--habits-primary) bg-(--habits-primary) font-extrabold text-white shadow-md" : isToday ? "border-sage bg-sage-soft text-sage-dark" : key < todayKey ? "cursor-not-allowed bg-(--habits-soft) text-(--habits-muted)/50" : "bg-background text-(--habits-ink) hover:border-(--habits-search-border) hover:bg-(--habits-soft)"}`}>{cell.day.toLocaleString("fa-IR")}</button>;
        })}</div>
      </div>
      <footer className="mt-3 flex items-center justify-between gap-2 border-t border-(--habits-border) pt-3 text-xs text-(--habits-muted)">
        <span>شروع عادت از روز انتخاب‌شده</span><button type="button" onClick={() => choose(new Date())} className="min-h-9 rounded-xl border border-(--habits-border) bg-(--habits-soft) px-3 font-bold text-(--habits-primary)">امروز</button>
      </footer>
    </section>}
  </div>;
}
