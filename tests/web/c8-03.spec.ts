import { expect, test } from "@playwright/test";

const ROUTE = "/learn/genai-basics/c8-03";

const EXPECTED_SECTIONS = [
  "roadmap",
  "keyword-vs-semantic",
  "vector-databases",
  "similar-not-relevant",
  "explore",
  "quick-questions",
  "check",
  "takeaway",
];

function parseRgb(cssColor: string): [number, number, number] {
  const match = cssColor.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/);
  if (!match) {
    throw new Error(`Unable to parse RGB color: ${cssColor}`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(
  fg: [number, number, number],
  bg: [number, number, number],
): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

test.describe("c8-03 Semantic search and vector databases", () => {
  test("renders sections in meta.json order with loaded WebP diagrams and descriptive alt text", async ({
    page,
  }) => {
    await page.goto(ROUTE);

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Semantic search and vector databases",
      }),
    ).toBeVisible();

    await expect(
      page.getByText("Retrieval and RAG Fundamentals / Lesson 03"),
    ).toBeVisible();

    const sectionIds = await page
      .locator("article section[id]")
      .evaluateAll((els) => els.map((el) => el.id));
    expect(sectionIds).toEqual(EXPECTED_SECTIONS);

    const figures = page.locator("article figure img");
    await expect(figures).toHaveCount(3);

    for (let i = 0; i < 3; i++) {
      const img = figures.nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(async () =>
          img.evaluate((el) => {
            const node = el as HTMLImageElement;
            return node.complete && node.naturalWidth > 0;
          }),
        )
        .toBe(true);

      const alt = await img.getAttribute("alt");
      expect(alt && alt.trim().length).toBeGreaterThan(40);
    }
  });

  test("toggles keyword vs semantic search across all 3 queries, resets, and keeps active-button hover contrast >= 4.5", async ({
    page,
  }) => {
    await page.goto(ROUTE);

    const keywordBtn = page.getByRole("button", { name: "Keyword search" });
    const semanticBtn = page.getByRole("button", { name: "Semantic search" });
    const resetBtn = page.getByRole("button", { name: "Reset" });
    const results = page.getByRole("list", {
      name: "Top 3 retrieved results",
    });
    const queryGroup = page.getByRole("group", {
      name: "Choose a search query",
    });
    const modeGroup = page.getByRole("group", {
      name: "Choose search method",
    });
    const exploreStatus = page.locator("#explore").getByRole("status");

    // Verify aria-describedby wires both control groups to the polite live summary
    const statusId = await exploreStatus.getAttribute("id");
    expect(statusId).toBeTruthy();
    await expect(queryGroup).toHaveAttribute("aria-describedby", statusId!);
    await expect(modeGroup).toHaveAttribute("aria-describedby", statusId!);

    // Initial state: Paraphrase query + Keyword search -> P2 #1
    await expect(keywordBtn).toHaveAttribute("aria-pressed", "true");
    await expect(semanticBtn).toHaveAttribute("aria-pressed", "false");
    await expect(results.locator("li").first()).toContainText("#1 · P2");
    await expect(exploreStatus).toContainText("Top result (P2 — Wrong answer)");

    // Hover active pressed button and verify computed WCAG contrast >= 4.5
    await keywordBtn.hover();
    const { color, backgroundColor } = await keywordBtn.evaluate((el) => {
      const cs = window.getComputedStyle(el);
      return { color: cs.color, backgroundColor: cs.backgroundColor };
    });
    expect(
      contrastRatio(parseRgb(color), parseRgb(backgroundColor)),
    ).toBeGreaterThanOrEqual(4.5);

    // Verify verdict badge contrast >= 4.5 in both light and dark themes
    for (const theme of ["light", "dark"] as const) {
      await page.evaluate((t) => {
        document.documentElement.setAttribute("data-theme", t);
      }, theme);
      for (const badgeText of ["Wrong answer", "Answers the question"]) {
        const badge = results.getByText(badgeText, { exact: true });
        const badgeColors = await badge.evaluate((el) => {
          const cs = window.getComputedStyle(el);
          return { color: cs.color, backgroundColor: cs.backgroundColor };
        });
        expect(
          contrastRatio(
            parseRgb(badgeColors.color),
            parseRgb(badgeColors.backgroundColor),
          ),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "light");
    });

    // Toggle to Semantic search -> P1 jumps to #1
    await semanticBtn.click();
    await expect(semanticBtn).toHaveAttribute("aria-pressed", "true");
    await expect(results.locator("li").first()).toContainText("#1 · P1");
    await expect(results.locator("li").first()).toContainText("0.89");
    await expect(exploreStatus).toContainText(
      "Top result (P1 — Answers the question)",
    );

    // Switch to Exact error code query -> Semantic drifts to P4 #1, Keyword nails P3 #1
    await page.getByRole("button", { name: /Exact error code/i }).click();
    await expect(results.locator("li").first()).toContainText("#1 · P4");

    await keywordBtn.click();
    await expect(results.locator("li").first()).toContainText("#1 · P3");
    await expect(results.locator("li").first()).toContainText("ERR-4092");

    // Switch to Similar but not relevant query -> P5 #1 in both modes, P6 #2
    await page
      .getByRole("button", { name: /Similar but not relevant/i })
      .click();
    await semanticBtn.click();
    await expect(results.locator("li").first()).toContainText("#1 · P5");
    await expect(results.locator("li").first()).toContainText("0.91");
    await expect(results.locator("li").nth(1)).toContainText("#2 · P6");

    // Reset returns to Paraphrase + Keyword search
    await resetBtn.click();
    await expect(keywordBtn).toHaveAttribute("aria-pressed", "true");
    await expect(results.locator("li").first()).toContainText("#1 · P2");
  });

  test("knowledge check gives wrong feedback, retries, accepts correct answer, and preserves state on theme switch", async ({
    page,
  }) => {
    await page.goto(ROUTE);

    // Change lab state first to verify theme switch preserves it
    await page.getByRole("button", { name: "Semantic search" }).click();
    await expect(
      page.getByRole("button", { name: "Semantic search" }),
    ).toHaveAttribute("aria-pressed", "true");

    const checkSection = page.locator("#check");
    const checkBtn = checkSection.getByRole("button", {
      name: /Check answer/i,
    });
    const status = checkSection.getByRole("status");

    // Wrong option 0
    await checkSection
      .getByRole("radio", { name: /altered the stored policy text/i })
      .check();
    await checkBtn.click();
    await expect(status).toContainText("Not quite.");
    await expect(status).toContainText("does not edit the underlying passages");

    // Retry
    await checkSection.getByRole("button", { name: "Try again" }).click();
    await expect(status).toHaveText("");

    // Correct option 2
    await checkSection
      .getByRole("radio", { name: /shared topic and phrasing/i })
      .check();
    await checkBtn.click();
    await expect(status).toContainText("Correct.");

    // Toggle theme and confirm both lab and quiz state persist
    const themeToggle = page.getByRole("button", { name: /theme|dark|light/i });
    await themeToggle.click();
    await expect(
      page.getByRole("button", { name: "Semantic search" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(status).toContainText("Correct.");
  });

  for (const width of [390, 768, 1440]) {
    for (const theme of ["light", "dark"] as const) {
      test(`no horizontal overflow at ${width}px in ${theme} theme`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(ROUTE);
        await page.evaluate((t) => {
          document.documentElement.setAttribute("data-theme", t);
        }, theme);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(2);
      });
    }
  }
});
