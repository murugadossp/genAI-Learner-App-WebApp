import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c8-04/meta.json";

const screenshotDir = process.env.C8_04_SHOTS_DIR ?? "/tmp/c8-04-shots";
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
    section: "why-chunk",
    alt: "Why chunk documents? Split mixed topics into focused vectors. Top row: Whole policy (3 topics) flows right to 1 mixed vector. Bottom row: Meals, Receipts, and Deadlines flow right to 3 focused vectors. Analogy: One recipe card beats a whole cookbook. Key takeaways: Focused chunks sharpen search; Shorter chunks fit token limits.",
  },
  {
    section: "size-tradeoff",
    alt: "The chunk-size trade-off: Smaller chunks are not always better. Three comparison cards left to right: Too narrow shows Rule split from exception; Focused unit shows Rule + exception together; Too broad shows Extra topics included. Analogy: Keep medicine dosage with its warning. Key takeaways: Tiny cuts can break meaning; Huge chunks add extra noise.",
  },
  {
    section: "boundaries-and-overlap",
    alt: "Natural boundaries vs. overlap: Two ways to keep connected facts together. Row 1: Fixed cut splits into Rule only and Exception only. Row 2: Natural boundary leads to Rule + exception together with No repeated text. Row 3: Fixed cut + overlap leads to Rule copied then Rule + exception together. Analogy: Atlas pages repeat a narrow border strip. Key takeaways: Prefer natural breaks first; Small overlap protects fixed cuts.",
  },
] as const;

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c8-04 layout, images, section order, and contrast`, async ({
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

      await page.goto("/learn/genai-basics/c8-04");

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
        page.getByText("Retrieval and RAG Fundamentals / Lesson 04"),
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

      const lab = page.getByTestId("chunk-boundary-lab");
      const activeStrategyBtn = lab
        .getByRole("group", { name: "Chunking strategy" })
        .getByRole("button", { name: "Too small (1 sentence)" });
      await expect(activeStrategyBtn).toHaveAttribute("aria-pressed", "true");
      await activeStrategyBtn.hover();
      const hoverColors = await activeStrategyBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { fg: cs.color, bg: cs.backgroundColor };
      });
      expect(
        contrastRatio(hoverColors.fg, hoverColors.bg),
      ).toBeGreaterThanOrEqual(4.5);

      for (const testId of ["outcome-badge", "retrieved-badge"]) {
        const badge = lab.getByTestId(testId);
        const colors = await badge.evaluate((el) => {
          const cs = getComputedStyle(el);
          return { fg: cs.color, bg: cs.backgroundColor };
        });
        expect(contrastRatio(colors.fg, colors.bg)).toBeGreaterThanOrEqual(4.5);
      }

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 2,
        ),
      ).toBe(true);

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: join(screenshotDir, `c8-04-${width}-${theme}.png`),
        fullPage: true,
      });
      expect(errors).toEqual([]);
    });
  }
}

test("c8-04 lab boundary selection, overlap toggle, hover contrast, theme persistence, reset, and quiz flow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c8-04");

  const lab = page.getByTestId("chunk-boundary-lab");
  const strategyGroup = lab.getByRole("group", { name: "Chunking strategy" });
  const summary = lab.getByTestId("lab-summary");

  const descId = await strategyGroup.getAttribute("aria-describedby");
  expect(descId).toBeTruthy();

  // Initial state: Too small (1 sentence), Overlap Off
  await expect(summary).toContainText("6 chunks");
  await expect(summary).toContainText("11/50 words (22%)");
  await expect(summary).toContainText("Incomplete — missing rule");

  // Cut after word 24, Overlap Off
  await strategyGroup
    .getByRole("button", { name: "Cut after word 24" })
    .click();
  await expect(summary).toContainText("2 chunks");
  await expect(summary).toContainText("26/50 words (52%)");
  await expect(summary).toContainText("Incomplete & mixed");

  // Toggle Overlap bridge On
  const overlapBtn = lab.getByRole("button", {
    name: /Overlap bridge \(1 sentence\)/,
  });
  await overlapBtn.click();
  await expect(overlapBtn).toHaveAttribute("aria-pressed", "true");
  await expect(summary).toContainText("35/50 words (70%)");
  await expect(summary).toContainText("Complete, but noisy");

  // Hover contrast on active overlap button in light theme
  await overlapBtn.hover();
  const lightHover = await overlapBtn.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fg: cs.color, bg: cs.backgroundColor };
  });
  expect(contrastRatio(lightHover.fg, lightHover.bg)).toBeGreaterThanOrEqual(
    4.5,
  );

  // Switch theme to dark and verify lab state persists + dark hover contrast
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(summary).toContainText("35/50 words (70%)");
  await overlapBtn.hover();
  const darkHover = await overlapBtn.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fg: cs.color, bg: cs.backgroundColor };
  });
  expect(contrastRatio(darkHover.fg, darkHover.bg)).toBeGreaterThanOrEqual(4.5);

  // Turn overlap off and switch to Natural sections
  await overlapBtn.click();
  await expect(overlapBtn).toHaveAttribute("aria-pressed", "false");
  await strategyGroup.getByRole("button", { name: "Natural sections" }).click();
  await expect(summary).toContainText("3 chunks");
  await expect(summary).toContainText("20/50 words (40%)");
  await expect(summary).toContainText("Complete & focused");

  // Whole document disables overlap toggle
  await strategyGroup.getByRole("button", { name: "Whole document" }).click();
  await expect(summary).toContainText("1 chunk");
  await expect(summary).toContainText("50/50 words (100%)");
  await expect(overlapBtn).toBeDisabled();

  // Reset explorer
  await lab.getByRole("button", { name: "Reset explorer" }).click();
  await expect(summary).toContainText("6 chunks");
  await expect(summary).toContainText("Incomplete — missing rule");
  await expect(overlapBtn).toBeEnabled();
  await expect(overlapBtn).toHaveAttribute("aria-pressed", "false");

  // Knowledge check: wrong feedback, retry + focus return, correct answer
  const checkSection = page.locator("#check");
  const checkFieldset = checkSection.locator("fieldset");
  const checkFeedbackId = await checkFieldset.getAttribute("aria-describedby");
  expect(checkFeedbackId).toBeTruthy();

  await checkSection
    .getByRole("radio", {
      name: /Split the section into single-sentence chunks/,
    })
    .check();
  await checkSection.getByRole("button", { name: /Check answer/ }).click();
  await expect(page.locator(`#${checkFeedbackId}`)).toContainText("Not quite.");
  await expect(page.locator(`#${checkFeedbackId}`)).toContainText(
    "excluded from this option",
  );

  await checkSection.getByRole("button", { name: "Try again" }).click();
  await expect(checkSection.getByRole("radio").first()).toBeFocused();

  await checkSection
    .getByRole("radio", {
      name: /Keep the full 'Renewals' section as one chunk/,
    })
    .check();
  await checkSection.getByRole("button", { name: /Check answer/ }).click();
  await expect(page.locator(`#${checkFeedbackId}`)).toContainText("Correct.");
});
