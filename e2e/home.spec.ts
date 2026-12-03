import { test, expect } from "@playwright/test";

test("home renders the preserved landing page", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/$/);

  await expect(
    page.getByRole("heading", {
      name: "باغچه من 🌱",
      level: 1,
    })
  ).toBeVisible();

  await expect(
    page.getByText("تنظیمات اولیه فرانت‌اند Habitree آماده است.")
  ).toBeVisible();
});
