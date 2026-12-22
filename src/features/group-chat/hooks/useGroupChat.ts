import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { getGroupChatTicket } from "../services/groupChat.api";
import {
  createGroupChatSocket,
  parseIncomingChatEvent,
  sendSocketEvent,
} from "../services/groupChat.socket";
import type { ChatConnectionStatus } from "../types/groupChat.types";
import { useChatMessages } from "./useChatMessages";
import { useChatTyping } from "./useChatTyping";

const MAX_RECONNECT_ATTEMPTS = 3;
const MAX_RECONNECT_DELAY = 15000;

function getChatErrorMessage(message: string): string {
  if (message.includes("Too many messages")) {
    return "تعداد پیام‌های ارسالی بیش از حد مجاز است. کمی صبر کن.";
  }
  if (message.includes("Message is too long")) {
    return "طول پیام بیشتر از ۲۰۰۰ نویسه است.";
  }
  if (message.includes("Message cannot be empty")) {
    return "پیام نمی‌تواند خالی باشد.";
  }
  return message || "در ارتباط چت خطایی رخ داد.";
}

export function useGroupChat(
  groupId: number,
  active: boolean,
  currentUserId: number | null,
) {
  const {
    messages,
    loadingHistory,
    loadingOlder,
    historyError,
    hasOlderMessages,
    loadLatest,
    loadOlder,
    addIncomingMessage,
    cancelHistory,
  } = useChatMessages(groupId);

  const ready = useRef<WebSocket | null>(null);
  const [retry, setRetry] = useState(0);
  const [status, setStatus] = useState<ChatConnectionStatus>("idle");
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const sendTyping = useCallback(
    (is_typing: boolean) =>
      sendSocketEvent(ready.current, { type: "chat.typing", is_typing }),
    [],
  );
  const {
    clearTyping,
    handleRemoteTyping,
    notifyLocalTyping,
    stopLocalTyping,
    typingUserIds,
  } = useChatTyping(sendTyping);

  function sendMessage(text: string) {
    const content = text.trim();
    if (!active || !content || content.length > 2000) return false;
    const sent = sendSocketEvent(ready.current, {
      type: "chat.message",
      content,
    });
    if (sent) stopLocalTyping();
    else setServerError("پیام ارسال نشد. اتصال را بررسی کن.");
    return sent;
  }

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const { signal } = controller;
    let socket: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout>;
    let attempts = 0;
    let refreshed = false;
    function trace(stage: string, code?: number) {
      // Never include the request URL, ticket, user data or message contents.
      if (import.meta.env.DEV)
        console.info("[group-chat]", { groupId, stage, attempts, code });
    }

    function fail(message: string, transient = false) {
      if (signal.aborted) return;
      clearTimeout(timer);
      ready.current = null;
      const previous = socket;
      socket = null;
      if (previous && previous.readyState < WebSocket.CLOSING) previous.close();
      clearTyping();
      cancelHistory();
      setConnectionError(message);
      if (!transient || attempts >= MAX_RECONNECT_ATTEMPTS) {
        setStatus("error");
        return;
      }
      const delay = Math.min(1000 * 2 ** attempts, MAX_RECONNECT_DELAY);
      attempts++;
      setStatus("reconnecting");
      timer = setTimeout(connect, delay);
    }

    async function connect() {
      if (signal.aborted) return;
      setStatus(attempts ? "reconnecting" : "connecting");
      setConnectionError(null);
      setServerError(null);
      trace("ticket-request");
      let ticket: string;
      try {
        const response = await getGroupChatTicket(groupId, signal);
        ticket = response.ticket;
      } catch (error) {
        if (signal.aborted) return;
        const http = axios.isAxiosError(error)
          ? error.response?.status
          : undefined;
        trace("ticket-failed", http);
        if (http === 401) return fail("دوباره وارد حساب کاربری شو.");
        if (http === 403) return fail("اجازه ورود به چت این گروه را نداری.");
        return fail(
          "دریافت مجوز چت ناموفق بود.",
          axios.isAxiosError(error) && (!http || http >= 500),
        );
      }
      if (signal.aborted) return;
      trace("ticket-received");
      let ws: WebSocket;
      try {
        ws = createGroupChatSocket(groupId, ticket);
      } catch {
        trace("constructor-failed");
        return fail("مرورگر نتوانست سوکت چت را بسازد.");
      }
      socket = ws;
      trace("socket-created");
      let opened = false;
      let confirmed = false;
      const current = () => !signal.aborted && socket === ws;
      timer = setTimeout(() => {
        if (!current()) return;
        trace(opened ? "confirmation-timeout" : "open-timeout");
        fail(
          opened
            ? "تأیید ورود به چت دریافت نشد."
            : "مهلت اتصال به سرور تمام شد.",
          true,
        );
      }, 12000);

      ws.onopen = () => {
        if (!current()) return;
        opened = true;
        trace("open");
      };
      ws.onmessage = (event) => {
        if (!current()) return;
        const data = parseIncomingChatEvent(event.data);
        if (!data) {
          trace("invalid-event");
          return;
        }
        if (data.type === "chat.error") {
          if (!confirmed) return fail(getChatErrorMessage(data.message));
          setServerError(getChatErrorMessage(data.message));
          return;
        }
        if (data.type === "chat.connected") {
          if (data.group_id !== groupId)
            return fail("شناسه گروه در پاسخ اتصال اشتباه است.");
          if (confirmed) return;
          confirmed = true;
          clearTimeout(timer);
          ready.current = ws;
          trace("chat.connected");
          setStatus("connected");
          void loadLatest();
          // Do not reset the retry budget on a rapidly flapping connection.
          timer = setTimeout(() => {
            attempts = 0;
            refreshed = false;
          }, 15000);
          return;
        }
        if (!confirmed) return;
        if (data.type === "chat.message" && data.group_id === groupId) {
          addIncomingMessage(data);
        } else if (
          data.type === "chat.typing" &&
          data.user_id !== currentUserId
        ) {
          handleRemoteTyping(data.user_id, data.is_typing);
        }
      };
      ws.onerror = () => {
        if (current()) trace("socket-error");
      };
      ws.onclose = (event) => {
        if (!current()) return;
        const code = event.code;
        trace(
          confirmed
            ? "closed-after-ready"
            : opened
              ? "closed-before-confirmation"
              : "closed-before-open",
          code,
        );
        if (code === 4403 || code === 1008)
          return fail("سرور دسترسی به چت را رد کرد.");
        if (code === 4401) {
          const canRenew = !refreshed;
          refreshed = true;
          return fail("مجوز اتصال معتبر نیست یا منقضی شده است.", canRenew);
        }
        const reason = confirmed
          ? "ارتباط چت قطع شد"
          : opened
            ? "اتصال پیش از تأیید چت بسته شد"
            : "اتصال به سرور چت برقرار نشد";
        fail(
          `${reason} (کد ${code}).`,
          [1001, 1005, 1006, 1011, 1012, 1013].includes(code),
        );
      };
    }

    // StrictMode cancels the first setup before this task starts.
    timer = setTimeout(connect, 0);
    return () => {
      controller.abort();
      clearTimeout(timer);
      stopLocalTyping();
      ready.current = null;
      if (socket && socket.readyState < WebSocket.CLOSING) socket.close();
      clearTyping();
      cancelHistory();
    };
  }, [
    active,
    groupId,
    currentUserId,
    retry,
    clearTyping,
    stopLocalTyping,
    handleRemoteTyping,
    addIncomingMessage,
    loadLatest,
    cancelHistory,
  ]);

  return {
    messages,
    status: active ? status : "idle",
    connectionError,
    serverError,
    clearServerError: () => setServerError(null),
    historyError,
    loadingHistory,
    loadingOlder,
    hasOlderMessages,
    loadOlder,
    retryHistory: loadLatest,
    sendMessage,
    retryConnection: () => setRetry((n) => n + 1),
    typingUserIds,
    notifyLocalTyping,
    stopLocalTyping,
  };
}



