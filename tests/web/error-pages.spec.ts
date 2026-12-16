import { expect, test } from "@playwright/test";

const NOT_FOUND_ROUTES = [
  "/does-not-exist",
  "/learn/nonexistent-module/missing-lesson",
] as const;

for (const route of NOT_FOUND_ROUTES) {
  test(`returns 404 and renders branded not-found state on ${route}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const response = await page.goto(route);

    expect(response?.status()).toBe(404);

    await expect(
      page.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeVisible();
    await expect(page.getByText("404", { exact: true })).toBeVisible();

    const searchTrigger = page.getByRole("button", {
      name: "Search lessons and chapters",
    });
    await expect(searchTrigger).toBeVisible();

    const studioLink = page.getByRole("link", { name: /Open Studio/ });
    await expect(studioLink).toBeVisible();
    await expect(studioLink).toHaveAttribute("href", "/studio");

    const homeLink = page.getByRole("link", { name: "Back to home" });
    await expect(homeLink).toBeVisible();
    await expect(homeLink).toHaveAttribute("href", "/");
  });
}

test("Open Studio and Back to home links navigate from 404 page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);

  await page.getByRole("link", { name: /Open Studio/ }).click();
  await expect(page).toHaveURL(/\/studio$/);

  await page.goto("/learn/nonexistent-module/missing-lesson");
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL(/\/$/);
});

for (const theme of ["light", "dark"] as const) {
  test(`branded 404 page renders cleanly in ${theme} theme with no horizontal overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: theme });
    await page.addInitScript(
      (t) => localStorage.setItem("genai-theme", t),
      theme,
    );

    const response = await page.goto("/does-not-exist");
    expect(response?.status()).toBe(404);

    await expect(
      page.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Search lessons and chapters" }),
    ).toBeVisible();

    const appliedTheme = await page.evaluate(
      () => document.documentElement.dataset.theme,
    );
    expect(appliedTheme).toBe(theme);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `404 (${theme}) overflow`).toBeLessThanOrEqual(0);
  });
}
