import { useCallback, useRef, useState } from "react";
import { getGroupChatHistory } from "../services/groupChat.api";
import type { ChatMessage, ChatMessageDto } from "../types/groupChat.types";
import { mapChatMessage } from "../utils/chatMessageMapper";
import { mergeChatMessages } from "../utils/chatMessageUtils";

export function useChatMessages(groupId: number) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState<"latest" | "older" | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const next = useRef<string | null>(null);
  const request = useRef<AbortController | null>(null);
  const checkpoint = useRef<number | null>(null);
  const synced = useRef(false);

  const cancelHistory = useCallback(() => {
    request.current?.abort();
    request.current = null;
    synced.current = false;
    setBusy(null);
  }, []);

  const addIncomingMessage = useCallback((dto: ChatMessageDto) => {
    if (synced.current) checkpoint.current = dto.id;
    setMessages((old) => mergeChatMessages(old, [mapChatMessage(dto)]));
  }, []);

  const read = useCallback(
    async (older: boolean) => {
      if (older && (!next.current || request.current || !synced.current))
        return [];
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      const { signal } = controller;
      if (!older) synced.current = false;
      setBusy(older ? "older" : "latest");
      setHistoryError(null);
      const anchor = checkpoint.current;
      let url = older ? next.current : null;
      const seen = new Set<string>();
      const batch: ChatMessage[] = [];
      let overlap: boolean;
      try {
        // Only a completed sync advances the checkpoint. Live frames may arrive during GET.
        do {
          if (url && seen.has(url)) throw new Error("Repeated cursor");
          if (url) seen.add(url);
          const page = await getGroupChatHistory(groupId, url, signal);
          if (signal.aborted) return [];
          batch.push(...page.results.map(mapChatMessage));
          overlap = page.results.some((m) => m.id === anchor);
          url = page.next;
        } while (!older && anchor !== null && !overlap && url);
        if (older || !overlap) next.current = url;
        setHasOlderMessages(Boolean(next.current));
        if (!older) {
          checkpoint.current = batch[0]?.id ?? anchor;
          synced.current = true;
        }
        setMessages((old) => mergeChatMessages(old, batch));
        return batch;
      } catch {
        if (!signal.aborted)
          setHistoryError("دریافت تاریخچه ناموفق بود. دوباره تلاش کن.");
        return [];
      } finally {
        if (request.current === controller) {
          request.current = null;
          setBusy(null);
        }
      }
    },
    [groupId],
  );
  const loadLatest = useCallback(() => read(false), [read]);
  const loadOlder = useCallback(() => read(true), [read]);
  return {
    messages,
    historyError,
    hasOlderMessages,
    loadLatest,
    loadOlder,
    addIncomingMessage,
    cancelHistory,
    loadingHistory: busy === "latest",
    loadingOlder: busy === "older",
  };
}
