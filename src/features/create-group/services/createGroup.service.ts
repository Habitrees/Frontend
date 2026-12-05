import axios from "axios";
import { api } from "../../../shared/api/axios";
import { mockGroupMembers } from "../data/mockGroupMembers";
import type { CreateGroupRequest, CreateGroupResponse, GroupMember, MemberSearchResponse } from "../types/createGroup.types";

/** Replace only these URLs when the backend contract is ready. Empty means use the local mock. */
export const GROUP_MEMBER_SEARCH_URL = "";
export const CREATE_GROUP_URL = "";

/** Search contract: GET URL?q=<query>; response is { results: [{ id, name, username, phone, membership, joinedAt }] }. */
export async function searchGroupMembers(query: string): Promise<GroupMember[]> {
  if (!GROUP_MEMBER_SEARCH_URL) {
    await delay(320);
    const needle = normalize(query);
    if (needle.includes("خطا")) throw new Error("جست‌وجوی آزمایشی ناموفق بود؛ دوباره تلاش کن.");
    if (!needle) return [];
    return mockGroupMembers.filter((member) => normalize(`${member.name} ${member.username} ${member.phone}`).includes(needle));
  }
  try {
    const { data } = await api.get<MemberSearchResponse | GroupMember[]>(GROUP_MEMBER_SEARCH_URL, { params: { q: query.trim() } });
    const results = Array.isArray(data) ? data : data.results;
    return results.map(normalizeMember);
  } catch (error) {
    throw new Error(readableError(error, "جست‌وجوی اعضا انجام نشد. دوباره تلاش کن."), { cause: error });
  }
}

/** POST contract: CreateGroupRequest JSON; response is { id, name, createdAt, invitedMemberIds }. */
export async function createGroup(request: CreateGroupRequest): Promise<CreateGroupResponse> {
  if (!CREATE_GROUP_URL) {
    await delay(700);
    if (request.group.name.trim().toLowerCase().includes("خطا")) throw new Error("ساخت گروه آزمایشی ناموفق بود؛ نام دیگری امتحان کن.");
    return { id: `mock-${Date.now()}`, name: request.group.name, createdAt: new Date().toISOString(), invitedMemberIds: request.group.memberIds };
  }
  try {
    const { data } = await api.post<CreateGroupResponse>(CREATE_GROUP_URL, request);
    if (!data || typeof data.id !== "string" || !data.id) throw new Error("پاسخ ساخت گروه معتبر نیست.");
    return { id: String(data.id), name: String(data.name || request.group.name), createdAt: String(data.createdAt || new Date().toISOString()), invitedMemberIds: Array.isArray(data.invitedMemberIds) ? data.invitedMemberIds.map(String) : [...request.group.memberIds] };
  } catch (error) {
    throw new Error(readableError(error, "ساخت گروه انجام نشد. اطلاعات را بررسی و دوباره تلاش کن."), { cause: error });
  }
}

function normalizeMember(member: GroupMember): GroupMember {
  return { id: String(member.id), name: String(member.name ?? "کاربر Habitree"), username: String(member.username ?? ""), phone: String(member.phone ?? ""), membership: String(member.membership ?? "عضو Habitree"), joinedAt: String(member.joinedAt ?? "") };
}
function normalize(value: string): string { return value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))).replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/[\s@()+-]/g, "").toLocaleLowerCase("fa-IR"); }
function delay(ms: number): Promise<void> { return new Promise((resolve) => window.setTimeout(resolve, ms)); }
function readableError(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ detail?: string; message?: string }>(error)) return error.response?.data?.detail ?? error.response?.data?.message ?? fallback;
  return error instanceof Error ? error.message : fallback;
}
