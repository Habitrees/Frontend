import { GroupMemberSearch } from "./GroupMemberSearch";
import type { GroupFieldErrors, GroupFormValues, GroupMember } from "../types/createGroup.types";

interface Props { values: GroupFormValues; errors: GroupFieldErrors; onChange: <K extends keyof GroupFormValues>(field: K, value: GroupFormValues[K]) => void }

export function GroupInfoStep({ values, errors, onChange }: Props) {
  const add = (member: GroupMember) => { if (!values.selectedMembers.some((current) => current.id === member.id)) onChange("selectedMembers", [...values.selectedMembers, member]); };
  const remove = (id: string) => onChange("selectedMembers", values.selectedMembers.filter((member) => member.id !== id));
  return <section className="space-y-3" aria-labelledby="step-title">
    <div><h2 id="step-title" className="text-2xl font-extrabold text-brand-dark sm:text-[26px]">اطلاعات گروه</h2><p className="mt-1 text-sm leading-7 text-(--habits-muted)">با هم، ریشه‌های قوی‌تری می‌سازیم.</p></div>
    <section className="space-y-2.5" aria-labelledby="group-info-heading">
      <div><h3 id="group-info-heading" className="font-bold text-(--habits-ink)">گروهت را معرفی کن</h3></div>
      <div><label htmlFor="group-name" className="mb-1.5 block text-sm font-medium text-(--habits-ink)">نام گروه <span aria-hidden="true">*</span></label><input id="group-name" required value={values.groupName} onChange={(event) => onChange("groupName", event.target.value)} minLength={3} maxLength={40} placeholder="مثلاً کتاب‌خوان‌های کوچک" className={`h-12 w-full rounded-xl border bg-background px-4 text-sm text-(--habits-ink) outline-none transition focus:ring-2 focus:ring-(--habits-primary)/25 ${errors.groupName ? "border-(--feedback-error)" : "border-(--habits-search-border)"}`} aria-invalid={Boolean(errors.groupName)} aria-describedby={errors.groupName ? "group-name-error" : "group-name-hint"} />{errors.groupName ? <p id="group-name-error" role="alert" className="mt-1 text-sm text-(--feedback-error)">{errors.groupName}</p> : <p id="group-name-hint" className="mt-1 text-xs text-(--habits-muted)">نام گروه باید بین ۳ تا ۴۰ حرف باشد.</p>}</div>
      <fieldset><legend className="mb-2 text-sm font-bold text-(--habits-ink)">حریم خصوصی گروه</legend><div className="grid grid-cols-2 gap-2"><PrivacyChoice value="private" current={values.privacy} onChange={(value) => onChange("privacy", value)} /><PrivacyChoice value="public" current={values.privacy} onChange={(value) => onChange("privacy", value)} /></div></fieldset>
      <p className="rounded-xl bg-(--habits-water-surface) px-3 py-2 text-xs leading-5 text-(--habits-primary)" role="note">{values.privacy === "private" ? "گروه خصوصی فقط با دعوت اعضا قابل دسترسی است." : "گروه عمومی برای همه قابل مشاهده است و اعضا می‌توانند آن را پیدا کنند."}</p>
      <GroupMemberSearch selected={values.selectedMembers} onAdd={add} onRemove={remove} />
    </section>
  </section>;
}

function PrivacyChoice({ value, current, onChange }: { value: "private" | "public"; current: "private" | "public"; onChange: (value: "private" | "public") => void }) {
  const selected = current === value;
  const label = value === "private" ? "خصوصی" : "عمومی";
  return <label className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition ${selected ? "border-(--habits-primary) bg-(--habits-soft) text-(--habits-primary)" : "border-(--habits-border) bg-background text-(--habits-ink)"}`}><input type="radio" name="group-privacy" value={value} checked={selected} onChange={() => onChange(value)} className="accent-(--habits-primary)" />{label}</label>;
}

