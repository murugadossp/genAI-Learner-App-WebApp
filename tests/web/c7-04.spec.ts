import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c7-04/meta.json";

const IMAGE_ALT =
  "Diagram titled Fine-tuning with an adapter with two separate flows. Train: new examples feed a small adapter block clipped onto a frozen large model, whose original weights stay fixed. Answer: a new question enters the same frozen model, which gives an adapted answer; the training examples are not on this path. The bottom panels show a clip-on lens analogy and three takeaways, including that fine-tuning does not reliably add facts.";

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c7-04 layout, image, and metadata`, async ({
      page,
    }, testInfo) => {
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

      await page.goto("/learn/genai-basics/c7-04");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      await expect(page.locator(".eyebrow").first()).toContainText(
        "Multimodal, Adaptation and Alignment / Lesson 04",
      );
      await expect(
        page.getByRole("link", { name: "← Learning path" }),
      ).toHaveAttribute("href", "/course/chapter-7");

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
      expect(sections.map((s) => s.id)).toEqual(meta.sections.map((s) => s.id));
      expect(sections.map((s) => s.title)).toEqual(
        meta.sections.map((s) => s.title),
      );

      const img = page.locator("#new-examples figure img");
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute("alt", IMAGE_ALT);
      expect(IMAGE_ALT.length).toBeGreaterThan(40);
      await expect
        .poll(() =>
          img.evaluate((element) => {
            const image = element as HTMLImageElement;
            return image.complete && image.naturalWidth > 0;
          }),
        )
        .toBe(true);

      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        )
        .toBe(true);

      // Local overflow: the lab, the knowledge check and the figure must not
      // clip their own content (page-level width alone does not catch this).
      const assertNoLocalOverflow = async () => {
        for (const selector of [
          '[data-testid="adapter-lab"]',
          "#check",
          "#new-examples figure",
          "#lab",
        ]) {
          await expect
            .poll(() =>
              page
                .locator(selector)
                .first()
                .evaluate((element) => {
                  const el = element as HTMLElement;
                  return el.scrollWidth <= el.clientWidth + 1;
                }),
            )
            .toBe(true);
        }
      };
      await assertNoLocalOverflow();
      // Adapter mode shows the badges and longer counts, so check it too.
      await page
        .getByRole("radio", { name: /Adapter \(small add-on\)/ })
        .check({ force: true });
      await page.getByRole("button", { name: "Train on new examples" }).click();
      await assertNoLocalOverflow();

      await page.evaluate(() => window.scrollTo(0, 0));
      // Per-test output path: concurrent runs cannot overwrite each other.
      const shot = testInfo.outputPath(`c7-04-${width}-${theme}.png`);
      await page.screenshot({ path: shot, fullPage: true });
      expect(errors).toEqual([]);
    });
  }
}

test("c7-04 adapter lab: full vs adapter, train, counts, reset", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c7-04");

  const lab = page.getByTestId("adapter-lab");
  const blocks = lab.getByTestId("lab-block");
  await expect(blocks).toHaveCount(6);
  const full = lab.getByRole("radio", { name: "Full fine-tuning" });
  const adapter = lab.getByRole("radio", { name: /Adapter \(small add-on\)/ });
  const train = lab.getByRole("button", { name: "Train on new examples" });

  await expect(full).toBeChecked();
  await expect(lab).toContainText("Trainable weights: 6,000 of 6,000");
  await expect(blocks).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    await expect(blocks.nth(i)).toContainText("Trainable, not trained yet");
  }
  await expect(lab).toContainText(
    "What would be saved: a new full copy of 6,000 weights.",
  );

  await train.click();
  for (let i = 0; i < 6; i++) {
    await expect(blocks.nth(i)).toContainText("Updated");
  }
  await expect(lab.getByRole("status")).toContainText(
    "All 6 blocks were updated.",
  );

  await adapter.check();
  for (let i = 0; i < 6; i++) {
    await expect(blocks.nth(i)).toContainText("Frozen base block");
  }
  await expect(lab).toContainText(
    "Trainable weights: 300 adapter weights, out of 6,300 total.",
  );
  await expect(lab).toContainText("Frozen base weights: 6,000.");
  await expect(lab.getByRole("status")).toContainText(
    "The base blocks are frozen",
  );
  await expect(lab.getByRole("status")).toContainText("Training was reset.");

  await train.click();
  for (let i = 0; i < 6; i++) {
    await expect(blocks.nth(i)).toContainText("Unchanged (frozen)");
    await expect(blocks.nth(i)).toContainText("Adapter: 50 weights, updated");
  }
  await expect(lab).toContainText(
    "What would be saved: 6 adapters of 50 weights each, 300 in total",
  );
  await expect(lab.getByRole("status")).toContainText(
    "The base blocks are unchanged; 6 adapters were updated.",
  );
  // Repeat training in the same mode: the live message must change.
  await lab.getByRole("button", { name: "Train on new examples" }).click();
  await expect(lab.getByRole("status")).toContainText(
    "Training run 2 done. The base blocks are unchanged; 6 adapters were updated.",
  );

  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(lab.getByRole("status")).toContainText(
    "No training has run yet.",
  );
  for (let i = 0; i < 6; i++) {
    await expect(blocks.nth(i)).toContainText("Frozen base block");
    await expect(blocks.nth(i)).toContainText("trainable");
    await expect(blocks.nth(i)).not.toContainText("updated");
  }
});

test("c7-04 quiz feedback, retry, and theme switch keeps lab state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c7-04");

  const lab = page.getByTestId("adapter-lab");
  await lab.getByRole("radio", { name: /Adapter \(small add-on\)/ }).check();
  await lab.getByRole("button", { name: "Train on new examples" }).click();

  const check = page.locator("#check");
  const feedback = check.getByRole("status");
  const checkButton = check.getByRole("button", { name: "Check answer →" });
  await expect(checkButton).toBeDisabled();

  await check
    .getByLabel(/Fine-tune once on the Sunday hours/)
    .check({ force: true });
  await checkButton.click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toContainText("does not reliably store a fact");
  await expect(feedback).toHaveAttribute("data-result", "retry");
  await check.getByRole("button", { name: "Try again" }).click();
  await expect(feedback).toBeEmpty();

  await check
    .getByLabel(/Full fine-tuning is the only way to change a reply style/)
    .check({ force: true });
  await checkButton.click();
  await expect(feedback).toContainText("so it is not limited to speed.");
  await check.getByRole("button", { name: "Try again" }).click();

  await check
    .getByLabel(/Because the model is frozen, nothing it writes/)
    .check({ force: true });
  await checkButton.click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toContainText(
    "Frozen means the base weights are not updated during training.",
  );
  await check.getByRole("button", { name: "Try again" }).click();

  await check
    .getByLabel(/Train an adapter on the house-style examples/)
    .check({ force: true });
  await checkButton.click();
  await expect(feedback).toContainText("✓ Correct.");
  await expect(feedback).toHaveAttribute("data-result", "correct");

  // Theme switch must not reset the lab or the quiz.
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(
    lab.getByRole("radio", { name: /Adapter \(small add-on\)/ }),
  ).toBeChecked();
  for (let i = 0; i < 6; i++) {
    await expect(lab.getByTestId("lab-block").nth(i)).toContainText(
      "Unchanged (frozen)",
    );
    await expect(lab.getByTestId("lab-block").nth(i)).toContainText(
      "Adapter: 50 weights, updated",
    );
  }
  await expect(lab.getByRole("status")).toContainText(
    "The base blocks are unchanged",
  );
  await expect(feedback).toContainText("✓ Correct.");
});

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

for (const theme of ["light", "dark"] as const) {
  test(`c7-04 ${theme}: lab status text and Train button contrast (measured)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.emulateMedia({ colorScheme: theme });
    await page.addInitScript(
      (value) => localStorage.setItem("genai-theme", value),
      theme,
    );
    await page.goto("/learn/genai-basics/c7-04");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    const lab = page.getByTestId("adapter-lab");
    const block = lab.getByTestId("lab-block").first();
    const status = block.getByText("Trainable, not trained yet", {
      exact: true,
    });
    const colors = await block.evaluate(
      (element, statusElement) => {
        const statusStyle = getComputedStyle(statusElement as Element);
        return {
          blockBg: getComputedStyle(element as Element).backgroundColor,
          statusFg: statusStyle.color,
        };
      },
      await status.elementHandle(),
    );
    expect(
      contrastRatio(colors.statusFg, colors.blockBg),
    ).toBeGreaterThanOrEqual(4.5);
    const train = lab.getByRole("button", { name: "Train on new examples" });
    const buttonColors = await train.evaluate((element) => {
      const style = getComputedStyle(element as Element);
      return { fg: style.color, bg: style.backgroundColor };
    });
    expect(
      contrastRatio(buttonColors.fg, buttonColors.bg),
    ).toBeGreaterThanOrEqual(4.5);
  });
}

test("c7-04 keyboard and focus: lab and quiz", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c7-04");

  const lab = page.getByTestId("adapter-lab");
  const full = lab.getByRole("radio", { name: "Full fine-tuning" });
  const adapter = lab.getByRole("radio", { name: /Adapter \(small add-on\)/ });
  await full.focus();
  await expect(full).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(adapter).toBeChecked();
  await expect(adapter).toBeFocused();
  await expect(lab.getByRole("status")).toContainText("Adapter selected.");

  await page.keyboard.press("Tab");
  const train = lab.getByRole("button", { name: "Train on new examples" });
  await expect(train).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(lab.getByRole("status")).toContainText(
    "The base blocks are unchanged; 6 adapters were updated.",
  );
  await expect(train).toBeFocused();

  const check = page.locator("#check");
  const wrong = check.getByRole("radio", { name: /Fine-tune once/ });
  const right = check.getByRole("radio", { name: /Train an adapter/ });
  const feedback = check.getByRole("status");
  await wrong.focus();
  await page.keyboard.press("Space");
  await expect(wrong).toBeChecked();
  await page.keyboard.press("Tab");
  const checkButton = check.getByRole("button", { name: "Check answer →" });
  await expect(checkButton).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(feedback).toContainText("Not quite.");
  await page.keyboard.press("Tab");
  const retry = check.getByRole("button", { name: "Try again" });
  await expect(retry).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(check.getByRole("radio").first()).toBeFocused();
  await expect(feedback).toBeEmpty();

  await right.focus();
  await page.keyboard.press("Space");
  await expect(right).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(checkButton).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(feedback).toContainText("✓ Correct.");
});
