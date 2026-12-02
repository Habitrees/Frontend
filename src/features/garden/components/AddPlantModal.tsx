import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "../../../shared/components/Button";
import { Input } from "../../../shared/components/Input";
import type { PlantKind } from "../services/garden.types";
import { plantNames } from "../utils/gardenAssets";

type Props = {
  onClose: () => void;
  onAdd: (name: string, schedule: string, kind: PlantKind) => void;
};

export function AddPlantModal({ onClose, onAdd }: Props) {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [kind, setKind] = useState<PlantKind>("lavender");
  const [submitted, setSubmitted] = useState(false);
  const nameError = submitted && name.trim().length < 2 ? "نام عادت را وارد کن." : undefined;
  const goalError = submitted && goal.trim().length < 2 ? "هدف روزانه را وارد کن." : undefined;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (name.trim().length < 2 || goal.trim().length < 2) return;
    onAdd(name, goal, kind);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-[rgba(57,44,49,0.34)] p-5" role="presentation" onMouseDown={onClose}>
      <section
        className="w-full max-w-[440px] rounded-[20px] border border-[#e9dfdf] bg-[#fffcf9] p-6 shadow-[0_18px_60px_rgba(57,44,49,0.2)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="garden-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center">
          <h2 id="garden-modal-title" className="flex-1 text-[22px] leading-none font-extrabold text-[#6e2948]">
            افزودن عادت آزمایشی
          </h2>
          <button type="button" className="text-[26px] leading-none text-[#84465b]" onClick={onClose} aria-label="بستن">×</button>
        </div>
        <p className="mb-3 text-[12px] leading-[1.8] text-[#75616a]">
          تا زمان اتصال به بک‌اند، عادت جدید فقط در همین صفحه و به‌صورت آزمایشی ایجاد می‌شود.
        </p>
        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
          <Input id="garden-habit-name" label="نام عادت" value={name} onChange={(event) => setName(event.target.value)} error={nameError} />
          <Input id="garden-habit-goal" label="هدف روزانه" value={goal} onChange={(event) => setGoal(event.target.value)} error={goalError} />
          <label className="text-[14px] text-[#75616a]" htmlFor="garden-habit-kind">نوع گیاه</label>
          <select
            id="garden-habit-kind"
            className="h-[54px] w-full rounded-xl border border-[#e9dfdf] bg-white px-3"
            value={kind}
            onChange={(event) => setKind(event.target.value as PlantKind)}
          >
            {(Object.keys(plantNames) as PlantKind[]).map((id) => <option key={id} value={id}>{plantNames[id]}</option>)}
          </select>
          <Button variant="brand" type="submit" className="mt-5 text-white">افزودن عادت</Button>
        </form>
      </section>
    </div>
  );
}
