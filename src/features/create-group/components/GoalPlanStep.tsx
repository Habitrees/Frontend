import { ChoiceGroup } from "../../../shared/components/ChoiceGroup";
import { FormStepHeading } from "../../../shared/components/FormStepHeading";
import { Input } from "../../../shared/components/Input";
import { formatMonthDay, MonthDaySelector } from "../../../shared/components/MonthDaySelector";
import { WeekdaySelector } from "../../../shared/components/WeekdaySelector";
import { parseLocalizedNumber } from "../utils/createGroupValidation";
import type { GroupFieldErrors, GroupFormValues } from "../types/createGroup.types";

interface Props { values: GroupFormValues; errors: GroupFieldErrors; onChange: <K extends keyof GroupFormValues>(field: K, value: GroupFormValues[K]) => void }
export function GoalPlanStep({ values, errors, onChange }: Props) {
  const amount = parseLocalizedNumber(values.target);
  const goalText = values.goalType === "binary" ? "انجام یا عدم انجام"
    : Number.isFinite(amount) && amount > 0 && values.unit.trim()
      ? `${amount.toLocaleString("fa-IR")} ${values.unit.trim()}` : "";
  return <section className="space-y-3" aria-labelledby="step-title"><FormStepHeading title="هدف را مشخص کن" />
    <div className="grid grid-cols-1 gap-3 [&>aside]:hidden">
      <div className="create-habit-fields flex flex-col gap-4">
        <ChoiceGroup label="نوع هدف" value={values.goalType} onChange={(value) => onChange("goalType", value)} columns={3} options={[{ value: "duration", label: "زمانی" }, { value: "count", label: "تعدادی" }, { value: "binary", label: "انجام / عدم انجام" }]} />
        {values.goalType !== "binary" && <div className="grid gap-4 sm:grid-cols-2"><Input id="goal-target" label="مقدار هدف" inputMode="decimal" value={values.target} onChange={(event) => onChange("target", event.target.value)} placeholder="مثلاً ۲۰" hint="مقداری که باید در هر نوبت انجام بدهی." error={errors.target} /><Input id="goal-unit" label="واحد" value={values.unit} onChange={(event) => onChange("unit", event.target.value)} maxLength={20} placeholder={values.goalType === "duration" ? "مثلاً دقیقه" : "مثلاً بار"} error={errors.unit} /></div>}
        <Input id="group-habit-duration" label="مدت دوره (روز)" inputMode="numeric" value={values.durationDays} onChange={(event) => onChange("durationDays", event.target.value)} placeholder="پیش‌فرض: ۴۰ روز" hint="تعداد نوبت‌ها از مدت دوره و برنامهٔ تکرار حساب می‌شود." error={errors.durationDays} />
        <ChoiceGroup label="برنامه تکرار" value={values.cadence} onChange={(value) => onChange("cadence", value)} columns={3} options={[{ value: "daily", label: "روزانه" }, { value: "weekly", label: "هفتگی" }, { value: "monthly", label: "ماهانه" }]} />
        <div className="create-habit-schedule-box"><p>{values.cadence === "daily" ? "هر روز هفته" : values.cadence === "weekly" ? `${values.weekdays.length.toLocaleString("fa-IR")} روز در هفته` : values.monthDay ? formatMonthDay(values.monthDay) : "روز انتخاب‌نشده هر ماه"}<span> · </span>{goalText || "هدف تعیین نشده"}</p>
          {values.cadence === "monthly" && <MonthDaySelector id="month-day" value={values.monthDay} onChange={(value) => onChange("monthDay", value)} error={errors.monthDay} />}
          {values.cadence === "weekly" && <><WeekdaySelector cadence={values.cadence} selectedDays={values.weekdays} onChange={(days) => onChange("weekdays", days)} />{errors.weekdays && <p role="alert" className="mt-2 text-sm text-(--feedback-error)">{errors.weekdays}</p>}</>}
        </div>
        <p className="rounded-xl bg-(--habits-water-surface) px-3 py-2 text-xs leading-5 text-(--habits-primary)">هدف مشترک با قدم‌های کوچک و تکرارپذیر ساخته می‌شود.</p>
      </div>
    </div>
  </section>;
}
