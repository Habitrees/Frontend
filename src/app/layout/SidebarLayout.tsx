import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ChartNoAxesCombined,
  ListChecks,
  LogOut,
  Settings,
  Sprout,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import sidebarFlower from "../../assets/hero-flower-pink.webp";
import "./sidebar.css";
import type { SidebarControls } from "./SidebarToggle";

import {
  getSessionUsername,
  logout,
  subscribeToSession,
} from "../../shared/api/axios";

const desktop = window.matchMedia("(min-width: 1100px)");
function subscribe(notify: () => void) {
  desktop.addEventListener("change", notify);
  return () => desktop.removeEventListener("change", notify);
}

const destinations = [
  {
    label: "عادت‌های من",
    Icon: ListChecks,
    tone: "habits",
    path: "/my-habits",
  },
  { label: "باغچه من", Icon: Sprout, tone: "garden", path: "/garden" },
  { label: "گروه‌ها", Icon: UsersRound, tone: "groups", path: "/groups" },
  { label: "گزارش‌ها", Icon: ChartNoAxesCombined, tone: "reports", path: "/reports" },
  { label: "تنظیمات", Icon: Settings, tone: "settings" },
];

function SidebarContent({ close }: { close?: () => void }) {
  const username = useSyncExternalStore(subscribeToSession, getSessionUsername);
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  async function signOut() {
    setFailed(false);
    setPending(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="sidebar-content flex min-h-full flex-col gap-3 p-4">
      <div>
        {close && (
          <div className="mb-4 flex min-h-9 items-center justify-between px-1">
            <span className="text-sm font-bold text-brand-dark">منوی اصلی</span>
            <button
              type="button"
              aria-label="بستن منوی اصلی"
              onClick={close}
              className="grid size-9 cursor-pointer place-items-center text-brand-dark hover:text-brand"
            >
              <X size={22} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="sidebar-account relative isolate overflow-hidden rounded-3xl p-4">
          <img
            className="sidebar-flower"
            src={sidebarFlower}
            alt=""
            width="88"
            height="88"
          />
          <span aria-hidden="true" className="sidebar-avatar">
            {username ? Array.from(username)[0] : <UserRound size={18} />}
          </span>
          <bdi className="relative mt-2 block w-fit max-w-[70%] break-all text-base font-extrabold text-brand-dark">
            {username || "حساب کاربری"}
          </bdi>
        </div>
      </div>
      <nav aria-label="منوی اصلی" className="grid gap-1.5">
        {destinations.map(({ label, Icon, tone, path }) => {
          const content = (
            <>
              <span className={`sidebar-icon sidebar-icon-${tone}`}>
                <Icon size={19} strokeWidth={2.1} aria-hidden="true" />
              </span>
              {label}
            </>
          );
          return path ? (
            <NavLink key={label} to={path} className="sidebar-link">
              {content}
            </NavLink>
          ) : (
            <span
              key={label}
              aria-disabled="true"
              title="هنوز در دسترس نیست"
              className="sidebar-link sidebar-unavailable"
            >
              {content}
            </span>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-input-border pt-3">
        <button
          type="button"
          disabled={pending}
          onClick={signOut}
          className="sidebar-exit flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 text-sm font-semibold text-brand-dark disabled:cursor-wait"
        >
          <span className="sidebar-icon">
            <LogOut size={18} aria-hidden="true" />
          </span>
          {pending ? "در حال خروج…" : "خروج از حساب کاربری"}
        </button>
        {failed && (
          <p role="alert" className="px-3 text-sm text-brand-dark">
            خروج تأیید نشد. دوباره تلاش کن.
          </p>
        )}
      </div>
    </div>
  );
}

export function SidebarLayout() {
  const wide = useSyncExternalStore(subscribe, () => desktop.matches);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (wide) dialog.current?.close();
  }, [wide]);

  function handleDrawerClose() {
    setDrawerOpen(false);
    window.requestAnimationFrame(() => {
      document
        .querySelector<HTMLButtonElement>('[aria-controls="app-sidebar"]')
        ?.focus();
    });
  }

  const controls: SidebarControls = {
    expanded: wide ? desktopOpen : drawerOpen,
    toggle() {
      if (wide) setDesktopOpen((open) => !open);
      else if (dialog.current?.open) dialog.current.close();
      else {
        dialog.current?.showModal();
        setDrawerOpen(true);
      }
    },
  };

  return (
    <div dir="rtl" className="min-h-dvh bg-background font-sans">
      {wide && (
        <aside
          id="app-sidebar"
          hidden={!desktopOpen}
          className="sidebar-surface fixed inset-y-0 right-0 z-30 w-72 overflow-y-auto [scrollbar-width:none] border-e border-input-border bg-input-surface"
        >
          <SidebarContent close={() => setDesktopOpen(false)} />
        </aside>
      )}
      <dialog
        ref={dialog}
        id={wide ? undefined : "app-sidebar"}
        aria-label="ناوبری Habitree"
        onClose={handleDrawerClose}
        onClick={(event) => {
          if (
            event.target === event.currentTarget &&
            event.clientX < event.currentTarget.getBoundingClientRect().left
          )
            dialog.current?.close();
        }}
        className="sidebar-surface fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(18rem,90vw)] max-w-none overflow-y-auto [scrollbar-width:none] overscroll-contain bg-input-surface backdrop:bg-login-text/35"
      >
        {!wide && <SidebarContent close={() => dialog.current?.close()} />}
      </dialog>
      <div className={wide && desktopOpen ? "ms-72 min-w-0" : "min-w-0"}>
        <Outlet context={controls} />
      </div>
    </div>
  );
}
