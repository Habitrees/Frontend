import { useCallback, useEffect, useRef, useState } from "react";

type SendTyping = (isTyping: boolean) => boolean;

export function useChatTyping(sendTyping: SendTyping) {
  const [typingUserIds, setTypingUserIds] = useState<number[]>([]);
  const localTypingRef = useRef(false);
  const lastSent = useRef(0);
  const localTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remoteTimersRef = useRef(
    new Map<number, ReturnType<typeof setTimeout>>(),
  );

  const stopLocalTyping = useCallback(() => {
    if (localTimerRef.current) clearTimeout(localTimerRef.current);
    localTimerRef.current = null;

    if (localTypingRef.current) {
      localTypingRef.current = false;
      sendTyping(false);
    }
  }, [sendTyping]);

  const notifyLocalTyping = useCallback(() => {
    if (!localTypingRef.current || Date.now() - lastSent.current >= 2000) {
      localTypingRef.current = sendTyping(true);
      lastSent.current = Date.now();
    }

    if (localTimerRef.current) clearTimeout(localTimerRef.current);
    localTimerRef.current = setTimeout(stopLocalTyping, 2500);
  }, [sendTyping, stopLocalTyping]);

  const handleRemoteTyping = useCallback(
    (userId: number, isTyping: boolean) => {
      const existing = remoteTimersRef.current.get(userId);
      if (existing) clearTimeout(existing);
      remoteTimersRef.current.delete(userId);

      if (!isTyping) {
        setTypingUserIds((current) => current.filter((id) => id !== userId));
        return;
      }

      setTypingUserIds((current) =>
        current.includes(userId) ? current : [...current, userId],
      );

      const timer = setTimeout(() => {
        setTypingUserIds((current) => current.filter((id) => id !== userId));
        remoteTimersRef.current.delete(userId);
      }, 5000);

      remoteTimersRef.current.set(userId, timer);
    },
    [],
  );

  const clearTyping = useCallback(() => {
    if (localTimerRef.current) clearTimeout(localTimerRef.current);
    localTimerRef.current = null;
    localTypingRef.current = false;

    remoteTimersRef.current.forEach(clearTimeout);
    remoteTimersRef.current.clear();
    setTypingUserIds([]);
  }, []);

  useEffect(() => clearTyping, [clearTyping]);

  return {
    typingUserIds,
    notifyLocalTyping,
    stopLocalTyping,
    handleRemoteTyping,
    clearTyping,
  };
}
