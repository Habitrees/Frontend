import { Sprout } from "lucide-react";
import { FormStepHeading } from "../../../shared/components/FormStepHeading";
import { Input } from "../../../shared/components/Input";
import { PlantBloomImage } from "../../../shared/components/PlantBloomImage";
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
  return <section className="space-y-3" aria-labelledby="step-title"><FormStepHeading title="همراه سبزتان را انتخاب کنید" />
    <div className="space-y-3">
      <div className="space-y-3">
        <div className="create-group-plant-grid grid grid-cols-1 gap-3 sm:grid-cols-3" role="group" aria-label="انتخاب گیاه">
          {plants.map((plant) => { const active = values.plant === plant.id; return <button key={plant.id} type="button" aria-pressed={active} onClick={() => onChange("plant", plant.id)} className={`create-group-plant-card flex min-h-28 flex-col items-center justify-center gap-1 rounded-2xl border p-3 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--habits-primary) ${active ? "border-2 border-(--habits-primary) bg-(--habits-soft)" : "border-(--habits-border) bg-white hover:border-(--habits-search-border)"}`}><PlantArt plant={plant.id} /><strong className="text-(--habits-ink)">{plant.name}</strong><span className="text-xs text-(--habits-muted)">{active ? "انتخاب شده" : plant.copy}</span></button>; })}
        </div>
        <Input id="plant-name" label="نام گل" value={values.plantName} onChange={(event) => onChange("plantName", event.target.value)} maxLength={40} placeholder="مثلاً برگ آرامش" error={errors.plantName} required aria-required="true" />
        <section className="space-y-1.5 rounded-2xl border border-(--habits-border) bg-sage-soft/60 p-3" aria-labelledby="group-summary-title"><h3 id="group-summary-title" className="flex items-center gap-2 font-bold text-brand-dark"><Sprout size={18} aria-hidden="true" />خلاصه گروه</h3>
          <SummaryLine label="نام گروه" value={values.groupName || "گروه جدید"} /><SummaryLine label="حریم خصوصی" value={values.privacy === "private" ? "خصوصی" : "عمومی"} /><SummaryLine label="همراه‌ها" value={values.selectedMembers.length ? values.selectedMembers.map((member) => member.name).join("، ") : "بدون دعوت‌شده"} /><SummaryLine label="عادت" value={`${values.title || "عادت گروه"} · ${values.polarity === "positive" ? "عادت مثبت" : "ترک عادت"}`} />
          {values.description && <p className="text-sm leading-6 text-(--habits-muted)">{values.description}</p>}<SummaryLine label="هدف و برنامه" value={`${goal} · ${cadenceLabel[values.cadence]} · ${values.durationDays.trim() || "۴۰"} روز`} />{values.cadence === "weekly" && <p className="text-xs text-(--habits-muted)">روزهای هفته: {values.weekdays.map((day) => ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"][day]).join("، ")}</p>}{values.cadence === "monthly" && <p className="text-xs text-(--habits-muted)">روز {values.monthDay} هر ماه</p>}
          <SummaryLine label="شروع" value={formatJalaliDate(values.startDate)} /><SummaryLine label="قانون زنجیره" value={values.streakMode === "flexible" ? "انعطاف‌پذیر" : "سخت‌گیرانه"} /><SummaryLine label="یادآوری" value={values.reminderEnabled ? `هر روز ساعت ${values.reminderTime}` : "خاموش"} /><SummaryLine label="گیاه" value={`${plantLabel[values.plant]}${values.plantName.trim() ? ` · ${values.plantName.trim()}` : ""}`} />
        </section>
      </div>
    </div>
  </section>;
}
function SummaryLine({ label, value }: { label: string; value: string }) { return <p className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs"><span className="font-bold text-(--habits-ink)">{label}</span><span className="text-(--habits-muted)">{value}</span></p>; }
function PlantArt({ plant }: { plant: PlantKind }) {
  return <PlantBloomImage
    plant={plant}
    className="create-group-plant-art object-contain"
    aria-hidden="true"
  />;
}
