import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/mathematics-for-ai/math-06/meta.json";

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: math-06 statistics and sampling lesson`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (value) => localStorage.setItem("genai-theme", value),
        theme,
      );
      await page.goto("/learn/mathematics-for-ai/math-06");

      // Sections render in exact order as meta.json
      expect(
        await page
          .locator("article section[id]")
          .evaluateAll((els) => els.map((el) => el.id)),
      ).toEqual(meta.sections.map((s) => s.id));
      await expect(page.locator(".eyebrow").first()).toContainText(
        "Statistics and sampling / Lesson M6.1",
      );

      // No horizontal overflow at this viewport
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      // All three explainer images load with descriptive alt text
      for (const section of [
        "population-sample",
        "sampling-error",
        "sampling-bias",
      ]) {
        const picture = page.locator(`#${section} img`);
        await picture.scrollIntoViewIfNeeded();
        const alt = await picture.getAttribute("alt");
        expect(alt?.length).toBeGreaterThan(40);
        await expect
          .poll(() =>
            picture.evaluate(
              (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
            ),
          )
          .toBe(true);
      }

      // Quick check 1: wrong feedback, retry, correct
      const q1 = page.locator("#population-sample .knowledge-check");
      await expect(q1.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await q1
        .getByLabel(
          "A population parameter, because it summarizes the entire week.",
          { exact: true },
        )
        .check();
      await q1.getByRole("button", { name: "Check answer" }).click();
      await expect(q1.getByRole("status")).toContainText("only 10 draws");
      await q1.getByRole("button", { name: "Try again" }).click();
      await q1
        .getByLabel(
          "A sample statistic, because it is calculated from one sample of draws.",
          { exact: true },
        )
        .check();
      await q1.getByRole("button", { name: "Check answer" }).click();
      await expect(q1.getByRole("status")).toContainText("Correct");

      // Quick check 2: wrong feedback, retry, correct
      const q2 = page.locator("#sampling-error .knowledge-check");
      await expect(q2.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await q2
        .getByLabel(
          "Every single 100-draw sample is guaranteed to equal 4.0 min exactly.",
          { exact: true },
        )
        .check();
      await q2.getByRole("button", { name: "Check answer" }).click();
      await expect(q2.getByRole("status")).toContainText("chance variation");
      await q2.getByRole("button", { name: "Try again" }).click();
      await q2
        .getByLabel(
          "Repeated sample means cluster more tightly around 4.0 min.",
          { exact: true },
        )
        .check();
      await q2.getByRole("button", { name: "Check answer" }).click();
      await expect(q2.getByRole("status")).toContainText("Correct");

      // Interactive Sampling Lab
      const lab = page.locator(
        "#lab [role='region'][aria-label='Sampling Lab']",
      );
      await expect(lab).toBeVisible();
      const fairBtn = lab.getByRole("button", { name: "Fair random sample" });
      await expect(fairBtn).toHaveAttribute("aria-pressed", "true");

      // Active button hover contrast (WCAG AA >= 4.5:1)
      await fairBtn.hover();
      const ratio = await fairBtn.evaluate((el) => {
        const rgb = (s: string) =>
          (s.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
        const lum = (c: number[]) => {
          const [r, g, b] = c.map((v) => {
            const x = v / 255;
            return x <= 0.03928
              ? x / 12.92
              : Math.pow((x + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const s = getComputedStyle(el);
        const a = lum(rgb(s.color));
        const b = lum(rgb(s.backgroundColor));
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      });
      expect(ratio).toBeGreaterThan(4.5);

      // Draw 1 sample then 20 samples -> 21 samples drawn
      await lab.getByRole("button", { name: "Draw 1 sample" }).click();
      await expect(lab.getByRole("status")).toContainText("Drew 1 sample");
      await lab.getByRole("button", { name: "Draw 20 samples" }).click();
      await expect(lab.getByRole("status")).toContainText("across 21 samples");

      // Switch to 100 draws via keyboard -> clears previous samples
      const hundredBtn = lab.getByRole("button", { name: "100 draws" });
      await hundredBtn.focus();
      await page.keyboard.press("Enter");
      await expect(hundredBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab.getByRole("status")).toContainText(
        "Previous samples cleared",
      );

      // Switch to Biased draw and draw 20 samples
      await lab
        .getByRole("button", { name: "Biased draw (quick-help widget)" })
        .click();
      await lab.getByRole("button", { name: "Draw 20 samples" }).click();
      await expect(lab).toContainText("Widget center: 2.5 min");
      await expect(lab.getByRole("status")).toContainText("across 20 samples");

      // Main knowledge check: wrong feedback, retry, keyboard selection
      const check = page.locator("#check");
      await expect(check.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await check
        .getByLabel(
          "Repeated sample means will shift close to the true 4.0 min because 400 draws is large.",
          { exact: true },
        )
        .check();
      await check.getByRole("button", { name: "Check answer" }).click();
      await expect(check.getByRole("status")).toContainText("cannot shift");
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByLabel(
          "Repeated sample means will have less random spread, while staying centered around 2.5 min.",
          { exact: true },
        )
        .focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await expect(check.getByRole("status")).toContainText("Correct");

      // Theme toggle preserves both lab state and quiz state
      const themeToggle = page.getByRole("button", {
        name: "Switch color theme",
      });
      await themeToggle.click();
      await expect(lab).toContainText("Widget center: 2.5 min");
      await expect(lab.getByRole("status")).toContainText("across 20 samples");
      await expect(check.getByRole("status")).toContainText("Correct");

      // Reset lab restores initial state
      await lab.getByRole("button", { name: "Reset" }).click();
      await expect(fairBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab.getByRole("status")).toContainText("Lab reset");
    });
  }
}
