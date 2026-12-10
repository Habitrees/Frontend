/** Live API contract, independent of transport. */
import type { HabitCardData } from './habitsMapper';
import type { HabitStatusFilter, HabitSort } from '../utils/habitFilters';
export interface HabitsQuery { filter: HabitStatusFilter; ordering: HabitSort }
export interface HabitsListResult { counts: Record<HabitStatusFilter, number>; habits: HabitCardData[] }
export interface HabitsListRepository {
  getHabits(query: HabitsQuery, signal?: AbortSignal): Promise<HabitsListResult>;
  recordToday(habitId: string, localDate: string): Promise<HabitCardData>;
  undoToday(habitId: string, localDate: string): Promise<HabitCardData>;
  deleteHabit(habitId: string): Promise<void>;
}
