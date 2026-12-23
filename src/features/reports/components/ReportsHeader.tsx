import { Bell, UserRound } from "lucide-react";
import { useSyncExternalStore } from "react";
import { SidebarToggle } from "../../../app/layout/SidebarToggle";
import { getSessionUsername, subscribeToSession } from "../../../shared/api/axios";

export function ReportsHeader() {
  const username = useSyncExternalStore(subscribeToSession, getSessionUsername);

  return (
    <header className="reports-header flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <SidebarToggle />
        <span className="font-bold text-login-text">گزارش‌ها</span>
      </div>
      <div className="flex items-center gap-3 text-brand">
        <span title="اعلان‌ها هنوز فعال نشده‌اند">
          <Bell size={20} aria-label="اعلان‌ها" />
        </span>
        <span className="reports-avatar" aria-label="نمایه کاربر">
          {username ? Array.from(username)[0] : <UserRound size={18} aria-hidden="true" />}
        </span>
      </div>
    </header>
  );
}
