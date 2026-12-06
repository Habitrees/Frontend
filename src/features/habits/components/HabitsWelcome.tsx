import { Sprout } from "lucide-react";

export function HabitsWelcome({ message }: { message: string }) {
  const today = new Date();
  return (
  <section className="welcome-panel" aria-label="خوشامدگویی">
    <div>
      <p className="welcome-headline">
        <Sprout size={23} aria-hidden="true" />
        سلام، روزت سبز!
      </p>
      <p>{message}</p>
    </div>
    <svg
      className="welcome-botanical"
      viewBox="0 0 160 108"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M13 102C48 78 65 38 133 13"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <g fill="currentColor" opacity=".82">
        <path d="M40 77C17 74 19 53 24 43C37 49 47 61 40 77Z" />
        <path d="M49 69C67 48 87 58 97 61C82 74 66 77 49 69Z" />
        <path d="M66 48C48 40 53 20 62 10C73 20 78 34 66 48Z" />
        <path d="M78 40C99 20 116 26 128 29C115 42 95 48 78 40Z" />
        <path d="M105 25C110 7 130 2 147 6C138 22 122 30 105 25Z" />
        <path d="M24 91C10 86 5 74 7 65C23 69 31 79 24 91Z" />
      </g>
    </svg>
    <time
      dateTime={new Intl.DateTimeFormat("sv-SE", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(today)}
    >
      {new Intl.DateTimeFormat("fa-IR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(today)}
    </time>
  </section>
  );
}
