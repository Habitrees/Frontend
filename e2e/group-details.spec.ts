import { test, expect, type Page, type Route } from '@playwright/test';
import { habit, TODAY } from './fixtures/habits-api';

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

function group() {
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
    today_goal: { goal_type: 'time', target_value: '20.00', unit: 'دقیقه', comparison: 'gte', binary_success: null },
  };
}

async function json(route: Route, status: number, body: unknown) {
  await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

async function installApi(page: Page, options: { canEdit?: boolean; failure?: number } = {}) {
  await page.clock.setFixedTime(new Date('2026-12-02T12:00:00Z'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const data = group();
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
    if (path === '/api/groups/15/' && method === 'GET') return json(route, options.failure ?? 200, options.failure ? { detail: 'Unavailable' } : data);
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
