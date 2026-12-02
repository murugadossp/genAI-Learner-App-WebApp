import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c6-05/meta.json";

const screenshotDir = join(tmpdir(), "c6-05-rendered");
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
    section: "batches",
    alt: "Batch size. How many examples guide each update. 12 orders splits left to right into Batch 1 (4) to Update 1, Batch 2 (4) to Update 2, and Batch 3 (4) to Update 3. Analogy: Tasting a ladle of soup instead of one drop. Key takeaways: Each batch drives one update. Larger batches can reduce gradient noise.",
  },
  {
    section: "epochs",
    alt: "Epochs. Full passes through the training set. Start: w = 8 flows left to right through Epoch 1 (3 updates, w = 16.0), Epoch 2 (3 updates, w = 18.8), and Epoch 3 (3 updates, w = 19.7), with separate reference badge Target avg: 20. Analogy: Going through a full flashcard deck three times. Key takeaways: In this run, each epoch sees all 12 orders. Extra passes repeat updates across the set.",
  },
  {
    section: "learning-rate",
    alt: "Learning rate. How big a step each update takes. Start: w = 8 with reference Batch 1 avg: 18 branches left to right into Rate 0.05 to w = 8.5 (Slow), Rate 0.3 to w = 11.0 (Steady), and Rate 2.1 to w = 29.0 (Overshoots). Analogy: Turning a shower dial: tiny, steady, or too far. Key takeaways: Learning rate scales the batch gradient. Too small is slow; too large overshoots.",
  },
] as const;

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c6-05 training settings layout, images, and contrast`, async ({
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

      await page.goto("/learn/genai-basics/c6-05");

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
        "/course/chapter-6",
      );
      await expect(
        page.getByText("Neural Networks and Deep Learning / Lesson 05"),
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

      const lab = page.getByTestId("training-settings-lab");
      await expect(lab.getByTestId("total-updates")).toHaveText("9");
      await expect(lab.getByTestId("final-w")).toHaveText("19.70");
      await expect(lab.getByTestId("final-loss")).toHaveText("11.05");

      const activeBatchBtn = lab
        .getByRole("group", { name: /Batch size/ })
        .getByRole("button", { name: "4", exact: true });
      await expect(activeBatchBtn).toHaveAttribute("aria-pressed", "true");
      await activeBatchBtn.hover();
      const hoverColors = await activeBatchBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { fg: cs.color, bg: cs.backgroundColor };
      });
      expect(
        contrastRatio(hoverColors.fg, hoverColors.bg),
      ).toBeGreaterThanOrEqual(4.5);

      const polyline = lab.getByTestId("trajectory-polyline");
      await expect
        .poll(() =>
          polyline.evaluate((line: SVGPolylineElement) => {
            const bounds = line.getBBox();
            return (
              bounds.x >= 86 - 0.5 &&
              bounds.x + bounds.width <= 568 + 0.5 &&
              bounds.y >= 28 - 0.5 &&
              bounds.y + bounds.height <= 252 + 0.5
            );
          }),
        )
        .toBe(true);

      expect(
        await lab
          .getByTestId("epoch-table-wrap")
          .evaluate(
            (wrap: HTMLDivElement) => wrap.scrollWidth <= wrap.clientWidth,
          ),
      ).toBe(true);

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: join(screenshotDir, `c6-05-${width}-${theme}.png`),
        fullPage: true,
      });
      expect(errors).toEqual([]);
    });
  }
}

test("c6-05 lab interactions, diverging y-axis bounds, hover contrast in light & dark, practice aria-describedby, theme persistence, and quiz flow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-05");

  const lab = page.getByTestId("training-settings-lab");
  const batchGroup = lab.getByRole("group", { name: /Batch size/ });
  const epochsGroup = lab.getByRole("group", { name: /Epochs/ });
  const lrGroup = lab.getByRole("group", { name: /Learning rate/ });

  // Default B=4, E=3, lr=0.3
  await expect(lab.getByTestId("updates-per-epoch")).toHaveText(
    "3 updates per epoch",
  );
  await expect(lab.getByTestId("total-updates")).toHaveText("9");
  await expect(lab.getByTestId("final-w")).toHaveText("19.70");
  await expect(lab.getByTestId("final-loss")).toHaveText("11.05");
  await expect(lab.getByTestId("last-epoch-range")).toHaveText("18.53..19.70");
  await expect(lab.getByTestId("last-epoch-span")).toHaveText(
    "Span (highest − lowest): 1.17",
  );

  // Switch to B=12, E=6, lr=0.05 (using keyboard Enter on B=12)
  const batch12Btn = batchGroup.getByRole("button", {
    name: "12",
    exact: true,
  });
  await batch12Btn.focus();
  await page.keyboard.press("Enter");
  await epochsGroup.getByRole("button", { name: "6", exact: true }).click();
  await lrGroup.getByRole("button", { name: "0.05", exact: true }).click();

  await expect(lab.getByTestId("updates-per-epoch")).toHaveText(
    "1 update per epoch",
  );
  await expect(lab.getByTestId("total-updates")).toHaveText("6");
  await expect(lab.getByTestId("final-w")).toHaveText("11.18");
  await expect(lab.getByTestId("final-loss")).toHaveText("49.91");
  await expect(lab.getByTestId("lab-status")).toContainText(
    "6 total updates, final w = 11.18, full-set avg loss = 49.91",
  );

  // Practice items with aria-describedby feedback and active option hover contrast in light theme first
  const practice = page.getByTestId("setting-practice");
  const item1BatchBtn = practice
    .locator("fieldset")
    .nth(0)
    .getByRole("button", { name: /Batch size/ });
  await item1BatchBtn.focus();
  await page.keyboard.press("Enter");
  await expect(item1BatchBtn).toHaveAttribute("aria-pressed", "true");
  await item1BatchBtn.hover();
  const practiceLightHoverColors = await item1BatchBtn.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fg: cs.color, bg: cs.backgroundColor };
  });
  expect(
    contrastRatio(practiceLightHoverColors.fg, practiceLightHoverColors.bg),
  ).toBeGreaterThanOrEqual(4.5);

  // Theme switch preserves lab state
  await page
    .getByRole("button", { name: "Switch color theme" })
    .first()
    .click();
  await expect(lab.getByTestId("total-updates")).toHaveText("6");
  await expect(lab.getByTestId("final-w")).toHaveText("11.18");

  // Hover contrast on active practice option in dark theme too
  await item1BatchBtn.hover();
  const practiceDarkHoverColors = await item1BatchBtn.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fg: cs.color, bg: cs.backgroundColor };
  });
  expect(
    contrastRatio(practiceDarkHoverColors.fg, practiceDarkHoverColors.bg),
  ).toBeGreaterThanOrEqual(4.5);

  // Switch to diverging B=1, E=6, lr=2.1 -> check rescale notice, zero baseline, and inclusive SVG polyline bounds
  await batchGroup.getByRole("button", { name: "1", exact: true }).click();
  await lrGroup.getByRole("button", { name: "2.1", exact: true }).click();
  await expect(lab.getByTestId("total-updates")).toHaveText("72");
  await expect(lab.getByTestId("final-w")).toHaveText("12152.53");
  await expect(lab.getByTestId("last-epoch-range")).toHaveText(
    "-11013.39..12152.53",
  );
  await expect(lab.getByTestId("rescale-notice")).toContainText(
    "Y-axis rescaled to fit this run",
  );
  await expect(lab.getByTestId("zero-baseline")).toBeAttached();
  await expect(lab.getByTestId("zero-tick")).toHaveText("0");
  expect(
    await lab
      .getByTestId("epoch-table-wrap")
      .evaluate((wrap: HTMLDivElement) => wrap.scrollWidth <= wrap.clientWidth),
  ).toBe(true);
  await lab.getByTestId("epoch-table-wrap").scrollIntoViewIfNeeded();
  await lab.screenshot({
    path: join(screenshotDir, "c6-05-390-diverging-dark.png"),
  });

  const divergingBounds = await lab
    .getByTestId("trajectory-polyline")
    .evaluate((line: SVGPolylineElement) => {
      const b = line.getBBox();
      return { x: b.x, y: b.y, w: b.width, h: b.height };
    });
  expect(divergingBounds.x).toBeGreaterThanOrEqual(86 - 0.5);
  expect(divergingBounds.x + divergingBounds.w).toBeLessThanOrEqual(568 + 0.5);
  expect(divergingBounds.y).toBeGreaterThanOrEqual(28 - 0.5);
  expect(divergingBounds.y + divergingBounds.h).toBeLessThanOrEqual(252 + 0.5);

  // Hover active lab button in dark mode
  const activeLrBtn = lrGroup.getByRole("button", { name: "2.1", exact: true });
  await activeLrBtn.hover();
  const activeLrColors = await activeLrBtn.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fg: cs.color, bg: cs.backgroundColor };
  });
  expect(
    contrastRatio(activeLrColors.fg, activeLrColors.bg),
  ).toBeGreaterThanOrEqual(4.5);

  // Reset works
  await lab.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(lab.getByTestId("total-updates")).toHaveText("9");
  await expect(lab.getByTestId("final-w")).toHaveText("19.70");
  await expect(lab.getByTestId("final-loss")).toHaveText("11.05");

  // Practice reset, wrong/correct feedback, aria-describedby, and score
  await practice.getByTestId("practice-reset").click();
  await expect(practice.getByTestId("practice-score")).toHaveText(
    "0 of 3 matched",
  );
  await practice
    .locator("fieldset")
    .nth(0)
    .getByRole("button", { name: /Epochs/ })
    .click();
  await expect(practice.getByTestId("practice-feedback-1")).toContainText(
    "Not quite",
  );
  await item1BatchBtn.focus();
  await page.keyboard.press("Enter");
  const fb1Id = await practice
    .locator("fieldset")
    .nth(0)
    .getAttribute("aria-describedby");
  expect(fb1Id).toBeTruthy();
  await expect(page.locator(`[id="${fb1Id}"]`)).toContainText("Correct");
  await expect(practice.getByRole("status")).toContainText(
    "Question 1. Correct",
  );

  await practice
    .locator("fieldset")
    .nth(1)
    .getByRole("button", { name: /Epochs/ })
    .click();
  await practice
    .locator("fieldset")
    .nth(2)
    .getByRole("button", { name: /Learning rate/ })
    .click();
  await expect(practice.getByTestId("practice-score")).toHaveText(
    "3 of 3 matched",
  );
  await practice.getByTestId("practice-reset").click();
  await expect(practice.getByTestId("practice-score")).toHaveText(
    "0 of 3 matched",
  );

  // Knowledge check keyboard wrong / retry / correct flow
  const quiz = page.locator("#check");
  const wrongOption = quiz.getByLabel(/still makes 10 updates/);
  await wrongOption.focus();
  await page.keyboard.press("Space");
  const checkBtn = quiz.getByRole("button", { name: "Check answer" });
  await checkBtn.focus();
  await page.keyboard.press("Enter");

  const feedback = quiz.getByRole("status");
  await expect(feedback).toContainText("Not quite");
  await expect(feedback).toContainText("total updates drop from 10 to 2");

  const retryBtn = quiz.getByRole("button", { name: "Try again" });
  await retryBtn.focus();
  await page.keyboard.press("Enter");

  const correctOption = quiz.getByLabel(/1 update per epoch/);
  await correctOption.focus();
  await page.keyboard.press("Space");
  await checkBtn.focus();
  await page.keyboard.press("Enter");
  await expect(feedback).toContainText("Correct");
  await expect(feedback).toContainText("20 / 4 = 5 updates per epoch");
});
