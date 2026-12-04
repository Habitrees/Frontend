import { test, expect } from './fixtures/habits-api';

test.describe('My Habits - accessible and responsive UI', () => {
  test('sorts using the keyboard and restores focus on selection and Escape', async ({ page, habitsApi }) => {
    await page.goto('/my-habits');
    await expect(page.getByRole('article')).toHaveCount(3);
    const trigger = page.getByRole('button', { name: /مرتب‌سازی/ });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('option', { name: 'جدیدترین' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('option', { name: 'قدیمی‌ترین' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(() => habitsApi.queries.at(-1)).toEqual({ filter: 'today', ordering: 'oldest' });
    await expect(page.getByRole('article').first()).toHaveAttribute('aria-label', 'ترک نوشابه');
    await page.keyboard.press('Space');
    await expect(page.getByRole('option', { name: 'قدیمی‌ترین' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(page.getByRole('listbox')).toHaveCount(0);
  });

  for (const viewport of [
    { name: 'mobile', width: 360, height: 800 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1440, height: 900 },
  ]) {
    test(`keeps essential controls usable at ${viewport.name} width`, async ({ page, habitsApi }) => {
      // The fixture is required to intercept the API before navigation.
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/my-habits');
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.getByRole('article')).toHaveCount(3);
      await page.evaluate(() => document.fonts.ready);
      const study = page.getByRole('article', { name: 'مطالعه' });
      const record = study.getByRole('button', { name: 'ثبت عملکرد امروز برای مطالعه' });
      await expect(record).toBeEnabled();
      await expect(study.getByRole('progressbar')).toBeVisible();
      await expect(page.getByRole('button', { name: /مرتب‌سازی/ })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      const box = await record.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
      expect(habitsApi.authorizedReads).toBeGreaterThan(0);
    });
  }
});
