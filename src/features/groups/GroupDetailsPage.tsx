import { useState } from 'react';
import { ArrowRight, BookOpen, MessageCircle, Users } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SidebarToggle } from '../../app/layout/SidebarToggle';
import logoSprout from '../../assets/73806.svg';
import { localDateKey } from '../create-group/utils/jalaliDate';
import { HabitCard } from '../habits/components/HabitCard';
import { celebrateHabitCompletion } from '../habits/utils/celebrateHabitCompletion';
import '../habits/habits.css';
import { GroupChat } from './components/GroupChat';
import { GroupMembers } from './components/GroupMembers';
import { groupHabitForToday, mockGroup } from './data/mockGroup';
import { groupDetailsPath, readGroups, saveGroups, toggleGroupCheck } from './data/mockGroups';
import './group-details.css';

const fa = (value: number) => value.toLocaleString('fa-IR');

function GroupHeader() {
  return (
    <header className="group-header">
      <Link to="/" className="flex items-center gap-2 font-extrabold text-brand-dark" aria-label="خانهٔ Habitree">
        <span className="group-brand-mark"><img src={logoSprout} alt="" className="size-6" /></span>
        <span lang="en">habitree</span>
      </Link>
      <div className="flex items-center gap-4 text-brand-dark">
        <SidebarToggle />
        <span className="group-avatar" role="img" aria-label={mockGroup.currentUser}>{mockGroup.currentUser[0]}</span>
      </div>
    </header>
  );
}

export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const [params] = useSearchParams();
  const isChat = params.get('tab') === 'chat';
  const [groups, setGroups] = useState(readGroups);
  const group = groups.find(({ id }) => id === (groupId === mockGroup.id ? 'little-readers' : groupId));
  const today = localDateKey(new Date());
  const habit = group ? groupHabitForToday(group, today) : null;
  const hasSampleDetails = group?.id === 'little-readers';
  const detailsPath = groupDetailsPath(group?.id ?? '');

  function toggleCompletion() {
    if (!group) return;
    const updated = toggleGroupCheck(group, today);
    if (updated === group) return;
    const next = groups.map((item) => item.id === group.id ? updated : item);
    saveGroups(next);
    setGroups(next);
    if (updated.checkedOn === today) void celebrateHabitCompletion();
  }

  return (
    <div className="group-details" dir="rtl" lang="fa">
      <GroupHeader />
      <main className="group-content">
        <Link to="/groups" className="group-back"><ArrowRight size={16} aria-hidden="true" /> بازگشت به گروه‌ها</Link>
        {!group || !habit ? <h1>گروه پیدا نشد</h1> : (
          <>
            <header className="group-heading">
              <div>
                <h1>{group.name}</h1>
                <p className="group-muted">{fa(group.memberCount)} عضو · گروه {group.privacy === 'private' ? 'خصوصی' : 'عمومی'}</p>
              </div>
              <BookOpen size={24} className="text-brand-dark" aria-hidden="true" />
            </header>

            <div className="group-habit-card">
              <HabitCard habit={habit} scope="group" busy={false} moving={false} recordDisabled={false}
                onToggleComplete={toggleCompletion} />
            </div>

            <nav className="group-tabs" aria-label="بخش‌های اطلاعات گروه">
              <Link to={detailsPath} aria-current={isChat ? undefined : 'page'} preventScrollReset>
                <Users size={17} aria-hidden="true" /> اعضا
              </Link>
              <Link to={`${detailsPath}?tab=chat`} aria-current={isChat ? 'page' : undefined} preventScrollReset>
                <MessageCircle size={17} aria-hidden="true" /> گفت‌وگو
              </Link>
            </nav>

            {hasSampleDetails ? (
              <>
                <div hidden={isChat}><GroupMembers key={group.id} completedByMe={habit.stats.completed} /></div>
                <div hidden={!isChat}><GroupChat key={group.id} active={isChat} /></div>
              </>
            ) : (
              <p className="group-panel group-muted">
                {isChat ? 'هنوز پیامی برای این گروه نمایش داده نمی‌شود.' : 'فهرست اعضای این گروه هنوز در دسترس نیست.'}
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
