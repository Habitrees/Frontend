import type { ChatMessage } from "../types/groupChat.types";

export function mergeChatMessages(
  current: ChatMessage[],
  incoming: ChatMessage[],
): ChatMessage[] {
  const byId = new Map<number, ChatMessage>();

  for (const message of current) byId.set(message.id, message);
  for (const message of incoming) byId.set(message.id, message);

  return [...byId.values()].sort(
    (a, b) =>
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() ||
      a.id - b.id,
  );
}

// Keep the opaque query intact, but always use the authenticated Axios path.
export function toApiRelativeUrl(
  link: string,
  apiBaseUrl: string,
  groupId: number,
) {
  const path = `/groups/${groupId}/messages/`;
  const base = new URL(apiBaseUrl, window.location.origin);
  const expected = base.pathname.replace(/\/$/, "") + path;
  const target = new URL(link, new URL(expected, base.origin));
  const allowed = [base.origin, "https://api.habitree.fpna.ir"];
  if (
    !allowed.includes(target.origin) ||
    target.pathname !== expected ||
    !target.searchParams.get("cursor") ||
    target.hash ||
    target.username ||
    target.password
  ) {
    throw new Error("نشانی تاریخچه گروه معتبر نیست.");
  }
  return path + target.search;
}
