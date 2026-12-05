import { Bell } from "lucide-react";
import { Choice, StepHeading } from "./GroupFormElements";
import { ReminderTimePicker } from "./ReminderTimePicker";
import type { GroupFieldErrors, GroupFormValues } from "../types/createGroup.types";

interface Props { values: GroupFormValues; errors: GroupFieldErrors; onChange: <K extends keyof GroupFormValues>(field: K, value: GroupFormValues[K]) => void }
export function RulesReminderStep({ values, errors, onChange }: Props) {
  return <section className="space-y-3" aria-labelledby="step-title"><StepHeading title="با ریتم خودتان ادامه دهید" description={`قانون زنجیره و زمان یادآوری عادت «${values.title || "عادت گروه"}» را انتخاب کنید.`} />
    <div className="grid grid-cols-1 gap-3 [&>aside]:hidden">
      <div className="space-y-3">
        <fieldset><legend className="mb-2 text-sm font-bold text-(--habits-ink)">قانون زنجیره</legend><div className="grid grid-cols-2 gap-2"><Choice label="سخت‌گیرانه" active={values.streakMode === "strict"} onClick={() => onChange("streakMode", "strict")} /><Choice label="انعطاف‌پذیر" active={values.streakMode === "flexible"} onClick={() => onChange("streakMode", "flexible")} /></div></fieldset>
        <div className="rounded-2xl bg-sage-soft px-4 py-3 text-sage-dark"><strong>{values.streakMode === "flexible" ? "استمرار، نه کمال" : "تعهد به برنامه"}</strong><p className="mt-1 text-xs leading-6">{values.streakMode === "flexible" ? "با یک روز استراحت در هفته، زنجیره گروه حفظ می‌شود. در حالت سخت‌گیرانه، هدف باید کامل شود." : "برای حفظ زنجیره، اعضای گروه باید در همه روزهای برنامه‌ریزی‌شده هدف را کامل کنند."}</p></div>
        <section className="flex items-center gap-3 rounded-2xl border border-(--habits-border) p-3"><Bell size={20} className="shrink-0 text-(--habits-primary)" aria-hidden="true" /><div className="min-w-0 flex-1"><h3 className="font-bold text-(--habits-ink)">یادآوری روزانه</h3><p className="text-sm text-(--habits-muted)">یک تلنگر دوستانه برای اعضای گروه</p></div><label className="relative inline-flex cursor-pointer items-center"><span className="sr-only">فعال‌سازی یادآوری</span><input type="checkbox" checked={values.reminderEnabled} onChange={(event) => onChange("reminderEnabled", event.target.checked)} className="peer sr-only" /><span className="h-7 w-12 rounded-full bg-(--habits-border) transition peer-checked:bg-(--habits-primary) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--habits-primary) after:absolute after:right-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition peer-checked:after:-translate-x-5" /></label></section>
        <ReminderTimePicker value={values.reminderTime} disabled={!values.reminderEnabled} error={errors.reminderTime} onChange={(time) => onChange("reminderTime", time)} />
        {!values.reminderEnabled && <p className="-mt-2 text-xs text-(--habits-muted)">برای فعال شدن یادآوری، کلید بالا را روشن کن.</p>}
      </div>
    </div>
  </section>;
}
