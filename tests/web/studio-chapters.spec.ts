import { test, expect } from "@playwright/test";
import {
  filterOptions,
  matchesFilter,
  topicPaths,
  type PathCard,
} from "../../src/studio/data";
import { publishedChapters } from "../../src/studio/publishedChapters";

// Every published chapter or grouped companion module, computed from the same
// data the Studio uses, so the expected list follows the curriculum.
const publishedHrefs = publishedChapters.map((chapter) => chapter.href);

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

test("no Coming soon topic placeholders are shown on /studio", async ({
  page,
}) => {
  await page.goto("/studio");
  expect(topicPaths).toHaveLength(0);
  await expect(page.locator("article.card.coming-soon")).toHaveCount(0);
  for (const title of [
    "Retrieval & RAG",
    "Agents & LangGraph",
    "Designing AI systems",
  ]) {
    await expect(page.getByRole("heading", { name: title })).toHaveCount(0);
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
  await expect(page.locator("article.card.coming-soon")).toHaveCount(0);
});

test("the RAG and Systems filters show their published chapters", async ({
  page,
}) => {
  await page.goto("/studio");
  await page.getByRole("button", { name: "RAG", exact: true }).click();
  await expect(page.locator("a.card")).toHaveCount(2);
  await expect(page.locator('a.card[href="/course/chapter-8"]')).toHaveCount(1);
  await expect(page.locator('a.card[href="/course/chapter-r1"]')).toHaveCount(
    1,
  );
  await expect(page.locator("article.card.coming-soon")).toHaveCount(0);

  await page.getByRole("button", { name: "Systems", exact: true }).click();
  await expect(page.locator("a.card")).toHaveCount(3);
  for (const href of [
    "/course/chapter-10",
    "/course/chapter-11",
    "/course/chapter-12",
  ]) {
    await expect(page.locator(`a.card[href="${href}"]`)).toHaveCount(1);
  }
  await expect(page.locator("article.card.coming-soon")).toHaveCount(0);
});

test("a group link opens the studio already filtered", async ({ page }) => {
  await page.goto("/studio?group=Foundations#catalog");
  await expect(
    page.locator(".filters button", { hasText: /^Foundations$/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[role="status"]')).toContainText("3 paths match");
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
    "/course/chapter-7": "Multimodal & alignment",
    "/course/chapter-8": "Retrieval & grounding",
    "/course/chapter-9": "Agents and tools",
    "/course/chapter-10": "Product & design",
    "/course/chapter-11": "AI operations",
    "/course/chapter-12": "Safety & governance",
    "/course/chapter-p1": "Python basics",
    "/course/mathematics-for-ai": "Applied maths",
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
    page.getByRole("heading", { name: "Mathematics for AI" }),
  ).toBeVisible();
  await page.locator("#search").fill("tradeoffs");
  await expect(
    page.getByRole("heading", { name: "Retrieval and RAG Fundamentals" }),
  ).toBeVisible();
  // The keyword stays out of the visible card text.
  await expect(page.locator("a.card, article.card")).not.toContainText(
    "Tradeoffs",
  );
});

test("Mathematics for AI appears as a single card and filter on /studio", async ({
  page,
}) => {
  await page.goto("/studio");
  await expect(
    page.locator('a.card[href="/course/mathematics-for-ai"]'),
  ).toHaveCount(1);
  await expect(page.locator('a.card[href^="/course/chapter-m"]')).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("button", { name: "mathematics-for-ai", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Mathematics", exact: true }).click();
  await expect(page.locator("a.card")).toHaveCount(1);
  await expect(
    page.locator('a.card[href="/course/mathematics-for-ai"]'),
  ).toHaveCount(1);
  await expect(page.locator("article.card.coming-soon")).toHaveCount(0);
});

test("/course/mathematics-for-ai lists all 8 math lessons in order", async ({
  page,
}) => {
  await page.goto("/course/mathematics-for-ai");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Mathematics for AI",
  );
  const hrefs = await page
    .locator("details.chapter a.lesson-row")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect(hrefs).toEqual([
    "/learn/mathematics-for-ai/math-01",
    "/learn/mathematics-for-ai/math-02",
    "/learn/mathematics-for-ai/math-03",
    "/learn/mathematics-for-ai/math-04",
    "/learn/mathematics-for-ai/math-05",
    "/learn/mathematics-for-ai/math-06",
    "/learn/mathematics-for-ai/math-07",
    "/learn/mathematics-for-ai/math-08",
  ]);
  await expect(
    page.getByRole("link", { name: "Start lesson →" }),
  ).toHaveAttribute("href", "/learn/mathematics-for-ai/math-01");
});
