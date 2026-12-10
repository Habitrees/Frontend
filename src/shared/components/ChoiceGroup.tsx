interface ChoiceGroupProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  columns?: 2 | 3;
}

export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  columns = 2,
}: ChoiceGroupProps<T>) {
  return (
    <fieldset className="create-habit-fieldset min-w-0 border-0 p-0">
      {label && <legend className="mb-2 text-sm font-bold text-(--habits-ink)">{label}</legend>}
      <div className={`create-habit-choices columns-${columns} grid ${columns === 2 ? "grid-cols-2" : "grid-cols-3"} gap-2`}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              className={`create-habit-choice min-h-11 min-w-0 rounded-xl border px-3 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--habits-primary) ${selected ? "is-selected border-(--habits-primary) bg-(--habits-soft) text-(--habits-primary)" : "border-(--habits-border) bg-white text-(--habits-muted) hover:border-(--habits-search-border)"}`}
              onClick={() => onChange(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
