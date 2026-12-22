import { useCallback, useLayoutEffect, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Send } from "lucide-react";
import { z } from "zod";
import { Button } from "../../../shared/components/Button";
import { Input } from "../../../shared/components/Input";
import { ChatMessages, useGroupChat } from "../../group-chat";

const schema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "متن پیام را وارد کنید.")
    .max(2000, "پیام حداکثر ۲۰۰۰ نویسه باشد."),
});
type ChatForm = z.infer<typeof schema>;

interface GroupChatProps {
  active: boolean;
  groupId: number;
  currentUserId: number | null;
}

const connectionLabels = {
  idle: "آماده اتصال",
  connecting: "در حال اتصال به چت…",
  connected: "متصل",
  reconnecting: "ارتباط قطع شده؛ در حال اتصال مجدد…",
  error: "اتصال برقرار نشد",
  closed: "اتصال بسته شد",
} as const;

export function GroupChat({ active, groupId, currentUserId }: GroupChatProps) {
  const {
    messages,
    status,
    connectionError,
    serverError,
    clearServerError,
    historyError,
    retryHistory,
    loadingHistory,
    loadingOlder,
    hasOlderMessages,
    loadOlder,
    sendMessage,
    retryConnection,
    typingUserIds,
    notifyLocalTyping,
    stopLocalTyping,
  } = useGroupChat(groupId, active, currentUserId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChatForm>({
    resolver: zodResolver(schema),
    defaultValues: { body: "" },
  });

  const logRef = useRef<HTMLOListElement>(null);
  const previousScrollHeightRef = useRef<number | null>(null);
  const previousMessageCountRef = useRef(0);

  const loadOlderPreservingScroll = useCallback(async () => {
    const element = logRef.current;
    if (
      !active ||
      status !== "connected" ||
      loadingHistory ||
      historyError ||
      !element ||
      loadingOlder ||
      !hasOlderMessages
    )
      return;

    previousScrollHeightRef.current = element.scrollHeight;
    const loadedMessages = await loadOlder();
    if (loadedMessages.length === 0) {
      previousScrollHeightRef.current = null;
    }
  }, [
    active,
    status,
    loadingHistory,
    historyError,
    hasOlderMessages,
    loadOlder,
    loadingOlder,
  ]);

  useLayoutEffect(() => {
    const element = logRef.current;
    if (!element) return;

    if (previousScrollHeightRef.current !== null && loadingOlder) return;
    if (previousScrollHeightRef.current !== null) {
      const difference = element.scrollHeight - previousScrollHeightRef.current;
      element.scrollTop += difference;
      previousMessageCountRef.current = messages.length;
      previousScrollHeightRef.current = null;
      return;
    }

    if (messages.length > previousMessageCountRef.current) {
      const isInitialOrNearBottom =
        previousMessageCountRef.current === 0 ||
        element.scrollHeight - element.scrollTop - element.clientHeight < 100;

      if (isInitialOrNearBottom) {
        element.scrollTop = element.scrollHeight;
      }
    }

    previousMessageCountRef.current = messages.length;
  }, [messages, loadingOlder]);

  function submitMessage({ body }: ChatForm) {
    if (status !== "connected") return;

    const sent = sendMessage(body);
    if (sent) {
      reset();
      stopLocalTyping();
      clearServerError();
    }
  }

  const typingLabel =
    typingUserIds.length > 0 ? "یکی از همراهان در حال نوشتن است…" : "";

  return (
    <section className="group-panel" aria-labelledby="group-chat-heading">
      <h2 id="group-chat-heading" className="sr-only">
        گفت‌وگوی گروه
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="group-muted" role="status">
          {connectionLabels[status]}
        </p>
        {status === "error" && (
          <Button
            type="button"
            variant="secondary"
            className="group-secondary"
            onClick={retryConnection}
          >
            تلاش مجدد
          </Button>
        )}
      </div>

      {(connectionError || historyError || serverError) && (
        <p className="group-muted" role="alert">
          {connectionError || historyError || serverError}
        </p>
      )}

      {historyError && status === "connected" && (
        <button
          type="button"
          className="group-muted underline"
          onClick={() => void retryHistory()}
        >
          دریافت دوباره تاریخچه
        </button>
      )}

      {loadingHistory && messages.length === 0 && (
        <p className="group-muted" role="status">
          در حال دریافت پیام‌ها…
        </p>
      )}

      <ChatMessages
        messages={messages}
        currentUserId={currentUserId}
        onLoadOlder={() => void loadOlderPreservingScroll()}
        loadingOlder={loadingOlder || loadingHistory}
        hasOlderMessages={
          hasOlderMessages && !historyError && status === "connected"
        }
        onScrollTop={() => void loadOlderPreservingScroll()}
        listRef={logRef}
      />

      {typingLabel && (
        <p className="group-muted" role="status">
          {typingLabel}
        </p>
      )}

      <form
        className="group-composer"
        onSubmit={handleSubmit(submitMessage)}
        noValidate
      >
        <Input
          compact
          id="group-chat-message"
          label="پیام شما"
          placeholder="پیامت را برای همراه‌ها بنویس…"
          required
          maxLength={2000}
          error={errors.body?.message}
          {...register("body", {
            onChange: (event) =>
              event.target.value.trim()
                ? notifyLocalTyping()
                : stopLocalTyping(),
            onBlur: stopLocalTyping,
          })}
        />
        <Button
          type="submit"
          className="group-primary"
          disabled={status !== "connected"}
        >
          <Send size={16} aria-hidden="true" /> ارسال پیام
        </Button>
      </form>
    </section>
  );
}
