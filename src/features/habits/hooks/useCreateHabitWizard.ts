import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { z } from "zod";
import { localDateKey } from "../data/mockHabits";
import { parseLocalizedNumber } from "../utils/parseLocalizedNumber";
import type {
  CreateHabitFieldErrors,
  CreateHabitFormValues,
  CreateHabitInput,
  HabitCadence,
} from "../types";

const defaultValues: CreateHabitFormValues = {
  title: "",
  description: "",
  polarity: "positive",
  startDate: localDateKey(new Date()),
  startDateConfirmed: false,
  durationDays: "",
  goalType: "duration",
  target: "",
  unit: "",
  cadence: "daily",
  weekdays: [6, 0, 1, 2, 3, 4, 5],
  monthDay: "",
  streakMode: "flexible",
  reminderEnabled: false,
  reminderTime: "",
  plant: "pothos",
  plantName: "",
};

function isValidDateKey(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(year, month - 1, day, 12);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

const basicsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "نام عادت باید حداقل ۲ حرف داشته باشد.")
    .max(80, "نام عادت نمی‌تواند بیشتر از ۸۰ حرف باشد."),
  description: z.string().max(120, "توضیحات نمی‌تواند بیشتر از ۱۲۰ حرف باشد."),
  startDate: z
    .string()
    .refine(isValidDateKey, "تاریخ شروع معتبر نیست.")
    .refine(
      (value) => value >= localDateKey(new Date()),
      "تاریخ شروع نمی‌تواند قبل از امروز باشد.",
    ),
  startDateConfirmed: z
    .boolean()
    .refine(Boolean, "تاریخ شروع را از تقویم انتخاب کن."),
});

const goalSchema = z
  .object({
    goalType: z.enum(["duration", "count", "binary"]),
    target: z.string(),
    unit: z.string(),
    durationDays: z.string(),
    cadence: z.enum(["daily", "weekly", "monthly"]),
    weekdays: z.array(z.number().int().min(0).max(6)),
    monthDay: z.string(),
  })
  .superRefine((value, context) => {
    if (value.durationDays.trim()) {
      const duration = parseLocalizedNumber(value.durationDays);
      if (!Number.isInteger(duration) || duration < 1 || duration > 730) {
        context.addIssue({
          code: "custom",
          path: ["durationDays"],
          message: "مدت دوره باید عددی صحیح بین ۱ تا ۷۳۰ روز باشد.",
        });
      }
    }
    if (value.goalType !== "binary") {
      const target = parseLocalizedNumber(value.target);
      if (!Number.isFinite(target) || target <= 0) {
        context.addIssue({
          code: "custom",
          path: ["target"],
          message: "مقدار هدف باید عددی بزرگ‌تر از صفر باشد.",
        });
      } else if (value.goalType === "count" && !Number.isInteger(target)) {
        context.addIssue({
          code: "custom",
          path: ["target"],
          message: "برای هدف تعدادی، عدد صحیح وارد کن.",
        });
      }
      if (!value.unit.trim()) {
        context.addIssue({
          code: "custom",
          path: ["unit"],
          message: "واحد هدف را وارد کن؛ مثلاً دقیقه یا بار.",
        });
      } else if (value.unit.trim().length > 20) {
        context.addIssue({
          code: "custom",
          path: ["unit"],
          message: "واحد هدف نمی‌تواند بیشتر از ۲۰ حرف باشد.",
        });
      }
    }
    if (value.cadence === "weekly" && value.weekdays.length === 0) {
      context.addIssue({
        code: "custom",
        path: ["weekdays"],
        message: "حداقل یک روز هفته را انتخاب کن.",
      });
    }
    if (value.cadence === "monthly") {
      const day = parseLocalizedNumber(value.monthDay);
      if (!Number.isInteger(day) || day < 1 || day > 30) {
        context.addIssue({
          code: "custom",
          path: ["monthDay"],
          message: "روز ماه باید بین ۱ تا ۲۹ باشد یا روز آخر ماه را انتخاب کن.",
        });
      }
    }
  });

const rulesSchema = z
  .object({
    reminderEnabled: z.boolean(),
    reminderTime: z.string(),
  })
  .superRefine((value, context) => {
    if (
      value.reminderEnabled &&
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(value.reminderTime)
    ) {
      context.addIssue({
        code: "custom",
        path: ["reminderTime"],
        message: "زمان یادآوری را به‌درستی انتخاب کن.",
      });
    }
  });

const plantSchema = z.object({
  plant: z.enum(["pothos", "sansevieria", "orchid"]),
  plantName: z
    .string()
    .trim()
    .min(1, "نام گل الزامی است.")
    .max(40, "نام گل نمی‌تواند بیشتر از ۴۰ حرف داشته باشد.")
    .refine(
      (value) => value.length === 0 || value.length >= 2,
      "اگر نامی وارد می‌کنی، باید حداقل ۲ حرف داشته باشد.",
    ),
});

function toFieldErrors(result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}): CreateHabitFieldErrors {
  const errors: CreateHabitFieldErrors = {};
  if (result.success || !result.error) return errors;

  for (const issue of result.error.issues) {
    const firstPath = issue.path[0];
    if (typeof firstPath !== "string") continue;
    const field = firstPath as keyof CreateHabitFormValues;
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

function buildSubtitle(values: CreateHabitFormValues): string {
  if (values.description.trim()) return values.description.trim();
  if (values.goalType === "binary") return "انجام یا عدم انجام";
  const unit =
    values.unit.trim() || (values.goalType === "duration" ? "دقیقه" : "بار");
  const cadenceLabel =
    values.cadence === "daily"
      ? "روزانه"
      : values.cadence === "weekly"
        ? "هفتگی"
        : "ماهانه";
  return `${parseLocalizedNumber(values.target).toLocaleString("fa-IR")} ${unit} · ${cadenceLabel}`;
}

export function useCreateHabitWizard() {
  const form = useForm<CreateHabitFormValues>({
    defaultValues,
    mode: "onChange",
  });

  const [step, setStep] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<CreateHabitFieldErrors>({});

  useWatch({ control: form.control });

  const values = form.getValues();

  const setField = <K extends keyof CreateHabitFormValues>(
    name: K,
    value: CreateHabitFormValues[K],
  ) => {
    const cadence = name === "cadence" ? value as HabitCadence : undefined;
    if (cadence) {
      form.setValue("weekdays", cadence === "weekly" ? [6, 0, 1, 2, 3, 4, 5] : [], { shouldDirty: true });
      form.setValue("monthDay", cadence === "monthly" ? form.getValues("monthDay") : "", { shouldDirty: true });
    }
    form.setValue(name, value as never, {
      shouldDirty: true,
      shouldTouch: true,
    });
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[name];
      if (name === "startDate") delete next.startDateConfirmed;
      if (name === "goalType") {
        delete next.target;
        delete next.unit;
      }
      if (name === "cadence") {
        delete next.weekdays;
        delete next.monthDay;
      }
      if (name === "reminderEnabled" && value === false)
        delete next.reminderTime;
      return next;
    });

    if (name === "startDate") {
      form.setValue("startDateConfirmed", Boolean(value), {
        shouldDirty: true,
      });
    }
  };

  const validateCurrentStep = (): boolean => {
    const current = form.getValues();
    let errors: CreateHabitFieldErrors;

    if (step === 0) {
      errors = toFieldErrors(
        basicsSchema.safeParse({
          title: current.title,
          description: current.description,
          startDate: current.startDate,
          startDateConfirmed: current.startDateConfirmed,
        }),
      );
    } else if (step === 1) {
      errors = toFieldErrors(
        goalSchema.safeParse({
          goalType: current.goalType,
          target: current.target,
          unit: current.unit,
          durationDays: current.durationDays,
          cadence: current.cadence,
          weekdays: current.weekdays,
          monthDay: current.monthDay,
        }),
      );
    } else if (step === 2) {
      errors = toFieldErrors(
        rulesSchema.safeParse({
          reminderEnabled: current.reminderEnabled,
          reminderTime: current.reminderTime,
        }),
      );
    } else {
      errors = toFieldErrors(
        plantSchema.safeParse({
          plant: current.plant,
          plantName: current.plantName,
        }),
      );
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const next = (): boolean => {
    if (!validateCurrentStep()) return false;
    setStep((current) => Math.min(3, current + 1));
    return true;
  };

  const previous = () => {
    setFieldErrors({});
    setStep((current) => Math.max(0, current - 1));
  };

  const buildInput = (): CreateHabitInput => {
    const current = form.getValues();
    const measurement =
      current.goalType === "binary"
        ? { type: "binary" as const }
        : {
            type: current.goalType,
            target: parseLocalizedNumber(current.target),
            unit: current.unit.trim(),
          };

    const schedule =
      current.cadence === "weekly"
        ? { weekdays: [...current.weekdays] }
        : current.cadence === "monthly"
          ? { monthDays: [parseLocalizedNumber(current.monthDay)] }
          : {};

    return {
      title: current.title.trim(),
      description: current.description.trim(),
      subtitle: buildSubtitle(current),
      polarity: current.polarity,
      startDate: current.startDate,
      durationDays: current.durationDays.trim() ? parseLocalizedNumber(current.durationDays) : undefined,
      cadence: current.cadence as HabitCadence,
      streakMode: current.streakMode,
      measurement,
      schedule,
      reminder: {
        enabled: current.reminderEnabled,
        time: current.reminderTime || null,
      },
      plant: current.plant,
      plantName: current.plantName.trim(),
    };
  };

  const reset = () => {
    form.reset({ ...defaultValues, startDate: localDateKey(new Date()) });
    setStep(0);
    setFieldErrors({});
  };

  return {
    step,
    values,
    fieldErrors,
    setField,
    validateCurrentStep,
    next,
    previous,
    buildInput,
    reset,
  };
}
