import { UserRound } from 'lucide-react';
import { SidebarToggle } from '../../../app/layout/SidebarToggle';
import { decorativeAssets } from './habitAssets';

export function HabitsHeader() {
  return (
    <header className="topbar">
      <span className="profile" aria-label="نمایه کاربر"><UserRound size={20} aria-hidden="true" /></span>
      <span className="icon-button" title="اعلان‌ها هنوز فعال نشده‌اند">
        <img src={decorativeAssets.notification} alt="اعلان‌ها" />
      </span>
      <span className="topbar-title brand-title" lang="en">habitree</span>
      <span className="brand-mark" aria-hidden="true"><img src={decorativeAssets.brandMark} alt="" /></span>
      <SidebarToggle />
    </header>
  );
}
