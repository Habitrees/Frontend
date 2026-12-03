const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('http://localhost:5173/my-habits', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  console.log('title:', await page.title());
  console.log('body text:', (await page.locator('body').innerText()).slice(0, 300).replace(/\n/g, ' | '));
  const btn = page.getByRole('button', { name: 'عادت جدید' });
  console.log('new-habit btn count:', await btn.count());
  if (await btn.count()) {
    await btn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: 'shots/01-modal-desktop.png' });
    const trigger = page.locator('.create-habit-picker-trigger');
    await trigger.click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'shots/02-date-open-desktop.png' });
    const panel = page.locator('.create-habit-calendar-panel');
    console.log('panel box:', JSON.stringify(await panel.boundingBox()));
    console.log('field box:', JSON.stringify(await page.locator('.create-habit-date-field').boundingBox()));
    console.log('content scrollTop:', await page.locator('.create-habit-content').evaluate(el => [el.scrollTop, el.scrollHeight, el.clientHeight]));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'shots/03-date-open-mobile.png' });
    console.log('mobile panel box:', JSON.stringify(await panel.boundingBox()));
    console.log('mobile content scroll:', await page.locator('.create-habit-content').evaluate(el => [el.scrollTop, el.scrollHeight, el.clientHeight]));
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'shots/04-date-open-tablet.png' });
  }
  console.log('pageerrors:', errors);
  await browser.close();
})();

