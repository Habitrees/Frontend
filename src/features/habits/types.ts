/** Display contract for Habitree's personal and shared challenges.
 * Django remains authoritative for scheduling, completion, streaks and plant stages.
 */
export type HabitPolarity = 'positive' | 'negative';
export type HabitCadence = 'daily' | 'weekly' | 'monthly';
export type StreakMode = 'strict' | 'flexible';
export type TodayStatus = 'pending' | 'completed' | 'failed';
export type HabitListStatus = 'active' | 'completed';
export type HabitIcon = 'water' | 'study' | 'exercise' | 'mindfulness' | 'sleep';
export type HabitPlant = 'pothos' | 'sansevieria' | 'orchid';
export type CreateHabitGoalType = 'duration' | 'count' | 'binary';
export type HabitMeasurement =
  | { type: 'binary' }
  | { type: 'count' | 'duration'; target: number; unit: string };

export interface HabitReminder { enabled: boolean; time: string | null }

export interface CreateHabitInput {
  title: string;
  description?: string;
  subtitle: string;
  polarity: HabitPolarity;
  startDate: string;
  durationDays?: number;
  cadence: HabitCadence;
  streakMode: StreakMode;
  measurement: HabitMeasurement;
  schedule: { weekdays?: readonly number[]; monthDays?: readonly number[] };
  reminder: HabitReminder;
  plant: HabitPlant;
  plantName: string;
}

export interface CreateHabitFormValues {
  title: string;
  description: string;
  polarity: HabitPolarity;
  startDate: string;
  startDateConfirmed: boolean;
  durationDays: string;
  goalType: CreateHabitGoalType;
  target: string;
  unit: string;
  cadence: HabitCadence;
  weekdays: number[];
  monthDay: string;
  streakMode: StreakMode;
  reminderEnabled: boolean;
  reminderTime: string;
  plant: HabitPlant;
  plantName: string;
}

export type CreateHabitFieldErrors = Partial<Record<keyof CreateHabitFormValues, string>>;

export type HabitOwnership =
  | { type: 'personal' }
  | { type: 'group'; groupId: string; groupName: string };

export interface Habit {
  id: string;
  title: string;
  subtitle: string;
  polarity: HabitPolarity;
  cadence: HabitCadence;
  streakMode: StreakMode;
  measurement: HabitMeasurement;
  ownership: HabitOwnership;
  /** A plan describes when a habit recurs. Mock-only fixtures generate due fields from it. */
  schedule: { weekdays?: readonly number[]; monthDays?: readonly number[] };
  today: {
    date: string;
    due: boolean;
    canRecord: boolean;
    /** 'pending' is NOT the same as explicit failure. */
    status: TodayStatus;
    nextDueDate: string | null;
    isMakeup: boolean;
  };
  stats: {
    successfulOccurrences: number;
    plannedOccurrences: number;
    completionPercent: number;
    currentStreak: number;
    bestStreak: number;
    plantStage: 1 | 2 | 3 | 4 | 5;
  };
  status: HabitListStatus;
  icon: HabitIcon;
  /** Optional fields introduced by the create-habit flow; legacy fixtures remain valid. */
  startDate?: string;
  reminder?: HabitReminder;
  plant?: HabitPlant;
  plantName?: string;
  /** A newly created recurring habit has no planned end date. */
  isOngoing?: boolean;
  createdAt: string;
}

export interface UpdateHabitInput { title: string; subtitle: string }

/** Binary success/pending; no notes or partial amounts in the MVP. */
export interface RecordHabitInput {
  date: string;
  status: 'completed' | 'pending';
}
