import { test, expect } from "@playwright/test";
import curriculum from "../../src/data/curriculum/curriculum.json";
import webLessons from "../../src/data/web-lessons.json";
import { publishedChapters } from "../../src/studio/publishedChapters";
import {
  filterOptions,
  matchesFilter,
  chapterPathCards,
  topicPaths,
  uncoveredTopics,
  withCoveredKeywords,
  type PathCard,
} from "../../src/studio/data";

// Every chapter with a published lesson, computed from the same data the
// Studio uses, so the expected list follows the curriculum.
const publishedHrefs = curriculum.chapters
  .filter((chapter) =>
    chapter.lessons.some((lesson) =>
      webLessons.some(
        (web) => web.lessonId === lesson.slug && web.webStatus === "published",
      ),
    ),
  )
  .map((chapter) => `/course/chapter-${String(chapter.id).toLowerCase()}`);

test("every published chapter has a card in the Explore grid", async ({
  page,
}) => {
  await page.goto("/studio");
  const grid = page.locator(".grid").filter({ has: page.locator("a.card") });
  for (const href of publishedHrefs) {
    await expect(grid.locator(`a.card[href="${href}"]`)).toHaveCount(1);
  }
  await expect(grid.locator("a.card")).toHaveCount(publishedHrefs.length);
});

test("the Studio has one chapter list, not a second Published chapters section", async ({
  page,
}) => {
  await page.goto("/studio");
  await expect(page.getByText("Published chapters")).toHaveCount(0);
  await expect(page.locator(".published-chapter-card")).toHaveCount(0);
});

test("topic placeholders show unless a published card covers them", async ({
  page,
}) => {
  await page.goto("/studio");
  // The covered state comes from the same data the page uses, so this stays
  // correct when a Mathematics or RAG chapter is published.
  const publishedCards = chapterPathCards(publishedChapters);
  for (const topic of topicPaths) {
    const covered = publishedCards.some((card) =>
      topic.covers.includes(card.group),
    );
    await expect(
      page.locator("article.card.coming-soon", {
        has: page.getByRole("heading", { name: topic.title }),
      }),
    ).toHaveCount(covered ? 0 : 1);
    // Once covered, the published card for that topic takes its place.
    for (const card of publishedCards.filter((c) =>
      topic.covers.includes(c.group),
    )) {
      await expect(page.locator(`a.card[href="${card.href}"]`)).toHaveCount(1);
    }
  }
});

test("every chapter card leads to a working chapter page", async ({
  request,
}) => {
  for (const href of publishedHrefs) {
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
  }
});

test("How language models work links directly to chapter 2", async ({
  page,
}) => {
  await page.goto("/studio");
  await expect(
    page.getByRole("link", { name: /How language models work/ }),
  ).toHaveAttribute("href", "/course/chapter-2");
});

test("Explore cards fit a 390px screen without horizontal scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/studio");
  await expect(page.locator("a.card").first()).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the Agents filter shows the published Tools and Agents chapter", async ({
  page,
}) => {
  await page.goto("/studio");
  await page.getByRole("button", { name: "Agents", exact: true }).click();
  await expect(page.locator('a.card[href="/course/chapter-9"]')).toHaveCount(1);
  await expect(page.locator("article.card.coming-soon")).toHaveCount(1);
});

test("the landing page features the Foundations, LLM and Python chapters", async ({
  page,
}) => {
  await page.goto("/");
  for (const href of [
    "/course/chapter-1",
    "/course/chapter-2",
    "/course/chapter-p1",
  ]) {
    await expect(page.locator(`a.card[href="${href}"]`)).toHaveCount(1);
  }
});

test("the GenAI basics module filter shows every genai-basics chapter", async ({
  page,
}) => {
  await page.goto("/studio");
  await page.getByRole("button", { name: "GenAI basics", exact: true }).click();
  for (const href of [
    "/course/chapter-1",
    "/course/chapter-2",
    "/course/chapter-3",
    "/course/chapter-9",
  ]) {
    await expect(page.locator(`a.card[href="${href}"]`)).toHaveCount(1);
  }
  await expect(page.locator('a.card[href="/course/chapter-p1"]')).toHaveCount(
    0,
  );
});

test("search matches a chapter's canonical curriculum title", async ({
  page,
}) => {
  await page.goto("/studio");
  await page.locator("#search").fill("How GenAI Works");
  await expect(page.locator('a.card[href="/course/chapter-2"]')).toHaveCount(1);
  await page.locator("#search").fill("How language models work");
  await expect(page.locator('a.card[href="/course/chapter-2"]')).toHaveCount(1);
});

test("filter options keep a module label when its cards have custom groups", () => {
  const cards: PathCard[] = [
    {
      title: "A",
      href: "/course/chapter-1",
      group: "Foundations",
      icon: "x",
      level: "x",
      body: "x",
      module: "genai-basics",
      moduleLabel: "GenAI basics",
    },
    {
      title: "B",
      href: "/course/chapter-2",
      group: "LLMs",
      icon: "x",
      level: "x",
      body: "x",
      module: "genai-basics",
      moduleLabel: "GenAI basics",
    },
    {
      title: "C",
      group: "Systems",
      icon: "x",
      level: "x",
      body: "x",
    },
  ];
  expect(filterOptions(cards)).toEqual([
    "Foundations",
    "GenAI basics",
    "LLMs",
    "Systems",
  ]);
});

test("a module without a label override stays filterable when its cards have custom groups", () => {
  const card: PathCard = {
    title: "Maths for AI",
    href: "/course/chapter-m1",
    group: "Maths",
    icon: "x",
    level: "x",
    body: "x",
    module: "mathematics-for-ai",
    moduleLabel: "mathematics-for-ai",
  };
  expect(filterOptions([card])).toEqual(["Maths", "mathematics-for-ai"]);
  expect(matchesFilter(card, "mathematics-for-ai")).toBe(true);
  expect(matchesFilter(card, "Maths")).toBe(true);
  expect(matchesFilter(card, "Python")).toBe(false);
});

test("search for the module label shows every genai-basics chapter", async ({
  page,
}) => {
  await page.goto("/studio");
  await page.locator("#search").fill("GenAI basics");
  for (const href of [
    "/course/chapter-1",
    "/course/chapter-2",
    "/course/chapter-3",
    "/course/chapter-9",
  ]) {
    await expect(page.locator(`a.card[href="${href}"]`)).toHaveCount(1);
  }
});

test("a published Mathematics card replaces the Mathematics placeholder in its filter", () => {
  const published: PathCard = {
    title: "Vectors and similarity",
    href: "/course/chapter-m1",
    group: "Mathematics",
    icon: "x",
    level: "x",
    body: "x",
    module: "mathematics-for-ai",
    moduleLabel: "mathematics-for-ai",
    canonicalTitle: "Vectors and similarity",
  };
  const withPublished = [
    published,
    ...uncoveredTopics(topicPaths, [published]),
  ];
  const shown = withPublished.filter((c) => matchesFilter(c, "Mathematics"));
  expect(shown).toEqual([published]);
  expect(shown.some((c) => c.href === undefined)).toBe(false);

  // Without a published Mathematics card, the placeholder is still shown.
  const without = [...uncoveredTopics(topicPaths, [])];
  const placeholder = without.filter((c) => matchesFilter(c, "Mathematics"));
  expect(placeholder.map((c) => c.title)).toEqual(["Mathematics you can see"]);
});

test("a published chapter 8 card sits under the RAG topic, not GenAI basics", () => {
  const [card] = chapterPathCards([
    {
      id: "8",
      title: "Retrieval and RAG Fundamentals",
      module: "genai-basics",
      lessonCount: 1,
      href: "/course/chapter-8",
    },
  ]);
  expect(card.group).toBe("RAG");
  expect(card.group).not.toBe("GenAI basics");
  expect(matchesFilter(card, "RAG")).toBe(true);
  expect(matchesFilter(card, "GenAI basics")).toBe(true);
  // The RAG topic placeholder is hidden once chapter 8 is published.
  const rag = uncoveredTopics(topicPaths, [card]).filter((c) =>
    matchesFilter(c, "RAG"),
  );
  expect(rag).toEqual([]);
});

test("no chapter card shows a lesson count, a number or a meta line", async ({
  page,
}) => {
  await page.goto("/studio");
  await expect(page.locator("a.card")).not.toHaveCount(0);
  await expect(
    page.locator("a.card", { hasText: /\d+\s+published lessons/ }),
  ).toHaveCount(0);
  await expect(page.locator(".card-bottom")).toHaveCount(0);
  await expect(page.locator("a.card", { hasText: /Chapter \d/ })).toHaveCount(
    0,
  );
  const icons = await page.locator(".grid .course-icon").allTextContents();
  for (const icon of icons) expect(icon).not.toMatch(/^\d+$/);
});

test("each chapter card shows its idea as a chip", async ({ page }) => {
  await page.goto("/studio");
  const chips: Record<string, string> = {
    "/course/chapter-1": "Foundations of AI",
    "/course/chapter-2": "Tokens and prediction",
    "/course/chapter-3": "Prompting with AI",
    "/course/chapter-4": "How machines learn",
    "/course/chapter-5": "Data and evaluation",
    "/course/chapter-6": "Neural networks",
    "/course/chapter-9": "Agents and tools",
    "/course/chapter-p1": "Python basics",
  };
  for (const [href, chip] of Object.entries(chips)) {
    await expect(page.locator(`a.card[href="${href}"] .pill`)).toHaveText(chip);
  }
});

test("the live region announces only the result count, not the cards", async ({
  page,
}) => {
  await page.goto("/studio");
  await expect(page.locator(".grid[aria-live]")).toHaveCount(0);
  await page.locator("#search").fill("zzz-no-match");
  await expect(page.getByRole("status")).toHaveText(/0 paths match/);
});

test("search still finds paths by their former meta words", async ({
  page,
}) => {
  await page.goto("/studio");
  await page.locator("#search").fill("maths");
  await expect(
    page.getByRole("heading", { name: "Mathematics you can see" }),
  ).toBeVisible();
  await page.locator("#search").fill("tradeoffs");
  await expect(
    page.getByRole("heading", { name: "Retrieval & RAG" }),
  ).toBeVisible();
  // The keyword stays out of the visible card text.
  await expect(page.locator("a.card, article.card")).not.toContainText(
    "Tradeoffs",
  );
});

test("a published card that replaces a placeholder keeps the placeholder's keywords", () => {
  const card: PathCard = {
    title: "Retrieval and RAG Fundamentals",
    href: "/course/chapter-8",
    group: "RAG",
    icon: "x",
    level: "x",
    body: "x",
    canonicalTitle: "Retrieval and RAG Fundamentals",
  };
  const [carried] = withCoveredKeywords([card], topicPaths);
  expect(carried.keywords).toContain("Tradeoffs");
  // A card with no covering placeholder is unchanged.
  const other = { ...card, group: "GenAI basics", href: "/course/chapter-3" };
  expect(withCoveredKeywords([other], topicPaths)[0]).toEqual(other);
});
