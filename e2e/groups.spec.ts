import { expect, test } from "@playwright/test";

test("creates a mock group from the group list and keeps it on reload", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/groups");
  await expect(page.getByRole("heading", { name: "گروه‌های من" })).toBeVisible();
  await expect(page.getByRole("article", { name: "کتاب‌خوان‌های کوچک" })).toBeVisible();
  expect(await page.locator("html").evaluate((root) => root.scrollWidth <= root.clientWidth)).toBe(true);

  await page.getByRole("button", { name: "ساخت گروه", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "ساخت گروه جدید" });
  await dialog.getByRole("textbox", { name: "نام گروه" }).fill("همراهان مطالعه");
  await dialog.getByRole("button", { name: "بعدی" }).click();
  await dialog.getByRole("textbox", { name: "نام عادت گروه" }).fill("مطالعه هر شب");
  await dialog.getByRole("button", { name: "بعدی" }).click();
  const target = dialog.getByRole("textbox", { name: "مقدار هدف" });
  const unit = dialog.getByRole("textbox", { name: "واحد", exact: true });
  await expect(target).toHaveValue("");
  await expect(unit).toHaveValue("");
  await target.fill("۲۰");
  await unit.fill("دقیقه");
  for (let step = 0; step < 2; step += 1) {
    await dialog.getByRole("button", { name: "بعدی" }).click();
  }
  await dialog.getByRole("button", { name: "ساخت گروه", exact: true }).click();

  const created = page.getByRole("article", { name: "همراهان مطالعه" });
  await expect(dialog).toBeHidden();
  await expect(created.getByRole("heading", { name: "مطالعه هر شب" })).toBeVisible();
  await expect(created.getByRole("progressbar")).toHaveAttribute("value", "0");

  await page.reload();
  await expect(created).toBeVisible();
  await page.getByRole("button", { name: /عمومی/ }).click();
  await expect(created).toBeHidden();
  await expect(page.getByRole("article", { name: "صبح‌های سبز" })).toBeVisible();
  await page.getByRole("button", { name: /خصوصی/ }).click();
  await created.getByRole("button", { name: "انجام امروز" }).click();
  await expect(created.getByRole("progressbar")).toHaveAttribute("value", "1");
  await created.getByRole("button", { name: "انجام شد" }).click();
  await expect(created.getByRole("progressbar")).toHaveAttribute("value", "0");
});

test("opens the existing create route over the groups list", async ({ page }) => {
  await page.goto("/create-group");
  await expect(page.getByRole("dialog", { name: "ساخت گروه جدید" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/groups$/);
  await expect(page.getByRole("heading", { name: "گروه‌های من" })).toBeVisible();
});

test("leaves a mock group only after confirmation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/groups");
  const group = page.getByRole("article", { name: "کتاب‌خوان‌های کوچک" });
  const actions = group.getByRole("button", { name: /گزینه‌های گروه/ });
  const dialog = page.getByRole("dialog", { name: "خروج از گروه" });

  await actions.click();
  await group.getByRole("button", { name: "خروج از گروه" }).click();
  await dialog.getByRole("button", { name: "انصراف" }).click();
  await expect(group).toBeVisible();
  await expect(actions).toBeFocused();

  await actions.click();
  await group.getByRole("button", { name: "خروج از گروه" }).click();
  await dialog.getByRole("button", { name: "خروج از گروه" }).click();
  await expect(group).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("خارج شدی");
  await page.reload();
  await expect(group).toHaveCount(0);
  await expect(page.getByRole("article", { name: "صبح‌های سبز" })).toBeVisible();
});
