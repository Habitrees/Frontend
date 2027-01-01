import type { GroupPrivacy, PlantKind } from "../../create-group/types/createGroup.types";
import type { ChallengeScheduleDto } from "../../habits/services/challengesDto";

export interface GroupCardData {
  id: string;
  name: string;
  privacy: GroupPrivacy;
  memberCount: number;
  createdAt: string;
  habitTitle: string;
  habitDescription: string;
  plant: PlantKind;
  completed: number;
  total: number;
  streak: number;
  checkedOn?: string;
  startDate?: string;
  day?: string;
  goalType?: "time" | "count" | "binary";
  goalTarget?: string | null;
  binarySuccess?: boolean | null;
  role?: string;
  dueToday?: boolean;
  status?: "active" | "completed" | "upcoming" | "expired";
  schedule?: ChallengeScheduleDto;
}

export const mockGroups: GroupCardData[] = [
  {
    id: "little-readers",
    name: "کتاب‌خوان‌های کوچک",
    privacy: "private",
    memberCount: 12,
    createdAt: "2026-11-26",
    habitTitle: "نوشیدن آب",
    habitDescription: "۸ لیوان آب در روز",
    plant: "orchid",
    completed: 20,
    total: 40,
    streak: 5,
  },
  {
    id: "green-mornings",
    name: "صبح‌های سبز",
    privacy: "public",
    memberCount: 24,
    createdAt: "2026-11-19",
    habitTitle: "پیاده‌روی صبحگاهی",
    habitDescription: "هر صبح ۲۰ دقیقه پیاده‌روی",
    plant: "pothos",
    completed: 12,
    total: 60,
    streak: 3,
  },
  {
    id: "quiet-garden",
    name: "باغ آرامش",
    privacy: "private",
    memberCount: 8,
    createdAt: "2026-11-12",
    habitTitle: "تمرین ذهن‌آگاهی",
    habitDescription: "۱۰ دقیقه تمرکز و تنفس در روز",
    plant: "sansevieria",
    completed: 8,
    total: 45,
    streak: 2,
  },
];

const storageKey = "habitree.mock-groups.v1";

export function readGroups(): GroupCardData[] {
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved) {
      const savedGroups = JSON.parse(saved) as GroupCardData[];
      return savedGroups.map((group) => {
        const sample = mockGroups.find(({ id }) => id === group.id);
        return sample ? { ...group, total: sample.total } : group;
      });
    }
  } catch {
    return mockGroups;
  }
  return mockGroups;
}

export function saveGroups(groups: GroupCardData[]) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(groups));
  } catch {
    return;
  }
}

export function toggleGroupCheck(group: GroupCardData, today: string): GroupCardData {
  const checked = group.checkedOn === today;
  if (!checked && group.completed >= group.total) return group;
  const change = checked ? -1 : 1;
  return { ...group, completed: group.completed + change, streak: group.streak + change, checkedOn: checked ? undefined : today };
}

export function groupDetailsPath(id: string) {
  return `/groups/${encodeURIComponent(id)}`;
}
