import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import axios from "axios";
import { ArrowRight, MessageCircle, Users } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import { SidebarToggle } from "../../app/layout/SidebarToggle";
import { getSessionUsername, subscribeToSession } from "../../shared/api/axios";
import logoSprout from "../../assets/73806.svg";

import { HabitCard } from "../habits/components/HabitCard";
import { celebrateHabitCompletion } from "../habits/utils/celebrateHabitCompletion";
import "../habits/habits.css";

import { GroupChat } from "./components/GroupChat";
import { GroupMembers } from "./components/GroupMembers";
import {
  getGroup,
  groupHabit,
  recordGroupToday,
  undoGroupToday,
  type GroupDto,
} from "./services/groups.service";

import "./group-details.css";

const fa = (value: number) => value.toLocaleString("fa-IR");

function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "ارتباط با سرور برقرار نشد. اتصال به بک‌اند را بررسی کن.";
    }

    if (error.response.status === 401) {
      return "برای مشاهدهٔ گروه‌ها ابتدا وارد حساب کاربری شو.";
    }

    if (error.response.status === 403) {
      return "دسترسی به این گروه مجاز نیست.";
    }

    if (error.response.status === 404) {
      return "گروه پیدا نشد.";
    }
  }

  return "دریافت اطلاعات گروه با خطا مواجه شد.";
}

function GroupHeader({ name }: { name: string }) {
  return (
    <header className="group-header">
      <Link
        to="/"
        className="flex items-center gap-2 font-extrabold text-brand-dark"
        aria-label="خانهٔ Habitree"
      >
        <span className="group-brand-mark">
          <img src={logoSprout} alt="" className="size-6" />
        </span>
        <span lang="en">habitree</span>
      </Link>

      <div className="flex items-center gap-4 text-brand-dark">
        <SidebarToggle />
        <span
          className="group-avatar"
          role="img"
          aria-label={name}
        >
          {name[0]}
        </span>
      </div>
    </header>
  );
}

export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const numericGroupId = Number(groupId);

  const validGroupId =
    Number.isSafeInteger(numericGroupId) && numericGroupId > 0;

  if (!validGroupId) {
    return (
      <div className="group-details" dir="rtl" lang="fa">
        <main className="group-content">
          <Link to="/groups" className="group-back">
            <ArrowRight size={16} aria-hidden="true" />
            بازگشت به گروه‌ها
          </Link>

          <p className="group-panel group-muted" role="alert">
            شناسهٔ گروه معتبر نیست.
          </p>
        </main>
      </div>
    );
  }

  return <GroupDetails key={numericGroupId} numericGroupId={numericGroupId} />;
}

function GroupDetails({ numericGroupId }: { numericGroupId: number }) {
  const [params] = useSearchParams();
  const isChat = params.get("tab") === "chat";

  const [group, setGroup] = useState<GroupDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const actionLock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    void getGroup(numericGroupId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setGroup(result);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(errorMessage(requestError));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [numericGroupId]);

  const recordUnavailable =
    group !== null && group.today_goal === null && group.challenge.today_log === null;

  async function toggleCompletion() {
    if (!group || recordUnavailable || actionLock.current) return;

    actionLock.current = true;
    setBusy(true);
    setActionError(null);

    try {
      const current = await getGroup(group.id);
      const challenge = current.challenge;

      const parts = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
        timeZone: challenge.schedule.timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(new Date());

      const part = (name: string) =>
        parts.find((item) => item.type === name)?.value;

      const today = `${part("year")}-${part("month")}-${part("day")}`;

      if (
        challenge.local_date !== today ||
        !challenge.due_today ||
        (current.today_goal === null && challenge.today_log === null) ||
        (challenge.habit_status !== "active" &&
          !(challenge.habit_status === "completed" && challenge.today_log))
      ) {
        setGroup(current);
        setActionError(
          "وضعیت امروز تغییر کرده است. اطلاعات تازه نمایش داده شد."
        );
        return;
      }

      const hadLog = challenge.today_log !== null;

      const updated = hadLog
        ? await undoGroupToday(current)
        : await recordGroupToday(current);

      setGroup(updated);

      if (!hadLog && updated.challenge.done_today) {
        void celebrateHabitCompletion();
      }
    } catch {
      setActionError("ثبت عملکرد تأیید نشد. صفحه را تازه کن و دوباره تلاش کن.");
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  const detailsPath = group ? `/groups/${group.id}` : "/groups";
  const sessionUsername = useSyncExternalStore(subscribeToSession, getSessionUsername);
  const normalizedSessionUsername = sessionUsername?.trim().toLowerCase();
  const currentUserId =
    group && normalizedSessionUsername
      ? group.members.find(
          (member) =>
            member.user.username.trim().toLowerCase() ===
            normalizedSessionUsername
        )?.user.id ?? null
      : null;

  return (
    <div className="group-details" dir="rtl" lang="fa">
      <GroupHeader name={sessionUsername || "کاربر"} />

      <main className="group-content">
        <Link to="/groups" className="group-back">
          <ArrowRight size={16} aria-hidden="true" />
          بازگشت به گروه‌ها
        </Link>

        {loading && (
          <p className="group-muted" role="status">
            در حال دریافت اطلاعات گروه…
          </p>
        )}

        {error && (
          <p className="group-panel group-muted" role="alert">
            {error}
          </p>
        )}

        {group && (
          <>
            <header className="group-heading">
              <div>
                <h1>{group.name}</h1>
                <p className="group-muted">
                  {fa(group.member_count)} عضو · گروه{" "}
                  {group.visibility === "private" ? "خصوصی" : "عمومی"}
                </p>
              </div>

            </header>

            <div className="group-habit-card">
              <HabitCard
                habit={groupHabit(group)}
                scope="group"
                busy={busy}
                moving={false}
                recordDisabled={busy || !!actionError || recordUnavailable}
                onToggleComplete={() => void toggleCompletion()}
              />
            </div>

            {actionError && (
              <p role="alert" className="group-muted">
                {actionError}
              </p>
            )}

            <nav className="group-tabs" aria-label="بخش‌های اطلاعات گروه">
              <Link
                to={detailsPath}
                aria-current={isChat ? undefined : "page"}
                preventScrollReset
              >
                <Users size={17} aria-hidden="true" />
                اعضا
              </Link>

              <Link
                to={`${detailsPath}?tab=chat`}
                aria-current={isChat ? "page" : undefined}
                preventScrollReset
              >
                <MessageCircle size={17} aria-hidden="true" />
                گفت‌وگو
              </Link>
            </nav>

            {!isChat && <GroupMembers group={group} />}

            <div hidden={!isChat}>
              <GroupChat
                active={isChat}
                groupId={group.id}
                currentUserId={currentUserId}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
