import { expect, test, type Page } from "@playwright/test";
import { mockAuthenticatedSession } from "./fixtures/auth-session";

interface ApiGroupFixture {
  id: number;
  name: string;
  goal: string;
  description: string;
  visibility: "private" | "public";
  created_at: string;
  member_count: number;
  challenge: {
    title: string;
    description: string;
    plant: string;
    completed_periods: number;
    total_periods: number;
    current_streak: number;
  };
}

interface CreateGroupPayload {
  name: string;
  goal: string;
  description: string;
  visibility: "private" | "public";
  join_policy: "open" | "invite_only";
  challenge: {
    title: string;
    description: string;
    duration_days: number;
    plant: { species: string };
  };
}

function groupListFixture(): ApiGroupFixture[] {
  return [
    {
      id: 101,
      name: "کتاب‌خوان‌های کوچک",
      goal: "۸ لیوان آب در روز",
      description: "",
      visibility: "private",
      created_at: "2026-11-26T10:00:00Z",
      member_count: 12,
      challenge: { title: "نوشیدن آب", description: "۸ لیوان آب در روز", plant: "orchid", completed_periods: 20, total_periods: 40, current_streak: 5 },
    },
    {
      id: 102,
      name: "صبح‌های سبز",
      goal: "۲۰ دقیقه پیاده‌روی",
      description: "",
      visibility: "public",
      created_at: "2026-11-19T10:00:00Z",
      member_count: 24,
      challenge: { title: "پیاده‌روی صبحگاهی", description: "هر صبح ۲۰ دقیقه پیاده‌روی", plant: "pothos", completed_periods: 12, total_periods: 60, current_streak: 3 },
    },
  ];
}

async function mockGroupsApi(page: Page, initialGroups = groupListFixture()) {
  await mockAuthenticatedSession(page);
  const serverGroups = structuredClone(initialGroups);
  const createRequests: CreateGroupPayload[] = [];

  await page.route((url) => new URL(url).pathname === "/api/groups/", async (route) => {
    const request = route.request();
    if (request.method() === "GET") {
      return route.fulfill({ status: 200, json: { counts: { all: serverGroups.length, today: 0, completed: 0 }, results: serverGroups } });
    }

    if (request.method() === "POST") {
      const body = request.postDataJSON() as CreateGroupPayload;
      createRequests.push(body);
      const createdAt = "2026-12-09T10:00:00Z";
      serverGroups.unshift({
        id: 103,
        name: body.name,
        goal: body.goal,
        description: body.description,
        visibility: body.visibility,
        created_at: createdAt,
        member_count: 1,
        challenge: {
          title: body.challenge.title,
          description: body.challenge.description,
          plant: body.challenge.plant.species,
          completed_periods: 0,
          total_periods: body.challenge.duration_days,
          current_streak: 0,
        },
      });
      return route.fulfill({ status: 201, json: { id: 103, name: body.name, created_at: createdAt } });
    }

    return route.continue();
  });

  return { createRequests };
}

test("creates a group through the API and keeps it on reload", async ({ page }) => {
  const api = await mockGroupsApi(page);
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
  expect(api.createRequests).toHaveLength(1);
  expect(api.createRequests[0]).toMatchObject({ visibility: "private", join_policy: "invite_only" });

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
  await mockGroupsApi(page, []);
  await page.goto("/create-group");
  await expect(page.getByRole("dialog", { name: "ساخت گروه جدید" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/groups$/);
  await expect(page.getByRole("heading", { name: "گروه‌های من" })).toBeVisible();
});

test("leaves a group only after confirmation", async ({ page }) => {
  await mockGroupsApi(page);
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
});
