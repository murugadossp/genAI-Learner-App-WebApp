import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c6-08/meta.json";

const screenshotDir = "/tmp/c6-08-shots";
mkdirSync(screenshotDir, { recursive: true });

function parseRgb(color: string): [number, number, number] {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) throw new Error(`Unable to parse RGB color: ${color}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const EXPECTED_ALTS: Record<string, string> = {
  "order-matters":
    "Order changes meaning: Same counts, different story. Two center sentence cards, The dog chased the cat and The cat chased the dog, branch left via dashed arrows labelled Count only into one Bag of words card showing the: 2, dog: 1, cat: 1, chased: 1, and branch right via solid arrows labelled Read in order to Dog chases cat and Cat chases dog. Analogy: Like musical notes: a new order makes a new tune. Key takeaways: Swapping dog and cat flips meaning; Counts alone lose word order; Spoken sounds also depend on order.",
  "recurrent-bridge":
    "Step-by-step carry-forward: Each step updates the hidden state. Start state and 1: The enter RNN layer to output State 1; State 1 and 2: dog enter RNN layer to output State 2; State 2 and 3: chased enter RNN layer to output State 3 with an annotation tag Note: dog chases. Analogy: Like updating one small index card as you read. Key takeaways: One word enters at each step; Hidden state carries numbers forward; Order is built into the chain.",
  bottlenecks:
    "Long-sequence bottleneck: Step-by-step state strains long chains. Step 2: dog with Toy clue: 100% points via Wait to 7 filler steps labelled Hidden state carried, which points via a thinner Wait arrow to Step 10: chased with Toy clue: 10%. Two chips underneath read Toy fading: early clue shrinks and Sequential wait: 1 step at a time. Analogy: Like telephone: messages blur down a long line. Key takeaways: Toy fading shows how clues can blur; Each step waits on the step before; Transformers lead mainstream LLMs.",
};

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c6-08 layout, images, and metadata`, async ({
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

      await page.goto("/learn/genai-basics/c6-08");

      await expect(page.locator(".eyebrow").first()).toContainText(
        "Neural Networks and Deep Learning / Lesson 08",
      );
      await expect(
        page.getByRole("link", { name: "← Learning path" }),
      ).toHaveAttribute("href", "/course/chapter-6");

      const sections = await page
        .locator("article section[id]")
        .evaluateAll((elements) =>
          elements.map((element) => ({
            id: element.id,
            title:
              element
                .querySelector("h2")
                ?.textContent?.replace(/\s+/g, " ")
                .trim() ?? "",
          })),
        );
      expect(sections).toEqual(meta.sections);

      for (const [sectionId, expectedAlt] of Object.entries(EXPECTED_ALTS)) {
        const img = page.locator(`#${sectionId} figure img`);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toHaveAttribute("alt", expectedAlt);
        expect(expectedAlt.length).toBeGreaterThan(40);
        await expect
          .poll(() =>
            img.evaluate((element) => {
              const image = element as HTMLImageElement;
              return image.complete && image.naturalWidth > 0;
            }),
          )
          .toBe(true);
      }

      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth + 2,
          ),
        )
        .toBe(true);

      const table = page.locator("#order-matters table");
      const tableBox = await table.boundingBox();
      expect(tableBox).not.toBeNull();
      expect(tableBox!.width).toBeLessThanOrEqual(width);

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: join(screenshotDir, `c6-08-${width}-${theme}.png`),
        fullPage: true,
      });
      expect(errors).toEqual([]);
    });
  }
}

test("c6-08 sequence lab, active hover contrast, theme persistence, and check", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-08");

  const lab = page.getByTestId("sequence-lab");
  const orderTab = lab.getByRole("tab", { name: /Word & sound order/i });
  const stepperTab = lab.getByRole("tab", { name: /Carry-forward stepper/i });
  const presetA = lab.getByRole("button", { name: "The dog chased the cat" });
  const presetB = lab.getByRole("button", { name: "The cat chased the dog" });

  await expect(orderTab).toHaveAttribute("aria-selected", "true");
  await expect(presetA).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("ordered-summary")).toContainText(
    "dog is chasing the cat",
  );

  // Hover active tab and active preset in light mode: WCAG AA contrast >= 4.5:1
  for (const activeBtn of [orderTab, presetA]) {
    await activeBtn.hover();
    const colors = await activeBtn.evaluate((el) => {
      const style = getComputedStyle(el);
      return { fg: style.color, bg: style.backgroundColor };
    });
    expect(contrastRatio(colors.fg, colors.bg)).toBeGreaterThanOrEqual(4.5);
  }

  // Preset B flips meaning while bag-of-words counts stay unchanged
  await presetB.click();
  await expect(presetB).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("ordered-summary")).toContainText(
    "cat is chasing the dog",
  );
  await expect(lab).toContainText("the:2");

  // Shuffle words triggers neutral fallback without false grammar claim
  await lab.getByRole("button", { name: "Shuffle words" }).click();
  await expect(lab.getByTestId("ordered-summary")).toContainText(
    "Matches neither preset sentence",
  );

  // Both ARIA tabpanels stay in DOM; roving tabIndex + ArrowLeft/ArrowRight work
  await expect(orderTab).toHaveAttribute("tabindex", "0");
  await expect(stepperTab).toHaveAttribute("tabindex", "-1");
  await expect(lab.locator("#panel-stepper")).toBeAttached();
  await orderTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(stepperTab).toBeFocused();
  await expect(stepperTab).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(orderTab).toBeFocused();
  await expect(orderTab).toHaveAttribute("aria-selected", "true");

  // Restore Preset A then test keyboard move right and left into boundary keeps focus on moved word's control
  await presetA.click();
  const moveWord1Right = lab.getByRole("button", {
    name: "Move word 1 (The) right",
  });
  await moveWord1Right.focus();
  await page.keyboard.press("Enter");
  await expect(lab.getByTestId("ordered-sentence")).toHaveText(
    "dog The chased the cat",
  );
  await expect(
    lab.getByRole("button", { name: "Move word 2 (The) right" }),
  ).toBeFocused();

  const moveWord2Left = lab.getByRole("button", {
    name: "Move word 2 (The) left",
  });
  await moveWord2Left.focus();
  await page.keyboard.press("Enter");
  await expect(lab.getByTestId("ordered-sentence")).toHaveText(
    "The dog chased the cat",
  );
  await expect(
    lab.getByRole("button", { name: "Move word 1 (The) right" }),
  ).toBeFocused();

  // Leave word order and sound order modified, then verify Reset restores both
  await lab.getByRole("button", { name: "Move word 1 (The) right" }).click();
  await lab.getByRole("button", { name: /t → a → p/ }).click();
  await expect(lab.getByTestId("ordered-sentence")).toHaveText(
    "dog The chased the cat",
  );
  await expect(lab.getByTestId("sound-word")).toContainText("tap");

  // Reset restores Preset A and "pat"
  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(presetA).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("ordered-sentence")).toHaveText(
    "The dog chased the cat",
  );
  await expect(lab.getByTestId("sound-word")).toContainText("pat");

  // Switch to Carry-forward stepper tab
  await stepperTab.click();
  await expect(stepperTab).toHaveAttribute("aria-selected", "true");
  await expect(lab.locator("#panel-stepper")).toHaveAttribute("tabindex", "0");
  await expect(lab.getByTestId("wait-count")).toHaveText("0 of 5");
  await expect(lab.getByTestId("clue-strength")).toHaveText("—");

  // Step through Short (5 words): update 3 ("chased") -> 75%; keyboard Step forward to 5 moves focus to Reset
  const stepForward = lab.getByRole("button", { name: "Step forward" });
  const stepperReset = lab.getByRole("button", { name: "Reset" });
  await stepForward.click();
  await stepForward.click();
  await expect(lab.getByTestId("clue-strength")).toHaveText("100%");
  await stepForward.click();
  await expect(lab.getByTestId("wait-count")).toHaveText("3 of 5");
  await expect(lab.getByTestId("clue-strength")).toHaveText("75%");
  await stepForward.focus();
  await page.keyboard.press("Enter");
  await expect(stepForward).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(lab.getByTestId("wait-count")).toHaveText("5 of 5");
  await expect(stepperReset).toBeFocused();

  // Switch to Long with filler (12 words) and step to update 10 ("chased") -> 10%
  const longBtn = lab.getByRole("button", {
    name: "Long with filler (12 words)",
  });
  await longBtn.click();
  await expect(longBtn).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("wait-count")).toHaveText("0 of 12");

  for (let i = 0; i < 10; i++) {
    await stepForward.click();
  }
  await expect(lab.getByTestId("wait-count")).toHaveText("10 of 12");
  await expect(lab.getByTestId("clue-strength")).toHaveText("10%");

  // Reset stepper restores 0 of 12 and "—"
  await stepperReset.click();
  await expect(lab.getByTestId("wait-count")).toHaveText("0 of 12");
  await expect(lab.getByTestId("clue-strength")).toHaveText("—");

  // Keyboard Run to end reaches 12 of 12, 6%, and moves focus to Reset
  const runToEndBtn = lab.getByRole("button", { name: "Run to end" });
  await runToEndBtn.focus();
  await page.keyboard.press("Enter");
  await expect(lab.getByTestId("wait-count")).toHaveText("12 of 12");
  await expect(lab.getByTestId("clue-strength")).toHaveText("6%");
  await expect(stepperReset).toBeFocused();
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 2,
      ),
    )
    .toBe(true);
  await lab.screenshot({
    path: join(screenshotDir, "c6-08-stepper-390-light.png"),
  });

  // Knowledge check: wrong answer -> aria-describedby live announcement -> theme switch preserves state -> retry -> correct
  const check = page.locator("#check");
  const fieldset = check.getByRole("group");
  const feedbackId = await fieldset.getAttribute("aria-describedby");
  expect(feedbackId).toBeTruthy();
  await expect(check.locator(`[id="${feedbackId}"]`)).toHaveAttribute(
    "role",
    "status",
  );

  await check
    .getByRole("radio", { name: /Classic RNNs ignore word order/ })
    .check();
  await check.getByRole("button", { name: "Check answer" }).click();
  await expect(check.getByRole("status")).toContainText(
    "Word order is actually built into an RNN",
  );

  // Switch theme to dark mid-flow and verify lab, quiz state, and active button hover contrast
  await page
    .getByRole("button", { name: "Switch color theme" })
    .first()
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(stepperTab).toHaveAttribute("aria-selected", "true");
  await expect(longBtn).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("wait-count")).toHaveText("12 of 12");
  await expect(check.getByRole("status")).toContainText(
    "Word order is actually built into an RNN",
  );

  for (const activeDarkBtn of [stepperTab, longBtn]) {
    await activeDarkBtn.hover();
    const darkHoverColors = await activeDarkBtn.evaluate((el) => {
      const style = getComputedStyle(el);
      return { fg: style.color, bg: style.backgroundColor };
    });
    expect(
      contrastRatio(darkHoverColors.fg, darkHoverColors.bg),
    ).toBeGreaterThanOrEqual(4.5);
  }
  await lab.screenshot({
    path: join(screenshotDir, "c6-08-stepper-390-dark.png"),
  });

  // Retry and select correct option (index 2)
  await check.getByRole("button", { name: "Try again" }).click();
  await expect(check.getByRole("status")).toBeEmpty();
  await check
    .getByRole("radio", {
      name: /each step waits for the previous step in the same sequence/,
    })
    .check();
  await check.getByRole("button", { name: "Check answer" }).click();
  await expect(check.getByRole("status")).toContainText("Correct.");
});
