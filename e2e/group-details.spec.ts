import { test, expect, type Page, type Route } from '@playwright/test';
import { habit, TODAY } from './fixtures/habits-api';
import { assertHabitCardHints } from './fixtures/habit-card-assertions';
import type { ChallengeDto } from '../src/features/habits/services/challengesDto';

const ACCESS = 'fixture-group-access';
const CSRF = 'fixture-csrf';
const user = { id: 2, username: 'sara', full_name: 'سارا' };
const baseChallenge = {
  ...habit(34, 'مطالعه روزانه', {
    description: 'روزانه ۲۰ دقیقه مطالعه', total_periods: 40,
    schedule: { period_type: 'daily', start_date: TODAY, end_date: '1405-10-20', duration_days: 40, timezone: 'Asia/Tehran', schedule_rule: {} },
  }),
  visibility: 'group',
};

function group(noGoal = false) {
  return {
    id: 15, group_code: 'fixture', name: 'گروه مطالعه', goal: 'مطالعه روزانه', description: 'گروه نمونه',
    visibility: 'private', join_policy: 'invite_only', warning_after_days: 3,
    created_at: '2026-12-02T12:00:00Z', updated_at: '2026-12-02T12:00:00Z', created_by: user,
    my_role: 'admin', can_edit: true, member_count: 2,
    members: [
      { id: 1, user, role: 'admin', completed_periods: 0, total_periods: 40 },
      { id: 2, user: { id: 3, username: 'ali', full_name: 'علی' }, role: 'member', completed_periods: 5, total_periods: 40 },
    ],
    challenge: structuredClone(baseChallenge),
    today_goal: noGoal ? null : { goal_type: 'time', target_value: '20.00', unit: 'دقیقه', comparison: 'gte', binary_success: null },
  };
}

async function json(route: Route, status: number, body: unknown) {
  await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

async function installApi(page: Page, options: { canEdit?: boolean; failure?: number; noGoal?: boolean; offDay?: boolean; goalDisappearsOnRefresh?: boolean; existingLog?: boolean; upcomingStart?: string; challenge?: Partial<Pick<ChallengeDto, 'goal' | 'schedule' | 'due_today'>> } = {}) {
  await page.clock.setFixedTime(new Date('2026-12-02T12:00:00Z'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const data = group(options.noGoal);
  if (options.offDay) {
    data.challenge.due_today = false;
    data.challenge.schedule = { ...data.challenge.schedule, period_type: 'weekly', schedule_rule: { weekdays: [0] } };
  }
  if (options.upcomingStart) {
    data.challenge.due_today = false;
    data.challenge.habit_status = 'upcoming';
    data.challenge.schedule = {
      ...data.challenge.schedule,
      start_date: options.upcomingStart,
    };
  }
  if (options.existingLog) {
    data.challenge.today_log = { numeric_value: '20.00', binary_value: null, note: '' };
    data.challenge.done_today = true;
  }
  Object.assign(data.challenge, options.challenge);
  let groupReads = 0;
  data.can_edit = options.canEdit ?? true;
  const writes: { method: string; path: string; body: unknown }[] = [];
  let inviteCreated = false;
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const method = request.method();
    if (path === '/api/auth/csrf/' && method === 'GET') return json(route, 200, { csrfToken: CSRF });
    if (path === '/api/auth/token/refresh/' && method === 'POST') return json(route, 200, { access: ACCESS });
    if (request.headers().authorization !== `Bearer ${ACCESS}`) return json(route, 401, { detail: 'Unauthorized' });
    if (path === '/api/groups/15/' && method === 'GET') {
      groupReads++;
      if (options.goalDisappearsOnRefresh && groupReads > 1) data.today_goal = null;
      return json(route, options.failure ?? 200, options.failure ? { detail: 'Unavailable' } : data);
    }
    if (path === '/api/groups/15/invite-link/') {
      if (method === 'GET' && !inviteCreated) return json(route, 404, { detail: 'Not found' });
      if (method === 'POST') {
        writes.push({ method, path, body: request.postDataJSON() });
        inviteCreated = true;
      }
      if (method === 'GET' || method === 'POST') return json(route, method === 'POST' ? 201 : 200, {
        id: 8, token: 'fixture-token', share_path: '/join/fixture-token', created_at: '2026-12-02T12:00:00Z', expires_at: null, revoked_at: null,
      });
    }
    if (path === `/api/groups/15/logs/${TODAY}/` && ['PUT', 'DELETE'].includes(method)) {
      writes.push({ method, path, body: method === 'PUT' ? request.postDataJSON() : null });
      const completed = method === 'PUT';
      data.challenge.done_today = completed;
      data.challenge.today_log = completed ? { numeric_value: '20.00', binary_value: null, note: '' } : null;
      data.challenge.completed_periods = completed ? 1 : 0;
      data.challenge.progress_percentage = completed ? 2.5 : 0;
      data.members[0].completed_periods = completed ? 1 : 0;
      if (method === 'DELETE') return route.fulfill({ status: 204 });
      return json(route, 200, data);
    }
    return json(route, 404, { detail: 'Unexpected API request' });
  });
  return { writes };
}

test('group details load actual challenge and searchable member progress', async ({ page }) => {
  await installApi(page);
  await page.goto('/groups/15');
  await expect(page.getByRole('heading', { name: 'گروه مطالعه' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'مطالعه روزانه' })).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'پیشرفت کل مطالعه روزانه' })).toHaveAttribute('aria-valuenow', '0');
  await expect(page.getByText('۵ از ۴۰ روز')).toBeVisible();
  await page.getByLabel('جست‌وجوی اعضا').fill('ali');
  await expect(page.getByText('علی', { exact: true })).toBeVisible();
  await expect(page.getByText('سارا', { exact: true })).toBeHidden();
});

for (const width of [390, 768, 1440]) {
  test(`group upcoming card aligns the calendar with the countdown at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const { writes } = await installApi(page, { noGoal: true, upcomingStart: '1405-09-18' });
    await page.goto('/groups/15');

    const card = page.getByRole('article', { name: 'مطالعه روزانه' });
    const row = card.locator('.habit-upcoming');
    const icon = row.locator('svg');
    const countdown = row.getByText('۷ روز تا موعد بعدی', { exact: true });

    await expect(countdown).toBeVisible();
    await expect(icon).toBeVisible();
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    // A flex item blockifies inline-flex to flex; both retain the horizontal flex layout.
    await expect(row).toHaveCSS('display', /^(inline-)?flex$/);
    await expect(row).toHaveCSS('flex-direction', 'row');
    await expect(row).toHaveCSS('align-items', 'center');
    await expect(card.getByText('هنوز شروع نشده', { exact: true })).toHaveCount(0);
    await expect(card.getByText('نوبت بعد: چهارشنبه ۱۸ آذر', { exact: true })).toBeVisible();
    await expect(card.getByRole('button', { name: /ثبت عملکرد امروز/ })).toHaveCount(0);

    const iconBox = await icon.boundingBox();
    const textBox = await countdown.boundingBox();
    if (!iconBox || !textBox) throw new Error('Missing upcoming row geometry');
    expect(iconBox.x).toBeGreaterThanOrEqual(textBox.x + textBox.width - 1);
    expect(Math.abs(iconBox.y + iconBox.height / 2 - textBox.y - textBox.height / 2)).toBeLessThan(2);
    await expect(card.getByText('هدف هر نوبت: ۲۰ دقیقه', { exact: true })).toBeVisible();
    await expect(card.getByText('هر روز', { exact: true })).toBeVisible();
    await assertHabitCardHints(page, card, 'مطالعه روزانه', 'روزانه ۲۰ دقیقه مطالعه', 'پتوس');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(writes).toEqual([]);
  });
}

test('group upcoming card shows tomorrow without a redundant status', async ({ page }) => {
  await installApi(page, { noGoal: true, upcomingStart: '1405-09-12' });
  await page.goto('/groups/15');

  const card = page.getByRole('article', { name: 'مطالعه روزانه' });
  const row = card.locator('.habit-upcoming');
  await expect(row.getByText('فردا', { exact: true })).toBeVisible();
  await expect(row.locator('svg')).toBeVisible();
  await expect(card.getByText('هنوز شروع نشده', { exact: true })).toHaveCount(0);
  await expect(card.getByText('نوبت بعد: پنجشنبه ۱۲ آذر', { exact: true })).toBeVisible();
});

const groupSchedules: {
  periodType: ChallengeDto['schedule']['period_type'];
  rule: ChallengeDto['schedule']['schedule_rule'];
  expected: string;
}[] = [
  { periodType: 'weekly', rule: { weekdays: [4, 0, 2] }, expected: 'هفتگی: شنبه، دوشنبه، چهارشنبه' },
  { periodType: 'monthly', rule: { month_day: 2 }, expected: 'روز ۲ هر ماه' },
];

for (const { periodType, rule, expected } of groupSchedules) {
  test(`group card displays the ${periodType} schedule and API unit without today's goal`, async ({ page }) => {
    const { writes } = await installApi(page, {
      noGoal: true,
      challenge: {
        due_today: false,
        schedule: { ...baseChallenge.schedule, period_type: periodType, schedule_rule: rule },
        goal: { goal_type: 'count', target_value: '12.00', unit: 'صفحه', comparison: 'gte', binary_success: null },
      },
    });
    await page.goto('/groups/15');
    const card = page.getByRole('article', { name: 'مطالعه روزانه' });
    await expect(card.getByText('هدف هر نوبت: ۱۲ صفحه', { exact: true })).toBeVisible();
    await expect(card.getByText(expected, { exact: true })).toBeVisible();
    expect(writes).toEqual([]);
  });
}

test('group with no goal today still shows members and supports real-chat flow', async ({ page }) => {
  const { writes } = await installApi(page, { noGoal: true, offDay: true });
  await page.addInitScript(() => localStorage.setItem('habitree.username', 'sara'));
  await page.route('**/api/groups/15/chat-ticket/', route => json(route, 200, { ticket: 'fixture-ticket', expires_in: 30 }));
  await page.route('**/api/groups/15/messages/**', route => json(route, 200, {
    next: null, previous: null, results: [{ id: 1, group_id: 15, sender: { ...user, member_id: 1 }, content: 'پیام قبلی', created_at: '2026-12-02T12:00:00Z' }],
  }));
  const sent: string[] = [];
  await page.routeWebSocket(/\/ws\/groups\//, ws => {
    ws.onMessage(raw => {
      const event = JSON.parse(String(raw));
      if (event.type === 'chat.message') {
        sent.push(event.content);
        ws.send(JSON.stringify({ type: 'chat.message', id: 2, group_id: 15, sender: { ...user, member_id: 1 }, content: event.content, created_at: '2026-12-02T12:01:00Z' }));
      }
    });
    ws.send(JSON.stringify({ type: 'chat.connected', group_id: 15 }));
  });

  await page.goto('/groups/15');
  await expect(page.getByRole('heading', { name: 'گروه مطالعه' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'مطالعه روزانه' })).toBeVisible();
  await expect(page.getByText('علی', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /ثبت عملکرد امروز/ })).toHaveCount(0);
  await page.getByRole('link', { name: 'گفت‌وگو' }).click();
  await expect(page.getByText('پیام قبلی', { exact: true })).toBeVisible();
  await page.getByLabel('پیام شما').fill('سلام گروه');
  await page.getByRole('button', { name: 'ارسال پیام' }).click();
  await expect(page.getByText('سلام گروه', { exact: true })).toBeVisible();
  expect(sent).toEqual(['سلام گروه']);
  expect(writes).toEqual([]);
});

test('missing goal disables recording even when challenge is due today', async ({ page }) => {
  const { writes } = await installApi(page, { noGoal: true });
  await page.goto('/groups/15');
  await expect(page.getByRole('heading', { name: 'گروه مطالعه' })).toBeVisible();
  await expect(page.getByRole('button', { name: /ثبت عملکرد امروز/ })).toBeDisabled();
  await expect(page.getByRole('link', { name: 'گفت‌وگو' })).toBeVisible();
  expect(writes).toEqual([]);
});

test('goal disappearing during refetch prevents recording stale data', async ({ page }) => {
  const { writes } = await installApi(page, { goalDisappearsOnRefresh: true });
  await page.goto('/groups/15');
  await page.getByRole('button', { name: /ثبت عملکرد امروز/ }).click();
  await expect(page.getByRole('alert')).toContainText('وضعیت امروز تغییر کرده است');
  await expect(page.getByRole('button', { name: /ثبت عملکرد امروز/ })).toBeDisabled();
  await expect(page.getByRole('heading', { name: 'گروه مطالعه' })).toBeVisible();
  expect(writes).toEqual([]);
});

test('existing log can still be undone without a new today goal', async ({ page }) => {
  const { writes } = await installApi(page, { noGoal: true, existingLog: true });
  await page.goto('/groups/15');
  await page.getByRole('button', { name: /لغو ثبت عملکرد امروز/ }).click();
  await expect(page.getByRole('button', { name: /ثبت عملکرد امروز/ })).toBeDisabled();
  expect(writes).toEqual([{ method: 'DELETE', path: `/api/groups/15/logs/${TODAY}/`, body: null }]);
});

test('records and undoes today using group API and server-confirmed data', async ({ page }) => {
  const { writes } = await installApi(page);
  await page.goto('/groups/15');
  await page.getByRole('button', { name: /ثبت عملکرد امروز برای مطالعه روزانه/ }).click();
  await expect(page.getByRole('progressbar', { name: 'پیشرفت کل مطالعه روزانه' })).toHaveAttribute('aria-valuenow', '2.5');
  expect(writes[0]).toEqual({ method: 'PUT', path: `/api/groups/15/logs/${TODAY}/`, body: { numeric_value: '20.00' } });
  await page.getByRole('button', { name: /لغو ثبت عملکرد امروز برای مطالعه روزانه/ }).click();
  await expect(page.getByRole('progressbar', { name: 'پیشرفت کل مطالعه روزانه' })).toHaveAttribute('aria-valuenow', '0');
  expect(writes[1]).toEqual({ method: 'DELETE', path: `/api/groups/15/logs/${TODAY}/`, body: null });
});

test('creates an invite for an authorized group admin', async ({ page }) => {
  const { writes } = await installApi(page);
  await page.goto('/groups/15');
  await page.getByRole('button', { name: 'ساخت لینک دعوت' }).click();
  await expect(page.getByLabel('لینک دعوت')).toHaveValue('http://127.0.0.1:5173/join/fixture-token');
  await expect(page.getByRole('button', { name: 'کپی لینک' })).toBeEnabled();
  expect(writes).toContainEqual({ method: 'POST', path: '/api/groups/15/invite-link/', body: { expires_in_days: 7 } });
});

test('non-editors cannot access invitation controls', async ({ page }) => {
  await installApi(page, { canEdit: false });
  await page.goto('/groups/15');
  await expect(page.getByRole('heading', { name: 'گروه مطالعه' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'ساخت لینک دعوت' })).toHaveCount(0);
});

test('group access errors are shown without displaying stale data', async ({ page }) => {
  await installApi(page, { failure: 403 });
  await page.goto('/groups/15');
  await expect(page.getByRole('alert')).toContainText('دسترسی به این گروه مجاز نیست');
  await expect(page.getByRole('heading', { name: 'گروه مطالعه' })).toHaveCount(0);
});
