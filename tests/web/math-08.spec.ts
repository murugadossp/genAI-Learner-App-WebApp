import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/mathematics-for-ai/math-08/meta.json";

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: math-08 optimisation and regularisation lesson`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (value) => localStorage.setItem("genai-theme", value),
        theme,
      );
      await page.goto("/learn/mathematics-for-ai/math-08");

      // Sections render in exact order as meta.json
      expect(
        await page
          .locator("article section[id]")
          .evaluateAll((els) => els.map((el) => el.id)),
      ).toEqual(meta.sections.map((s) => s.id));
      await expect(page.locator(".eyebrow").first()).toContainText(
        "Optimisation and regularisation / Lesson M8.1",
      );

      // No horizontal overflow at page level or inside table wrappers
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      // Each of the four educational diagrams renders with descriptive alt text (> 40 chars)
      for (const section of [
        "optimisation-step",
        "regularisation-penalty",
        "l2-and-weight-decay",
        "tuning-generalisation",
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

      // Practice check: wrong feedback, retry, keyboard navigation, correct
      const practice = page.locator("#practice");
      await expect(practice.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await practice
        .getByLabel(
          "The L2 penalty is too strong and is pulling w toward zero; reduce λ.",
          { exact: true },
        )
        .check();
      await practice.getByRole("button", { name: "Check answer" }).click();
      await expect(practice.getByRole("status")).toContainText("already 0");
      await practice.getByRole("button", { name: "Try again" }).click();
      await practice
        .getByLabel(
          "The learning rate is too large, causing updates to overshoot and diverge; lower η (for example to 0.25).",
          { exact: true },
        )
        .focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await expect(practice.getByRole("status")).toContainText("Correct");

      // Interactive Lab: initial state + active preset hover contrast (WCAG AA >= 4.5:1)
      const lab = page.locator(
        "#lab [role='region'][aria-label='Optimisation and Regularisation Lab']",
      );
      await expect(lab).toBeVisible();
      await expect(lab.getByTestId("metric-w")).toHaveText("0.00");
      await expect(lab.getByTestId("metric-wstar")).toHaveText("2.00");

      const balancedBtn = lab.getByRole("button", {
        name: "Balanced fit (λ = 1, η = 0.25)",
      });
      await expect(balancedBtn).toHaveAttribute("aria-pressed", "true");
      await balancedBtn.hover();
      const ratio = await balancedBtn.evaluate((el) => {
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

      // Balanced preset: Take 1 step -> w = 2.00 immediately (since 0 - 0.25*(-8) = 2.00)
      await lab.getByRole("button", { name: "Take 1 step" }).click();
      await expect(lab.getByTestId("metric-w")).toHaveText("2.00");
      await expect(lab.getByTestId("metric-val")).toHaveText("0.25");

      // Early stopping preset via keyboard: Step 1 -> w = 2.00 (val 0.25), then Run 5 steps -> val worsens
      const earlyBtn = lab.getByRole("button", {
        name: "Early stopping demo (λ = 0, η = 0.25)",
      });
      await earlyBtn.focus();
      await page.keyboard.press("Enter");
      await expect(earlyBtn).toHaveAttribute("aria-pressed", "true");
      await lab.getByRole("button", { name: "Take 1 step" }).click();
      await expect(lab.getByTestId("metric-w")).toHaveText("2.00");
      await expect(lab.getByTestId("metric-val")).toHaveText("0.25");
      await expect(lab.getByRole("status")).toContainText("Early-stopping");
      await lab.getByRole("button", { name: "Run 5 steps" }).click();
      await expect(lab.getByTestId("metric-w")).toHaveText("3.94");

      // Diverges preset: Run 5 steps -> off-chart badge appears without clamping w
      await lab
        .getByRole("button", { name: "Diverges (λ = 0, η = 1.10)" })
        .click();
      await lab.getByRole("button", { name: "Run 5 steps" }).click();
      await expect(lab.getByTestId("off-chart-badge")).toBeVisible();
      await expect(lab.getByTestId("metric-w")).toHaveText("13.95");

      // Final check: wrong feedback + retry + correct
      const check = page.locator("#check");
      await expect(check.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await check
        .getByLabel(
          "λ = 0, because it achieves the lowest training MSE (1.00).",
          {
            exact: true,
          },
        )
        .check();
      await check.getByRole("button", { name: "Check answer" }).click();
      await expect(check.getByRole("status")).toContainText("4.25");
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByLabel(
          "λ = 1, because it achieves the lowest validation MSE (0.25) among the settings compared.",
          { exact: true },
        )
        .check();
      await check.getByRole("button", { name: "Check answer" }).click();
      await expect(check.getByRole("status")).toContainText("Correct");

      // Theme toggle preserves both lab state and quiz state
      const themeToggle = page.getByRole("button", {
        name: "Switch color theme",
      });
      await themeToggle.click();
      await expect(lab.getByTestId("metric-w")).toHaveText("13.95");
      await expect(check.getByRole("status")).toContainText("Correct");

      // Reset restores initial balanced state
      await lab.getByRole("button", { name: "Reset" }).click();
      await expect(lab.getByTestId("metric-w")).toHaveText("0.00");
      await expect(lab.getByTestId("metric-wstar")).toHaveText("2.00");
    });
  }
}
