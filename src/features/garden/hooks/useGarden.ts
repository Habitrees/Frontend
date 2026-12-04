
import { useCallback, useEffect, useMemo, useState } from "react";

import { gardenService } from "../services/garden.service";

import type {
  GardenFilter,
  GardenSlot,
  Habit,
} from "../services/garden.types";

const MAX_GARDEN_SLOTS = 5;

export function useGarden() {
  // اطلاعات عادت‌ها
  const [habits, setHabits] = useState<Habit[]>([]);
  const [gardenHabits, setGardenHabits] = useState<Habit[]>([]);

  // فیلتر گیاه‌ها
  const [filter, setFilter] = useState<GardenFilter>("all");

  // گیاه انتخاب‌شده
  const [selectedPlantId, setSelectedPlantId] =
    useState<string | null>(null);

  // وضعیت درخواست‌ها
  const [isLoadingGarden, setIsLoadingGarden] = useState(true);
  const [isLoadingHabits, setIsLoadingHabits] = useState(false);
  const [isUpdatingHabit, setIsUpdatingHabit] = useState(false);

  // خطاها
  const [error, setError] = useState<string | null>(null);
  const [pickerError, setPickerError] = useState<string | null>(null);

  // دریافت اطلاعات واقعی باغچه از بک‌اند
  const refreshGarden = useCallback(async () => {
    try {
      const result = await gardenService.listGardenHabits();

      const next = result.slice(0, MAX_GARDEN_SLOTS);

      setGardenHabits(next);

      setSelectedPlantId((current) =>
        current && next.some((habit) => habit.id === current)
          ? current
          : next[0]?.id ?? null
      );

      setError(null);
    } catch (err) {
      console.error("Garden loading error:", err);

      setError("دریافت اطلاعات باغچه ناموفق بود.");
    } finally {
      setIsLoadingGarden(false);
    }
  }, []);

  // دریافت باغچه هنگام ورود به صفحه
  
  // دریافت باغچه هنگام ورود به صفحه
  useEffect(() => {
    let isActive = true;

    gardenService
      .listGardenHabits()
      .then((result) => {
        if (!isActive) return;

        const next = result.slice(0, MAX_GARDEN_SLOTS);

        setGardenHabits(next);

        setSelectedPlantId((current) =>
          current && next.some((habit) => habit.id === current)
            ? current
            : next[0]?.id ?? null
        );

        setError(null);
      })
      .catch((err) => {
        if (!isActive) return;

        console.error("Garden loading error:", err);
        setError("دریافت اطلاعات باغچه ناموفق بود.");
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingGarden(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);


  // دریافت تمام عادت‌ها برای منوی سه‌نقطه
  const loadHabits = useCallback(async () => {
    setIsLoadingHabits(true);
    setPickerError(null);

    try {
      const result = await gardenService.listHabits();

      setHabits(result);
    } catch (err) {
      console.error("Habits loading error:", err);

      setPickerError("دریافت فهرست عادت‌ها ناموفق بود.");
    } finally {
      setIsLoadingHabits(false);
    }
  }, []);

  // انتخاب یا حذف عادت از باغچه
  const toggleHabit = useCallback(
    async (id: string) => {
      if (isUpdatingHabit) return;

      const isSelected = gardenHabits.some(
        (habit) => habit.id === id
      );

      // جلوگیری از انتخاب عادت ششم
      if (
        !isSelected &&
        gardenHabits.length >= MAX_GARDEN_SLOTS
      ) {
        setPickerError("باغچه حداکثر ۵ جایگاه دارد.");
        return;
      }

      // بررسی وجود عادت در فهرست
      if (
        !isSelected &&
        !habits.some((habit) => habit.id === id)
      ) {
        setPickerError("این عادت در فهرست موجود نیست.");
        return;
      }

      setIsUpdatingHabit(true);
      setPickerError(null);

      try {
        // ذخیره انتخاب یا حذف در بک‌اند
        await gardenService.setGardenVisibility(
          id,
          !isSelected
        );

        // دریافت مجدد اطلاعات واقعی باغچه
        const result = await gardenService.listGardenHabits();

        const next = result.slice(0, MAX_GARDEN_SLOTS);

        setGardenHabits(next);

        // به‌روزرسانی گیاه انتخاب‌شده
        setSelectedPlantId((current) => {
          if (isSelected && current === id) {
            return next[0]?.id ?? null;
          }

          if (
            !isSelected &&
            next.some((habit) => habit.id === id)
          ) {
            return id;
          }

          return current ?? next[0]?.id ?? null;
        });
      } catch (err) {
        console.error("Garden update error:", err);

        setPickerError(
          "ذخیره تغییر در باغچه ناموفق بود. اتصال به سرور را بررسی کن."
        );
      } finally {
        setIsUpdatingHabit(false);
      }
    },
    [gardenHabits, habits, isUpdatingHabit]
  );

  // ساخت پنج جایگاه باغچه
  const slots = useMemo<GardenSlot[]>(
    () =>
      Array.from(
        { length: MAX_GARDEN_SLOTS },
        (_, index) => gardenHabits[index]?.id ?? null
      ),
    [gardenHabits]
  );

  // گیاه‌های قابل نمایش در صحنه باغچه
  const visibleHabits = useMemo(
    () =>
      slots.map(
        (id) =>
          gardenHabits.find((habit) => habit.id === id) ?? null
      ),
    [slots, gardenHabits]
  );

  // عادت‌های انتخاب‌شده در باغچه
  const chosenHabits = useMemo(
    () => gardenHabits.slice(0, MAX_GARDEN_SLOTS),
    [gardenHabits]
  );

  // فیلتر گیاه‌ها بر اساس مرحله رشد دریافتی از بک‌اند
  const filteredHabits = useMemo(
    () =>
      chosenHabits.filter((habit) => {
        if (filter === "all") return true;

        const complete = habit.growthStage === "bloom";

        return filter === "complete" ? complete : !complete;
      }),
    [chosenHabits, filter]
  );

  // شمارش گیاه‌ها
  const counts = useMemo(
    () => ({
      all: chosenHabits.length,

      complete: chosenHabits.filter(
        (habit) => habit.growthStage === "bloom"
      ).length,

      growing: chosenHabits.filter(
        (habit) => habit.growthStage !== "bloom"
      ).length,
    }),
    [chosenHabits]
  );

  return {
    // اطلاعات
    habits,
    gardenHabits,
    slots,
    visibleHabits,
    chosenHabits,
    filteredHabits,
    counts,

    // فیلتر
    filter,
    setFilter,

    // گیاه انتخاب‌شده
    selectedPlantId,
    setSelectedPlantId,

    // وضعیت درخواست‌ها
    isLoadingGarden,
    isLoadingHabits,
    isUpdatingHabit,

    // خطاها
    error,
    pickerError,

    // عملیات
    refreshGarden,
    loadHabits,
    toggleHabit,
  };
}
