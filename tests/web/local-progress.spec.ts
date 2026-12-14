import { test, expect } from "@playwright/test";

test("first-time visitor on /studio sees recommended starting point without demo copy", async ({
  page,
}) => {
  await page.goto("/studio");
  const resume = page.locator(".resume");
  await expect(resume).toContainText("Recommended starting point");
  await expect(resume).not.toContainText(/demo progress/i);
  await expect(page.locator("body")).not.toContainText(/Demo workspace/i);
});

test("visiting a lesson updates the studio resume card and sidebar count across reloads", async ({
  page,
}) => {
  await page.goto("/learn/mathematics-for-ai/math-01");
  await expect(
    page.getByRole("heading", { level: 1, name: "Vectors and similarity" }),
  ).toBeVisible();

  await page.goto("/studio");
  const resume = page.locator(".resume");
  await expect(resume).toContainText("Continue learning · Mathematics for AI");
  await expect(
    resume.getByRole("heading", { level: 2, name: "Vectors and similarity" }),
  ).toBeVisible();
  await expect(
    resume.locator('a.button[href="/learn/mathematics-for-ai/math-01"]'),
  ).toBeVisible();
  await expect(page.locator(".sidebar-note .pill")).toHaveText(
    "1 lesson explored",
  );
  await expect(
    page.locator('a.card[href="/course/mathematics-for-ai"] .card-progress'),
  ).toContainText("1 explored");

  await page.reload();
  await expect(
    resume.getByRole("heading", { level: 2, name: "Vectors and similarity" }),
  ).toBeVisible();
  await expect(
    resume.locator('a.button[href="/learn/mathematics-for-ai/math-01"]'),
  ).toBeVisible();
  await expect(page.locator(".sidebar-note .pill")).toHaveText(
    "1 lesson explored",
  );
  await expect(
    page.locator('a.card[href="/course/mathematics-for-ai"] .card-progress'),
  ).toContainText("1 explored");
});

test("chapter course page marks visited lessons as Explored", async ({
  page,
}) => {
  await page.goto("/learn/mathematics-for-ai/math-01");
  await expect(
    page.getByRole("heading", { level: 1, name: "Vectors and similarity" }),
  ).toBeVisible();

  await page.goto("/course/mathematics-for-ai");
  const math01Row = page.locator(
    'a.lesson-row[href="/learn/mathematics-for-ai/math-01"]',
  );
  await expect(math01Row).toBeVisible();
  await expect(math01Row).toContainText("Explored");
});
