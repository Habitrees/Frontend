import { expect, type Locator, type Page } from '@playwright/test';

/** Exercise the same card hints through both production routes. */
export async function assertHabitCardHints(
  page: Page,
  card: Locator,
  title: string,
  description: string,
  plantName: string,
) {
  const titleTrigger = card.getByRole('button', { name: title, exact: true });
  const plantTrigger = card.getByRole('button', { name: 'اطلاعات گیاه', exact: true });
  const descriptionHint = card.getByRole('tooltip', { includeHidden: true }).filter({ hasText: description });
  const plantHint = card.getByRole('tooltip', { includeHidden: true }).filter({ hasText: plantName });
  await expect(descriptionHint).toBeHidden();
  await expect(plantHint).toBeHidden();

  for (const [trigger, hint] of [[titleTrigger, descriptionHint], [plantTrigger, plantHint]] as const) {
    await trigger.hover();
    await expect(hint).toBeVisible();
    // Both hints use the light Habitree surface and dark brand text.
    await expect(hint).toHaveCSS('background-color', 'rgb(245, 234, 239)');
    await expect(hint).toHaveCSS('color', 'rgb(110, 41, 72)');
    const box = await hint.boundingBox();
    if (!box) throw new Error('Tooltip geometry missing');
    const viewport = page.viewportSize();
    if (!viewport) throw new Error('Missing viewport');
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
    await page.mouse.move(1, 1);
    await expect(hint).toBeHidden();
    await trigger.focus();
    await expect(hint).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(hint).toBeHidden();
    await trigger.blur();
  }
}
