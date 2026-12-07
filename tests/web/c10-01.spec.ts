import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c10-01/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c10-01 does this problem need AI`, async ({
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

      await page.goto("/learn/genai-basics/c10-01");

      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // Every lesson figure renders with a loaded image and descriptive alt text.
      await expect(page.locator("article figure img")).toHaveCount(4);
      // Each concept figure renders with a loaded image and its expected alt text.
      await expectFigure(page, "three-tools", /^Three cards: Rules/);
      await expectFigure(page, "error-cost", /^Two cards: a similar/);
      await expectFigure(
        page,
        "baseline",
        /^Three steps with arrows: Baseline/,
      );
      await expectFigure(page, "limits", /^Four steps with arrows: test/);

      // Fit test: answering all four questions gives a result.
      const fit = page.locator("section#fit-test");
      await expect(
        fit.getByRole("status").or(fit.locator('[aria-live="polite"]')),
      ).toContainText("Answer all four questions");
      const questions = fit.locator("ol > li");
      await questions.nth(0).getByRole("button", { name: "No" }).click();
      await questions.nth(1).getByRole("button", { name: "No" }).click();
      await questions.nth(2).getByRole("button", { name: "Yes" }).click();
      await questions.nth(3).getByRole("button", { name: "Yes" }).click();
      await expect(
        questions.nth(3).getByRole("button", { name: "Yes" }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(fit.locator('[aria-live="polite"]')).toContainText(
        "AI, with spot checks",
      );

      // Hovering the pressed button keeps it readable.
      const pressed = questions.nth(3).getByRole("button", { name: "Yes" });
      await pressed.hover();
      const style = await pressed.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(style.bg).not.toBe("");
      expect(style.color).not.toBe(style.bg);

      // Exact record overrides everything else.
      await questions.nth(1).getByRole("button", { name: "Yes" }).click();
      await expect(fit.locator('[aria-live="polite"]')).toContainText(
        "Lookup by exact key",
      );

      // Reset clears the answers.
      await fit.getByRole("button", { name: "Reset" }).click();
      await expect(fit.locator('[aria-live="polite"]')).toContainText(
        "Answer all four questions",
      );

      // Every outcome of the fit test has a visible result.
      await questions.nth(0).getByRole("button", { name: "Yes" }).click();
      await questions.nth(1).getByRole("button", { name: "No" }).click();
      await questions.nth(2).getByRole("button", { name: "No" }).click();
      await questions.nth(3).getByRole("button", { name: "No" }).click();
      await expect(fit.locator('[aria-live="polite"]')).toContainText("Rules");
      await questions.nth(0).getByRole("button", { name: "No" }).click();
      await questions.nth(2).getByRole("button", { name: "Yes" }).click();
      await expect(fit.locator('[aria-live="polite"]')).toContainText(
        "AI only with a human check",
      );
      await questions.nth(2).getByRole("button", { name: "No" }).click();
      await expect(fit.locator('[aria-live="polite"]')).toContainText(
        "start with manual review",
      );
      await fit.getByRole("button", { name: "Reset" }).click();

      // Knowledge check: wrong option gives its own feedback, then retry.
      const check = page.locator("#check");
      await check.getByRole("radio", { name: /AI chatbot/ }).check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("guess");
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", { name: /A lookup of order records/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("exact");

      // No horizontal page overflow at this width.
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
