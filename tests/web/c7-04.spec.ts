import { mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c7-04/meta.json";

const screenshotDir = join(tmpdir(), "c7-04-rendered");
mkdirSync(screenshotDir, { recursive: true });

const IMAGE_ALT =
  "Diagram titled Fine-tuning with an adapter: new example documents train a small adapter block that clips onto a frozen large model, while the model's original weights stay fixed. The trained model then gives an adapted answer. The bottom panels show a clip-on lens analogy and three takeaways, including that fine-tuning does not reliably add facts.";

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c7-04 layout, image, and metadata`, async ({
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

      await page.goto("/learn/genai-basics/c7-04");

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

      await page.evaluate(() => window.scrollTo(0, 0));
      const shot = join(screenshotDir, `c7-04-${width}-${theme}.png`);
      rmSync(shot, { force: true });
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
  await expect(blocks.first()).toContainText("Trainable, not trained yet");

  await train.click();
  await expect(blocks.first()).toContainText("Updated");
  await expect(lab.getByRole("status")).toContainText(
    "All 6 blocks were updated.",
  );

  await adapter.check();
  await expect(blocks.first()).toContainText("Frozen, not trained yet");
  await expect(lab).toContainText(
    "Trainable weights: 300 adapter weights, out of 6,300 total.",
  );
  await expect(lab).toContainText("Frozen base weights: 6,000.");
  await expect(lab.getByRole("status")).toContainText(
    "The base blocks are frozen",
  );

  await train.click();
  await expect(blocks.first()).toContainText("Unchanged (frozen)");
  await expect(blocks.first()).toContainText("Adapter: 50 weights, updated");
  await expect(lab.getByRole("status")).toContainText(
    "The base blocks are unchanged; 6 adapters were updated.",
  );

  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(lab.getByRole("status")).toContainText(
    "No training has run yet.",
  );
  await expect(blocks.first()).toContainText("Frozen, not trained yet");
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
  await expect(lab.getByRole("status")).toContainText(
    "The base blocks are unchanged",
  );
  await expect(feedback).toContainText("✓ Correct.");
});
