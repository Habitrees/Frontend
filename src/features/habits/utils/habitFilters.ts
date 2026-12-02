export type HabitStatusFilter = 'today' | 'all' | 'completed';
export type HabitSort = 'newest' | 'oldest' | 'progress' | 'streak';

/** Stable display partition; never re-compute the server's chosen ordering. */
export function putCompletedLast<T extends { status: string; today: { done: boolean } }>(habits: readonly T[]): T[] {
  const pending: T[] = [];
  const completed: T[] = [];
  for (const habit of habits) {
    (habit.status === 'completed' || habit.today.done ? completed : pending).push(habit);
  }
  return [...pending, ...completed];
}

export const PAGE_SIZE = 5;

export function paginateHabits<T>(items: readonly T[], page: number, size = PAGE_SIZE): T[] {
  return items.slice((page - 1) * size, page * size);
}
