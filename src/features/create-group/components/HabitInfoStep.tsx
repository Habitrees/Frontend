import { ChoiceGroup } from "../../../shared/components/ChoiceGroup";
import { FormStepHeading } from "../../../shared/components/FormStepHeading";
import { Input } from "../../../shared/components/Input";
import { PersianDatePicker } from "../../../shared/components/PersianDatePicker";
import type { GroupFieldErrors, GroupFormValues } from "../types/createGroup.types";

const persianNumber = new Intl.NumberFormat("fa-IR", { useGrouping: false });

interface Props { values: GroupFormValues; errors: GroupFieldErrors; onChange: <K extends keyof GroupFormValues>(field: K, value: GroupFormValues[K]) => void }
export function HabitInfoStep({ values, errors, onChange }: Props) {
  return <section className="space-y-3" aria-labelledby="step-title">
    <FormStepHeading title="عادت گروه را معرفی کن" />
    <div className="create-habit-fields flex flex-col gap-4">
        <Input id="habit-title" label="نام عادت گروه" required value={values.title} onChange={(event) => onChange("title", event.target.value)} maxLength={80} placeholder="مثلاً مطالعه روزانه" error={errors.title} />
        <Input id="habit-description" label="توضیحات" value={values.description} onChange={(event) => onChange("description", event.target.value)} maxLength={120} placeholder="مثلاً هر شب ۲۰ دقیقه کتاب بخوانم" error={errors.description} />
        <ChoiceGroup label="نوع عادت" value={values.polarity} onChange={(value) => onChange("polarity", value)} options={[{ value: "positive", label: "مثبت · ساختن" }, { value: "negative", label: "منفی · ترک کردن" }]} />
        <PersianDatePicker value={values.startDate} error={errors.startDate} onChange={(value) => onChange("startDate", value)} />
    </div>
  </section>;
}
