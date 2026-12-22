import { api } from "../../../shared/api/axios";
import type {
  ChatHistoryResponse,
  ChatTicketResponse,
} from "../types/groupChat.types";
import { toApiRelativeUrl } from "../utils/chatMessageUtils";

const apiBaseUrl = String(api.defaults.baseURL ?? "/api");

function isTicketResponse(value: unknown): value is ChatTicketResponse {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return (
    typeof data.ticket === "string" &&
    data.ticket.trim().length > 0 &&
    typeof data.expires_in === "number" &&
    data.expires_in > 0
  );
}

function isHistoryResponse(value: unknown): value is ChatHistoryResponse {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return (
    (typeof data.next === "string" || data.next === null) &&
    (typeof data.previous === "string" || data.previous === null) &&
    Array.isArray(data.results)
  );
}

export async function getGroupChatTicket(
  groupId: number,
  signal?: AbortSignal,
): Promise<ChatTicketResponse> {
  // The backend contract explicitly requires no Request Body for this POST.
  const { data } = await api.post<unknown>(
    `/groups/${groupId}/chat-ticket/`,
    undefined,
    { signal },
  );

  if (!isTicketResponse(data)) {
    throw new Error("پاسخ دریافت مجوز چت از سرور معتبر نیست.");
  }

  return data;
}

export async function getGroupChatHistory(
  groupId: number,
  cursorUrl?: string | null,
  signal?: AbortSignal,
): Promise<ChatHistoryResponse> {
  const url = cursorUrl
    ? toApiRelativeUrl(cursorUrl, apiBaseUrl, groupId)
    : `/groups/${groupId}/messages/`;

  const { data } = await api.get<unknown>(url, { signal });

  if (
    !isHistoryResponse(data) ||
    !data.results.every(
      (m) =>
        m?.group_id === groupId &&
        Number.isSafeInteger(m.id) &&
        Number.isSafeInteger(m.sender?.id) &&
        typeof m.sender?.full_name === "string" &&
        typeof m.content === "string" &&
        typeof m.created_at === "string" &&
        Number.isFinite(Date.parse(m.created_at)),
    )
  ) {
    throw new Error("ساختار تاریخچه پیام‌های دریافتی از سرور معتبر نیست.");
  }

  return data;
}
