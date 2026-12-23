import { test, expect } from "@playwright/test";
import { publishedChapters } from "../../src/studio/publishedChapters";
import { guidedTracks } from "../../src/studio/tracks";
import { labPath, labs } from "../../src/labs/labs";

const totalTopics = publishedChapters.length;
const totalLessons = publishedChapters.reduce(
  (sum, chapter) => sum + chapter.lessonCount,
  0,
);

test("landing page shows the hero, labs, guided tracks and closing line in that order", async ({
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
    `${totalTopics} topics · ${totalLessons} interactive lessons`,
  );

  // Interactive next-token preview cycles through predictions.
  const token = page.locator(".hero-art .token");
  await expect(token).toHaveText("blue");
  await page.getByRole("button", { name: "Try another" }).click();
  await expect(token).toHaveText("clear");
  await page.getByRole("button", { name: "Try another" }).click();
  await expect(token).toHaveText("dark");

  // Four blocks only, with the labs before the tracks.
  await expect(page.locator("main h2")).toHaveText([
    "Jump straight into an interactive lab.",
    "Or follow a path from start to finish.",
    "Read it. Change it. Make it click.",
  ]);

  // Each guided track opens its first chapter.
  await expect(page.locator(".track-card")).toHaveCount(guidedTracks.length);
  for (const track of guidedTracks) {
    const card = page.locator(".track-card", {
      has: page.getByRole("heading", { level: 3, name: track.title }),
    });
    await expect(card).toHaveAttribute("href", track.chapters[0].href);
    await expect(card).toContainText(`${track.totalLessons} lessons`);
    await expect(card).toContainText(`${track.chapters.length} chapters`);
  }

  await expect(
    page.getByRole("link", { name: "Start the first lesson" }),
  ).toHaveAttribute("href", "/learn/genai-basics/c2-01");

  // One link leads to every topic.
  const browse = page.getByRole("link", {
    name: `Browse all ${totalTopics} topics`,
  });
  await expect(browse).toHaveCount(1);
  await browse.click();
  await expect(page).toHaveURL(/\/studio#catalog$/);
  await expect(
    page.getByRole("heading", { name: "Explore learning paths" }),
  ).toBeInViewport();
  await page.goto("/");

  // Standalone labs come first, then lessons that are labelled as lessons.
  const cards = page.locator(".lab-preview-card");
  await expect(cards).toHaveCount(labs.length + 2);
  for (const [index, lab] of labs.entries()) {
    await expect(cards.nth(index)).toHaveAttribute("href", labPath(lab));
    await expect(cards.nth(index)).toContainText(lab.title);
    await expect(cards.nth(index)).toContainText("Open lab");
  }
  for (const href of [
    "/learn/genai-basics/c8-01",
    "/learn/genai-basics/c9-01",
  ]) {
    await expect(
      page.locator(`.lab-preview-card[href="${href}"]`),
    ).toContainText("Open lesson");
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
      await expect(page.locator(".curriculum-grid .track-card")).toHaveCount(3);
      await expect(page.locator(".lab-preview-card")).toHaveCount(
        labs.length + 2,
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}
