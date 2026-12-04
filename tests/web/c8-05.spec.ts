import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c8-05/meta.json";

const screenshotDir = process.env.C8_05_SHOTS_DIR ?? "/tmp/c8-05-shots";
mkdirSync(screenshotDir, { recursive: true });

function parseRgb(color: string): [number, number, number] {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) {
    throw new Error(`Could not parse RGB color: ${color}`);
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

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const EXPECTED_IMAGES = [
  {
    section: "stage-one-candidates",
    alt: "Two-stage retrieval: Build a shortlist first, then reorder it. Full store with 10,000 chunks flows left to right via Stage 1: Fast fetch to Candidate set with 6 chunks, then via Stage 2: Rerank to Reordered 6 chunks with a separate pill Then: Keep top 2 for prompt. Analogy: Pull 6 library folders first, then sort them closely. Key takeaways: Stage 1 builds a fast shortlist; Stage 2 reorders all 6 candidates; Then keep top 2 for the prompt.",
  },
  {
    section: "stage-two-reranking",
    alt: "Case A: Reranking moves the answer up. Joint scoring lifts rank #5 to #1 before keeping top 2. Stage 1 shortlist (6) with #1 Local taxi, #2 Daytime rail, #5 Early taxi rule, and + 3 more chunks flows left to right to Reranker labeled Scores query + chunk, then to Reordered 6 chunks showing #1 Early taxi rule, #2 Daytime rail, #3–#6 lower ranked, and a separate pill Then: Keep top 2. Analogy: Reading each shortlist page beside the exact question. Key takeaways: Early taxi rule moves #5 to #1; Highest-scored chunks sit first; Works because Stage 1 included it.",
  },
  {
    section: "recall-ceiling",
    alt: "Case B: The recall ceiling. Reranking cannot recover a missed chunk. Full store with a separated chip Early taxi rule (left behind) flows via Stage 1: Top-3 cutoff to Shortlist (3 chunks) in order B, A, C labeled Airport taxi rule missing, then via Stage 2: Rerank to Reordered 3 chunks in order A, C, B with pill Keep top 2: still missing for the selected pair A and C. No arrow connects the left-behind chip or goes back from Stage 2 to Full store. Analogy: Sorting 3 folders never brings a 4th from storage. Key takeaways: Reranker only sees Stage 1 output; Missed chunks stay missing; Fix missing evidence in Stage 1.",
  },
] as const;

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c8-05 layout, images, section order, and contrast`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (value) => localStorage.setItem("genai-theme", value),
        theme,
      );

      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));

      await page.goto("/learn/genai-basics/c8-05");

      const ids = await page
        .locator("article section[id]")
        .evaluateAll((elements) => elements.map((element) => element.id));
      expect(ids).toEqual(meta.sections.map((section) => section.id));

      const headings = await page
        .locator("article section[id] h2")
        .evaluateAll((elements) =>
          elements.map((element) => element.textContent?.trim() ?? ""),
        );
      expect(headings).toEqual(meta.sections.map((section) => section.title));

      await expect(page.locator(".lesson-toolbar a").first()).toHaveAttribute(
        "href",
        "/course/chapter-8",
      );
      await expect(
        page.getByText("Retrieval and RAG Fundamentals / Lesson 05"),
      ).toBeVisible();

      for (const item of EXPECTED_IMAGES) {
        const img = page.locator(`#${item.section} figure img`);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toHaveAttribute("alt", item.alt);
        expect((await img.getAttribute("alt"))?.length).toBeGreaterThan(40);
        await expect
          .poll(() =>
            img.evaluate(
              (image: HTMLImageElement) =>
                image.complete && image.naturalWidth > 0,
            ),
          )
          .toBe(true);
      }

      const lab = page.getByTestId("rerank-stepper-lab");
      const activeCaseBtn = lab
        .getByRole("group", { name: "Choose a retrieval case" })
        .getByRole("button", { name: /Case A/ });
      await expect(activeCaseBtn).toHaveAttribute("aria-pressed", "true");
      await activeCaseBtn.hover();
      const caseHoverColors = await activeCaseBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { fg: cs.color, bg: cs.backgroundColor };
      });
      expect(
        contrastRatio(caseHoverColors.fg, caseHoverColors.bg),
      ).toBeGreaterThanOrEqual(4.5);

      const activeStepBtn = lab
        .getByRole("group", { name: "Choose a pipeline step" })
        .getByRole("button", { name: /1\. Stage 1 fetch/ });
      await expect(activeStepBtn).toHaveAttribute("aria-pressed", "true");
      await activeStepBtn.hover();
      const stepHoverColors = await activeStepBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { fg: cs.color, bg: cs.backgroundColor };
      });
      expect(
        contrastRatio(stepHoverColors.fg, stepHoverColors.bg),
      ).toBeGreaterThanOrEqual(4.5);

      const answerBadge = lab.getByTestId("answer-badge").first();
      const badgeColors = await answerBadge.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { fg: cs.color, bg: cs.backgroundColor };
      });
      expect(
        contrastRatio(badgeColors.fg, badgeColors.bg),
      ).toBeGreaterThanOrEqual(4.5);

      const statusRegion = lab.getByTestId("lab-status");
      await expect(statusRegion).toHaveAttribute("role", "status");
      await expect(statusRegion).toHaveAttribute("aria-live", "polite");
      const statusId = await statusRegion.getAttribute("id");
      expect(statusId).toBeTruthy();
      await expect(lab).toHaveAttribute("aria-describedby", statusId!);

      // Verify Step 3 non-top-2 card keeps full opacity and >= 4.5:1 text contrast
      await lab
        .getByRole("button", { name: /3\. Keep top 2 for prompt/ })
        .click();
      const nonTopCard = lab
        .locator('[data-testid="candidate-list"] > li')
        .nth(2);
      const step3Colors = await nonTopCard.evaluate((card) => {
        const cardStyle = getComputedStyle(card);
        const scoreEl = card.querySelector("div:last-of-type") ?? card;
        const scoreStyle = getComputedStyle(scoreEl);
        return {
          opacity: cardStyle.opacity,
          fg: scoreStyle.color,
          bg: cardStyle.backgroundColor,
        };
      });
      expect(step3Colors.opacity).toBe("1");
      expect(
        contrastRatio(step3Colors.fg, step3Colors.bg),
      ).toBeGreaterThanOrEqual(4.5);
      await lab.getByRole("button", { name: "Reset" }).click();

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 2,
        ),
      ).toBe(true);

      await page.screenshot({
        path: join(screenshotDir, `c8-05-${width}-${theme}.png`),
        fullPage: true,
      });

      expect(errors).toEqual([]);
    });
  }
}

test("c8-05 interactive stepper lab, quiz feedback, retry, and theme persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/learn/genai-basics/c8-05");

  const lab = page.getByTestId("rerank-stepper-lab");
  const candidateItems = lab.locator('[data-testid="candidate-list"] > li');

  // Case A, Step 1: 6 chunks, Chunk E at index 4 (#5)
  await expect(candidateItems).toHaveCount(6);
  await expect(candidateItems.nth(0)).toHaveAttribute(
    "data-chunk-id",
    "chunk-b",
  );
  await expect(candidateItems.nth(4)).toHaveAttribute(
    "data-chunk-id",
    "chunk-e",
  );
  await expect(lab.getByTestId("left-behind-callout")).toHaveCount(0);

  // Step 2: Stage 2 rerank promotes Chunk E to #1
  await lab.getByRole("button", { name: /2\. Stage 2 rerank/ }).click();
  await expect(candidateItems.nth(0)).toHaveAttribute(
    "data-chunk-id",
    "chunk-e",
  );
  await expect(candidateItems.nth(1)).toHaveAttribute(
    "data-chunk-id",
    "chunk-a",
  );
  await expect(lab.getByTestId("lab-status")).toContainText(
    "Chunk E jumps from #5 to #1",
  );

  // Step 3: Keep top 2 for prompt
  await lab.getByRole("button", { name: /Next step/ }).click();
  await expect(candidateItems.nth(0)).toContainText("Kept for prompt");
  await expect(candidateItems.nth(1)).toContainText("Kept for prompt");
  await expect(candidateItems.nth(2)).toContainText("Not in top 2");

  // Switch to Case B (top-3 cutoff): Chunk E is left behind
  await lab
    .getByRole("button", { name: /Case B: Evidence missed \(top-3 cutoff\)/ })
    .click();
  await expect(candidateItems).toHaveCount(3);
  await expect(candidateItems.nth(0)).toHaveAttribute(
    "data-chunk-id",
    "chunk-b",
  );
  await expect(lab.getByTestId("left-behind-callout")).toBeVisible();
  await expect(lab.getByTestId("left-behind-callout")).toContainText("Chunk E");

  // Step 2 in Case B: reranker reorders [B, A, C] into [A, C, B], Chunk E still missing
  await lab.getByRole("button", { name: /2\. Stage 2 rerank/ }).click();
  await expect(candidateItems.nth(0)).toHaveAttribute(
    "data-chunk-id",
    "chunk-a",
  );
  await expect(candidateItems.nth(1)).toHaveAttribute(
    "data-chunk-id",
    "chunk-c",
  );
  await expect(candidateItems.nth(2)).toHaveAttribute(
    "data-chunk-id",
    "chunk-b",
  );
  await expect(lab.locator('[data-testid="candidate-list"]')).not.toContainText(
    "Chunk E",
  );

  // Step 3 in Case B: top 2 kept, answer still missing
  await lab.getByRole("button", { name: /3\. Keep top 2 for prompt/ }).click();
  await expect(lab.getByTestId("lab-status")).toContainText(
    "still missing from the prompt",
  );

  // Quiz: wrong option -> specific feedback -> retry -> correct option (index 2)
  const check = page.locator("#check");
  const radios = check.getByRole("radio");
  await radios.nth(0).check();
  await check.getByRole("button", { name: /Check answer/ }).click();
  const feedback = check.getByRole("status");
  await expect(feedback).toContainText("does not search the full database");

  await check.getByRole("button", { name: "Try again" }).click();
  await expect(radios.nth(0)).toBeFocused();

  await radios.nth(2).check();
  await check.getByRole("button", { name: /Check answer/ }).click();
  await expect(feedback).toContainText("✓ Correct.");

  // Theme toggle preserves both lab state (Case B, Step 3) and quiz state
  const themeToggle = page.getByRole("button", {
    name: /Switch to (dark|light) theme|Theme/i,
  });
  if ((await themeToggle.count()) > 0) {
    await themeToggle.first().click();
    await expect(
      lab.getByRole("button", { name: /Case B: Evidence missed/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      lab.getByRole("button", { name: /3\. Keep top 2 for prompt/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(feedback).toContainText("✓ Correct.");
  }

  // Reset restores Case A, Step 1
  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(candidateItems).toHaveCount(6);
  await expect(
    lab.getByRole("button", { name: /Case A: Evidence in shortlist/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    lab.getByRole("button", { name: /1\. Stage 1 fetch/ }),
  ).toHaveAttribute("aria-pressed", "true");
});
