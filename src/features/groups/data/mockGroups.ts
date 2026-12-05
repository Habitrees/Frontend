import type { GroupPrivacy, PlantKind } from "../../create-group/types/createGroup.types";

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
