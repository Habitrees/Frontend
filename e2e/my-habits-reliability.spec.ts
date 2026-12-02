import { test, expect, habit } from './fixtures/habits-api';

test.describe('My Habits - reliability and security', () => {
  test('renews an expired access token using CSRF and does not persist the token in Web Storage', async ({ page, habitsApi }) => {
    await page.goto('/my-habits');
    await expect(page.getByRole('article')).toHaveCount(3);
    expect(habitsApi.renewals).toEqual([{ csrf: 'fixture-csrf-token', method: 'POST' }]);
    expect(habitsApi.authorizedReads).toBeGreaterThan(0);
    const storage = await page.evaluate(() => JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)]));
    expect(storage).not.toContain('fixture-access-token');
    await page.reload();
    await expect(page.getByRole('article')).toHaveCount(3);
    expect(habitsApi.renewals).toHaveLength(2);
  });

  test('clears private habits when the session expires during a check-in', async ({ page, habitsApi }) => {
    await page.goto('/my-habits');
    const study = page.getByRole('article', { name: 'مطالعه' });
    await expect(study).toBeVisible();
    habitsApi.tokenRejected = true;
    habitsApi.refreshStatus = 401;
    await study.getByRole('button', { name: 'ثبت عملکرد امروز برای مطالعه' }).click();
    await expect(page.getByRole('alert')).toContainText('نشست کاربری معتبر نیست یا منقضی شده است');
    await expect(page.getByRole('article')).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'نمایش عادت‌ها' }).getByRole('button', { name: /امروز/ })).toHaveText(/—/);
    expect(habitsApi.mutations).toHaveLength(1);
    expect(habitsApi.renewals).toHaveLength(2);
  });

  test('recovers from a network failure without falling back to synthetic habits', async ({ page, habitsApi }) => {
    habitsApi.listFailure = 'network';
    await page.goto('/my-habits');
    await expect(page.getByRole('alert')).toContainText('ارتباط با سرور برقرار نشد');
    await expect(page.getByRole('article')).toHaveCount(0);
    habitsApi.listFailure = null;
    await page.getByRole('button', { name: 'تلاش دوباره' }).click();
    await expect(page.getByRole('article')).toHaveCount(3);
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('rejects a malformed API response and recovers after retry', async ({ page, habitsApi }) => {
    habitsApi.listFailure = 'invalid';
    await page.goto('/my-habits');
    await expect(page.getByRole('alert')).toContainText('دریافت عادت‌ها با خطا مواجه شد');
    await expect(page.getByRole('article')).toHaveCount(0);
    habitsApi.listFailure = null;
    await page.getByRole('button', { name: 'تلاش دوباره' }).click();
    await expect(page.getByRole('article')).toHaveCount(3);
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('does not report successful completion after a rejected write', async ({ page, habitsApi }) => {
    await page.goto('/my-habits');
    const study = page.getByRole('article', { name: 'مطالعه' });
    const record = study.getByRole('button', { name: 'ثبت عملکرد امروز برای مطالعه' });
    habitsApi.mutationFailure = 500;
    await record.click();
    await expect(page.getByRole('alert')).toContainText('نتیجه ثبت عملکرد مشخص نیست');
    await expect(study.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '20');
    await expect(record).toBeDisabled();
    await expect(page.getByText('آفرین، یک قدم دیگه!', { exact: true })).toHaveCount(0);
    expect(habitsApi.mutations).toHaveLength(1);
    habitsApi.mutationFailure = null;
    await page.getByRole('button', { name: 'دریافت دوباره' }).click();
    await expect(record).toBeEnabled();
    await record.click();
    await expect(study.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '30');
  });

  test('renders user-supplied markup as text instead of executing it', async ({ page, habitsApi }) => {
    const payload = '<img src=x onerror="window.__habitXss=1">';
    habitsApi.habits = [habit(1, payload)];
    await page.goto('/my-habits');
    await expect(page.getByRole('heading', { name: payload, exact: true })).toBeVisible();
    await expect(page.locator('img[src="x"]')).toHaveCount(0);
    expect(await page.evaluate(() => Object.hasOwn(window, '__habitXss'))).toBe(false);
  });
});
