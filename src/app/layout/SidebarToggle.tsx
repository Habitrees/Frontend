import { Menu } from "lucide-react";
import { useOutletContext } from "react-router-dom";

export type SidebarControls = {
  expanded: boolean;
  toggle: () => void;
};

export function SidebarToggle() {
  const { expanded, toggle } = useOutletContext<SidebarControls>();
  return (
    <button
      type="button"
      aria-controls="app-sidebar"
      aria-expanded={expanded}
      aria-label="باز کردن منوی اصلی"
      onClick={toggle}
      className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-2xl border border-input-border bg-input-surface text-brand shadow-[var(--brand-shadow-step)] hover:bg-[var(--habits-soft)] focus-visible:outline-2 focus-visible:outline-brand ${expanded ? "pointer-events-none invisible" : ""}`}
    >
      <Menu size={21} aria-hidden="true" />
    </button>
  );
}
