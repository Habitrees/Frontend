import { useState } from 'react';
import { ArrowRight, BookOpen, MessageCircle, Sprout, Users } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { HabitCard } from '../habits/components/HabitCard';
import { celebrateHabitCompletion } from '../habits/utils/celebrateHabitCompletion';
import '../habits/habits.css';
import { GroupChat } from './components/GroupChat';
import { GroupMembers } from './components/GroupMembers';
import { groupHabitForToday, mockGroup, mockMembers } from './data/mockGroup';
import './group-details.css';

const fa = (value: number) => value.toLocaleString('fa-IR');
const detailsPath = `/groups/${mockGroup.id}`;

function GroupHeader() {
  return (
    <header className="group-header">
      <Link to="/" className="flex items-center gap-2 font-extrabold text-brand-dark" aria-label="خانهٔ Habitree">
        <span className="group-brand-mark"><Sprout size={22} aria-hidden="true" /></span>
        <span lang="en">habitree</span>
      </Link>
      <div className="flex items-center gap-4 text-brand-dark">
        <span className="group-avatar" role="img" aria-label={mockGroup.currentUser}>{mockGroup.currentUser[0]}</span>
      </div>
    </header>
  );
}

export function GroupsIndexPage() {
  return (
    <div className="group-details" dir="rtl" lang="fa">
      <GroupHeader />
      <main className="group-content">
        <h1>گروه‌های من</h1>
        <ul className="group-panel">
          <li>
            <Link to={detailsPath} className="flex w-fit items-center gap-3 font-bold text-brand-dark hover:underline">
              <BookOpen size={24} aria-hidden="true" /> {mockGroup.name}
            </Link>
          </li>
        </ul>
      </main>
    </div>
  );
}

export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const [params] = useSearchParams();
  const isChat = params.get('tab') === 'chat';
  const [done, setDone] = useState(false);
  const habit = groupHabitForToday(done);

  function toggleCompletion() {
    setDone(!done);
    if (!done) void celebrateHabitCompletion();
  }

  return (
    <div className="group-details" dir="rtl" lang="fa">
      <main className="group-content">
        <Link to="/groups" className="group-back"><ArrowRight size={16} aria-hidden="true" /> بازگشت به گروه‌ها</Link>
        {groupId !== mockGroup.id ? <h1>گروه پیدا نشد</h1> : (
          <>
            <header className="group-heading">
              <div>
                <h1>{mockGroup.name}</h1>
                <p className="group-muted">{fa(mockMembers.length)} عضو · گروه {mockGroup.visibility}</p>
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

            <div hidden={isChat}><GroupMembers completedByMe={habit.stats.completed} /></div>
            <div hidden={!isChat}><GroupChat active={isChat} /></div>
          </>
        )}
      </main>
    </div>
  );
}
