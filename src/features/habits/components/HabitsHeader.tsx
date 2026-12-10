import { UserRound } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { decorativeAssets, mobileNavAssets } from './habitAssets';
import { SidebarToggle } from '../../../app/layout/SidebarToggle';

type WorkspacePage = "habits" | "groups";
export function HabitsHeader() {
  return (
    <header className="topbar">
      <span className="profile" aria-label="نمایه کاربر"><UserRound size={20} aria-hidden="true" /></span>
      <span className="icon-button" title="اعلان‌ها هنوز فعال نشده‌اند">
        <img src={decorativeAssets.notification} alt="اعلان‌ها" />
      </span>
      <Link to="/" className="topbar-title flex items-center gap-2 sm:gap-4" aria-label="صفحه اصلی Habitree">
        <span className="brand-title" lang="en">habitree</span>
        <span className="brand-mark" aria-hidden="true"><img src={decorativeAssets.brandMark} alt="" /></span>
      </Link>
      <SidebarToggle />
    </header>
  );
}

export function HabitsMobileNavigation({ activePage = "habits" }: { activePage?: WorkspacePage }) {
  return <nav className="bottom-nav" aria-label="ناوبری موبایل" dir="rtl">
    <NavLink to="/my-habits" end>
      <img src={mobileNavAssets.habits} alt="" /><span>عادت‌های من</span>
    </NavLink>
    <span aria-disabled="true"><img src={mobileNavAssets.garden} alt="" /><span>باغچهٔ من</span></span>
    <NavLink to="/groups" className={activePage === "groups" ? "active" : undefined}
      aria-current={activePage === "groups" ? "page" : undefined}>
      <img src={mobileNavAssets.groups} alt="" /><span>گروه‌ها</span>
    </NavLink>
  </nav>;
}
