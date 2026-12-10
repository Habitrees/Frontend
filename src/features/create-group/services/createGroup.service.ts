import axios from "axios";
import { api } from "../../../shared/api/axios";
import type {
  ApiGroupUser,
  CreateGroupRequest,
  CreateGroupResponse,
  GroupMember,
  MemberSearchResponse,
} from "../types/createGroup.types";

export const GROUP_MEMBER_SEARCH_URL = "/groups/users/search/";
export const CREATE_GROUP_URL = "/groups/";
const DEFAULT_GROUP_DURATION_DAYS = 40;
const DEFAULT_GROUP_WARNING_AFTER_DAYS = 730;

interface ApiGroupCreateRequest {
  name: string;
  goal: string;
  description: string;
  visibility: "private" | "public";
  join_policy: "open" | "invite_only";
  warning_after_days: number;
  challenge: {
    title: string;
    description: string;
    habit_kind: "positive" | "negative";
    start_date: string;
    duration_days: number;
    goal_type: "time" | "count" | "binary";
    target_value: string | null;
    unit: string;
    period_type: "daily" | "weekly" | "monthly";
    schedule_rule: { weekdays?: number[]; month_day?: number };
    streak_policy: "strict" | "flexible";
    policy_config: Record<string, unknown>;
    plant: { species: "pothos" | "sansevieria" | "orchid"; nickname: string };
    reminder: { enabled: boolean; local_time: string | null; message: string };
  };
}

interface ApiGroupResponse {
  id: string | number;
  name?: string;
  created_at?: string;
}

/** GET /api/groups/users/search/?q=... */
export async function searchGroupMembers(query: string): Promise<GroupMember[]> {
  try {
    const { data } = await api.get<MemberSearchResponse>(GROUP_MEMBER_SEARCH_URL, {
      params: { q: query.trim(), limit: 20, offset: 0 },
    });
    return (Array.isArray(data?.results) ? data.results : []).map(normalizeMember);
  } catch (error) {
    throw new Error(readableError(error, "جست‌وجوی اعضا انجام نشد. دوباره تلاش کن."), { cause: error });
  }
}

/** POST /api/groups/{id}/invitations/ */
export async function inviteGroupMembers(groupId: string, memberIds: string[]): Promise<void> {
  const userIds = memberIds.map(Number);
  if (userIds.some((id) => !Number.isSafeInteger(id) || id <= 0)) {
    throw new Error("شناسهٔ یکی از اعضا معتبر نیست.");
  }

  try {
    await api.post(`/groups/${encodeURIComponent(groupId)}/invitations/`, { user_ids: userIds });
  } catch (error) {
    throw new Error(readableError(error, "گروه ساخته شد، اما دعوت اعضا ارسال نشد."), { cause: error });
  }
}

/** POST /api/groups/ with the nested group challenge contract from the API docs. */
export async function createGroup(request: CreateGroupRequest): Promise<CreateGroupResponse> {
  try {
    const { data } = await api.post<ApiGroupResponse>(CREATE_GROUP_URL, toApiGroupRequest(request));
    if (!data || (typeof data.id !== "string" && typeof data.id !== "number") || !String(data.id)) {
      throw new Error("پاسخ ساخت گروه شناسهٔ معتبر ندارد.");
    }
    return {
      id: String(data.id),
      name: typeof data.name === "string" && data.name ? data.name : request.group.name,
      createdAt: typeof data.created_at === "string" ? data.created_at : new Date().toISOString(),
      invitedMemberIds: [],
    };
  } catch (error) {
    throw new Error(readableError(error, "ساخت گروه انجام نشد. اطلاعات را بررسی و دوباره تلاش کن."), { cause: error });
  }
}

function toApiGroupRequest(request: CreateGroupRequest): ApiGroupCreateRequest {
  const { group, habit } = request;
  const goalType = habit.goal.type === "duration" ? "time" : habit.goal.type;
  const scheduleRule: ApiGroupCreateRequest["challenge"]["schedule_rule"] = {};
  if (habit.schedule.cadence === "weekly") scheduleRule.weekdays = [...(habit.schedule.weekdays ?? [])];
  if (habit.schedule.cadence === "monthly") scheduleRule.month_day = habit.schedule.monthDays?.[0];

  const goal = habit.goal.type === "binary"
    ? habit.title
    : `${habit.goal.target} ${habit.goal.unit ?? ""}`.trim();

  return {
    name: group.name,
    goal,
    description: habit.description,
    visibility: group.privacy,
    join_policy: group.privacy === "private" ? "invite_only" : "open",
    warning_after_days: DEFAULT_GROUP_WARNING_AFTER_DAYS,
    challenge: {
      title: habit.title,
      description: habit.description,
      habit_kind: habit.polarity,
      start_date: toJalaliDate(habit.startDate),
      duration_days: habit.durationDays || DEFAULT_GROUP_DURATION_DAYS,
      goal_type: goalType,
      target_value: habit.goal.type === "binary" ? null : String(habit.goal.target),
      unit: habit.goal.unit ?? "",
      period_type: habit.schedule.cadence,
      schedule_rule: scheduleRule,
      streak_policy: habit.streakMode,
      policy_config: {},
      plant: { species: habit.plant, nickname: habit.plantName },
      reminder: {
        enabled: habit.reminder.enabled,
        local_time: habit.reminder.enabled ? habit.reminder.time : null,
        message: "",
      },
    },
  };
}

function toJalaliDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new Error("فرمت تاریخ شروع معتبر نیست.");

  const [, year, month, day] = match;
  const numericYear = Number(year);
  const numericMonth = Number(month);
  const numericDay = Number(day);
  if (numericYear >= 1300 && numericYear <= 1499) return value;

  const date = new Date(Date.UTC(numericYear, numericMonth - 1, numericDay));
  if (date.getUTCFullYear() !== numericYear || date.getUTCMonth() !== numericMonth - 1 || date.getUTCDate() !== numericDay) {
    throw new Error("تاریخ شروع معتبر نیست.");
  }

  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: "UTC",
  }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year").padStart(4, "0")}-${part("month").padStart(2, "0")}-${part("day").padStart(2, "0")}`;
}

function normalizeMember(member: ApiGroupUser): GroupMember {
  const username = String(member.username ?? "");
  return {
    id: String(member.id),
    name: String(member.full_name || username || "کاربر Habitree"),
    username,
  };
}

function readableError(error: unknown, fallback: string): string {
  if (axios.isAxiosError<unknown>(error)) {
    const status = error.response?.status;
    const serverMessage = extractServerMessage(error.response?.data);
    if (serverMessage) return serverMessage;
    if (status === 401) return "برای این کار وارد حساب Habitree شو.";
    if (status === 403) return "حساب فعلی اجازهٔ انجام این کار را ندارد.";
    if (!error.response) return "ارتباط با سرور برقرار نشد. اتصال و تنظیمات API را بررسی کن.";
  }
  return error instanceof Error ? error.message : fallback;
}

function extractServerMessage(data: unknown): string | null {
  if (typeof data === "string" && data.trim()) return data;
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  for (const key of ["detail", "message"]) {
    if (typeof record[key] === "string" && record[key].trim()) return record[key] as string;
  }
  const messages = Object.entries(record).flatMap(([field, value]) => {
    const values = Array.isArray(value) ? value : [value];
    return values.filter((item): item is string => typeof item === "string").map((item) => `${field}: ${item}`);
  });
  return messages.length ? messages.join(" ") : null;
}
