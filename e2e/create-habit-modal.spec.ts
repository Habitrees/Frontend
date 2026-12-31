import { expect, habit, test } from './fixtures/habits-api';
import type { Page } from '@playwright/test';

async function openCreateHabitModal(page: Page) {
  await page.goto('/my-habits');
  await expect(page.getByRole('heading', { name: 'عادت‌های من', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'عادت جدید' }).click();

  const dialog = page.getByRole('dialog', { name: 'ساخت عادت جدید' });
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe('Create habit modal', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.setFixedTime(new Date(2026, 10, 24, 12));
  });

  test('مقدار هر نوبت و مدت دوره را جداگانه می‌فرستد', async ({ page, habitsApi }) => {
    const sample = habit(6, 'نوشیدن آب');
    habitsApi.createdHabit = {
      ...sample,
      description: '',
      goal: { ...sample.goal, goal_type: 'count', target_value: '30.00', unit: 'لیوان' },
      schedule: { ...sample.schedule, duration_days: 17, end_date: '1405-09-24' },
      total_periods: 17,
    };

    const dialog = await openCreateHabitModal(page);
    await expect.poll(() => habitsApi.authorizedReads).toBeGreaterThan(0);
    const next = dialog.getByRole('button', { name: 'بعدی' });
    await dialog.getByRole('textbox', { name: 'نام عادت' }).fill('نوشیدن آب');
    await dialog.locator('.create-habit-date-field .create-habit-picker-trigger').click();
    await dialog.locator('.create-habit-calendar-day.is-today').click();
    await next.click();
    await dialog.getByText('تعدادی', { exact: true }).click();
    await dialog.getByRole('textbox', { name: 'مقدار هدف' }).fill('۳۰');
    await dialog.getByRole('textbox', { name: 'واحد' }).fill('لیوان');
    await dialog.getByRole('textbox', { name: 'مدت دوره (روز)' }).fill('۱۷');
    await next.click();
    await next.click();
    await dialog.getByRole('button', { name: 'ساخت عادت', exact: true }).click();

    await expect(dialog).toBeHidden();
    expect(habitsApi.mutations).toEqual([{
      method: 'POST',
      path: '/api/challenges/',
      body: expect.objectContaining({ goal_type: 'count', target_value: '30', unit: 'لیوان', duration_days: 17 }),
    }]);
    const card = page.getByRole('article', { name: 'نوشیدن آب' });
    await expect(card).toContainText('هدف هر نوبت: ۳۰ لیوان');
    await expect(card).toContainText('۰ از ۱۷ نوبت');
  });

  test('دکمه‌های اصلی مودال کار می‌کنند', async ({ page, habitsApi }) => {
    const dialog = await openCreateHabitModal(page);
    await expect.poll(() => habitsApi.authorizedReads).toBeGreaterThan(0);
    const next = dialog.getByRole('button', { name: 'بعدی' });
    const previous = dialog.getByRole('button', { name: 'قبلی' });

    await expect(previous).toBeDisabled();

    // دکمه بعدی نباید فرم ناقص را به مرحله بعد ببرد.
    await next.click();
    await expect(dialog.getByRole('heading', { name: 'بذر عادتت را بکار' })).toBeVisible();
    await expect(dialog.locator('#create-habit-title-error')).toContainText('حداقل ۲ حرف');
    await expect(dialog.locator('#shared-start-date-error')).toContainText('تاریخ شروع');

    // با تکمیل اطلاعات ضروری، رفتن به مرحله بعد و برگشت باید کار کند.
    await dialog.getByRole('textbox', { name: 'نام عادت' }).fill('پیاده‌روی');
    await dialog.locator('.create-habit-picker-trigger').click();
    await dialog.locator('.create-habit-calendar-day.is-today').click();
    await next.click();

    await expect(dialog.getByRole('heading', { name: 'هدفت را مشخص کن' })).toBeVisible();
    await expect(previous).toBeEnabled();
    await previous.click();
    await expect(dialog.getByRole('heading', { name: 'بذر عادتت را بکار' })).toBeVisible();

    // دکمه بستن و انصراف هر دو باید مودال را ببندند.
    await dialog.getByRole('button', { name: 'بستن ساخت عادت' }).click();
    await expect(dialog).toHaveCount(0);

    await page.getByRole('button', { name: 'عادت جدید' }).click();
    const reopenedDialog = page.getByRole('dialog', { name: 'ساخت عادت جدید' });
    await expect(reopenedDialog).toBeVisible();
    await reopenedDialog.getByRole('button', { name: 'انصراف' }).click();
    await expect(reopenedDialog).toHaveCount(0);
  });

  test('مودال در موبایل، تبلت و دسکتاپ از محدوده صفحه بیرون نمی‌زند', async ({ page, habitsApi }) => {
    const dialog = await openCreateHabitModal(page);
    await expect.poll(() => habitsApi.authorizedReads).toBeGreaterThan(0);
    const viewports = [
      { width: 360, height: 640 },
      { width: 390, height: 844 },
      { width: 768, height: 900 },
      { width: 1366, height: 768 },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);

      const box = await dialog.boundingBox();
      expect(box).not.toBeNull();
      if (!box) throw new Error('Modal bounding box was not available.');

      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1);

      // دکمه‌های پایین مودال باید در همه اندازه‌ها قابل مشاهده باشند.
      await expect(dialog.getByRole('button', { name: 'بعدی' })).toBeInViewport();
      await expect(dialog.getByRole('button', { name: 'انصراف' })).toBeInViewport();

      const hasHorizontalPageOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasHorizontalPageOverflow).toBe(false);
    }
  });

  test('تقویم تاریخ و انتخاب‌گر ساعت همان‌جا باز می‌شوند و کامل دیده می‌شوند', async ({ page, habitsApi }) => {
    const viewports = [
      { width: 360, height: 640 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1366, height: 900 },
    ];

    await page.setViewportSize(viewports[0]);
    const dialog = await openCreateHabitModal(page);
    await expect.poll(() => habitsApi.authorizedReads).toBeGreaterThan(0);
    const content = dialog.locator('.create-habit-content');

    await page.evaluate(async () => { await document.fonts.ready; });

    const expectPanelFitsContent = async (panelId: string) => {
      const panel = dialog.locator(`#${panelId}`);
      await expect(panel).toBeVisible();

      await expect
        .poll(async () => {
          const panelBox = await panel.boundingBox();
          const contentBox = await content.boundingBox();
          if (!panelBox || !contentBox) return false;
          return (
            panelBox.y >= contentBox.y - 3 &&
            panelBox.y + panelBox.height <= contentBox.y + contentBox.height + 3
          );
        })
        .toBe(true);

      const panelBox = await panel.boundingBox();
      const contentBox = await content.boundingBox();
      if (!panelBox || !contentBox) throw new Error('Picker geometry is missing.');
      expect(panelBox.width).toBeGreaterThanOrEqual(contentBox.width - 10);
    };

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      if ((await dialog.locator('#shared-start-date-calendar').count()) === 0) {
        await dialog.locator('.create-habit-date-field .create-habit-picker-trigger').click();
      }
      await expectPanelFitsContent('shared-start-date-calendar');
    }

    // انتخاب امروز مستقل از تاریخ اجرای تست، پنل را می‌بندد و تاریخ را می‌نشاند.
    await dialog.locator('.create-habit-calendar-day.is-today').click();
    await expect(dialog.locator('#shared-start-date-calendar')).toHaveCount(0);
    await expect(
      dialog.locator('.create-habit-date-field .create-habit-picker-trigger'),
    ).toContainText(/[\u06f0-\u06f9]/);

    await page.setViewportSize({ width: 390, height: 844 });
    await dialog.getByRole('textbox', { name: 'نام عادت' }).fill('پیاده‌روی');
    await dialog.getByRole('button', { name: 'بعدی' }).click();
    await dialog.getByRole('textbox', { name: 'مقدار هدف' }).fill('۲۰');
    await dialog.getByRole('textbox', { name: 'واحد' }).fill('دقیقه');
    await dialog.getByRole('button', { name: 'بعدی' }).click();

    await expect(dialog.getByRole('heading', { name: 'با ریتم خودت ادامه بده' })).toBeVisible();
    await dialog.getByRole('checkbox', { name: 'فعال‌سازی یادآوری' }).check();
    await dialog.locator('.create-habit-time-field .create-habit-picker-trigger').click();
    await expectPanelFitsContent('create-habit-time-panel');

    await page.setViewportSize({ width: 1366, height: 900 });
    await expectPanelFitsContent('create-habit-time-panel');
  });
});
