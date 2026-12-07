import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c10-02/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c10-02 choosing a model and a baseline`, async ({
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

      await page.goto("/learn/genai-basics/c10-02");

      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // Every lesson figure renders with a loaded image and descriptive alt text.
      await expect(page.locator("article figure img")).toHaveCount(4);
      // Each concept figure renders with a loaded image and its expected alt text.
      await expectFigure(page, "test-set", /^A test set card/);
      await expectFigure(page, "same-rules", /^One shared test set/);
      await expectFigure(page, "cost", /^Model calls, retries/);
      await expectFigure(
        page,
        "repeat-limits",
        /^Two ranges across repeated runs/,
      );

      const lab = page.locator("section#lab");
      const rows = lab.getByTestId("gate-row");
      const result = lab.locator('[aria-live="polite"]');

      // Defaults: 90% and cost 20. The small model is the cheapest passing one.
      await expect(rows).toHaveCount(3);
      await expect(result).toContainText("Small model");
      await expect(rows.nth(0)).toContainText("accuracy too low");
      await expect(rows.nth(2)).toContainText("too slow");

      // No candidate reaches 95% accuracy.
      await lab.getByRole("button", { name: "95%" }).click();
      await expect(lab.getByRole("button", { name: "95%" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(result).toContainText("No candidate passes every gate");

      // Minimum 80% with cost 1 leaves only the keyword baseline.
      await lab.getByRole("button", { name: "80%" }).click();
      await lab.getByRole("button", { name: "1", exact: true }).click();
      await expect(result).toContainText("Keyword rules (baseline)");

      // Hovering a pressed button keeps its label readable.
      const pressed = lab.getByRole("button", { name: "1", exact: true });
      await pressed.hover();
      const style = await pressed.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(style.color).not.toBe(style.bg);

      // Knowledge check: wrong option gives its own feedback, then retry.
      const check = page.locator("#check");
      await check.getByRole("radio", { name: /Pick the large model/ }).check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("only one gate");
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", { name: /Test candidates against the gates/ })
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
