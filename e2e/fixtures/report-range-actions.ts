import { expect, type Page } from "@playwright/test";

export async function openReportCalendar(page: Page, endpoint: "شروع" | "پایان") {
  const dialog = page.getByRole("dialog", { name: `انتخاب تاریخ ${endpoint}` });
  if (!(await dialog.isVisible())) {
    await page.getByRole("button", { name: `انتخاب تاریخ ${endpoint}`, exact: true }).click();
  }
  await expect(dialog).toBeVisible();
  return dialog;
}

export async function selectReportDate(page: Page, endpoint: "شروع" | "پایان", date: string) {
  const dialog = await openReportCalendar(page, endpoint);
  await dialog.getByRole("button", { name: date, exact: true }).click();
  await expect(dialog).toHaveCount(0);
}

export async function selectReportRange(page: Page, start: string, end: string) {
  await selectReportDate(page, "شروع", start);
  await selectReportDate(page, "پایان", end);
  return page.getByRole("form", { name: "فیلتر گزارش" });
}
