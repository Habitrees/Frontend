import { expect, test } from './fixtures/habits-api';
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

  test('دکمه‌های اصلی مودال کار می‌کنند', async ({ page }) => {
    const dialog = await openCreateHabitModal(page);
    const next = dialog.getByRole('button', { name: 'بعدی' });
    const previous = dialog.getByRole('button', { name: 'قبلی' });

    await expect(previous).toBeDisabled();

    // دکمه بعدی نباید فرم ناقص را به مرحله بعد ببرد.
    await next.click();
    await expect(dialog.getByRole('heading', { name: 'بذر عادتت را بکار' })).toBeVisible();
    await expect(dialog.locator('#create-habit-title-error')).toContainText('حداقل ۲ حرف');
    await expect(dialog.locator('#create-habit-start-date-error')).toContainText('تاریخ شروع');

    // با تکمیل اطلاعات ضروری، رفتن به مرحله بعد و برگشت باید کار کند.
    await dialog.getByRole('textbox', { name: 'نام عادت' }).fill('پیاده‌روی');
    await dialog.locator('.create-habit-picker-trigger').click();
    await dialog.locator('[data-date="2026-11-25"]').click();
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

  test('مودال در موبایل، تبلت و دسکتاپ از محدوده صفحه بیرون نمی‌زند', async ({ page }) => {
    const dialog = await openCreateHabitModal(page);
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

  test('تقویم تاریخ و انتخاب‌گر ساعت همان‌جا باز می‌شوند و کامل دیده می‌شوند', async ({ page }) => {
    const dialog = await openCreateHabitModal(page);
    const content = dialog.locator('.create-habit-content');

    const expectPanelFitsContent = async (panelId: string) => {
      const panel = dialog.locator(`#${panelId}`);
      await expect(panel).toBeVisible();

      await expect
        .poll(async () => {
          const panelBox = await panel.boundingBox();
          const contentBox = await content.boundingBox();
          if (!panelBox || !contentBox) return false;
          return (
            panelBox.y >= contentBox.y - 1 &&
            panelBox.y + panelBox.height <= contentBox.y + contentBox.height + 1
          );
        })
        .toBe(true);

      const panelBox = await panel.boundingBox();
      const contentBox = await content.boundingBox();
      if (!panelBox || !contentBox) throw new Error('Picker geometry is missing.');
      expect(panelBox.width).toBeGreaterThanOrEqual(contentBox.width - 10);
    };

    const viewports = [
      { width: 360, height: 640 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1366, height: 900 },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      if ((await dialog.locator('#create-habit-calendar-panel').count()) === 0) {
        await dialog.locator('.create-habit-date-field .create-habit-picker-trigger').click();
      }
      await expectPanelFitsContent('create-habit-calendar-panel');
    }

    // انتخاب امروز مستقل از تاریخ اجرای تست، پنل را می‌بندد و تاریخ را می‌نشاند.
    await dialog.locator('.create-habit-calendar-day.is-today').click();
    await expect(dialog.locator('#create-habit-calendar-panel')).toHaveCount(0);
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
