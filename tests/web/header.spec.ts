import { test, expect, type Page } from "@playwright/test";

const learner = {
  uid: "test",
  name: "Test Learner",
  email: "learner@example.com",
  picture: null,
};

// Auth is not configured in test builds, so answer /api/auth/me here.
async function mockAuth(page: Page, user: typeof learner | null) {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { user, authConfigured: true } }),
  );
}

async function expectHeaderFits(page: Page) {
  const { scrollWidth, width, right } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    width: window.innerWidth,
    right: Math.max(
      ...[...document.querySelectorAll("header .header-actions > *")].map(
        (item) => item.getBoundingClientRect().right,
      ),
    ),
  }));
  expect(scrollWidth).toBeLessThanOrEqual(width);
  expect(right).toBeLessThanOrEqual(width);
}

for (const width of [320, 375, 768, 1024, 1160, 1161])
  for (const path of ["/", "/learn/genai-basics/c2-01", "/labs/tokens"])
    test(`${width}px ${path}: header fits signed out and signed in`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 812 });
      await mockAuth(page, null);
      await page.goto(path);
      // Attached means the session has loaded, even where CSS hides it.
      await expect(page.locator(".auth-btn")).toBeAttached();
      await expectHeaderFits(page);

      await page.unroute("**/api/auth/me");
      await mockAuth(page, learner);
      await page.reload();
      await expect(
        page.getByRole("button", { name: "Account menu for Test Learner" }),
      ).toBeVisible();
      await expectHeaderFits(page);
    });

test("phone menu offers sign-in and returns focus when the dialog closes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await mockAuth(page, null);
  await page.goto("/");
  await expect(page.locator(".auth-btn")).toBeHidden();

  const toggle = page.getByRole("button", { name: "Toggle navigation menu" });
  await toggle.click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("button", { name: "Sign in" })
    .click();

  const dialog = page.getByRole("dialog", { name: "Sign in to GenPrimer" });
  await expect(dialog).toBeVisible();
  await expect(page.locator("#mobile-nav")).toHaveCount(0);
  await expect(
    dialog.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(toggle).toBeFocused();
});

test("phone menu has no sign-in once signed in", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await mockAuth(page, learner);
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Account menu for Test Learner" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Toggle navigation menu" }).click();
  await expect(page.locator(".mobile-nav-signin")).toHaveCount(0);
});

test("desktop header opens the sign-in dialog and returns focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockAuth(page, null);
  await page.goto("/");
  const signIn = page.getByRole("button", { name: "Sign in to GenPrimer" });
  await signIn.click();
  const dialog = page.getByRole("dialog", { name: "Sign in to GenPrimer" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close sign-in dialog" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(signIn).toBeFocused();
});
