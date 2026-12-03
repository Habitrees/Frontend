import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Sprout } from "lucide-react";
import { AnimatePresence, MotionConfig } from "motion/react";
import { Button } from "../../shared/components/Button";
import { CreateHabitModal } from "./components/CreateHabitModal";
import { HabitCard } from "./components/HabitCard";
import {
  HabitCompletionFeedback,
  type CompletionFeedback,
} from "./components/HabitCompletionFeedback";
import type { HabitCardData } from "./services/habitsMapper";
import { createHabitOnServer } from "./services/createHabitApi";
import type { CreateHabitInput } from "./types";
import { celebrateHabitCompletion } from "./utils/celebrateHabitCompletion";
import { HabitFilters } from "./components/HabitFilters";
import {
  HabitsHeader,
  HabitsMobileNavigation,
} from "./components/HabitsHeader";
import { useHabits } from "./hooks/useHabits";
import type { HabitsListRepository } from "./services/habitsRepository";
import { httpHabitsRepository } from "./services/httpHabitsRepository";
import {
  paginateHabits,
  PAGE_SIZE,
  putCompletedLast,
} from "./utils/habitFilters";
import type { HabitSort, HabitStatusFilter } from "./utils/habitFilters";
import "./habits.css";

export interface HabitsPageProps {
  repository?: HabitsListRepository;
}

export function HabitsPage({
  repository = httpHabitsRepository,
}: HabitsPageProps) {
  const [sort, setSort] = useState<HabitSort>("newest");
  const [status, setStatus] = useState<HabitStatusFilter>("today");
  const [page, setPage] = useState(1);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createNotice, setCreateNotice] = useState<string | null>(null);
  const [recordFeedback, setRecordFeedback] =
    useState<CompletionFeedback | null>(null);
  const clearFeedback = useCallback(() => setRecordFeedback(null), []);
  const {
    habits,
    counts,
    hasData,
    loading,
    refreshing,
    error,
    reload,
    busyHabitId,
    actionsDisabled,
    mutationError,
    toggleToday,
  } = useHabits(repository, { filter: status, ordering: sort }, clearFeedback);
  const filtered = useMemo(() => putCompletedLast(habits), [habits]);

  useEffect(() => {
    if (!recordFeedback) return;
    const timeout = window.setTimeout(() => setRecordFeedback(null), 1700);
    return () => window.clearTimeout(timeout);
  }, [recordFeedback]);

  async function toggleCompletion(habit: HabitCardData) {
    if (actionsDisabled) return;
    const updated = await toggleToday(habit);
    if (!updated) return;
    // Celebrate only a new successful check-in confirmed by Django.
    const completed = !habit.today.hasLog && updated.today.done;
    setRecordFeedback({
      habitId: updated.id,
      completed,
      title: "آفرین، یک قدم دیگه!",
      message: habit.today.hasLog
        ? `ثبت عملکرد امروز «${updated.title}» لغو شد.`
        : `عملکرد امروز «${updated.title}» ثبت شد.`,
    });
    if (completed) void celebrateHabitCompletion();
  }
  const maxPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, maxPage);
  const displayed = paginateHabits(filtered, currentPage);
  const from = filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(currentPage * PAGE_SIZE, filtered.length);
  const changeFilter = () => {
    setPage(1);
    setRecordFeedback(null);
  };

  async function saveNewHabit(input: CreateHabitInput): Promise<boolean> {
    setCreating(true);
    setCreateError(null);
    setCreateNotice(null);

    try {
      await createHabitOnServer(input);
      setCreateNotice("عادت با موفقیت ساخته شد.");
      setPage(1);
      if (status === "all" && sort === "newest") {
        reload();
      } else {
        setStatus("all");
        setSort("newest");
      }
      return true;
    } catch (error) {
      setCreateError(
        error instanceof Error ? error.message : "ساخت عادت انجام نشد. دوباره تلاش کن.",
      );
      return false;
    } finally {
      setCreating(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="habits-page font-sans" dir="rtl">
        <div className="application">
          <HabitsHeader />
          <main className="page-content">
            <section className="welcome-panel" aria-label="خوشامدگویی">
              <div>
                <p className="welcome-headline">
                  <Sprout size={23} aria-hidden="true" />
                  سلام، روزت سبز!
                </p>
                <p>هر عادت کوچک، تو را یک قدم به رشد نزدیک‌تر می‌کند.</p>
              </div>
              <svg
                className="welcome-botanical"
                viewBox="0 0 160 108"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M13 102C48 78 65 38 133 13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <g fill="currentColor" opacity=".82">
                  <path d="M40 77C17 74 19 53 24 43C37 49 47 61 40 77Z" />
                  <path d="M49 69C67 48 87 58 97 61C82 74 66 77 49 69Z" />
                  <path d="M66 48C48 40 53 20 62 10C73 20 78 34 66 48Z" />
                  <path d="M78 40C99 20 116 26 128 29C115 42 95 48 78 40Z" />
                  <path d="M105 25C110 7 130 2 147 6C138 22 122 30 105 25Z" />
                  <path d="M24 91C10 86 5 74 7 65C23 69 31 79 24 91Z" />
                </g>
              </svg>
              <time
                dateTime={new Intl.DateTimeFormat("sv-SE", {
                  year: "numeric",
                  month: "2-digit",
                  day: "2-digit",
                }).format(new Date())}
              >
                {new Intl.DateTimeFormat("fa-IR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }).format(new Date())}
              </time>
            </section>

            <section className="intro" aria-labelledby="my-habits-title">
              <div className="intro-copy">
                <h1 id="my-habits-title">عادت‌های من</h1>
              </div>
              <Button
                className="new-habit"
                variant="brand"
                type="button"
                onClick={() => {
                  setCreateError(null);
                  setCreateNotice(null);
                  setCreateDialogOpen(true);
                }}
              >
                <Plus size={19} aria-hidden="true" /> عادت جدید
              </Button>
            </section>

            <HabitFilters
              sort={sort}
              status={status}
              counts={counts}
              onSortChange={(value) => {
                setSort(value);
                changeFilter();
              }}
              onStatusChange={(value) => {
                setStatus(value);
                changeFilter();
              }}
            />

            {mutationError && (
              <div role="alert" className="page-notice">
                <p>{mutationError}</p>
                <Button variant="brand" type="button" onClick={reload}>
                  دریافت دوباره
                </Button>
              </div>
            )}
            {createNotice && (
              <div role="status" className="page-notice">
                <p>{createNotice}</p>
                <button type="button" onClick={() => setCreateNotice(null)}>
                  بستن
                </button>
              </div>
            )}
            {hasData && <HabitCompletionFeedback feedback={recordFeedback} />}
            <p className="sr-only" role="status">
              {refreshing ? "در حال به‌روزرسانی عادت‌ها…" : ""}
            </p>
            {error && (
              <div role="alert" className="page-notice">
                <p>
                  {error}
                  {hasData
                    ? " اطلاعات نمایش‌داده‌شده آخرین اطلاعات دریافت‌شده هستند."
                    : ""}
                </p>
                <Button variant="brand" type="button" onClick={reload}>
                  تلاش دوباره
                </Button>
              </div>
            )}
            {loading ? (
              <p className="page-state" role="status">
                در حال دریافت عادت‌ها…
              </p>
            ) : (
              hasData && (
                <>
                  <section
                    className="habit-list-section"
                    aria-labelledby="habits-list-title"
                    aria-busy={refreshing}
                  >
                    <h2 id="habits-list-title" className="sr-only">
                      {status === "today"
                        ? "عادت‌های امروز"
                        : status === "completed"
                        ? "دوره‌های تکمیل‌شده"
                        : "همهٔ عادت‌ها"}
                    </h2>
                    <div className="habit-list">
                      {/* Keep check-in animations within the current list view; navigation must not retain cards from the previous page. */}
                      <AnimatePresence
                        key={`${status}:${sort}:${currentPage}`}
                        initial={false}
                      >
                        {displayed.map((habit) => (
                          <HabitCard
                            key={habit.id}
                            habit={habit}
                            moving={
                              recordFeedback?.habitId === habit.id &&
                              recordFeedback.completed
                            }
                            busy={busyHabitId === habit.id}
                            recordDisabled={actionsDisabled}
                            onToggleComplete={() => {
                              void toggleCompletion(habit);
                            }}
                          />
                        ))}
                      </AnimatePresence>
                      {!displayed.length && (
                        <p className="page-state" role="status">
                          {status === "today" && !counts?.today
                            ? "برای امروز عادتی برنامه‌ریزی نشده؛ از تب «همه» می‌تونی نوبت‌های بعدی رو ببینی."
                            : status === "completed" && !counts?.completed
                            ? "هنوز چالش تکمیل‌شده‌ای نداری."
                            : "عادتی برای این بخش وجود ندارد."}
                        </p>
                      )}
                    </div>
                  </section>
                  {maxPage > 1 && (
                    <nav className="list-footer" aria-label="صفحه‌بندی عادت‌ها">
                      <Button
                        variant="brand"
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => {
                          setPage((previous) => Math.max(1, previous - 1));
                        }}
                      >
                        قبلی
                      </Button>
                      <span aria-live="polite">
                        نمایش {from.toLocaleString("fa-IR")} تا{" "}
                        {to.toLocaleString("fa-IR")} از{" "}
                        {filtered.length.toLocaleString("fa-IR")}
                      </span>
                      <Button
                        variant="brand"
                        type="button"
                        disabled={currentPage >= maxPage}
                        onClick={() => {
                          setPage((previous) =>
                            Math.min(maxPage, previous + 1)
                          );
                        }}
                      >
                        بعدی
                      </Button>
                    </nav>
                  )}
                </>
              )
            )}
          </main>
          {createDialogOpen && (
            <CreateHabitModal
              busy={creating}
              submitError={createError}
              onDismiss={() => setCreateDialogOpen(false)}
              onSubmit={saveNewHabit}
            />
          )}
          <HabitsMobileNavigation />
        </div>
      </div>
    </MotionConfig>
  );
}
