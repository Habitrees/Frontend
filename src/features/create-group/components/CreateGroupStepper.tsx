import { Check } from "lucide-react";

const labels = ["اطلاعات گروه", "اطلاعات عادت", "هدف و برنامه", "قوانین و یادآوری", "انتخاب گیاه"];

export function CreateGroupStepper({ step }: { step: number }) {
  return <nav aria-label="مراحل ساخت گروه" className="w-full">
    <ol className="grid grid-cols-5 gap-2 sm:gap-3">
      {labels.map((label, index) => {
        const complete = index < step;
        const current = index === step;
        return <li key={label} aria-current={current ? "step" : undefined} className="flex min-w-0 flex-col items-center gap-1.5 text-center">
          <span className={`grid size-8 place-items-center rounded-full text-sm font-bold ${current || complete ? "bg-(--habits-primary) text-white" : "bg-(--habits-soft) text-(--habits-muted)"}`}>
            {complete ? <Check size={16} aria-label="تکمیل‌شده" /> : (index + 1).toLocaleString("fa-IR")}
          </span>
          <span className={`min-h-9 text-[10px] leading-5 sm:min-h-6 sm:text-xs ${current ? "font-bold text-(--habits-primary)" : "text-(--habits-muted)"}`}>{label}</span>
          <span className={`h-[3px] w-full rounded-full ${index <= step ? "bg-(--habits-primary)" : "bg-(--habits-border)"}`} />
        </li>;
      })}
    </ol>
  </nav>;
}
