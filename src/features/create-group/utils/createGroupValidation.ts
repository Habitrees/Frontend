import type { GroupFieldErrors, GroupFormValues } from "../types/createGroup.types";

export function parseLocalizedNumber(value: string): number {
  const normalized = value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[٬,]/g, "").replace(/٫/g, ".").trim();
  return Number(normalized);
}

export function validateStep(step: number, value: GroupFormValues): GroupFieldErrors {
  const errors: GroupFieldErrors = {};
  if (step === 0) {
    const name = value.groupName.trim();
    if (name.length < 3) errors.groupName = "نام گروه باید حداقل ۳ حرف داشته باشد.";
    else if (name.length > 40) errors.groupName = "نام گروه نمی‌تواند بیشتر از ۴۰ حرف باشد.";
  } else if (step === 1) {
    const title = value.title.trim();
    if (title.length < 2) errors.title = "نام عادت گروه باید حداقل ۲ حرف داشته باشد.";
    else if (title.length > 80) errors.title = "نام عادت گروه نمی‌تواند بیشتر از ۸۰ حرف باشد.";
    if (value.description.length > 120) errors.description = "توضیحات نمی‌تواند بیشتر از ۱۲۰ حرف باشد.";
    if (!value.startDate) errors.startDate = "تاریخ شروع را انتخاب کن.";
  } else if (step === 2) {
    if (value.durationDays.trim()) {
      const duration = parseLocalizedNumber(value.durationDays);
      if (!Number.isInteger(duration) || duration < 1 || duration > 730) errors.durationDays = "مدت دوره باید عددی صحیح بین ۱ تا ۷۳۰ روز باشد.";
    }
    if (value.goalType !== "binary") {
      const target = parseLocalizedNumber(value.target);
      if (!Number.isFinite(target) || target <= 0) errors.target = "مقدار هدف باید بزرگ‌تر از صفر باشد.";
      else if (value.goalType === "count" && !Number.isInteger(target)) errors.target = "برای هدف تعدادی، عدد صحیح وارد کن.";
      if (!value.unit.trim()) errors.unit = "واحد هدف را وارد کن؛ مثلاً دقیقه یا بار.";
      else if (value.unit.trim().length > 20) errors.unit = "واحد نمی‌تواند بیشتر از ۲۰ حرف باشد.";
    }
    if (value.cadence === "weekly" && !value.weekdays.length) errors.weekdays = "حداقل یک روز هفته را انتخاب کن.";
    if (value.cadence === "monthly") {
      const day = parseLocalizedNumber(value.monthDay);
      if (!Number.isInteger(day) || day < 1 || day > 30) errors.monthDay = "روز ماه باید بین ۱ تا ۲۹ باشد یا روز آخر ماه را انتخاب کن.";
    }
  } else if (step === 3) {
    if (value.reminderEnabled && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value.reminderTime)) errors.reminderTime = "زمان یادآوری را به‌درستی انتخاب کن.";
  } else {
    const plantName = value.plantName.trim();
    if (!plantName) errors.plantName = "نام گل الزامی است.";
    else if (plantName.length < 2) errors.plantName = "نام گل باید حداقل ۲ حرف داشته باشد.";
    else if (plantName.length > 40) errors.plantName = "نام گل نمی‌تواند بیشتر از ۴۰ حرف باشد.";
  }
  return errors;
}

export function validateAll(values: GroupFormValues): GroupFieldErrors {
  return [0, 1, 2, 3, 4].reduce<GroupFieldErrors>((all, step) => ({ ...all, ...validateStep(step, values) }), {});
}
