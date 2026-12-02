import type { Habit, RecordHabitInput, UpdateHabitInput } from '../types';

/** The page knows this contract, not Axios, network URLs, or local fixtures. */
export interface HabitsRepository {
  getHabits(signal?: AbortSignal): Promise<Habit[]>;
  recordHabit(habitId: string, input: RecordHabitInput): Promise<Habit>;
  updateHabit(habitId: string, input: UpdateHabitInput): Promise<Habit>;
  deleteHabit(habitId: string): Promise<void>;
}

// Live list and one-click daily log contract. The legacy demo interface
// above is retained for existing fixtures only.
import type { HabitCardData } from './habitsMapper';
import type { HabitStatusFilter, HabitSort } from '../utils/habitFilters';
export interface HabitsQuery { filter: HabitStatusFilter; ordering: HabitSort }
export interface HabitsListResult { counts: Record<HabitStatusFilter, number>; habits: HabitCardData[] }
export interface HabitsListRepository {
  getHabits(query: HabitsQuery, signal?: AbortSignal): Promise<HabitsListResult>;
  recordToday(habitId: string, localDate: string): Promise<HabitCardData>;
  undoToday(habitId: string, localDate: string): Promise<HabitCardData>;
}
