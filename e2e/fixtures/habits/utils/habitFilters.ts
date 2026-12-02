import type { Habit } from '../types';

export type HabitStatusFilter = 'today' | 'all' | 'completed';
export type HabitSort = 'newest' | 'oldest' | 'progress' | 'streak';

export function filterAndSortHabits(
  habits: readonly Habit[], status: HabitStatusFilter, sort: HabitSort,
): Habit[] {
  return habits.filter((habit) => {
    const matchesTab = status === 'all' || (status === 'completed'
      ? habit.status === 'completed'
      : habit.status === 'active' && habit.today.due);
    return matchesTab;
  }).sort((left, right) => {
    // Completed check-ins move after the remaining habits; retain the chosen date order within each group.
    const rank = (habit: Habit) => Number(habit.status === 'completed' || habit.today.status === 'completed');
    const completionOrder = rank(left) - rank(right);
    if (completionOrder !== 0) return completionOrder;
    if (sort === 'progress') return right.stats.completionPercent - left.stats.completionPercent;
    if (sort === 'streak') return right.stats.currentStreak - left.stats.currentStreak;
    return sort === 'newest'
      ? right.createdAt.localeCompare(left.createdAt)
      : left.createdAt.localeCompare(right.createdAt);
  });
}

export function remainingDays(today: string, future: string): number {
  const toUtc = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.max(0, Math.round((toUtc(future) - toUtc(today)) / 86_400_000));
}
