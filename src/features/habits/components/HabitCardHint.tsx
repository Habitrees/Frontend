import { useEffect, useId, useRef, useState, type ReactNode } from "react";

interface HabitCardHintProps {
  children: ReactNode;
  content: string;
  label?: string;
  className?: string;
  heading?: "h2" | "h3";
}

/** One shared hint for the habit name and plant, with mouse, keyboard and touch access. */
export function HabitCardHint({ children, content, label, className, heading: Heading }: HabitCardHintProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = !dismissed && (hovered || focused);

  useEffect(() => {
    if (!open) return;
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setDismissed(true);
    }
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setDismissed(true);
      }
    }
    document.addEventListener("keydown", dismissOnEscape);
    document.addEventListener("pointerdown", dismissOutside);
    return () => {
      document.removeEventListener("keydown", dismissOnEscape);
      document.removeEventListener("pointerdown", dismissOutside);
    };
  }, [open]);

  const trigger = (
    <button
      type="button"
      className="habit-card-hint-trigger"
      aria-label={label}
      aria-describedby={id}
      onFocus={() => {
        setFocused(true);
        setDismissed(false);
      }}
      onBlur={() => setFocused(false)}
      onClick={(event) => {
        event.currentTarget.focus();
        setFocused(true);
        setDismissed(false);
      }}
    >
      {children}
    </button>
  );

  return (
    <div
      ref={root}
      className={`habit-card-hint${className ? ` ${className}` : ""}`}
      data-open={open}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        setHovered(true);
        setDismissed(false);
      }}
      onPointerLeave={() => setHovered(false)}
    >
      {Heading ? <Heading>{trigger}</Heading> : trigger}
      <span id={id} role="tooltip" className="habit-card-tooltip" hidden={!open}>
        {content}
      </span>
    </div>
  );
}
