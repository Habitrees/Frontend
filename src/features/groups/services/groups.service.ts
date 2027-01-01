import axios from 'axios';
import { z } from 'zod';
import { api } from '../../../shared/api/axios';
import { challengeSchema } from '../../habits/services/challengesDto';
import { mapChallenge } from '../../habits/services/habitsMapper';

const groupChallengeSchema = z.object({ visibility: z.literal('group') }).passthrough().transform(value =>
  challengeSchema.parse({ ...value, visibility: 'personal' }),
);
const todayGoalSchema = z.object({
  goal_type: z.enum(['time', 'count', 'binary']),
  target_value: z.string().nullable(),
  binary_success: z.boolean().nullable(),
});

const userSchema = z.object({
  id: z.number().int(),
  username: z.string(),
  full_name: z.string(),
});

const memberSchema = z.object({
  id: z.number().int(),
  user: userSchema,
  role: z.string(),
  completed_periods: z.number().int().nonnegative().optional(),
  total_periods: z.number().int().nonnegative().optional(),
}).passthrough();

const groupSchema = z.object({
  id: z.number().int(),
  group_code: z.string(),
  name: z.string(),
  goal: z.string(),
  description: z.string(),
  visibility: z.enum(['public', 'private']),
  join_policy: z.string(),
  warning_after_days: z.number().int(),
  created_at: z.string(),
  updated_at: z.string(),
  created_by: userSchema,
  my_role: z.string(),
  can_edit: z.boolean(),
  member_count: z.number().int().nonnegative(),
  members: z.array(memberSchema),
  challenge: groupChallengeSchema,
  today_goal: todayGoalSchema.nullable(),
}).passthrough();

const inviteLinkSchema = z.object({
  id: z.number().int(),
  expires_at: z.string().nullable(),
  revoked_at: z.string().nullable(),
  created_at: z.string(),
  token: z.string(),
  share_path: z.string(),
}).passthrough();

export type GroupMemberDto = z.infer<typeof memberSchema>;
export type GroupDto = z.infer<typeof groupSchema>;
export type GroupInviteLinkDto = z.infer<typeof inviteLinkSchema>;
export const groupHabit = (group: GroupDto) => mapChallenge(group.challenge);

export async function recordGroupToday(group: GroupDto): Promise<GroupDto> {
  const { challenge, today_goal: goal } = group;
  if (goal === null) throw new Error('مقدار هدف امروز در دسترس نیست.');
  const value = goal.goal_type === 'binary'
    ? (goal.binary_success === null ? null : { binary_value: goal.binary_success })
    : (goal.target_value === null ? null : { numeric_value: goal.target_value });
  if (!value) throw new Error('مقدار هدف امروز در دسترس نیست.');
  const { data } = await api.put<unknown>(`/groups/${group.id}/logs/${encodeURIComponent(challenge.local_date)}/`, value);
  return groupSchema.parse(data);
}

export async function undoGroupToday(group: GroupDto): Promise<GroupDto> {
  await api.delete(`/groups/${group.id}/logs/${encodeURIComponent(group.challenge.local_date)}/`);
  return getGroup(group.id);
}

export type GroupLogPayload =
  | { binary_value: boolean }
  | { numeric_value: string };

export async function recordGroupLog(groupId: string | number, day: string, payload: GroupLogPayload): Promise<void> {
  await api.put(`/groups/${encodeURIComponent(String(groupId))}/logs/${encodeURIComponent(day)}/`, payload);
}

export async function undoGroupLog(groupId: string | number, day: string): Promise<void> {
  await api.delete(`/groups/${encodeURIComponent(String(groupId))}/logs/${encodeURIComponent(day)}/`);
}

export async function leaveGroup(groupId: string | number): Promise<void> {
  await api.post(`/groups/${encodeURIComponent(String(groupId))}/leave/`);
}

export async function getGroup(groupId: number, signal?: AbortSignal): Promise<GroupDto> {
  const { data } = await api.get<unknown>(`/groups/${groupId}/`, { signal });
  return groupSchema.parse(data);
}

export async function getGroupInviteLink(groupId: number): Promise<GroupInviteLinkDto | null> {
  try {
    const { data } = await api.get<unknown>(`/groups/${groupId}/invite-link/`);
    return inviteLinkSchema.parse(data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

export async function createGroupInviteLink(groupId: number): Promise<GroupInviteLinkDto> {
  const { data } = await api.post<unknown>(`/groups/${groupId}/invite-link/`, { expires_in_days: 7 });
  return inviteLinkSchema.parse(data);
}

export function resolveInviteUrl(sharePath: string): string {
  return new URL(sharePath, window.location.origin).toString();
}
