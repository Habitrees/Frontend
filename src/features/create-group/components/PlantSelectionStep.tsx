import { Sprout } from "lucide-react";
import { Field, StepHeading } from "./GroupFormElements";
import { inputClass } from "../utils/createGroupStyles";
import { formatJalaliDate } from "../utils/jalaliDate";
import { parseLocalizedNumber } from "../utils/createGroupValidation";
import type { GroupFieldErrors, GroupFormValues, PlantKind } from "../types/createGroup.types";

interface Props { values: GroupFormValues; errors: GroupFieldErrors; onChange: <K extends keyof GroupFormValues>(field: K, value: GroupFormValues[K]) => void }
const plants: { id: PlantKind; name: string; copy: string }[] = [
  { id: "pothos", name: "پتوس", copy: "رشد آسان" },
  { id: "sansevieria", name: "سانسوریا", copy: "استوار و مقاوم" },
  { id: "orchid", name: "ارکیده", copy: "زیبا و شکوفا" },
];
const cadenceLabel: Record<GroupFormValues["cadence"], string> = { daily: "روزانه", weekly: "هفتگی", monthly: "ماهانه" };
const plantLabel: Record<PlantKind, string> = { pothos: "پتوس", sansevieria: "سانسوریا", orchid: "ارکیده" };
export function PlantSelectionStep({ values, errors, onChange }: Props) {
  const amount = parseLocalizedNumber(values.target);
  const goal = values.goalType === "binary" ? "انجام / عدم انجام" : `${amount.toLocaleString("fa-IR")} ${values.unit}`;
  return <section className="space-y-3" aria-labelledby="step-title"><StepHeading title="همراه سبزتان را انتخاب کنید" description="با هر بار همراهی، گیاه گروه یک قدم رشد می‌کند." />
    <div className="space-y-3">
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="group" aria-label="انتخاب گیاه">
          {plants.map((plant) => { const active = values.plant === plant.id; return <button key={plant.id} type="button" aria-pressed={active} onClick={() => onChange("plant", plant.id)} className={`flex min-h-32 flex-col items-center justify-center gap-1 rounded-2xl border p-3 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--habits-primary) ${active ? "border-2 border-(--habits-primary) bg-(--habits-soft)" : "border-(--habits-border) bg-white hover:border-(--habits-search-border)"}`}><PlantArt plant={plant.id} /><strong className="text-(--habits-ink)">{plant.name}</strong><span className="text-xs text-(--habits-muted)">{active ? "انتخاب شده" : plant.copy}</span></button>; })}
        </div>
        <Field id="plant-name" label="نام گیاه" error={errors.plantName}><input id="plant-name" value={values.plantName} onChange={(event) => onChange("plantName", event.target.value)} maxLength={40} placeholder="مثلاً برگ آرامش" className={inputClass(errors.plantName)} aria-invalid={Boolean(errors.plantName)} /></Field>
        <section className="space-y-1.5 rounded-2xl border border-(--habits-border) bg-sage-soft/60 p-3" aria-labelledby="group-summary-title"><h3 id="group-summary-title" className="flex items-center gap-2 font-bold text-brand-dark"><Sprout size={18} aria-hidden="true" />خلاصه گروه</h3>
          <SummaryLine label="نام گروه" value={values.groupName || "گروه جدید"} /><SummaryLine label="حریم خصوصی" value={values.privacy === "private" ? "خصوصی" : "عمومی"} /><SummaryLine label="همراه‌ها" value={values.selectedMembers.length ? values.selectedMembers.map((member) => member.name).join("، ") : "بدون دعوت‌شده"} /><SummaryLine label="عادت" value={`${values.title || "عادت گروه"} · ${values.polarity === "positive" ? "عادت مثبت" : "ترک عادت"}`} />
          {values.description && <p className="text-sm leading-6 text-(--habits-muted)">{values.description}</p>}<SummaryLine label="هدف و برنامه" value={`${goal} · ${cadenceLabel[values.cadence]}`} />{values.cadence === "weekly" && <p className="text-xs text-(--habits-muted)">روزهای هفته: {values.weekdays.map((day) => ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"][day]).join("، ")}</p>}{values.cadence === "monthly" && <p className="text-xs text-(--habits-muted)">روز {values.monthDay} هر ماه</p>}
          <SummaryLine label="شروع" value={formatJalaliDate(values.startDate)} /><SummaryLine label="قانون زنجیره" value={values.streakMode === "flexible" ? "انعطاف‌پذیر" : "سخت‌گیرانه"} /><SummaryLine label="یادآوری" value={values.reminderEnabled ? `هر روز ساعت ${values.reminderTime}` : "خاموش"} /><SummaryLine label="گیاه" value={`${plantLabel[values.plant]}${values.plantName.trim() ? ` · ${values.plantName.trim()}` : ""}`} />
        </section>
      </div>
    </div>
  </section>;
}
function SummaryLine({ label, value }: { label: string; value: string }) { return <p className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs"><span className="font-bold text-(--habits-ink)">{label}</span><span className="text-(--habits-muted)">{value}</span></p>; }
function PlantArt({ plant }: { plant: PlantKind }) {
  return <svg viewBox="0 0 120 120" className="size-[72px] sm:size-[92px]" aria-hidden="true">
    <ellipse cx="60" cy="108" rx="31" ry="5" fill="var(--habits-border)" />
    {plant === "pothos" && <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M60 82C58 63 58 42 47 24M60 76C65 58 77 43 83 27M58 68C43 59 32 48 28 35M62 62C76 57 88 49 94 38" fill="none" stroke="var(--sage)" strokeWidth="3" />
      <path d="M48 32C31 30 24 19 28 9C42 8 52 17 48 32Z" fill="var(--sage)" />
      <path d="M76 39C75 23 85 13 98 15C100 29 91 39 76 39Z" fill="var(--sage-soft)" />
      <path d="M35 53C20 50 15 39 21 29C35 31 42 41 35 53Z" fill="var(--sage-dark)" />
      <path d="M80 61C81 46 92 39 104 44C103 57 94 65 80 61Z" fill="var(--sage)" />
      <path d="M55 58C41 57 35 47 40 37C53 38 60 47 55 58Z" fill="var(--sage)" />
      <path d="M65 49C66 36 76 29 87 34C85 46 77 52 65 49Z" fill="var(--sage-soft)" />
    </g>}
    {plant === "sansevieria" && <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M60 88C53 61 35 38 37 11C51 25 61 49 62 86Z" fill="var(--sage-dark)" />
      <path d="M60 88C59 56 65 28 79 8C84 34 78 62 65 88Z" fill="var(--sage)" />
      <path d="M58 88C45 62 19 50 15 27C37 35 54 57 63 87Z" fill="var(--sage)" />
      <path d="M63 88C68 57 88 39 102 27C101 54 82 76 66 90Z" fill="var(--sage-soft)" />
      <path d="M60 88C53 64 49 43 50 20M62 87C65 57 72 32 79 10" fill="none" stroke="var(--registration-panel-copy)" strokeWidth="2" />
    </g>}
    {plant === "orchid" && <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M59 88C57 63 58 37 58 16" fill="none" stroke="var(--sage)" strokeWidth="3" />
      <path d="M59 82C43 68 28 69 22 80C35 89 49 91 59 86Z" fill="var(--sage)" />
      <path d="M61 84C73 68 90 69 98 79C87 91 72 93 61 88Z" fill="var(--sage-soft)" />
      <path d="M58 44C45 35 43 22 53 16C63 23 65 34 58 44Z" fill="var(--sage-soft)" />
      <path d="M59 20C49 13 51 3 61 2C70 9 68 17 59 20Z" fill="var(--registration-botanical-end)" />
      <path d="M59 20C69 10 80 15 77 26C68 31 61 27 59 20Z" fill="var(--habits-search-border)" />
      <path d="M59 20C49 22 43 31 51 38C61 37 64 29 59 20Z" fill="var(--registration-botanical-end)" />
      <circle cx="60" cy="21" r="3" fill="var(--brand)" />
      <path d="M58 48C72 41 82 46 82 57C72 64 61 59 58 48Z" fill="var(--registration-botanical-end)" />
    </g>}
    <path d="M43 86L77 86L72 108H48L43 86Z" fill="var(--registration-botanical-end)" />
    <path d="M41 84H79V89H41V84Z" fill="var(--habits-search-border)" />
  </svg>;
}
