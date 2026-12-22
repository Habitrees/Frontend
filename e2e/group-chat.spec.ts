import { test, expect, type Page, type Route } from "@playwright/test";
import { habit, TODAY } from "./fixtures/habits-api";

const ACCESS = "fixture-group-access";
const CSRF = "fixture-csrf";
const user = { id: 2, username: "sara", full_name: "سارا" };
const baseChallenge = {
  ...habit(34, "مطالعه روزانه", {
    description: "روزانه ۲۰ دقیقه مطالعه",
    total_periods: 40,
    schedule: {
      period_type: "daily",
      start_date: TODAY,
      end_date: "1405-10-20",
      duration_days: 40,
      timezone: "Asia/Tehran",
      schedule_rule: {},
    },
  }),
  visibility: "group",
};

function group() {
  return {
    id: 15,
    group_code: "fixture",
    name: "گروه مطالعه",
    goal: "مطالعه روزانه",
    description: "گروه نمونه",
    visibility: "private",
    join_policy: "invite_only",
    warning_after_days: 3,
    created_at: "2026-12-02T12:00:00Z",
    updated_at: "2026-12-02T12:00:00Z",
    created_by: user,
    my_role: "admin",
    can_edit: true,
    member_count: 2,
    members: [
      { id: 1, user, role: "admin", completed_periods: 0, total_periods: 40 },
      {
        id: 2,
        user: { id: 3, username: "ali", full_name: "علی" },
        role: "member",
        completed_periods: 5,
        total_periods: 40,
      },
    ],
    challenge: structuredClone(baseChallenge),
    today_goal: {
      goal_type: "time",
      target_value: "20.00",
      unit: "دقیقه",
      comparison: "gte",
      binary_success: null,
    },
  };
}

async function json(route: Route, status: number, body: unknown) {
  await route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function installApi(
  page: Page,
  options: { canEdit?: boolean; failure?: number } = {},
) {
  await page.clock.setFixedTime(new Date("2026-12-02T12:00:00Z"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  const data = group();
  data.can_edit = options.canEdit ?? true;
  const writes: { method: string; path: string; body: unknown }[] = [];
  let inviteCreated = false;
  await page.route(
    (url) => url.pathname.startsWith("/api/"),
    async (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      const method = request.method();
      if (path === "/api/auth/csrf/" && method === "GET")
        return json(route, 200, { csrfToken: CSRF });
      if (path === "/api/auth/token/refresh/" && method === "POST")
        return json(route, 200, { access: ACCESS });
      if (request.headers().authorization !== `Bearer ${ACCESS}`)
        return json(route, 401, { detail: "Unauthorized" });
      if (path === "/api/groups/15/" && method === "GET")
        return json(
          route,
          options.failure ?? 200,
          options.failure ? { detail: "Unavailable" } : data,
        );
      if (path === "/api/groups/15/invite-link/") {
        if (method === "GET" && !inviteCreated)
          return json(route, 404, { detail: "Not found" });
        if (method === "POST") {
          writes.push({ method, path, body: request.postDataJSON() });
          inviteCreated = true;
        }
        if (method === "GET" || method === "POST")
          return json(route, method === "POST" ? 201 : 200, {
            id: 8,
            token: "fixture-token",
            share_path: "/join/fixture-token",
            created_at: "2026-12-02T12:00:00Z",
            expires_at: null,
            revoked_at: null,
          });
      }
      if (
        path === `/api/groups/15/logs/${TODAY}/` &&
        ["PUT", "DELETE"].includes(method)
      ) {
        writes.push({
          method,
          path,
          body: method === "PUT" ? request.postDataJSON() : null,
        });
        const completed = method === "PUT";
        data.challenge.done_today = completed;
        data.challenge.today_log = completed
          ? { numeric_value: "20.00", binary_value: null, note: "" }
          : null;
        data.challenge.completed_periods = completed ? 1 : 0;
        data.challenge.progress_percentage = completed ? 2.5 : 0;
        data.members[0].completed_periods = completed ? 1 : 0;
        if (method === "DELETE") return route.fulfill({ status: 204 });
        return json(route, 200, data);
      }
      return json(route, 404, { detail: "Unexpected API request" });
    },
  );
  return { writes };
}

const message = (id: number) => ({
  id,
  group_id: 15,
  sender: { ...user, member_id: 1 },
  content: "پیام " + id,
  created_at: new Date(1700000000000 + 1000 * id).toISOString(),
});
async function setup(page: Page, denied = false) {
  await installApi(page);
  await page.addInitScript(() =>
    localStorage.setItem("habitree.username", "sara"),
  );
  let tickets = 0;
  const history: string[] = [];
  await page.route("**/api/groups/15/chat-ticket/", async (route) => {
    expect(route.request().method()).toBe("POST");
    expect(route.request().postData()).toBeFalsy();
    tickets++;
    return json(route, denied ? 403 : 200, {
      ticket: "fake+/=" + tickets,
      expires_in: 30,
    });
  });
  await page.route("**/api/groups/15/messages/**", async (route) => {
    const url = new URL(route.request().url());
    history.push(url.search);
    const more = url.searchParams.has("cursor");
    return json(route, 200, {
      next: more
        ? null
        : "https://api.habitree.fpna.ir/api/groups/15/messages/?cursor=abc%3D",
      previous: null,
      results: [message(more ? 1 : 2)],
    });
  });
  return { history, tickets: () => tickets };
}
test("direct WSS, ready, echo, cursor and tab cleanup", async ({ page }) => {
  const state = await setup(page);
  const urls: string[] = [];
  const sent: string[] = [];
  await page.routeWebSocket(/\/ws\/groups\//, (ws) => {
    urls.push(ws.url());
    ws.onMessage((raw) => {
      const event = JSON.parse(String(raw));
      if (event.type === "chat.message") {
        sent.push(event.content);
        const echo = JSON.stringify({
          ...message(3),
          type: "chat.message",
          content: event.content,
        });
        ws.send(echo);
        ws.send(echo);
      }
    });
    ws.send(JSON.stringify({ type: "chat.connected", group_id: 15 }));
  });
  await page.goto("/groups/15?tab=chat");
  await expect(page.getByText("پیام 2", { exact: true })).toBeVisible();
  expect(urls).toEqual([
    "wss://api.habitree.fpna.ir/ws/groups/15/chat/?ticket=fake%2B%2F%3D1",
  ]);
  await page.getByLabel("پیام شما").fill("آزمایش");
  await page.getByRole("button", { name: "ارسال پیام" }).click();
  await expect(page.getByText("آزمایش", { exact: true })).toHaveCount(1);
  expect(sent).toEqual(["آزمایش"]);
  await page.getByText("نمایش پیام‌های قدیمی‌تر").click();
  await expect(page.getByText("پیام 1", { exact: true })).toBeVisible();
  expect(state.history).toEqual(["", "?cursor=abc%3D"]);
  await page.getByRole("link", { name: "اعضا", exact: true }).click();
  await expect(page.getByRole("log")).toBeHidden();
  expect(state.tickets()).toBe(1);
});
test("ticket denied stops before socket", async ({ page }) => {
  const state = await setup(page, true);
  let sockets = 0;
  await page.routeWebSocket(/\/ws\/groups\//, () => {
    sockets++;
  });
  await page.goto("/groups/15?tab=chat");
  await expect(
    page.getByText("اجازه ورود به چت این گروه را نداری."),
  ).toBeVisible();
  expect(sockets).toBe(0);
  expect(state.tickets()).toBe(1);
});
test("reconnect uses a new ticket and fills the gap across pages", async ({
  page,
}) => {
  const state = await setup(page);
  let count = 0;
  const urls: string[] = [];
  await page.route("**/api/groups/15/messages/**", async (route) => {
    count++;
    const ids = count === 1 ? [2] : count === 2 ? [5, 4] : [3, 2];
    await json(route, 200, {
      next: count === 2 ? "/api/groups/15/messages/?cursor=two" : null,
      previous: null,
      results: ids.map(message),
    });
  });
  await page.routeWebSocket(/\/ws\/groups\//, (ws) => {
    urls.push(ws.url());
    ws.send(JSON.stringify({ type: "chat.connected", group_id: 15 }));
    ws.onMessage(() => {
      if (urls.length === 1) void ws.close({ code: 1012 });
    });
  });
  await page.goto("/groups/15?tab=chat");
  await expect(page.getByText("پیام 2", { exact: true })).toBeVisible();
  await page.getByLabel("پیام شما").fill("تایپ");
  await expect(page.getByRole("log").locator("li")).toHaveCount(4);
  expect(state.tickets()).toBe(2);
  expect(new Set(urls).size).toBe(2);
  expect(count).toBe(3);
});
test("no socket on members tab, 4403 stops retries", async ({ page }) => {
  const state = await setup(page);
  await page.routeWebSocket(/\/ws\/groups\//, async (ws) => {
    await ws.close({ code: 4403 });
  });
  await page.goto("/groups/15");
  const chat = page.getByRole("link", { name: "گفت‌وگو" });
  await expect(chat).toBeVisible();
  expect(state.tickets()).toBe(0);
  await chat.click();
  await expect(page.getByText("سرور دسترسی به چت را رد کرد.")).toBeVisible();
  await expect(page.getByRole("button", { name: "تلاش مجدد" })).toBeVisible();
  expect(state.tickets()).toBe(1);
});
test("1006 before open retries only three times, logging stages without tickets", async ({
  page,
}) => {
  const state = await setup(page);
  const stages: string[] = [];
  page.on("console", (msg) => {
    if (msg.text().includes("[group-chat]")) stages.push(msg.text());
  });
  await page.addInitScript(() => {
    const Native = window.WebSocket;
    window.WebSocket = new Proxy(Native, {
      construct(target, args) {
        if (!String(args[0]).includes("/ws/groups/"))
          return Reflect.construct(target, args);
        const fake = {
          readyState: 3,
          onclose: null as null | ((e: CloseEvent) => void),
        };
        setTimeout(
          () => fake.onclose?.(new CloseEvent("close", { code: 1006 })),
          10,
        );
        return fake;
      },
    });
  });
  await page.goto("/groups/15?tab=chat");
  await expect(page.getByRole("button", { name: "تلاش مجدد" })).toBeVisible({
    timeout: 15000,
  });
  await expect(page.getByText(/اتصال به سرور چت برقرار نشد/)).toBeVisible();
  expect(state.tickets()).toBe(4);
  expect(stages.join(" ")).not.toContain("fake");
  expect(state.history).toHaveLength(0);
});
