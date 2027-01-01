import { useCallback, useMemo, useState } from "react";
import { createGroup, inviteGroupMembers } from "../services/createGroup.service";
import { parseLocalizedNumber, validateAll, validateStep } from "../utils/createGroupValidation";
import { localDateKey } from "../utils/jalaliDate";
import type { CreateGroupRequest, CreateGroupResponse, GroupFieldErrors, GroupFormField, GroupFormValues } from "../types/createGroup.types";

export type OnGroupCreated = (request: CreateGroupRequest, result: CreateGroupResponse) => void;
interface PendingInvitation { request: CreateGroupRequest; result: CreateGroupResponse; memberIds: string[] }

export const initialGroupValues: GroupFormValues = {
  groupName: "", privacy: "private", selectedMembers: [], title: "", description: "", polarity: "positive",
  startDate: localDateKey(new Date()), durationDays: "", goalType: "duration", target: "", unit: "", cadence: "daily",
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
    habit: { title: value.title.trim(), description: value.description.trim(), polarity: value.polarity, startDate: value.startDate,
      durationDays: value.durationDays.trim() ? parseLocalizedNumber(value.durationDays) : 40, goal, schedule,
      streakMode: value.streakMode, reminder: { enabled: value.reminderEnabled, time: value.reminderEnabled ? value.reminderTime : null }, plant: value.plant, plantName: value.plantName.trim() },
  };
}

export function useCreateGroupWizard(onCreated?: OnGroupCreated) {
  const [values, setValues] = useState<GroupFormValues>(initialGroupValues);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<GroupFieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [pendingInvitation, setPendingInvitation] = useState<PendingInvitation | null>(null);
  const update = useCallback(<K extends GroupFormField>(field: K, value: GroupFormValues[K]) => {
    if (pendingInvitation) return;
    setValues((current) => {
      if (field !== "cadence") return { ...current, [field]: value };
      const cadence = value as GroupFormValues["cadence"];
      return {
        ...current,
        cadence,
        weekdays: cadence === "weekly" ? (current.weekdays.length ? current.weekdays : [0, 1, 2, 3, 4, 5, 6]) : [],
        monthDay: cadence === "monthly" ? current.monthDay : "",
      };
    });
    setErrors((current) => { const next = { ...current }; delete next[field]; return next; });
    setFeedback(null);
  }, [pendingInvitation]);
  const validate = useCallback((currentStep = step) => {
    const nextErrors = validateStep(currentStep, values);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [step, values]);
  const next = useCallback(() => { if (!validate()) return false; setStep((current) => Math.min(4, current + 1)); setFeedback(null); return true; }, [validate]);
  const previous = useCallback(() => { setStep((current) => Math.max(0, current - 1)); setErrors({}); setFeedback(null); }, []);

  const submit = useCallback(async () => {
    if (busy) return;
    if (pendingInvitation) {
      setBusy(true);
      setFeedback(null);
      try {
        await inviteGroupMembers(pendingInvitation.result.id, pendingInvitation.memberIds);
        setPendingInvitation(null);
        setFeedback({ kind: "success", text: `گروه «${pendingInvitation.result.name}» ساخته شد و دعوت‌ها ارسال شدند.` });
        onCreated?.(pendingInvitation.request, {
          ...pendingInvitation.result,
          invitedMemberIds: pendingInvitation.memberIds,
        });
      } catch (reason) {
        const message = reason instanceof Error ? reason.message : "ارسال دعوت‌ها ناموفق بود.";
        setFeedback({ kind: "error", text: `گروه ساخته شده است، اما دعوت اعضا ارسال نشد: ${message} برای تلاش دوباره، همین دکمه را بزن.` });
      } finally {
        setBusy(false);
      }
      return;
    }

    const allErrors = validateAll(values);
    if (Object.keys(allErrors).length) { setErrors(allErrors); const first = [0, 1, 2, 3, 4].find((index) => Object.keys(validateStep(index, values)).length); if (first !== undefined) setStep(first); return; }

    setBusy(true);
    setFeedback(null);
    try {
      const request = buildRequest(values);
      const result = await createGroup(request);
      const memberIds = request.group.memberIds;
      if (memberIds.length) {
        const pending = { request, result, memberIds };
        setPendingInvitation(pending);
        try {
          await inviteGroupMembers(result.id, memberIds);
        } catch (reason) {
          const message = reason instanceof Error ? reason.message : "ارسال دعوت‌ها ناموفق بود.";
          setFeedback({ kind: "error", text: `گروه «${result.name}» ساخته شد، اما دعوت اعضا ارسال نشد: ${message} دکمهٔ زیر فقط دعوت‌ها را دوباره می‌فرستد.` });
          return;
        }
        setPendingInvitation(null);
        setFeedback({ kind: "success", text: `گروه «${result.name}» ساخته شد و دعوت‌ها ارسال شدند.` });
      } else {
        setFeedback({ kind: "success", text: `گروه «${result.name}» با موفقیت ساخته شد.` });
      }
      onCreated?.(request, { ...result, invitedMemberIds: memberIds });
    } catch (reason) {
      setFeedback({ kind: "error", text: reason instanceof Error ? reason.message : "ساخت گروه ناموفق بود." });
    } finally {
      setBusy(false);
    }
  }, [busy, onCreated, pendingInvitation, values]);

  const reset = useCallback(() => { setValues({ ...initialGroupValues, startDate: localDateKey(new Date()) }); setStep(0); setErrors({}); setFeedback(null); setPendingInvitation(null); }, []);
  const currentErrors = useMemo(() => errors, [errors]);
  return { values, step, errors: currentErrors, busy, feedback, pendingInvitation, update, next, previous, validate, submit, reset };
}
