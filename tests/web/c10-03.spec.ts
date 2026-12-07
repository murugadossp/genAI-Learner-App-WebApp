import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c10-03/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c10-03 prompting, retrieval and fine-tuning`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (t) => localStorage.setItem("genai-theme", t),
        theme,
      );
      const problems: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(m.text());
      });
      page.on("pageerror", (e) => problems.push(e.message));

      await page.goto("/learn/genai-basics/c10-03");

      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // Every lesson figure renders with a loaded image and descriptive alt text.
      await expect(page.locator("article figure img")).toHaveCount(5);
      // Each concept figure renders with a loaded image and its expected alt text.
      await expectFigure(page, "three-levers", /^Three cards: prompting/);
      await expectFigure(page, "gap", /^A failing answer splits/);
      await expectFigure(page, "retrieval", /^Four steps: a customer/);
      await expectFigure(page, "finetune", /^Example answers go/);
      await expectFigure(page, "combine", /^A clear prompt and retrieval/);

      const lab = page.locator("section#lab");
      const result = lab.locator('[aria-live="polite"]');

      // First scenario is selected by default.
      await expect(result).toContainText("Best-fit lever: Retrieval");
      await lab.getByRole("button", { name: "Wrong style" }).click();
      await expect(
        lab.getByRole("button", { name: "Wrong style" }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(result).toContainText("Best-fit lever: Prompt");
      await lab.getByRole("button", { name: "Tone drift" }).click();
      await expect(result).toContainText("Best-fit lever: Fine-tuning");
      await lab.getByRole("button", { name: "Huge volume" }).click();
      await expect(result).toContainText("Best-fit lever: Fine-tuning");
      await lab.getByRole("button", { name: "Need a source" }).click();
      await expect(result).toContainText("Best-fit lever: Retrieval");

      // Hovering a pressed button keeps its label readable.
      const pressed = lab.getByRole("button", { name: "Need a source" });
      await pressed.hover();
      const style = await pressed.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(style.color).not.toBe(style.bg);

      // Knowledge check: wrong option gives its own feedback, then retry.
      const check = page.locator("#check");
      await check
        .getByRole("radio", { name: /Fine-tune the model again/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("training run");
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", { name: /Retrieve the current policy text/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }

async function expectFigure(page: Page, section: string, alt: RegExp) {
  const figure = page.locator(`section#${section} figure img`);
  await expect(figure).toHaveCount(1);
  await expect(figure.locator("xpath=..").locator("figcaption")).toHaveText(
    /\S/,
  );
  await figure.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      figure.evaluate(
        (el) =>
          (el as HTMLImageElement).complete &&
          (el as HTMLImageElement).naturalWidth > 0,
      ),
    )
    .toBe(true);
  await expect(figure).toHaveAttribute("alt", alt);
  expect(((await figure.getAttribute("alt")) ?? "").length).toBeGreaterThan(40);
}
