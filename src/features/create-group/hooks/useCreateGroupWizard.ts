import { useCallback, useMemo, useState } from "react";
import { createGroup } from "../services/createGroup.service";
import { parseLocalizedNumber, validateAll, validateStep } from "../utils/createGroupValidation";
import { localDateKey } from "../utils/jalaliDate";
import type { CreateGroupRequest, CreateGroupResponse, GroupFieldErrors, GroupFormField, GroupFormValues } from "../types/createGroup.types";

export type OnGroupCreated = (request: CreateGroupRequest, result: CreateGroupResponse) => void;

export const initialGroupValues: GroupFormValues = {
  groupName: "", privacy: "private", selectedMembers: [], title: "", description: "", polarity: "positive",
  startDate: localDateKey(new Date()), goalType: "duration", target: "", unit: "", cadence: "daily",
  weekdays: [0, 1, 2, 3, 4, 5, 6], monthDay: "", streakMode: "flexible", reminderEnabled: false,
  reminderTime: "21:00", plant: "pothos", plantName: "",
};

function buildRequest(value: GroupFormValues): CreateGroupRequest {
  const goal = value.goalType === "binary" ? { type: value.goalType } : { type: value.goalType, target: parseLocalizedNumber(value.target), unit: value.unit.trim() };
  const schedule: CreateGroupRequest["habit"]["schedule"] = value.cadence === "weekly"
    ? { cadence: value.cadence, weekdays: [...value.weekdays] }
    : value.cadence === "monthly" ? { cadence: value.cadence, monthDays: [parseLocalizedNumber(value.monthDay)] } : { cadence: value.cadence };
  return {
    group: { name: value.groupName.trim(), privacy: value.privacy, memberIds: value.selectedMembers.map((member) => member.id) },
    habit: { title: value.title.trim(), description: value.description.trim(), polarity: value.polarity, startDate: value.startDate, goal, schedule,
      streakMode: value.streakMode, reminder: { enabled: value.reminderEnabled, time: value.reminderEnabled ? value.reminderTime : null }, plant: value.plant, plantName: value.plantName.trim() },
  };
}

export function useCreateGroupWizard(onCreated?: OnGroupCreated) {
  const [values, setValues] = useState<GroupFormValues>(initialGroupValues);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<GroupFieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const update = useCallback(<K extends GroupFormField>(field: K, value: GroupFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => { const next = { ...current }; delete next[field]; return next; });
    setFeedback(null);
  }, []);
  const validate = useCallback((currentStep = step) => {
    const nextErrors = validateStep(currentStep, values);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [step, values]);
  const next = useCallback(() => { if (!validate()) return false; setStep((current) => Math.min(4, current + 1)); setFeedback(null); return true; }, [validate]);
  const previous = useCallback(() => { setStep((current) => Math.max(0, current - 1)); setErrors({}); setFeedback(null); }, []);
  const submit = useCallback(async () => {
    const allErrors = validateAll(values);
    if (Object.keys(allErrors).length) { setErrors(allErrors); const first = [0, 1, 2, 3, 4].find((index) => Object.keys(validateStep(index, values)).length); if (first !== undefined) setStep(first); return; }
    if (busy) return;
    setBusy(true); setFeedback(null);
    try {
      const request = buildRequest(values);
      const result = await createGroup(request);
      setFeedback({ kind: "success", text: `گروه «${result.name}» با موفقیت ساخته شد.` });
      onCreated?.(request, result);
    }
    catch (reason) { setFeedback({ kind: "error", text: reason instanceof Error ? reason.message : "ساخت گروه ناموفق بود." }); }
    finally { setBusy(false); }
  }, [busy, onCreated, values]);
  const reset = useCallback(() => { setValues({ ...initialGroupValues, startDate: localDateKey(new Date()) }); setStep(0); setErrors({}); setFeedback(null); }, []);
  const currentErrors = useMemo(() => errors, [errors]);
  return { values, step, errors: currentErrors, busy, feedback, update, next, previous, validate, submit, reset };
}
