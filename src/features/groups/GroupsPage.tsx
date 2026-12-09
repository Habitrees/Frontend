import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Ellipsis, Flame, Globe2, Layers, LockKeyhole, LogOut, Plus, UsersRound } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { NoticeToast } from "../../shared/components/NoticeToast";
import { api } from "../../shared/api/axios";
import { CreateGroupModal } from "../create-group/CreateGroupPage";
import type { OnGroupCreated } from "../create-group/hooks/useCreateGroupWizard";
import { localDateKey } from "../create-group/utils/jalaliDate";
import { HabitsHeader, HabitsMobileNavigation } from "../habits/components/HabitsHeader";
import { HabitsWelcome } from "../habits/components/HabitsWelcome";
import { PlantIllustration } from "../habits/components/PlantIllustration";
import { SortDropdown } from "../habits/components/SortDropdown";
import { groupDetailsPath, saveGroups, toggleGroupCheck, type GroupCardData } from "./data/mockGroups";
import "../habits/habits.css";
import "./groups.css";

const groupFilters = [
  { value: "all", label: "همه", icon: Layers },
  { value: "public", label: "عمومی", icon: Globe2 },
  { value: "private", label: "خصوصی", icon: LockKeyhole },
] as const;

const groupOrders = {
  newest: (first: GroupCardData, second: GroupCardData) => second.createdAt.localeCompare(first.createdAt),
  members: (first: GroupCardData, second: GroupCardData) => second.memberCount - first.memberCount,
};
const sortOptions = [
  { value: "newest", label: "جدیدترین" },
  { value: "members", label: "بیشترین عضو" },
] as const;
const formatNumber = new Intl.NumberFormat("fa-IR").format;

interface ApiGroup {
  id: number;
  name: string;
  goal: string;
  description: string;
  visibility: "public" | "private";
  created_at: string;
  member_count: number;
  challenge: {
    title: string;
    description: string;
    plant: string;
    completed_periods: number;
    total_periods: number;
    current_streak: number;
  };
}

interface ApiGroupListResponse {
  counts: { all: number; today: number; completed: number };
  results: ApiGroup[];
}

function toGroupCard(group: ApiGroup): GroupCardData {
  const { challenge } = group;
  return {
    id: String(group.id),
    name: group.name,
    privacy: group.visibility,
    memberCount: group.member_count,
    createdAt: group.created_at,
    habitTitle: challenge.title || group.goal,
    habitDescription: challenge.description || group.description,
    plant: challenge.plant === "orchid" || challenge.plant === "sansevieria" ? challenge.plant : "pothos",
    completed: challenge.completed_periods,
    total: challenge.total_periods > 0 ? challenge.total_periods : 1,
    streak: challenge.current_streak,
  };
}

function groupListError(error: unknown): string {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { status?: number; data?: unknown } }).response;
    if (response?.status === 401) return "برای دیدن گروه‌ها وارد حساب کاربری شو.";
    if (response?.data && typeof response.data === "object") {
      const body = response.data as Record<string, unknown>;
      if (typeof body.detail === "string") return body.detail;
      if (typeof body.message === "string") return body.message;
    }
  }
  return error instanceof Error ? error.message : "دریافت فهرست گروه‌ها ناموفق بود.";
}

export function GroupsPage({ openCreateOnRoute = false }: { openCreateOnRoute?: boolean }) {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<GroupCardData[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [groupsError, setGroupsError] = useState<string | null>(null);
  const [hasLoadedGroups, setHasLoadedGroups] = useState(false);
  const [reloadGroups, setReloadGroups] = useState(0);
  const [filter, setFilter] = useState<(typeof groupFilters)[number]["value"]>("all");
  const [order, setOrder] = useState<keyof typeof groupOrders>("newest");
  const [createOpen, setCreateOpen] = useState(false);
  const [notice, setNotice] = useState<{ message: string } | null>(null);
  const clearNotice = useCallback(() => setNotice(null), []);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const today = localDateKey(new Date());
  const visibleGroups = groups
    .filter((group) => filter === "all" || group.privacy === filter)
    .sort(groupOrders[order]);

  useEffect(() => {
    let active = true;
    api.get<ApiGroupListResponse>("/groups/", { params: { filter: "all" } })
      .then(({ data }) => {
        if (!Array.isArray(data?.results)) throw new Error("پاسخ فهرست گروه‌ها از سرور معتبر نیست.");
        if (!active) return;
        setGroups(data.results.map(toGroupCard));
        setHasLoadedGroups(true);
      })
      .catch((error: unknown) => {
        if (active) setGroupsError(groupListError(error));
      })
      .finally(() => {
        if (active) setLoadingGroups(false);
      });
    return () => { active = false; };
  }, [reloadGroups]);

  useEffect(() => {
    if (hasLoadedGroups) saveGroups(groups);
  }, [groups, hasLoadedGroups]);

  function closeCreate() {
    setCreateOpen(false);
    if (openCreateOnRoute) navigate("/groups", { replace: true });
  }

  const addGroup: OnGroupCreated = (request, result) => {
    const { habit } = request;
    const goal = habit.goal.target
      ? `${formatNumber(habit.goal.target)} ${habit.goal.unit ?? ""}`.trim()
      : "";
    setGroups((current) => [{
      id: result.id,
      name: result.name,
      privacy: request.group.privacy,
      memberCount: 1,
      createdAt: result.createdAt,
      habitTitle: habit.title,
      habitDescription: habit.description || goal,
      plant: habit.plant,
      completed: 0,
      total: 40,
      streak: 0,
    }, ...current]);
    setFilter("all");
    setOrder("newest");
    setNotice({ message: `گروه «${result.name}» ساخته شد.` });
    closeCreate();
  };

  function toggleToday(id: string) {
    setGroups((current) => current.map((group) => group.id === id ? toggleGroupCheck(group, today) : group));
  }

  function leaveGroup(group: GroupCardData) {
    setGroups((current) => current.filter(({ id }) => id !== group.id));
    setNotice({ message: `از گروه «${group.name}» خارج شدی.` });
    titleRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="habits-page groups-page font-sans" dir="rtl">
      <div className="application">
        <HabitsHeader />
        <main className="page-content">
          <HabitsWelcome message="با هم عادت‌های تازه بسازیم و قدم‌به‌قدم رشد کنیم." />
          <section className="intro" aria-labelledby="groups-title">
            <h1 id="groups-title" ref={titleRef} tabIndex={-1}>گروه‌های من</h1>
            <Button className="new-habit" variant="brand" onClick={() => setCreateOpen(true)}>
              <Plus size={19} aria-hidden="true" /> ساخت گروه
            </Button>
          </section>
          <div className="habit-navigation">
            <div className="tabs" role="group" aria-label="نوع گروه">
              {groupFilters.map(({ value, label, icon: Icon }) => (
                <button key={value} type="button" aria-pressed={filter === value}
                  className={filter === value ? "selected" : ""} onClick={() => setFilter(value)}>
                  <Icon size={18} aria-hidden="true" /> {label}
                  <span className="tab-count">
                    {formatNumber(value === "all" ? groups.length : groups.filter((group) => group.privacy === value).length)}
                  </span>
                </button>
              ))}
            </div>
            <div className="habit-sort-row">
              <SortDropdown options={sortOptions} value={order} onChange={setOrder} />
            </div>
          </div>
          <section className="habit-list" aria-label="فهرست گروه‌ها">
            {visibleGroups.map((group) => (
              <GroupCard key={group.id} group={group} checked={group.checkedOn === today}
                onToggle={() => toggleToday(group.id)} onLeave={() => leaveGroup(group)} />
            ))}
            {loadingGroups && <p className="page-state" role="status">در حال دریافت گروه‌ها…</p>}
            {!loadingGroups && groupsError && <div className="page-state" role="alert"><p>{groupsError}</p><button type="button" onClick={() => { setLoadingGroups(true); setGroupsError(null); setReloadGroups((count) => count + 1); }}>تلاش دوباره</button></div>}
            {!loadingGroups && !groupsError && !visibleGroups.length && <p className="page-state" role="status">گروهی در این دسته نیست.</p>}
          </section>
        </main>
        <HabitsMobileNavigation activePage="groups" />
      </div>
      <NoticeToast notice={notice} onDismiss={clearNotice} />
      {(createOpen || openCreateOnRoute) && <CreateGroupModal onClose={closeCreate} onCreated={addGroup} />}
    </div>
  );
}

function GroupCard({ group, checked, onToggle, onLeave }: {
  group: GroupCardData; checked: boolean; onToggle: () => void; onLeave: () => void;
}) {
  const progress = Math.round((group.completed / group.total) * 100);
  const [actionsOpen, setActionsOpen] = useState(false);
  const actionsRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const actionsId = `group-actions-${group.id}`;
  const leaveTitleId = `leave-title-${group.id}`;
  const leaveDescriptionId = `leave-description-${group.id}`;

  function openLeaveDialog() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    setActionsOpen(false);
  }

  return (
    <article
      className={`group-card${checked ? " is-checked" : ""}${group.completed >= group.total ? " is-completed" : ""}`}
      aria-labelledby={`group-${group.id}`}
    >
      <header className="group-card-heading">
        <div>
          <h2 id={`group-${group.id}`}>
            <Link className="group-card-link hover:underline" to={groupDetailsPath(group.id)}>{group.name}</Link>
          </h2>
          <p><UsersRound size={15} aria-hidden="true" /> {formatNumber(group.memberCount)} عضو</p>
        </div>
        <div className="group-card-tools">
          <span className="group-privacy">{group.privacy === "private" ? "خصوصی" : "عمومی"}</span>
          <div className="group-actions"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setActionsOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || !actionsOpen) return;
              event.preventDefault();
              setActionsOpen(false);
              actionsRef.current?.focus();
            }}>
            <button type="button" ref={actionsRef} className="group-actions-trigger" aria-label={`گزینه‌های گروه ${group.name}`}
              aria-expanded={actionsOpen} aria-controls={actionsId} onClick={() => setActionsOpen((open) => !open)}>
              <Ellipsis size={22} aria-hidden="true" />
            </button>
            <div id={actionsId} className="group-actions-panel" hidden={!actionsOpen}>
              <button type="button" onClick={openLeaveDialog}><LogOut size={17} aria-hidden="true" /> خروج از گروه</button>
            </div>
          </div>
        </div>
      </header>
      <div className="group-card-body">
        <div className="group-habit">
          <div className="group-plant"><PlantIllustration type={group.plant} /></div>
          <div>
            <h3>{group.habitTitle}</h3>
            {group.habitDescription && <p>{group.habitDescription}</p>}
            <span className="group-habit-tag">عادت گروهی</span>
          </div>
        </div>
        <div className="group-check-area">
          <button type="button" className={`habit-check${checked ? " checked" : ""}`} aria-pressed={checked}
            disabled={!checked && group.completed >= group.total} onClick={onToggle}>
            <span className="habit-check-circle">{checked && <Check size={14} aria-hidden="true" />}</span>
            {checked ? "انجام شد" : group.completed >= group.total ? "تکمیل شده" : "انجام امروز"}
          </button>
        </div>
        <div className="group-progress">
          <strong>{formatNumber(progress)}٪</strong>
          <progress value={group.completed} max={group.total} aria-label={`پیشرفت ${group.habitTitle}`} />
          <span>{formatNumber(group.completed)} از {formatNumber(group.total)} نوبت</span>
        </div>
        <span className="group-streak"><Flame size={19} aria-hidden="true" /> {formatNumber(group.streak)} روز</span>
      </div>
      <dialog ref={dialogRef} className="habit-delete-dialog" aria-labelledby={leaveTitleId} aria-describedby={leaveDescriptionId}
        onClose={() => actionsRef.current?.focus()}>
        <h2 id={leaveTitleId}>خروج از گروه</h2>
        <p id={leaveDescriptionId}>می‌خوای از گروه «{group.name}» خارج بشی؟</p>
        <div className="delete-actions">
          <Button variant="brand" className="delete-cancel" onClick={() => dialogRef.current?.close()}>انصراف</Button>
          <Button variant="brand" onClick={() => {
            dialogRef.current?.close();
            onLeave();
          }}>خروج از گروه</Button>
        </div>
      </dialog>
    </article>
  );
}
