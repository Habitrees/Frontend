import { expect, type Page } from "@playwright/test";

// Restore a real frontend session while keeping feature APIs independently mocked.
export async function mockAuthenticatedSession(page: Page) {
  await page.route("**/api/auth/csrf/", (route) =>
    route.fulfill({ json: { csrfToken: "session-test-csrf" } }),
  );
  await page.route("**/api/auth/token/refresh/", async (route) => {
    expect(route.request().method()).toBe("POST");
    expect(route.request().headers()["x-csrftoken"]).toBe("session-test-csrf");
    await route.fulfill({ json: { access: "session-test-access" } });
  });
}
