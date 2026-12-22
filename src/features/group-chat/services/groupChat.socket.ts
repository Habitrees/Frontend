import type { IncomingChatEvent } from "../types/groupChat.types";

export function createGroupChatSocket(
  groupId: number,
  ticket: string,
): WebSocket {
  if (!Number.isSafeInteger(groupId) || groupId <= 0 || !ticket.trim()) {
    throw new Error("شناسه گروه یا مجوز اتصال معتبر نیست.");
  }
  const socketUrl = new URL(
    `/ws/groups/${groupId}/chat/`,
    "https://api.habitree.fpna.ir",
  );

  socketUrl.protocol = "wss:";
  socketUrl.searchParams.set("ticket", ticket);

  return new WebSocket(socketUrl.toString());
}

export function parseIncomingChatEvent(
  rawData: string,
): IncomingChatEvent | null {
  let value: unknown;

  try {
    value = JSON.parse(rawData);
  } catch {
    return null;
  }

  if (!value || typeof value !== "object") return null;

  const data = value as Record<string, unknown>;

  switch (data.type) {
    case "chat.connected":
      if (typeof data.group_id === "number") {
        return data as unknown as IncomingChatEvent;
      }
      return null;

    case "chat.message": {
      const sender = data.sender as Record<string, unknown> | undefined;

      if (
        typeof data.id === "number" &&
        typeof data.group_id === "number" &&
        sender &&
        typeof sender.id === "number" &&
        typeof sender.member_id === "number" &&
        typeof sender.full_name === "string" &&
        typeof data.content === "string" &&
        typeof data.created_at === "string"
      ) {
        return data as unknown as IncomingChatEvent;
      }

      return null;
    }

    case "chat.typing":
      if (
        typeof data.user_id === "number" &&
        typeof data.is_typing === "boolean"
      ) {
        return data as unknown as IncomingChatEvent;
      }
      return null;

    case "chat.error":
      if (typeof data.message === "string") {
        return data as unknown as IncomingChatEvent;
      }
      return null;

    default:
      return null;
  }
}

export function sendSocketEvent(
  socket: WebSocket | null,
  payload: Record<string, unknown>,
): boolean {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    return false;
  }

  try {
    socket.send(JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}
