import { test, expect } from "@playwright/test";

const ROUTES = [
  "/",
  "/studio",
  "/course/chapter-1",
  "/learn/genai-basics/c2-01",
  "/labs/tokens",
];

for (const route of ROUTES) {
  test(`${route}: hydrates cleanly with consistent header`, async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });
    page.on("console", (msg) => {
      if (msg.type() !== "error") return;
      const text = msg.text();
      // Ignore expected network errors when Firebase auth is unconfigured in local builds.
      if (
        text.includes("/api/auth/me") ||
        text.includes("Failed to load resource")
      ) {
        return;
      }
      consoleErrors.push(text);
    });

    await page.route("**/api/auth/me", (routeReq) =>
      routeReq.fulfill({ json: { user: null, authConfigured: true } }),
    );

    await page.goto(route);
    await expect(
      page.locator("header").getByRole("link", { name: /Enter the studio/i }),
    ).toBeVisible();

    expect(pageErrors, `pageerror on ${route}`).toEqual([]);
    expect(consoleErrors, `console.error on ${route}`).toEqual([]);
  });
}
