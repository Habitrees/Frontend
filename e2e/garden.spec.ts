import { expect, test, type Locator, type Page } from "@playwright/test";
import { mockAuthenticatedSession } from "./fixtures/auth-session";

type ApiHabit = {
  id: number;
  title: string;
  schedule: string;
  progress_percentage: number;
  plant: {
    species: string;
    stage: {
      stage_code: string;
    };
  };
};

const ALL_HABITS: ApiHabit[] = [
  {
    id: 101,
    title: "نوشیدن آب",
    schedule: "هر روز",
    progress_percentage: 100,
    plant: { species: "pothos", stage: { stage_code: "complete" } },
  },
  {
    id: 102,
    title: "مطالعه روزانه",
    schedule: "هر روز",
    progress_percentage: 55,
    plant: { species: "sansevieria", stage: { stage_code: "growing" } },
  },
  {
    id: 103,
    title: "ورزش صبحگاهی",
    schedule: "شنبه تا چهارشنبه",
    progress_percentage: 30,
    plant: { species: "orchid", stage: { stage_code: "sprout" } },
  },
  {
    id: 104,
    title: "کتاب‌خوانی",
    schedule: "هر روز",
    progress_percentage: 10,
    plant: { species: "pothos", stage: { stage_code: "seed" } },
  },
  {
    id: 105,
    title: "ذهن‌آگاهی",
    schedule: "هر روز",
    progress_percentage: 75,
    plant: { species: "sansevieria", stage: { stage_code: "small_plant" } },
  },
  {
    id: 106,
    title: "خواب منظم",
    schedule: "هر شب",
    progress_percentage: 100,
    plant: { species: "orchid", stage: { stage_code: "complete" } },
  },
];

const RESPONSIVE_VIEWPORTS = [
  { name: "موبایل کوچک", width: 360, height: 640 },
  { name: "موبایل", width: 390, height: 844 },
  { name: "تبلت", width: 768, height: 900 },
  { name: "دسکتاپ", width: 1366, height: 768 },
];

/**
 * تمام APIهای باغچه را Mock می‌کند.
 * وضعیت انتخاب عادت‌ها در حافظه تست نگهداری می‌شود تا GET بعد از PATCH
 * همان وضعیت ذخیره‌شده را به فرانت‌اند برگرداند.
 */
async function mockGardenApi(page: Page): Promise<void> {
  let selectedIds = ["101", "102", "103"];

  await page.route("**/challenges/**", async (route) => {
    const request = route.request();
    const method = request.method();
    const pathname = new URL(request.url()).pathname;

    if (method === "GET" && /\/challenges\/garden\/?$/.test(pathname)) {
      const selectedHabits = ALL_HABITS.filter((habit) =>
        selectedIds.includes(String(habit.id)),
      );

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ results: selectedHabits }),
      });
      return;
    }

    if (method === "GET" && /\/challenges\/?$/.test(pathname)) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ results: ALL_HABITS }),
      });
      return;
    }

    const patchMatch = pathname.match(/\/challenges\/(\d+)\/garden\/?$/);

    if (method === "PATCH" && patchMatch) {
      const habitId = patchMatch[1];
      const payload = request.postDataJSON() as {
        show_in_garden?: boolean;
      };

      if (payload.show_in_garden) {
        if (!selectedIds.includes(habitId)) {
          selectedIds = [...selectedIds, habitId];
        }
      } else {
        selectedIds = selectedIds.filter((id) => id !== habitId);
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ show_in_garden: payload.show_in_garden }),
      });
      return;
    }

    // درخواست ناشناخته نباید به سرور واقعی ارسال شود.
    await route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ detail: "Unmocked garden API request" }),
    });
  });
}

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));

  expect(widths.document).toBeLessThanOrEqual(widths.viewport);
  expect(widths.body).toBeLessThanOrEqual(widths.viewport);
}

async function expectPickerBelowEditButton(
  page: Page,
  editButton: Locator,
): Promise<void> {
  const picker = page.locator("#garden-habit-picker");
  const [buttonBox, pickerBox] = await Promise.all([
    editButton.boundingBox(),
    picker.boundingBox(),
  ]);
  const viewport = page.viewportSize();

  expect(buttonBox).not.toBeNull();
  expect(pickerBox).not.toBeNull();
  expect(viewport).not.toBeNull();

  const button = buttonBox!;
  const dialog = pickerBox!;
  const size = viewport!;

  // پنجره باید زیر دکمه باز شود، نه روی تصویر باغچه.
  expect(dialog.y).toBeGreaterThanOrEqual(button.y + button.height);

  // پنجره نباید از چپ یا راست صفحه بیرون بزند.
  expect(dialog.x).toBeGreaterThanOrEqual(0);
  expect(dialog.x + dialog.width).toBeLessThanOrEqual(size.width + 1);
}

test("Garden page: ویرایش باغچه، انتخاب عادت‌ها و نمایش ریسپانسیو", async ({
  page,
}) => {
  await mockAuthenticatedSession(page);
  await mockGardenApi(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/garden");

  // عنوان واقعی صفحه در فرانت فعلی h2 است.
  await expect(
    page.getByRole("heading", { level: 2, name: "باغچه من" }).first(),
  ).toBeVisible();

  await expect(
    page.getByText("در حال دریافت اطلاعات باغچه...", { exact: true }),
  ).toBeHidden();

  const editGardenButton = page.getByRole("button", {
    name: "ویرایش باغچه",
    exact: true,
  });
  const picker = page.getByRole("dialog", {
    name: "انتخاب عادت‌های باغچه",
  });
  const gardenScene = page.getByRole("region", {
    name: "نمای باغچه من",
  });

  // دکمه جدید باید وجود داشته باشد و دکمه سه‌نقطه قدیمی حذف شده باشد.
  await expect(editGardenButton).toBeVisible();
  await expect(editGardenButton).toHaveAttribute("aria-expanded", "false");
  await expect(editGardenButton).toHaveAttribute(
    "aria-controls",
    "garden-habit-picker",
  );
  await expect(
    page.getByRole("button", {
      name: "انتخاب عادت‌های نمایش‌داده‌شده",
    }),
  ).toHaveCount(0);
  await expect(picker).toHaveCount(0);

  // متن دکمه باید سفید باشد.
  const buttonColor = await editGardenButton.evaluate(
    (element) => getComputedStyle(element).color,
  );
  expect(buttonColor).toBe("rgb(255, 255, 255)");

  // باز کردن فهرست از طریق دکمه ویرایش باغچه.
  await editGardenButton.click();
  await expect(editGardenButton).toHaveAttribute("aria-expanded", "true");
  await expect(picker).toBeVisible();
  await expect(picker).toContainText("۳ از ۵ جایگاه پر شده");
  await expectPickerBelowEditButton(page, editGardenButton);

  await expect(
    picker.getByRole("button", { name: /کتاب‌خوانی/ }),
  ).toBeVisible();
  await expect(
    picker.getByRole("button", { name: /خواب منظم/ }),
  ).toBeVisible();

  // انتخاب عادت جدید باید با PATCH ذخیره و در باغچه نمایش داده شود.
  const bookHabit = picker.getByRole("button", { name: /کتاب‌خوانی/ });
  const addRequestPromise = page.waitForRequest((request) => {
    const pathname = new URL(request.url()).pathname;

    return (
      request.method() === "PATCH" &&
      pathname.endsWith("/challenges/104/garden/")
    );
  });

  await bookHabit.click();

  const addRequest = await addRequestPromise;
  expect(addRequest.postDataJSON()).toEqual({ show_in_garden: true });
  await expect(bookHabit).toHaveAttribute("aria-pressed", "true");
  await expect(picker).toContainText("۴ از ۵ جایگاه پر شده");
  await expect(gardenScene).toContainText("کتاب‌خوانی");

  // حذف عادت انتخاب‌شده باید با PATCH ذخیره شود.
  const waterHabit = picker.getByRole("button", { name: /نوشیدن آب/ });
  const removeRequestPromise = page.waitForRequest((request) => {
    const pathname = new URL(request.url()).pathname;

    return (
      request.method() === "PATCH" &&
      pathname.endsWith("/challenges/101/garden/")
    );
  });

  await waterHabit.click();

  const removeRequest = await removeRequestPromise;
  expect(removeRequest.postDataJSON()).toEqual({ show_in_garden: false });
  await expect(waterHabit).toHaveAttribute("aria-pressed", "false");
  await expect(picker).toContainText("۳ از ۵ جایگاه پر شده");
  await expect(gardenScene).not.toContainText("نوشیدن آب");

  // پر کردن جایگاه‌های باقی‌مانده و بررسی جلوگیری از انتخاب عادت ششم.
  for (const habit of [
    { id: "105", name: /ذهن‌آگاهی/ },
    { id: "106", name: /خواب منظم/ },
  ]) {
    const habitButton = picker.getByRole("button", { name: habit.name });
    const requestPromise = page.waitForRequest((request) => {
      const pathname = new URL(request.url()).pathname;
      return (
        request.method() === "PATCH" &&
        pathname.endsWith(`/challenges/${habit.id}/garden/`)
      );
    });

    await habitButton.click();
    const request = await requestPromise;
    expect(request.postDataJSON()).toEqual({ show_in_garden: true });
    await expect(habitButton).toHaveAttribute("aria-pressed", "true");
  }

  await expect(picker).toContainText("۵ از ۵ جایگاه پر شده");
  await expect(waterHabit).toBeDisabled();

  // با حذف یک عادت، دوباره یک جایگاه خالی باید ایجاد شود.
  const sleepHabit = picker.getByRole("button", { name: /خواب منظم/ });
  const removeSleepRequestPromise = page.waitForRequest((request) => {
    const pathname = new URL(request.url()).pathname;
    return (
      request.method() === "PATCH" &&
      pathname.endsWith("/challenges/106/garden/")
    );
  });

  await sleepHabit.click();
  const removeSleepRequest = await removeSleepRequestPromise;
  expect(removeSleepRequest.postDataJSON()).toEqual({ show_in_garden: false });
  await expect(picker).toContainText("۴ از ۵ جایگاه پر شده");

  // بستن پنجره باید آن را از صفحه خارج کند.
  await picker.getByRole("button", { name: "بستن فهرست" }).click();
  await expect(picker).toBeHidden();
  await expect(editGardenButton).toHaveAttribute("aria-expanded", "false");

  // میان‌بر جای خالی هم باید همان فهرست زیر دکمه اصلی را باز کند.
  await page
    .getByRole("button", { name: "انتخاب عادت برای این جای خالی" })
    .first()
    .click();
  await expect(picker).toBeVisible();
  await expectPickerBelowEditButton(page, editGardenButton);
  await picker.getByRole("button", { name: "بستن فهرست" }).click();
  await expect(picker).toBeHidden();

  // بررسی ریسپانسیو در چهار اندازه صفحه.
  for (const viewport of RESPONSIVE_VIEWPORTS) {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    await page.evaluate(() => window.scrollTo(0, 0));

    await expect(editGardenButton).toBeVisible();
    await expect(editGardenButton).toHaveText("ویرایش باغچه");
    await expectNoHorizontalOverflow(page);

    const [headingBox, buttonBox] = await Promise.all([
      page
        .locator("#main")
        .getByRole("heading", { level: 2, name: "باغچه من" })
        .boundingBox(),
      editGardenButton.boundingBox(),
    ]);

    expect(headingBox).not.toBeNull();
    expect(buttonBox).not.toBeNull();

    const heading = headingBox!;
    const button = buttonBox!;
    const headingButtonOverlap =
      heading.x < button.x + button.width &&
      heading.x + heading.width > button.x &&
      heading.y < button.y + button.height &&
      heading.y + heading.height > button.y;

    expect(headingButtonOverlap).toBe(false);
    expect(button.x).toBeGreaterThanOrEqual(0);
    expect(button.x + button.width).toBeLessThanOrEqual(
      viewport.width + 1,
    );

    await editGardenButton.click();
    await expect(picker).toBeVisible();
    await expectPickerBelowEditButton(page, editGardenButton);
    await expect(
      picker.getByRole("button", { name: /کتاب‌خوانی/ }),
    ).toBeVisible();

    await picker.getByRole("button", { name: "بستن فهرست" }).click();
    await expect(picker).toBeHidden();
  }
});
