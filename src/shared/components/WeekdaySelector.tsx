const days = [
  { label: "شنبه", value: 6 },
  { label: "یکشنبه", value: 0 },
  { label: "دوشنبه", value: 1 },
  { label: "سه‌شنبه", value: 2 },
  { label: "چهارشنبه", value: 3 },
  { label: "پنجشنبه", value: 4 },
  { label: "جمعه", value: 5 },
];

export function WeekdaySelector({
  cadence,
  selectedDays,
  onChange,
}: {
  cadence: "daily" | "weekly";
  selectedDays: readonly number[];
  onChange: (days: number[]) => void;
}) {
  return (
    <div className="create-habit-weekdays grid grid-cols-7 gap-1" aria-label="روزهای هفته">
      {days.map((day) => {
        const selected = cadence === "daily" || selectedDays.includes(day.value);
        return (
          <button
            key={day.value}
            type="button"
            aria-label={day.label}
            aria-pressed={selected}
            disabled={cadence === "daily"}
            className={`min-h-10 min-w-0 rounded-full border px-1 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--habits-primary) disabled:cursor-default ${selected ? "is-selected border-(--habits-primary) bg-(--habits-primary) text-white" : "border-(--habits-border) bg-white text-(--habits-primary) hover:border-(--habits-search-border)"}`}
            onClick={() => {
              const next = selectedDays.includes(day.value)
                ? selectedDays.filter((value) => value !== day.value)
                : [...selectedDays, day.value];
              onChange(days.map(({ value }) => value).filter((value) => next.includes(value)));
            }}
          >
            {day.label}
          </button>
        );
      })}
    </div>
  );
}
