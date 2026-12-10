export type GroupPrivacy = "private" | "public";
export type HabitPolarity = "positive" | "negative";
export type GoalType = "duration" | "count" | "binary";
export type Cadence = "daily" | "weekly" | "monthly";
export type StreakMode = "strict" | "flexible";
export type PlantKind = "pothos" | "sansevieria" | "orchid";

export interface GroupMember {
  id: string;
  name: string;
  username: string;
}

export interface GroupFormValues {
  groupName: string;
  privacy: GroupPrivacy;
  selectedMembers: GroupMember[];
  title: string;
  description: string;
  polarity: HabitPolarity;
  startDate: string;
  durationDays: string;
  goalType: GoalType;
  target: string;
  unit: string;
  cadence: Cadence;
  weekdays: number[];
  monthDay: string;
  streakMode: StreakMode;
  reminderEnabled: boolean;
  reminderTime: string;
  plant: PlantKind;
  plantName: string;
}

export type GroupFormField = keyof GroupFormValues;
export type GroupFieldErrors = Partial<Record<GroupFormField, string>>;

export interface CreateGroupRequest {
  group: { name: string; privacy: GroupPrivacy; memberIds: string[] };
  habit: {
    title: string;
    description: string;
    polarity: HabitPolarity;
    startDate: string;
    durationDays: number;
    goal: { type: GoalType; target?: number; unit?: string };
    schedule: { cadence: Cadence; weekdays?: number[]; monthDays?: number[] };
    streakMode: StreakMode;
    reminder: { enabled: boolean; time: string | null };
    plant: PlantKind;
    plantName: string;
  };
}

export interface CreateGroupResponse {
  id: string;
  name: string;
  createdAt: string;
  invitedMemberIds: string[];
}

export interface ApiGroupUser {
  id: number | string;
  username: string;
  full_name: string;
}

export interface MemberSearchResponse {
  results: ApiGroupUser[];
  next_offset?: number | null;
}
