import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, ChevronDown } from "lucide-react";

const dayOptions = Array.from({ length: 29 }, (_, index) => String(index + 1));

export function formatMonthDay(value: string): string {
  if (value === "30") return "روز آخر هر ماه";
  const day = Number(value);
  return Number.isInteger(day) && day > 0
    ? "روز " + day.toLocaleString("fa-IR")
    : "روز انتخاب‌نشده";
}

interface MonthDaySelectorProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function MonthDaySelector({ id, value, onChange, error }: MonthDaySelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const errorId = `${id}-error`;
  const options = ["", ...dayOptions, "30"];
  const selectedLabel = formatMonthDay(value);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="flex w-full flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-(--habits-ink)">
        روز ماه
      </label>
      <div className="relative">
        <button
          id={id}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`flex h-12 w-full items-center justify-between rounded-xl border bg-(--input-surface) px-4 text-sm font-semibold text-(--habits-ink) shadow-sm outline-none transition hover:border-(--habits-primary)/70 focus-visible:ring-2 focus-visible:ring-(--habits-primary)/20 ${
            error ? "border-(--feedback-error)" : "border-(--habits-border)"
          }`}
          onClick={() => setOpen((current) => !current)}
        >
          <span className={value ? "text-(--habits-ink)" : "text-(--habits-subtle-text)"}>{selectedLabel}</span>
          <ChevronDown size={18} aria-hidden="true" className={`text-(--habits-primary) transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="absolute inset-x-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-xl border border-(--habits-border) bg-(--input-surface) p-1 shadow-[0_14px_35px_rgba(83,48,67,0.18)]" role="listbox" aria-label="انتخاب روز ماه">
            <div className="max-h-64 overflow-y-auto pe-1">
              {options.map((option) => {
                const isLastDay = option === "30";
                const selected = option === value;
                return (
                  <button
                    key={option || "empty"}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 text-right text-sm transition ${
                      selected
                        ? "bg-(--habits-soft) font-bold text-(--habits-primary)"
                        : isLastDay
                          ? "mt-1 border-t border-(--habits-border) bg-(--habits-soft)/50 font-bold text-(--habits-primary) hover:bg-(--habits-soft)"
                          : "text-(--habits-ink) hover:bg-(--habits-soft)/70"
                    }`}
                    onClick={() => {
                      onChange(option);
                      setOpen(false);
                    }}
                  >
                    <span>{formatMonthDay(option)}</span>
                    {selected && <Check size={16} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {value === "30" && (
        <p className="rounded-lg bg-(--habits-soft) px-3 py-2 text-xs font-semibold text-(--habits-primary)" role="status">
          آخرین روز هر ماه انتخاب شده است
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-1 text-xs font-semibold text-(--feedback-error)">
          <AlertCircle size={14} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
