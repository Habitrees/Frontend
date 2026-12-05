import { Choice, Field, StepHeading } from "./GroupFormElements";
import { inputClass } from "../utils/createGroupStyles";
import { parseLocalizedNumber } from "../utils/createGroupValidation";
import type { GroupFieldErrors, GroupFormValues } from "../types/createGroup.types";

interface Props { values: GroupFormValues; errors: GroupFieldErrors; onChange: <K extends keyof GroupFormValues>(field: K, value: GroupFormValues[K]) => void }
const weekdays = [{ label: "ش", name: "شنبه", value: 6 }, { label: "ی", name: "یکشنبه", value: 0 }, { label: "د", name: "دوشنبه", value: 1 }, { label: "س", name: "سه‌شنبه", value: 2 }, { label: "چ", name: "چهارشنبه", value: 3 }, { label: "پ", name: "پنجشنبه", value: 4 }, { label: "ج", name: "جمعه", value: 5 }];
export function GoalPlanStep({ values, errors, onChange }: Props) {
  const amount = parseLocalizedNumber(values.target);
  const goalText = values.goalType === "binary" ? "انجام یا عدم انجام"
    : Number.isFinite(amount) && amount > 0 && values.unit.trim()
      ? `${amount.toLocaleString("fa-IR")} ${values.unit.trim()}` : "";
  return <section className="space-y-3" aria-labelledby="step-title"><StepHeading title="هدف را مشخص کن" description="مطالعه روزانه؛ یک هدف کوچک و قابل انجام." />
    <div className="grid grid-cols-1 gap-3 [&>aside]:hidden">
      <div className="space-y-3">
        <fieldset><legend className="mb-2 text-sm font-bold text-(--habits-ink)">نوع هدف</legend><div className="grid grid-cols-3 gap-2"><Choice label="زمانی" active={values.goalType === "duration"} onClick={() => onChange("goalType", "duration")} /><Choice label="تعدادی" active={values.goalType === "count"} onClick={() => onChange("goalType", "count")} /><Choice label="انجام / عدم انجام" active={values.goalType === "binary"} onClick={() => onChange("goalType", "binary")} /></div></fieldset>
        {values.goalType !== "binary" && <div className="grid gap-4 sm:grid-cols-2"><Field id="goal-target" label="مقدار هدف" error={errors.target}><input id="goal-target" inputMode="decimal" value={values.target} onChange={(event) => onChange("target", event.target.value)} placeholder="مثلاً ۲۰" className={inputClass(errors.target)} aria-invalid={Boolean(errors.target)} /></Field><Field id="goal-unit" label="واحد" error={errors.unit}><input id="goal-unit" value={values.unit} onChange={(event) => onChange("unit", event.target.value)} maxLength={20} placeholder={values.goalType === "duration" ? "مثلاً دقیقه" : "مثلاً بار"} className={inputClass(errors.unit)} aria-invalid={Boolean(errors.unit)} /></Field></div>}
        <fieldset><legend className="mb-2 text-sm font-bold text-(--habits-ink)">برنامه تکرار</legend><div className="grid grid-cols-3 gap-2"><Choice label="روزانه" active={values.cadence === "daily"} onClick={() => onChange("cadence", "daily")} /><Choice label="هفتگی" active={values.cadence === "weekly"} onClick={() => onChange("cadence", "weekly")} /><Choice label="ماهانه" active={values.cadence === "monthly"} onClick={() => onChange("cadence", "monthly")} /></div></fieldset>
        <div className="rounded-2xl bg-(--habits-soft)/60 px-3 py-2.5"><p className="mb-2 text-xs text-(--habits-muted)">{values.cadence === "daily" ? "هر روز" : values.cadence === "weekly" ? "روزهای انتخاب‌شده در هفته" : "یک روز در هر ماه"}{goalText && ` · ${goalText}`}</p>
          {values.cadence === "weekly" && <><div className="grid grid-cols-7 gap-1">{weekdays.map((day) => { const active = values.weekdays.includes(day.value); return <button key={day.value} type="button" aria-label={day.name} aria-pressed={active} onClick={() => onChange("weekdays", active ? values.weekdays.filter((item) => item !== day.value) : [...values.weekdays, day.value])} className={`min-h-10 rounded-full px-1 text-xs font-bold ${active ? "bg-(--habits-primary) text-white" : "bg-white text-(--habits-muted)"}`}>{day.name}</button>; })}</div>{errors.weekdays && <p role="alert" className="mt-2 text-sm text-(--feedback-error)">{errors.weekdays}</p>}</>}
          {values.cadence === "monthly" && <Field id="month-day" label="روز ماه" error={errors.monthDay}><input id="month-day" inputMode="numeric" value={values.monthDay} onChange={(event) => onChange("monthDay", event.target.value)} placeholder="مثلاً ۵" className={inputClass(errors.monthDay)} aria-invalid={Boolean(errors.monthDay)} /></Field>}
        </div>
        <p className="rounded-xl bg-(--habits-water-surface) px-3 py-2 text-xs leading-5 text-(--habits-primary)">هدف مشترک با قدم‌های کوچک و تکرارپذیر ساخته می‌شود.</p>
      </div>
    </div>
  </section>;
}
