import { test, expect, habit, TODAY } from "./fixtures/habits-api";

test.describe("My Habits - core user flows", () => {
  test("deletes a habit through the API after confirmation", async ({ page, habitsApi }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/my-habits");
    const card = page.getByRole("article", { name: "مطالعه", exact: true });
    const menu = card.getByRole("button", { name: "گزینه‌های عادت مطالعه" });
    const dialog = page.getByRole("dialog", { name: "حذف عادت" });
    async function openConfirmation() {
      await menu.click();
      await card.getByRole("button", { name: "حذف عادت" }).click();
    }

    await openConfirmation();
    await dialog.getByRole("button", { name: "انصراف" }).click();
    expect(habitsApi.mutations).toHaveLength(0);
    await expect(card).toBeVisible();

    await openConfirmation();
    await dialog.getByRole("button", { name: "بله، حذف شود" }).click();
    await expect(card).toHaveCount(0);
    await expect(page.getByRole("button", { name: /امروز/ }).filter({ hasText: "۲" })).toBeVisible();
    expect(habitsApi.mutations).toEqual([{ method: "DELETE", path: "/api/challenges/3/", body: null }]);
  });

  test("keeps the habit visible when the server refuses deletion", async ({ page, habitsApi }) => {
    habitsApi.mutationFailure = 403;
    await page.goto("/my-habits");
    const card = page.getByRole("article", { name: "مطالعه", exact: true });
    await card.getByRole("button", { name: "گزینه‌های عادت مطالعه" }).click();
    await card.getByRole("button", { name: "حذف عادت" }).click();
    await page.getByRole("dialog", { name: "حذف عادت" })
      .getByRole("button", { name: "بله، حذف شود" }).click();
    await expect(page.getByRole("alert")).toContainText("اجازهٔ حذف این عادت را نداری");
    await expect(card).toBeVisible();
  });

  test("loads authenticated habits, counts and server-confirmed metrics", async ({
    page,
    habitsApi,
  }) => {
    await page.goto("/my-habits");
    await expect(page).toHaveURL(/\/my-habits$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "عادت‌های من" })
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(3);
    const study = page.getByRole("article", { name: "مطالعه", exact: true });
    await expect(study.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "20"
    );
    await expect(study.getByText("۲ از ۱۰ نوبت")).toBeVisible();
    await expect(study.getByText("۲ روز", { exact: true })).toBeVisible();
    await expect(
      page
        .getByRole("group", { name: "نمایش عادت‌ها" })
        .getByRole("button", { name: /امروز/ })
    ).toHaveText(/۳/);
    expect(habitsApi.queries).toContainEqual({
      filter: "today",
      ordering: "newest",
    });
    expect(habitsApi.authorizedReads).toBeGreaterThan(0);
  });

  test("records a due habit, refreshes progress and lets the user undo the check-in", async ({
    page,
    habitsApi,
  }) => {
    await page.goto("/my-habits");
    const study = page.getByRole("article", { name: "مطالعه", exact: true });
    await study
      .getByRole("button", { name: "ثبت عملکرد امروز برای مطالعه" })
      .click();
    await expect(study.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "30"
    );
    await expect(study.getByText("۳ از ۱۰ نوبت")).toBeVisible();
    await expect(study.getByText("۳ روز", { exact: true })).toBeVisible();
    await expect(page.getByRole("article").last()).toHaveAttribute(
      "aria-label",
      "مطالعه"
    );
    expect(habitsApi.mutations).toEqual([
      { method: "PUT", path: `/api/challenges/3/logs/${TODAY}/`, body: {} },
    ]);

    await page.reload();
    await expect(study.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "30"
    );
    await study
      .getByRole("button", { name: "لغو ثبت عملکرد امروز برای مطالعه" })
      .click();
    await expect(study.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "20"
    );
    await expect(
      study.getByRole("button", { name: "ثبت عملکرد امروز برای مطالعه" })
    ).toBeEnabled();
    expect(habitsApi.mutations).toEqual([
      { method: "PUT", path: `/api/challenges/3/logs/${TODAY}/`, body: {} },
      {
        method: "DELETE",
        path: `/api/challenges/3/logs/${TODAY}/`,
        body: null,
      },
    ]);
  });

  test("records a negative binary habit using the server-confirmed success result", async ({
    page,
    habitsApi,
  }) => {
    await page.goto("/my-habits");
    const soda = page.getByRole("article", { name: "ترک نوشابه" });
    await expect(soda.getByText("هدف هر نوبت: عدم انجام", { exact: true })).toBeVisible();
    await soda
      .getByRole("button", { name: "ثبت عملکرد امروز برای ترک نوشابه" })
      .click();
    await expect(soda.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "10"
    );
    await expect(
      soda.getByRole("button", { name: "لغو ثبت عملکرد امروز برای ترک نوشابه" })
    ).toBeEnabled();
    expect(habitsApi.mutations).toEqual([
      { method: "PUT", path: `/api/challenges/1/logs/${TODAY}/`, body: {} },
    ]);
  });

  test("switches filters and shows a future due date without a check-in action", async ({
    page,
    habitsApi,
  }) => {
    await page.goto("/my-habits");
    const tabs = page.getByRole("group", { name: "نمایش عادت‌ها" });
    await expect(page.getByRole("article")).toHaveCount(3);
    await expect(
      page.getByRole("article", { name: "پیاده‌روی هفتگی" })
    ).toHaveCount(0);
    await tabs.getByRole("button", { name: /همه/ }).click();
    await expect(page.getByRole("article")).toHaveCount(5);
    const walking = page.getByRole("article", { name: "پیاده‌روی هفتگی" });
    await expect(walking.getByText("۳ روز تا موعد بعدی")).toBeVisible();
    await expect(walking.getByText(/نوبت بعد: شنبه ۱۴ آذر/)).toBeVisible();
    await expect(
      walking.getByRole("button", { name: /ثبت عملکرد/ })
    ).toHaveCount(0);
    await tabs.getByRole("button", { name: /تکمیل‌شده/ }).click();
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(
      page
        .getByRole("article", { name: "دوره تکمیل‌شده" })
        .getByRole("progressbar")
    ).toHaveAttribute("aria-valuenow", "100");
    expect(habitsApi.queries).toContainEqual({
      filter: "all",
      ordering: "newest",
    });
    expect(habitsApi.queries).toContainEqual({
      filter: "completed",
      ordering: "newest",
    });
    expect(habitsApi.mutations).toEqual([]);
  });

  test("shows the backend goal units and weekly or monthly schedule", async ({ page, habitsApi }) => {
    const weekly = habit(20, "تمرین هفتگی", {
      goal: { goal_type: "count", target_value: "12.00", unit: "صفحه", comparison: "gte", binary_success: null },
      due_today: false,
      streak_unit: "week",
      schedule: { period_type: "weekly", start_date: TODAY, end_date: null, duration_days: null, timezone: "Asia/Tehran", schedule_rule: { weekdays: [4, 0, 2] } },
    });
    const monthly = habit(21, "تمرین ماهانه", {
      goal: { goal_type: "time", target_value: "1.50", unit: "ساعت", comparison: "gte", binary_success: null },
      due_today: false,
      streak_unit: "month",
      schedule: { ...weekly.schedule, period_type: "monthly", schedule_rule: { month_day: 2 } },
    });
    habitsApi.habits = [weekly, monthly];
    await page.goto("/my-habits");
    await page.getByRole("group", { name: "نمایش عادت‌ها" }).getByRole("button", { name: /همه/ }).click();
    const weeklyCard = page.getByRole("article", { name: "تمرین هفتگی" });
    const monthlyCard = page.getByRole("article", { name: "تمرین ماهانه" });
    await expect(weeklyCard.getByText("هدف هر نوبت: ۱۲ صفحه", { exact: true })).toBeVisible();
    await expect(weeklyCard.getByText("هفتگی: شنبه، دوشنبه، چهارشنبه", { exact: true })).toBeVisible();
    await expect(monthlyCard.getByText("هدف هر نوبت: ۱٫۵ ساعت", { exact: true })).toBeVisible();
    await expect(monthlyCard.getByText("روز ۲ هر ماه", { exact: true })).toBeVisible();
    expect(habitsApi.mutations).toEqual([]);
  });

  test("requests each sort order and displays the returned order", async ({
    page,
    habitsApi,
  }) => {
    // Distinguish progress and streak ordering so the options cannot pass by coincidence.
    habitsApi.habits = habitsApi.habits.map((h) =>
      h.id === 1
        ? {
            ...h,
            progress_percentage: 30,
            completed_periods: 3,
            current_streak: 0,
            best_streak: 3,
          }
        : h
    );
    await page.goto("/my-habits");
    const titles = page.getByRole("article").getByRole("heading", { level: 3 });
    const trigger = page.getByRole("button", { name: /مرتب‌سازی/ });
    await expect(titles).toHaveText(["مطالعه", "ورزش", "ترک نوشابه"]);
    for (const [label, ordering, expected] of [
      ["قدیمی‌ترین", "oldest", ["ترک نوشابه", "ورزش", "مطالعه"]],
      ["بیشترین پیشرفت", "progress", ["ترک نوشابه", "مطالعه", "ورزش"]],
      ["بیشترین استمرار", "streak", ["مطالعه", "ورزش", "ترک نوشابه"]],
      ["جدیدترین", "newest", ["مطالعه", "ورزش", "ترک نوشابه"]],
    ] as const) {
      await trigger.click();
      await page.getByRole("option", { name: label, exact: true }).click();
      await expect
        .poll(() => habitsApi.queries.at(-1))
        .toEqual({ filter: "today", ordering });
      await expect(titles).toHaveText([...expected]);
    }
  });

  test("paginates the list and returns to the first page when the filter changes", async ({
    page,
    habitsApi,
  }) => {
    habitsApi.habits.push(
      habit(6, "نوشیدن آب"),
      habit(7, "تمرین زبان"),
      habit(8, "مدیتیشن")
    );
    await page.goto("/my-habits");
    const cards = page.getByRole("article");
    const pagination = page.getByRole("navigation", {
      name: "صفحه‌بندی عادت‌ها",
    });
    await expect(cards).toHaveCount(5);
    await expect(
      pagination.getByRole("button", { name: "قبلی" })
    ).toBeDisabled();
    await pagination.getByRole("button", { name: "بعدی" }).click();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toHaveAttribute("aria-label", "ترک نوشابه");
    await expect(
      pagination.getByRole("button", { name: "بعدی" })
    ).toBeDisabled();
    await pagination.getByRole("button", { name: "قبلی" }).click();
    await expect(cards).toHaveCount(5);
    await pagination.getByRole("button", { name: "بعدی" }).click();
    await expect(cards).toHaveCount(1);
    await page
      .getByRole("group", { name: "نمایش عادت‌ها" })
      .getByRole("button", { name: /همه/ })
      .click();
    await expect(cards).toHaveCount(5);
    await expect(
      pagination.getByRole("button", { name: "قبلی" })
    ).toBeDisabled();
  });

  test("shows an honest empty state for an account without habits", async ({
    page,
    habitsApi,
  }) => {
    habitsApi.habits = [];
    await page.goto("/my-habits");
    await expect(
      page.getByText(/برای امروز عادتی برنامه‌ریزی نشده/)
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(0);
    await page
      .getByRole("group", { name: "نمایش عادت‌ها" })
      .getByRole("button", { name: /همه/ })
      .click();
    await expect(
      page.getByText("عادتی برای این بخش وجود ندارد.")
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(0);
    await expect(page.getByRole("alert")).toHaveCount(0);
  });
});
