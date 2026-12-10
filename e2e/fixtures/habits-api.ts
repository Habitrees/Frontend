import { test as base, expect } from '@playwright/test';
import type { Route } from '@playwright/test';
import type { ChallengeDto } from '../../src/features/habits/services/challengesDto';

// Synthetic test data only. Freeze the browser date to make Jalali scheduling
// independent of the runner's clock and time zone. No production data is used.
export const TODAY = '1405-09-11';
const CLOCK = '2026-12-02T12:00:00Z';
const ACCESS = 'fixture-access-token';
const CSRF = 'fixture-csrf-token';

export function habit(id: number, title: string, overrides: Partial<ChallengeDto> = {}): ChallengeDto {
  return {
    id, title, description: 'تمرین روزانه برای بهبود سلامتی',
    habit_kind: 'positive', visibility: 'personal', status: 'active',
    created_at: `2026-11-29T12:00:0${id}Z`,
    goal: { goal_type: 'time', target_value: '20.00', unit: 'دقیقه', comparison: 'gte', binary_success: null },
    schedule: { period_type: 'daily', start_date: '1405-09-08', end_date: '1405-09-17', duration_days: 10, timezone: 'Asia/Tehran', schedule_rule: {} },
    rules: { streak_policy: 'strict', policy_config: {} },
    plant: { id, species: 'pothos', nickname: title, show_in_garden: false, garden_selected_at: null, stage: { stage_index: 1, stage_code: 'seed' } },
    reminder: { enabled: false, local_time: null, timezone: 'Asia/Tehran', message: '' },
    participation_id: id, participation_status: 'active', progress_percentage: 0,
    completed_periods: 0, total_periods: 10, current_streak: 0, best_streak: 0,
    streak_unit: 'day', local_date: TODAY, due_today: true, done_today: false,
    today_log: null, habit_status: 'active', ...overrides,
  };
}

const study = habit(3, 'مطالعه', { description: '۲۰ دقیقه مطالعه', progress_percentage: 20, completed_periods: 2, current_streak: 2, best_streak: 2 });
const sport = habit(2, 'ورزش', { goal: { goal_type: 'count', target_value: '10.00', unit: 'حرکت', comparison: 'gte', binary_success: null }, progress_percentage: 10, completed_periods: 1, current_streak: 1, best_streak: 1 });
const soda = habit(1, 'ترک نوشابه', { habit_kind: 'negative', goal: { goal_type: 'binary', target_value: null, unit: null, comparison: 'eq', binary_success: false } });
const walking = habit(4, 'پیاده‌روی هفتگی', { schedule: { ...study.schedule, period_type: 'weekly', schedule_rule: { weekdays: [0] } }, due_today: false, streak_unit: 'week', total_periods: 2 });
const finished = habit(5, 'دوره تکمیل‌شده', { schedule: { ...study.schedule, start_date: '1405-08-21', end_date: '1405-08-30' }, participation_status: 'completed', habit_status: 'completed', due_today: false, progress_percentage: 100, completed_periods: 10, current_streak: 10, best_streak: 10, plant: { ...study.plant, id: 5, stage: { stage_index: 5, stage_code: 'complete' } } });

interface Query { filter: string; ordering: string }
interface Mutation { method: string; path: string; body: unknown }
interface Renewal { csrf: string | undefined; method: string }

interface HabitsApi {
  habits: ChallengeDto[];
  createdHabit: ChallengeDto | null;
  queries: Query[];
  mutations: Mutation[];
  renewals: Renewal[];
  authorizedReads: number;
  listFailure: 'network' | 'invalid' | 500 | 403 | null;
  mutationFailure: 400 | 401 | 403 | 500 | null;
  refreshStatus: 200 | 401 | 403;
  tokenRejected: boolean;
}

function json(route: Route, status: number, value: unknown) {
  return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(value) });
}

export const test = base.extend<{ habitsApi: HabitsApi }>({
  habitsApi: async ({ page }, provide) => {
    await page.clock.setFixedTime(new Date(CLOCK));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const api: HabitsApi = {
      habits: structuredClone([study, sport, soda, walking, finished]), queries: [], mutations: [], renewals: [], authorizedReads: 0,
      createdHabit: null,
      listFailure: null, mutationFailure: null, refreshStatus: 200, tokenRejected: false,
    };
    const unexpected: string[] = [];
    // Intercept the HTTP boundary, never replace the React repository. The
    // real client, DTO validation, mapper and UI execute in Chromium.
    await page.route(url => url.pathname.startsWith('/api/'), async route => {
      const request = route.request();
      const url = new URL(request.url());
      const path = url.pathname;
      const method = request.method();
      if (path === '/api/auth/csrf/' && method === 'GET') return json(route, 200, { csrfToken: CSRF });
      if (path === '/api/auth/token/refresh/' && method === 'POST') {
        api.renewals.push({ csrf: request.headers()['x-csrftoken'], method });
        if (request.headers()['x-csrftoken'] !== CSRF) return json(route, 403, { detail: 'CSRF failed' });
        if (api.refreshStatus !== 200) return json(route, api.refreshStatus, { detail: 'Session rejected' });
        api.tokenRejected = false;
        return json(route, 200, { access: ACCESS });
      }
      if (path === '/api/challenges/' && method === 'GET') {
        if (api.listFailure === 'network') return route.abort('failed');
        if (request.headers().authorization !== `Bearer ${ACCESS}` || api.tokenRejected) return json(route, 401, { detail: 'Unauthorized' });
        api.authorizedReads++;
        const filter = url.searchParams.get('filter') ?? '';
        const ordering = url.searchParams.get('ordering') ?? '';
        api.queries.push({ filter, ordering });
        if (api.listFailure === 'invalid') return json(route, 200, { counts: {}, results: [{ title: 'Invalid payload' }] });
        if (api.listFailure) return json(route, api.listFailure, { detail: 'List unavailable' });
        const all = [...api.habits];
        const today = all.filter(h => h.due_today && (h.habit_status !== 'completed' || h.done_today));
        const completed = all.filter(h => h.habit_status === 'completed');
        const groups = { all, today, completed };
        if (!Object.hasOwn(groups, filter) || !['newest', 'oldest', 'progress', 'streak'].includes(ordering)) {
          unexpected.push(`${method} ${path}?${url.searchParams}`);
          return json(route, 400, { detail: 'Invalid query' });
        }
        const results = [...groups[filter as keyof typeof groups]].sort((a, b) => {
          if (ordering === 'oldest') return a.id - b.id;
          if (ordering === 'progress') return b.progress_percentage - a.progress_percentage || b.id - a.id;
          if (ordering === 'streak') return b.current_streak - a.current_streak || b.id - a.id;
          return b.id - a.id;
        });
        return json(route, 200, { counts: { all: all.length, today: today.length, completed: completed.length }, results });
      }
      if (path === '/api/challenges/' && method === 'POST' && api.createdHabit) {
        if (request.headers().authorization !== `Bearer ${ACCESS}` || api.tokenRejected) return json(route, 401, { detail: 'Unauthorized' });
        api.mutations.push({ method, path, body: request.postDataJSON() });
        api.habits.push(api.createdHabit);
        return json(route, 201, api.createdHabit);
      }
      const challenge = /^\/api\/challenges\/(\d+)\/$/.exec(path);
      if (challenge && method === 'DELETE') {
        api.mutations.push({ method, path, body: null });
        if (request.headers().authorization !== `Bearer ${ACCESS}` || api.tokenRejected) return json(route, 401, { detail: 'Unauthorized' });
        if (api.mutationFailure) return json(route, api.mutationFailure, { detail: 'Mutation rejected' });
        const id = Number(challenge[1]);
        if (!api.habits.some(entry => entry.id === id)) return json(route, 404, { detail: 'Habit not found' });
        api.habits = api.habits.filter(entry => entry.id !== id);
        return route.fulfill({ status: 204 });
      }
      const log = /^\/api\/challenges\/(\d+)\/logs\/([^/]+)\/$/.exec(path);
      if (log && ['PUT', 'DELETE'].includes(method)) {
        api.mutations.push({ method, path, body: method === 'PUT' ? request.postDataJSON() : null });
        if (request.headers().authorization !== `Bearer ${ACCESS}` || api.tokenRejected) return json(route, 401, { detail: 'Unauthorized' });
        if (api.mutationFailure) return json(route, api.mutationFailure, { detail: 'Mutation rejected' });
        const index = api.habits.findIndex(h => h.id === Number(log[1]));
        const original = api.habits[index];
        if (index < 0 || !original.due_today || log[2] !== TODAY) {
          unexpected.push(`${method} ${path}`);
          return json(route, 400, { detail: 'Invalid log' });
        }
        // Explicit response snapshots for the tested flows, not a second
        // implementation of Django's progress or streak algorithms.
        if (original.id !== study.id && original.id !== soda.id) {
          unexpected.push(`${method} ${path} (no response fixture)`);
          return json(route, 400, { detail: 'No fixture' });
        }
        const updated: ChallengeDto = original.id === study.id
          ? (method === 'PUT'
            ? { ...study, done_today: true, today_log: { numeric_value: '20.00', binary_value: null, note: '' }, progress_percentage: 30, completed_periods: 3, current_streak: 3, best_streak: 3 }
            : structuredClone(study))
          : (method === 'PUT'
            ? { ...soda, done_today: true, today_log: { numeric_value: null, binary_value: false, note: '' }, progress_percentage: 10, completed_periods: 1, current_streak: 1, best_streak: 1 }
            : structuredClone(soda));
        api.habits[index] = updated;
        return json(route, 200, updated);
      }
      unexpected.push(`${method} ${path}`);
      return json(route, 501, { detail: 'Unexpected test request' });
    });
    await provide(api);
    expect(unexpected, 'All API requests must have an explicit test fixture').toEqual([]);
  },
});
export { expect };
