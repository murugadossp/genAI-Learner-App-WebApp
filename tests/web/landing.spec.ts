import { test, expect } from "@playwright/test";
import { publishedChapters } from "../../src/studio/publishedChapters";

const totalPaths = publishedChapters.length;
const totalLessons = publishedChapters.reduce(
  (sum, chapter) => sum + chapter.lessonCount,
  0,
);

test("landing page aligns hero, curriculum overview, featured labs, and CTAs with the published curriculum", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Understand AI. Get your hands on the ideas.",
    }),
  ).toBeVisible();

  await expect(page.locator(".hero .micro").first()).toContainText(
    `${totalPaths} learning paths · ${totalLessons} interactive lessons`,
  );

  // Interactive next-token preview cycles through predictions.
  const token = page.locator(".hero-art .token");
  await expect(token).toHaveText("blue");
  await page.getByRole("button", { name: "Try another" }).click();
  await expect(token).toHaveText("clear");
  await page.getByRole("button", { name: "Try another" }).click();
  await expect(token).toHaveText("dark");

  // Curriculum overview reflects live totals and all four tracks.
  await expect(
    page.getByRole("heading", {
      name: `${totalPaths} paths. ${totalLessons} interactive lessons.`,
    }),
  ).toBeVisible();

  for (const track of [
    { name: /Foundations of AI/, href: "/studio?group=Foundations#catalog" },
    { name: /GenAI basics/, href: "/studio?group=GenAI+basics#catalog" },
    { name: /Python for AI/, href: "/course/chapter-p1" },
    { name: /Mathematics for AI/, href: "/course/mathematics-for-ai" },
  ]) {
    const tile = page.locator(`.track-card[href="${track.href}"]`);
    await expect(tile).toHaveCount(1);
    await expect(tile).toContainText(track.name);
  }

  // Clicking a multi-path track opens Studio pre-filtered to that group.
  await page
    .locator('.track-card[href="/studio?group=Foundations#catalog"]')
    .click();
  await expect(page).toHaveURL(/\/studio\?group=Foundations/);
  await expect(
    page.locator(".filters button", { hasText: /^Foundations$/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[role="status"]')).toContainText("3 paths match");
  await page.goto("/");

  // Featured interactive labs link directly to published lessons.
  for (const href of [
    "/learn/genai-basics/c2-02",
    "/learn/genai-basics/c8-01",
    "/learn/genai-basics/c9-01",
    "/learn/mathematics-for-ai/math-01",
  ]) {
    await expect(page.locator(`.lab-preview-card[href="${href}"]`)).toHaveCount(
      1,
    );
  }

  // No placeholder "coming soon" or "demo" copy inside main content.
  const mainText = (await page.locator("main").innerText()).toLowerCase();
  expect(mainText).not.toContain("coming soon");
  expect(mainText).not.toContain("demo");
});

test("every internal link on the landing page resolves to a real route", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const hrefs = await page
    .locator('main a[href^="/"]')
    .evaluateAll((links) =>
      [...new Set(links.map((a) => a.getAttribute("href") ?? ""))].filter(
        Boolean,
      ),
    );
  expect(hrefs.length).toBeGreaterThanOrEqual(8);
  for (const href of hrefs) {
    const cleanPath = href.split("#")[0];
    const response = await request.get(cleanPath);
    expect(response.status(), href).toBe(200);
  }
});

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: landing page fits viewport without horizontal overflow`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (t) => localStorage.setItem("genai-theme", t),
        theme,
      );
      await page.goto("/");
      await expect(page.locator(".curriculum-grid .track-card")).toHaveCount(4);
      await expect(page.locator(".labs-grid .lab-preview-card")).toHaveCount(4);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}
