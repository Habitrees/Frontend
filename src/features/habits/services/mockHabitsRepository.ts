import { createMockHabits, localDateKey } from "../data/mockHabits";
import type { CreateHabitInput, Habit, RecordHabitInput, UpdateHabitInput } from "../types";
import type { HabitsRepository } from "./habitsRepository";

function cloneHabit(habit: Habit): Habit {
  return {
    ...habit,
    measurement: { ...habit.measurement },
    ownership: { ...habit.ownership },
    schedule: {
      ...habit.schedule,
      ...(habit.schedule.weekdays
        ? { weekdays: [...habit.schedule.weekdays] }
        : {}),
      ...(habit.schedule.monthDays
        ? { monthDays: [...habit.schedule.monthDays] }
        : {}),
    },
    today: { ...habit.today },
    stats: { ...habit.stats },
    ...(habit.reminder ? { reminder: { ...habit.reminder } } : {}),
  };
}

/** In-memory demonstration only; no server rules for streaks or missed days. */
export class MockHabitsRepository implements HabitsRepository {
  private items: Habit[];
  private nextCustomId = 1;
  private readonly now: Date;

  constructor(
    now = new Date(),
    fixtures: readonly Habit[] = createMockHabits(now)
  ) {
    this.now = new Date(now);
    this.items = fixtures.map(cloneHabit);
  }

  async getHabits(signal?: AbortSignal): Promise<Habit[]> {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    return this.items.map(cloneHabit);
  }

  async createHabit(input: CreateHabitInput): Promise<Habit> {
    const title = input.title.trim();
    const subtitle = input.subtitle.trim();
    if (title.length < 2 || title.length > 80 || subtitle.length > 120) {
      throw new Error('Invalid habit details');
    }
    if (!input.startDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.startDate)) {
      throw new Error('Invalid start date');
    }
    if (input.measurement.type !== 'binary' &&
      (!Number.isFinite(input.measurement.target) || input.measurement.target <= 0 || !input.measurement.unit.trim())) {
      throw new Error('Invalid habit target');
    }
    if (input.cadence === 'weekly' && (!input.schedule.weekdays?.length || input.schedule.weekdays.some(day => day < 0 || day > 6))) {
      throw new Error('Invalid weekly schedule');
    }
    if (input.cadence === 'monthly' && (!input.schedule.monthDays?.length || input.schedule.monthDays.some(day => day < 1 || day > 31))) {
      throw new Error('Invalid monthly schedule');
    }

    const now = new Date(this.now);
    const todayDate = localDateKey(now);
    const isScheduled = (date: Date) => {
      if (input.cadence === 'daily') return true;
      if (input.cadence === 'weekly') return Boolean(input.schedule.weekdays?.includes(date.getDay()));
      return Boolean(input.schedule.monthDays?.includes(date.getDate()));
    };

    let nextDueDate: string | null = null;
    const firstCandidate = input.startDate > todayDate
      ? new Date(Number(input.startDate.slice(0, 4)), Number(input.startDate.slice(5, 7)) - 1, Number(input.startDate.slice(8, 10)))
      : now;
    for (let offset = 0; offset <= 370; offset += 1) {
      const candidate = new Date(firstCandidate.getFullYear(), firstCandidate.getMonth(), firstCandidate.getDate() + offset);
      const key = localDateKey(candidate);
      if (key >= input.startDate && isScheduled(candidate)) {
        nextDueDate = key;
        break;
      }
    }

    const dueToday = input.startDate <= todayDate && isScheduled(now);
    let plannedOccurrences = 0;
    const [startYear, startMonth, startDay] = input.startDate.split('-').map(Number);
    const firstPlannedDate = new Date(startYear, startMonth - 1, startDay);
    for (const cursor = new Date(firstPlannedDate); cursor <= now; cursor.setDate(cursor.getDate() + 1)) {
      if (isScheduled(cursor)) plannedOccurrences += 1;
    }

    const created: Habit = {
      id: `custom-${this.nextCustomId++}`,
      title,
      subtitle,
      polarity: input.polarity,
      cadence: input.cadence,
      streakMode: input.streakMode,
      measurement: { ...input.measurement },
      ownership: { type: 'personal' },
      schedule: {
        ...(input.schedule.weekdays ? { weekdays: [...input.schedule.weekdays] } : {}),
        ...(input.schedule.monthDays ? { monthDays: [...input.schedule.monthDays] } : {}),
      },
      today: {
        date: todayDate,
        due: dueToday,
        canRecord: dueToday,
        status: 'pending',
        nextDueDate,
        isMakeup: false,
      },
      stats: {
        successfulOccurrences: 0,
        plannedOccurrences,
        completionPercent: 0,
        currentStreak: 0,
        bestStreak: 0,
        plantStage: 1,
      },
      status: 'active',
      icon: 'mindfulness',
      startDate: input.startDate,
      reminder: { ...input.reminder },
      plant: input.plant,
      plantName: input.plantName.trim(),
      isOngoing: true,
      createdAt: todayDate,
    };

    this.items = [created, ...this.items];
    return cloneHabit(created);
  }

  async recordHabit(habitId: string, input: RecordHabitInput): Promise<Habit> {
    const item = this.items.find((entry) => entry.id === habitId);
    if (!item) throw new Error("Habit not found");
    if (
      item.status !== "active" ||
      !item.today.canRecord ||
      item.today.date !== input.date
    ) {
      throw new Error("This habit is not available for today's check-in");
    }
    if (!["pending", "completed"].includes(input.status))
      throw new Error("Invalid check-in status");
    const before = item.today.status === "completed" ? 1 : 0;
    const after = input.status === "completed" ? 1 : 0;
    item.today = { ...item.today, status: input.status };
    // Demo-only counter, not an implementation of Django's progress or streak rules.
    item.stats.successfulOccurrences = Math.min(
      item.stats.plannedOccurrences,
      Math.max(0, item.stats.successfulOccurrences + after - before)
    );
    item.stats.completionPercent =
      item.stats.plannedOccurrences > 0
        ? Math.min(
            99,
            Math.round(
              (100 * item.stats.successfulOccurrences) /
                item.stats.plannedOccurrences
            )
          )
        : 0;
    if (item.isOngoing && item.stats.plannedOccurrences > 0) {
      item.stats.completionPercent = Math.min(100, Math.round(
        (100 * item.stats.successfulOccurrences) / item.stats.plannedOccurrences
      ));
    }
    // Terminal completion for the demo only. Real end-date and makeup policies belong to Django.
    if (
      !item.isOngoing &&
      item.stats.plannedOccurrences > 0 &&
      item.stats.successfulOccurrences === item.stats.plannedOccurrences
    ) {
      item.stats.completionPercent = 100;
      item.stats.plantStage = 5;
      item.status = "completed";
      item.today = {
        ...item.today,
        due: false,
        canRecord: false,
        nextDueDate: null,
        isMakeup: false,
      };
    }
    // Today's fixture represents a continuous run. Change only the demo's current streak;
    // strict/flexible recovery, missed occurrences and authoritative best streak belong to Django.
    item.stats.currentStreak = Math.max(
      0,
      item.stats.currentStreak + after - before
    );
    item.stats.bestStreak = Math.max(
      item.stats.bestStreak,
      item.stats.currentStreak
    );
    return cloneHabit(item);
  }

  async updateHabit(habitId: string, input: UpdateHabitInput): Promise<Habit> {
    const item = this.items.find((entry) => entry.id === habitId);
    if (!item) throw new Error("Habit not found");
    if (item.ownership.type === "group")
      throw new Error("Group challenge is read-only in this mock");
    const title = input.title.trim();
    const subtitle = input.subtitle.trim();
    if (title.length < 2 || title.length > 80 || subtitle.length > 120)
      throw new Error("Invalid habit details");
    item.title = title;
    item.subtitle = subtitle;
    return cloneHabit(item);
  }

  async deleteHabit(habitId: string): Promise<void> {
    const item = this.items.find((entry) => entry.id === habitId);
    if (!item) throw new Error("Habit not found");
    if (item.ownership.type === "group")
      throw new Error("Group challenge is read-only in this mock");
    this.items = this.items.filter((entry) => entry.id !== habitId);
  }
}

export const mockHabitsRepository = new MockHabitsRepository();
