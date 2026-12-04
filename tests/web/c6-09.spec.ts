import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c6-09/meta.json";

const screenshotDir = "/tmp/c6-09-shots";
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
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const EXPECTED_IMAGES = [
  {
    section: "context",
    altPrefix: "Context splits a word's meaning.",
  },
  {
    section: "self-attention",
    altPrefix: "Self-attention: score and blend.",
  },
  {
    section: "transformer",
    altPrefix: "Inside a transformer stack.",
  },
] as const;

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c6-09 layout, section order, images, and contrast`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (value) => localStorage.setItem("genai-theme", value),
        theme,
      );

      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });

      await page.goto("/learn/genai-basics/c6-09");
      await expect(page.locator("article h1")).toHaveText(
        "Attention and transformers",
      );

      const sectionIds = await page
        .locator("article section[id]")
        .evaluateAll((nodes) => nodes.map((node) => node.id));
      expect(sectionIds).toEqual(meta.sections.map((section) => section.id));

      const headings = await page
        .locator("article section[id] h2")
        .evaluateAll((nodes) =>
          nodes.map((node) => node.textContent?.trim() ?? ""),
        );
      expect(headings).toEqual(meta.sections.map((section) => section.title));

      await expect(page.locator(".lesson-toolbar a").first()).toHaveAttribute(
        "href",
        "/course/chapter-6",
      );
      await expect(
        page.getByText("Neural Networks and Deep Learning / Lesson 09"),
      ).toBeVisible();

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(
        overflow.clientWidth + 2,
      );

      for (const expected of EXPECTED_IMAGES) {
        const img = page.locator(`section#${expected.section} img`);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toBeVisible();
        const alt = (await img.getAttribute("alt")) ?? "";
        expect(alt.length).toBeGreaterThan(40);
        expect(alt.startsWith(expected.altPrefix)).toBe(true);
        await expect
          .poll(() =>
            img.evaluate((el) => {
              const image = el as HTMLImageElement;
              return image.complete && image.naturalWidth > 0;
            }),
          )
          .toBe(true);
      }

      const clippedRows = await page
        .locator("[aria-label^='Illustrative attention weights'] > div")
        .evaluateAll((rows) =>
          rows.some((row) => row.scrollWidth > row.clientWidth + 2),
        );
      expect(clippedRows).toBe(false);

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: join(screenshotDir, `c6-09-${width}-${theme}.png`),
        fullPage: true,
      });

      expect(errors).toEqual([]);
    });
  }
}

for (const theme of ["light", "dark"] as const) {
  test(`${theme}: active pressed buttons keep WCAG AA contrast on hover`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.emulateMedia({ colorScheme: theme });
    await page.addInitScript(
      (value) => localStorage.setItem("genai-theme", value),
      theme,
    );
    await page.goto("/learn/genai-basics/c6-09");

    const sentenceBtn = page.getByRole("button", {
      name: /Sentence A: \.\.\. quiet river bank/i,
    });
    const wordBtn = page
      .getByRole("group", { name: "Tokens in the active sentence" })
      .getByRole("button", { name: "bank", exact: true });

    await expect(sentenceBtn).toHaveAttribute("aria-pressed", "true");
    await expect(wordBtn).toHaveAttribute("aria-pressed", "true");

    for (const btn of [sentenceBtn, wordBtn]) {
      await btn.hover();
      const colors = await btn.evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          color: style.color,
          backgroundColor: style.backgroundColor,
        };
      });
      expect(
        contrastRatio(colors.color, colors.backgroundColor),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("c6-09 attention explorer, causal mask, quiz feedback, and theme persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-09");

  const exploreSection = page.locator("section#explore");
  const weightsPanel = exploreSection.locator(
    "[aria-label^='Illustrative attention weights']",
  );
  const liveStatus = exploreSection.getByRole("status");
  const resetBtn = exploreSection.getByRole("button", {
    name: "Reset explorer",
  });
  const tokenGroup = exploreSection.getByRole("group", {
    name: "Tokens in the active sentence",
  });
  const maskDescId = await tokenGroup.getAttribute("aria-describedby");
  expect(maskDescId).toBeTruthy();
  await expect(page.locator(`#${maskDescId}`)).toContainText("masked at 0%");

  await expect(resetBtn).toBeDisabled();
  await expect(weightsPanel).toContainText("54%");
  await expect(liveStatus).toContainText("54% on 'river'");
  await expect(exploreSection).toContainText("water");

  // Switch to Sentence B ("savings bank")
  const sentenceBBtn = exploreSection.getByRole("button", {
    name: /Sentence B: \.\.\. quiet savings bank/i,
  });
  await sentenceBBtn.click();
  await expect(sentenceBBtn).toHaveAttribute("aria-pressed", "true");
  await expect(resetBtn).toBeEnabled();
  await expect(weightsPanel).toContainText("58%");
  await expect(liveStatus).toContainText("58% on 'savings'");
  await expect(exploreSection).toContainText("branch");

  // Tap an earlier word ("walked") via keyboard and verify causal masking (0% · masked on later words)
  const walkedBtn = tokenGroup.getByRole("button", {
    name: "walked",
    exact: true,
  });
  await walkedBtn.focus();
  await walkedBtn.press("Enter");
  await expect(weightsPanel).toContainText("58%");
  await expect(weightsPanel).toContainText("42%");
  await expect(weightsPanel).toContainText("0% · masked");

  // Switch back to Sentence A while "walked" is selected -> weights stay identical
  const sentenceABtn = exploreSection.getByRole("button", {
    name: /Sentence A: \.\.\. quiet river bank/i,
  });
  await sentenceABtn.click();
  await expect(weightsPanel).toContainText("58%");
  await expect(weightsPanel).toContainText("42%");

  // Reset via keyboard restores default ("river bank" + "bank" selected) and returns focus to Sentence A
  await resetBtn.focus();
  await resetBtn.press("Enter");
  await expect(resetBtn).toBeDisabled();
  await expect(weightsPanel).toContainText("54%");
  await expect(sentenceABtn).toBeFocused();

  // Prepare non-default lab state + check wrong feedback + retry + theme toggle persistence
  await sentenceBBtn.click();
  await tokenGroup.getByRole("button", { name: "quiet", exact: true }).click();

  const checkSection = page.locator("section#check");
  const fieldset = checkSection.locator("fieldset");
  const feedbackId = await fieldset.getAttribute("aria-describedby");
  expect(feedbackId).toBeTruthy();
  const feedback = page.locator(`#${feedbackId}`);

  // Wrong option 0
  await checkSection
    .getByRole("radio", { name: /probability that the model will generate/i })
    .check();
  await checkSection.getByRole("button", { name: /Check answer/i }).click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toHaveAttribute("data-result", "retry");

  // Toggle theme and ensure lab & quiz selections persist
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(sentenceBBtn).toHaveAttribute("aria-pressed", "true");
  await expect(
    tokenGroup.getByRole("button", { name: "quiet", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(feedback).toContainText("Not quite.");

  // Retry and pick correct option 2
  await checkSection.getByRole("button", { name: "Try again" }).click();
  await checkSection
    .getByRole("radio", { name: /multiplies 'river's' value vector/i })
    .check();
  await checkSection.getByRole("button", { name: /Check answer/i }).click();
  await expect(feedback).toContainText("Correct.");
  await expect(feedback).toHaveAttribute("data-result", "correct");
});
