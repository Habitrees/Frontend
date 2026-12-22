import type { RefObject } from "react";
import type { ChatMessage } from "../types/groupChat.types";

const tehranTime = new Intl.DateTimeFormat("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Tehran",
});

const tehranDate = new Intl.DateTimeFormat("fa-IR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Tehran",
});

function getDateLabel(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : tehranDate.format(date);
}

function getTimeLabel(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : tehranTime.format(date);
}

interface ChatMessagesProps {
  messages: ChatMessage[];
  currentUserId: number | null;
  onLoadOlder: () => void;
  loadingOlder: boolean;
  hasOlderMessages: boolean;
  onScrollTop: () => void;
  listRef: RefObject<HTMLOListElement | null>;
}

export function ChatMessages({
  messages,
  currentUserId,
  onLoadOlder,
  loadingOlder,
  hasOlderMessages,
  onScrollTop,
  listRef,
}: ChatMessagesProps) {
  return (
    <>
      {hasOlderMessages && (
        <div className="flex justify-center">
          <button
            type="button"
            className="group-muted underline disabled:opacity-50"
            disabled={loadingOlder}
            onClick={onLoadOlder}
          >
            {loadingOlder
              ? "در حال دریافت پیام‌های قدیمی‌تر…"
              : "نمایش پیام‌های قدیمی‌تر"}
          </button>
        </div>
      )}

      <ol
        ref={listRef}
        style={{ overflowAnchor: "none" }}
        onScroll={(event) => {
          if (event.currentTarget.scrollTop <= 24) onScrollTop();
        }}
        role="log"
        aria-label="پیام‌های گروه"
        aria-live="polite"
        tabIndex={0}
        className="group-message-list"
      >
        {messages.map((message, index) => {
          const own =
            currentUserId !== null && message.senderId === currentUserId;
          const date = getDateLabel(message.createdAt);
          const previousDate =
            index > 0 ? getDateLabel(messages[index - 1].createdAt) : null;

          return (
            <li key={message.id} className="grid gap-1">
              {(index === 0 || date !== previousDate) && date && (
                <p className="group-muted text-center">{date}</p>
              )}
              <div
                className={`group-message${own ? " group-message-own" : ""}`}
              >
                <span className="group-avatar" aria-hidden="true">
                  {message.senderName[0] ?? "؟"}
                </span>
                <div className="group-bubble">
                  <div className="group-message-meta">
                    <strong>{own ? "شما" : message.senderName}</strong>
                    <span>{getTimeLabel(message.createdAt)}</span>
                  </div>
                  <p dir="auto" className="wrap-anywhere whitespace-pre-wrap">
                    {message.content}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
