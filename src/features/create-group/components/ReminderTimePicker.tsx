import { useState } from "react";
import { Clock3, X } from "lucide-react";

interface Props {
  value: string;
  disabled?: boolean;
  error?: string;
  onChange: (value: string) => void;
}

const toFa = (value: string) => Number(value).toLocaleString("fa-IR", { minimumIntegerDigits: 2 });
const quickTimes = [
  { label: "صبح", value: "08:00" },
  { label: "ظهر", value: "12:00" },
  { label: "عصر", value: "18:00" },
  { label: "شب", value: "21:00" },
];

export function ReminderTimePicker({ value, disabled, error, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value || "09:00");
  const [hour, minute] = draft.split(":");
  const show = () => {
    setDraft(value || "09:00");
    setOpen(true);
  };

  return <div>
    <label className="mb-1.5 block text-sm font-medium text-(--habits-ink)" htmlFor="reminder-time-trigger">زمان یادآوری</label>
    <button id="reminder-time-trigger" type="button" disabled={disabled} onClick={show} aria-haspopup="dialog" aria-expanded={open} aria-invalid={Boolean(error)} aria-describedby={error ? "reminder-time-error" : undefined} className={`flex h-12 w-full items-center justify-between rounded-xl border bg-background px-4 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-(--habits-primary)/25 disabled:cursor-not-allowed disabled:opacity-50 ${error ? "border-(--feedback-error)" : "border-(--habits-search-border)"}`}>
      <span className={value ? "text-(--habits-ink)" : "text-(--habits-muted)"}>{value ? `${toFa(hour)}:${toFa(minute)}` : "زمانی برای یادآوری انتخاب کن"}</span><Clock3 size={19} aria-hidden="true" />
    </button>
    {error && <p id="reminder-time-error" role="alert" className="mt-1 text-sm text-(--feedback-error)">{error}</p>}
    {open && <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-black/35 p-3 sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="reminder-picker-title" dir="rtl" className="w-full max-w-3xl rounded-3xl border border-(--habits-border) bg-background p-4 shadow-2xl sm:p-7">
        <header className="mb-5 flex items-start justify-between gap-3">
          <div><h3 id="reminder-picker-title" className="text-lg font-extrabold text-brand-dark sm:text-xl">چه ساعتی یادآوری کنم؟</h3><p className="mt-1 text-sm text-(--habits-muted)">زمان را به دلخواه تنظیم کن.</p></div>
          <div className="rounded-2xl bg-(--habits-soft) px-4 py-2 text-lg font-extrabold text-(--habits-primary)" aria-live="polite">{toFa(hour)}:{toFa(minute)}</div>
          <button type="button" onClick={() => setOpen(false)} aria-label="بستن انتخاب ساعت" className="rounded-full p-2 text-(--habits-primary) hover:bg-(--habits-soft) focus-visible:outline-2 focus-visible:outline-(--habits-primary)"><X size={18} /></button>
        </header>
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          <section aria-label="انتخاب ساعت" className="rounded-2xl border border-(--habits-border) p-2 sm:p-4"><h4 className="mb-2 text-sm font-bold text-(--habits-muted)">ساعت</h4><div className="grid max-h-64 grid-cols-4 gap-1 overflow-y-auto sm:grid-cols-6 sm:gap-2">{Array.from({ length: 24 }, (_, index) => String(index).padStart(2, "0")).map((item) => <button key={item} type="button" aria-pressed={hour === item} onClick={() => setDraft(`${item}:${minute}`)} className={`min-h-10 rounded-xl text-sm ${hour === item ? "bg-(--habits-primary) font-bold text-white" : "text-(--habits-ink) hover:bg-(--habits-soft)"}`}>{toFa(item)}</button>)}</div></section>
          <section aria-label="انتخاب دقیقه" className="rounded-2xl border border-(--habits-border) p-2 sm:p-4"><h4 className="mb-2 text-sm font-bold text-(--habits-muted)">دقیقه</h4><div className="grid max-h-64 grid-cols-4 gap-1 overflow-y-auto sm:grid-cols-6 sm:gap-2">{Array.from({ length: 60 }, (_, index) => String(index).padStart(2, "0")).map((item) => <button key={item} type="button" aria-pressed={minute === item} onClick={() => setDraft(`${hour}:${item}`)} className={`min-h-10 rounded-xl text-sm ${minute === item ? "bg-(--habits-primary) font-bold text-white" : "text-(--habits-ink) hover:bg-(--habits-soft)"}`}>{toFa(item)}</button>)}</div></section>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="زمان‌های پیشنهادی">{quickTimes.map((item) => <button key={item.value} type="button" aria-pressed={draft === item.value} onClick={() => setDraft(item.value)} className="rounded-full border border-(--habits-border) px-3 py-2 text-sm text-(--habits-muted) hover:bg-(--habits-soft)">{item.label} {toFa(item.value.slice(0, 2))}:۰۰</button>)}</div>
        <footer className="mt-5 flex justify-end gap-2 border-t border-(--habits-border) pt-4"><button type="button" onClick={() => setOpen(false)} className="min-h-11 rounded-xl border border-(--habits-border) px-5 font-bold text-(--habits-muted)">انصراف</button><button type="button" onClick={() => { onChange(draft); setOpen(false); }} className="min-h-11 rounded-xl bg-(--habits-primary) px-5 font-bold text-white">ثبت ساعت</button></footer>
      </section>
    </div>}
  </div>;
}
