import { GroupMemberSearch } from "./GroupMemberSearch";
import { ChoiceGroup } from "../../../shared/components/ChoiceGroup";
import { FormStepHeading } from "../../../shared/components/FormStepHeading";
import { Input } from "../../../shared/components/Input";
import type { GroupFieldErrors, GroupFormValues, GroupMember } from "../types/createGroup.types";

interface Props { values: GroupFormValues; errors: GroupFieldErrors; onChange: <K extends keyof GroupFormValues>(field: K, value: GroupFormValues[K]) => void }

export function GroupInfoStep({ values, errors, onChange }: Props) {
  const add = (member: GroupMember) => { if (!values.selectedMembers.some((current) => current.id === member.id)) onChange("selectedMembers", [...values.selectedMembers, member]); };
  const remove = (id: string) => onChange("selectedMembers", values.selectedMembers.filter((member) => member.id !== id));
  return <section className="group-info-step space-y-3" aria-labelledby="step-title">
    <FormStepHeading title="اطلاعات گروه" />
    <section className="create-habit-fields" aria-labelledby="group-info-heading">
      <div><h3 id="group-info-heading" className="text-sm font-semibold text-(--habits-ink)">گروهت را معرفی کن</h3></div>
      <Input id="group-name" label="نام گروه" required value={values.groupName} onChange={(event) => onChange("groupName", event.target.value)} minLength={3} maxLength={40} placeholder="مثلاً کتاب‌خوان‌های کوچک" hint="نام گروه باید بین ۳ تا ۴۰ حرف باشد." error={errors.groupName} />
      <ChoiceGroup label="حریم خصوصی گروه" value={values.privacy} onChange={(value) => onChange("privacy", value)} options={[{ value: "private", label: "خصوصی" }, { value: "public", label: "عمومی" }]} />
      <p className="rounded-xl bg-(--habits-water-surface) px-3 py-2 text-xs leading-5 text-(--habits-primary)" role="note">{values.privacy === "private" ? "گروه خصوصی فقط با دعوت اعضا قابل دسترسی است." : "گروه عمومی برای همه قابل مشاهده است و اعضا می‌توانند آن را پیدا کنند."}</p>
      <GroupMemberSearch selected={values.selectedMembers} onAdd={add} onRemove={remove} />
    </section>
  </section>;
}

