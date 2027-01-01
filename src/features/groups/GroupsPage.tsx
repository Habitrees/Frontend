import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, Check, Ellipsis, Flame, Globe2, Layers, LockKeyhole, LogOut, Plus, UsersRound } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { NoticeToast } from "../../shared/components/NoticeToast";
import { PlantBloomImage } from "../../shared/components/PlantBloomImage";
import { api } from "../../shared/api/axios";
import { celebrateHabitCompletion } from "../habits/utils/celebrateHabitCompletion";
import { CreateGroupModal } from "../create-group/CreateGroupPage";
import type { OnGroupCreated } from "../create-group/hooks/useCreateGroupWizard";
import { getJalaliParts, jalaliToDate, localDateKey } from "../create-group/utils/jalaliDate";
import { isJalaliDate, parseDate } from "../habits/utils/jalaliDate";
import {
  HabitsHeader,
  HabitsMobileNavigation,
} from "../habits/components/HabitsHeader";
import { HabitsWelcome } from "../habits/components/HabitsWelcome";
import { SortDropdown } from "../habits/components/SortDropdown";
import { nextDueDate } from "../habits/utils/nextDueDate";
import type { ChallengeScheduleDto } from "../habits/services/challengesDto";
import { groupDetailsPath, saveGroups, type GroupCardData } from "./data/mockGroups";
import { leaveGroup, recordGroupLog, undoGroupLog } from "./services/groups.service";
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
  start_date?: string;
  my_role?: string;
  today_goal?: {
    goal_type: "time" | "count" | "binary";
    target_value: string | null;
    binary_success: boolean | null;
  } | null;
  challenge: {
    title: string;
    description: string;
    plant: string | { species?: string };
    start_date?: string;
    end_date?: string | null;
    duration_days?: number | null;
    period_type?: "daily" | "weekly" | "monthly";
    schedule_rule?: ChallengeScheduleDto["schedule_rule"];
    timezone?: string;
    schedule?: ChallengeScheduleDto;
    completed_periods: number;
    total_periods: number;
    current_streak: number;
    local_date?: string;
    due_today?: boolean;
    habit_status?: "active" | "completed" | "upcoming" | "expired";
    goal?: {
      goal_type: "time" | "count" | "binary";
      target_value: string | null;
      binary_success: boolean | null;
    };
  };
}

interface ApiGroupListResponse {
  counts: { all: number; today: number; completed: number };
  results: ApiGroup[];
}

function toGroupCard(group: ApiGroup): GroupCardData {
  const { challenge } = group;
  const goal = group.today_goal ?? challenge.goal;
  const schedule: ChallengeScheduleDto | undefined = challenge.schedule ?? (
    challenge.period_type && challenge.start_date
      ? {
          period_type: challenge.period_type,
          start_date: challenge.start_date,
          end_date: challenge.end_date ?? null,
          duration_days: challenge.duration_days ?? null,
          timezone: challenge.timezone ?? "Asia/Tehran",
          schedule_rule: challenge.schedule_rule ?? {},
        }
      : undefined
  );
  const rawPlant = typeof challenge.plant === "object" && challenge.plant !== null
    ? challenge.plant.species
    : challenge.plant;
  const plantSpecies = String(rawPlant ?? "").trim().toLowerCase();
  const plant = plantSpecies === "orchid" || plantSpecies === "lavender"
    ? "orchid"
    : plantSpecies === "sansevieria" || plantSpecies === "bluebell"
      ? "sansevieria"
      : "pothos";
  return {
    id: String(group.id),
    name: group.name,
    privacy: group.visibility,
    memberCount: group.member_count,
    createdAt: group.created_at,
    habitTitle: challenge.title || group.goal,
    habitDescription: challenge.description || group.description,
    plant,
    completed: challenge.completed_periods,
    total: challenge.total_periods > 0 ? challenge.total_periods : 1,
    streak: challenge.current_streak,
    startDate: group.start_date ?? schedule?.start_date ?? challenge.start_date,
    day: challenge.local_date,
    goalType: goal?.goal_type,
    goalTarget: goal?.target_value,
    binarySuccess: goal?.binary_success,
    role: group.my_role,
    dueToday: challenge.due_today,
    status: challenge.habit_status,
    schedule,
  };
}

function jalaliTodayKey(): string {
  const parts = getJalaliParts(new Date());
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

function isFutureStartDate(value?: string): boolean {
  if (!value) return false;
  const date = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const year = Number(date.slice(0, 4));
  if (year < 1700 && isJalaliDate(date)) return parseDate(date) > parseDate(jalaliTodayKey());
  return date > localDateKey(new Date());
}

function canCompleteToday(group: GroupCardData): boolean {
  return !isFutureStartDate(group.startDate) && group.status !== "upcoming" && group.dueToday !== false;
}

function nextGroupOccurrence(group: GroupCardData) {
  if (!group.schedule || canCompleteToday(group)) return null;
  try {
    // The list endpoint can omit local_date for older groups. The schedule still
    // contains enough information to calculate the next occurrence, so use the
    // current Jalali date as a safe fallback instead of showing a blank state.
    return nextDueDate(group.schedule, group.day ?? jalaliTodayKey());
  } catch {
    return null;
  }
}

function upcomingStart(value?: string): { daysAway: number; label: string } | null {
  if (!value) return null;
  const date = value.slice(0, 10);
  const year = Number(date.slice(0, 4));
  let daysAway: number;
  let displayDate: Date;
  if (year < 1700 && isJalaliDate(date)) {
    daysAway = parseDate(date) - parseDate(jalaliTodayKey());
    const [jy, jm, jd] = date.split("-").map(Number);
    displayDate = jalaliToDate(jy, jm, jd);
  } else {
    const today = new Date(`${localDateKey(new Date())}T12:00:00`);
    displayDate = new Date(`${date}T12:00:00`);
    daysAway = Math.round((displayDate.getTime() - today.getTime()) / 86_400_000);
  }
  if (daysAway <= 0) return null;
  return {
    daysAway,
    label: new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(displayDate),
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
  const [busyGroupId, setBusyGroupId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<{ id: string; message: string } | null>(null);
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
        const cards = data.results.map(toGroupCard);
        setGroups(cards);
        setHasLoadedGroups(true);
        void Promise.allSettled(data.results.map(async (item) => {
          const { data: rawDetail } = await api.get<unknown>(`/groups/${item.id}/`);
          const detail = rawDetail as Record<string, unknown>;
          const rawChallenge = (detail.challenge ?? {}) as Record<string, unknown>;
          const nestedSchedule = (rawChallenge.schedule ?? {}) as Record<string, unknown>;
          const schedule = rawChallenge.schedule
            ? nestedSchedule
            : {
                period_type: rawChallenge.period_type,
                start_date: rawChallenge.start_date,
                end_date: rawChallenge.end_date ?? null,
                duration_days: rawChallenge.duration_days ?? null,
                timezone: rawChallenge.timezone ?? "Asia/Tehran",
                schedule_rule: rawChallenge.schedule_rule ?? {},
              };
          const goal = (detail.today_goal ?? rawChallenge.goal) as Record<string, unknown> | null;
          return {
            id: String(item.id),
            startDate: typeof schedule.start_date === "string" ? schedule.start_date : undefined,
            day: typeof rawChallenge.local_date === "string" ? rawChallenge.local_date : undefined,
            schedule: schedule.period_type && typeof schedule.start_date === "string"
              ? schedule as ChallengeScheduleDto
              : undefined,
            dueToday: typeof rawChallenge.due_today === "boolean" ? rawChallenge.due_today : undefined,
            status: rawChallenge.habit_status as GroupCardData["status"],
            goalType: goal?.goal_type as GroupCardData["goalType"],
            goalTarget: typeof goal?.target_value === "string" ? goal.target_value : null,
            binarySuccess: typeof goal?.binary_success === "boolean" ? goal.binary_success : null,
          } satisfies Partial<GroupCardData> & { id: string };
        })).then((results) => {
          if (!active) return;
          const enrichments = new Map(
            results.flatMap((result) => result.status === "fulfilled" ? [[result.value.id, result.value] as const] : []),
          );
          if (!enrichments.size) return;
          setGroups((current) => current.map((card) => ({ ...card, ...(enrichments.get(card.id) ?? {}) })));
        });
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

  const addGroup: OnGroupCreated = (_request, result) => {
    setLoadingGroups(true);
    setGroupsError(null);
    setReloadGroups((count) => count + 1);
    setFilter("all");
    setOrder("newest");
    setNotice({ message: `گروه «${result.name}» ساخته شد.` });
    closeCreate();
  };

  async function toggleToday(id: string) {
    const group = groups.find((item) => item.id === id);
    if (!group || !canCompleteToday(group) || busyGroupId) return;
    const day = group.day ?? jalaliTodayKey();
    setBusyGroupId(id);
    setActionError(null);
    try {
      if (group.checkedOn === today) {
        await undoGroupLog(id, day);
        setGroups((current) => current.map((item) => item.id === id
          ? { ...item, checkedOn: undefined, completed: Math.max(0, item.completed - 1), streak: Math.max(0, item.streak - 1) }
          : item));
      } else {
        const payload = group.goalType === "binary"
          ? { binary_value: group.binarySuccess ?? true }
          : group.goalTarget?.trim()
            ? { numeric_value: group.goalTarget }
            : null;
        if (!payload) throw new Error("مقدار هدف امروز برای ثبت عملکرد این گروه در دسترس نیست.");
        await recordGroupLog(id, day, payload);
        setGroups((current) => current.map((item) => item.id === id
          ? { ...item, checkedOn: today, completed: Math.min(item.total, item.completed + 1), streak: item.streak + 1 }
          : item));
        void celebrateHabitCompletion();
      }
    } catch (error) {
      setActionError({ id, message: groupListError(error) });
    } finally {
      setBusyGroupId(null);
    }
  }

  async function leaveGroupFromPage(group: GroupCardData) {
    if (busyGroupId) return;
    setBusyGroupId(group.id);
    setActionError(null);
    try {
      await leaveGroup(group.id);
      setGroups((current) => current.filter(({ id }) => id !== group.id));
      setNotice({ message: `از گروه «${group.name}» خارج شدی.` });
      titleRef.current?.focus({ preventScroll: true });
    } catch (error) {
      setActionError({ id: group.id, message: groupListError(error) });
    } finally {
      setBusyGroupId(null);
    }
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
                busy={busyGroupId === group.id} error={actionError?.id === group.id ? actionError.message : undefined}
                onToggle={() => void toggleToday(group.id)} onLeave={() => void leaveGroupFromPage(group)} />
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

function GroupCard({ group, checked, busy, error, onToggle, onLeave }: {
  group: GroupCardData; checked: boolean; busy: boolean; error?: string; onToggle: () => void; onLeave: () => void;
}) {
  const progress = Math.round((group.completed / group.total) * 100);
  const upcoming = upcomingStart(group.startDate);
  const notDueToday = !upcoming && !canCompleteToday(group);
  const nextOccurrence = !upcoming ? nextGroupOccurrence(group) : null;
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
          <div className="group-plant">
            <PlantBloomImage plant={group.plant} className="group-plant-image" aria-hidden="true" />
          </div>
          <div>
            <h3>{group.habitTitle}</h3>
            {group.habitDescription && <p>{group.habitDescription}</p>}
            <span className="group-habit-tag">عادت گروهی</span>
          </div>
        </div>
        <div className="group-check-area">
          {upcoming ? (
            <span className="habit-check-unavailable flex flex-col items-center gap-1" role="status">
              <span className="habit-upcoming">
                <CalendarDays size={13} aria-hidden="true" />
                <span>{upcoming.daysAway === 1 ? "فردا" : `${formatNumber(upcoming.daysAway)} روز تا موعد بعدی`}</span>
              </span>
              <span>نوبت بعد: {upcoming.label}</span>
            </span>
          ) : notDueToday ? (
            group.completed >= group.total ? (
              <span className="habit-check-unavailable" role="status">تکمیل شده</span>
            ) : nextOccurrence ? (
              <span className="habit-check-unavailable flex flex-col items-center gap-1" role="status">
                <span className="habit-upcoming">
                  <CalendarDays size={13} aria-hidden="true" />
                  <span>{nextOccurrence.daysAway === 1 ? "فردا" : `${formatNumber(nextOccurrence.daysAway)} روز تا موعد بعدی`}</span>
                </span>
                <span>نوبت بعد: {nextOccurrence.label}</span>
              </span>
            ) : (
              <span className="habit-check-unavailable" role="status">امروز نوبتی نیست</span>
            )
          ) : (
            <button type="button" className={`habit-check${checked ? " checked" : ""}`} aria-pressed={checked}
              aria-busy={busy} disabled={busy || (!checked && group.completed >= group.total)} onClick={onToggle}>
              <span className="habit-check-circle">{checked && <Check size={14} aria-hidden="true" />}</span>
              {busy ? "در حال ثبت…" : checked ? "انجام شد" : group.completed >= group.total ? "تکمیل شده" : "انجام امروز"}
            </button>
          )}
          {error && <span className="text-xs font-semibold text-(--feedback-error)" role="alert">{error}</span>}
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
            if (busy) return;
            dialogRef.current?.close();
            onLeave();
          }} disabled={busy}>{busy ? "در حال خروج…" : "خروج از گروه"}</Button>
        </div>
      </dialog>
    </article>
  );
}
