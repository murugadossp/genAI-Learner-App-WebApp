import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/mathematics-for-ai/math-03/meta.json";

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: math-03 functions and graphs lesson`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (value) => localStorage.setItem("genai-theme", value),
        theme,
      );
      await page.goto("/learn/mathematics-for-ai/math-03");

      // Sections render in exact order as meta.json
      expect(
        await page
          .locator("article section[id]")
          .evaluateAll((els) => els.map((el) => el.id)),
      ).toEqual(meta.sections.map((s) => s.id));
      await expect(page.locator(".eyebrow").first()).toContainText(
        "Functions and graphs / Lesson M3.1",
      );

      // No horizontal overflow at this viewport (page-level and inside every table container)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      const maxTableOverflow = await page.evaluate(() => {
        const tables = Array.from(document.querySelectorAll("article table"));
        return Math.max(
          0,
          ...tables.map((t) => {
            const wrap = t.parentElement;
            return wrap ? wrap.scrollWidth - wrap.clientWidth : 0;
          }),
        );
      });
      expect(maxTableOverflow).toBeLessThanOrEqual(1);

      // Each of the four educational diagrams renders with descriptive alt text
      for (const section of [
        "function-rule",
        "graph-points",
        "slope-intercept",
        "linear-nonlinear",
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

      // Practice check: wrong feedback, retry, keyboard navigation
      const practice = page.locator("#practice");
      await expect(practice.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await practice
        .getByLabel("Slope 2, intercept 3, and f(4) = 11", { exact: true })
        .check();
      await practice.getByRole("button", { name: "Check answer" }).click();
      await expect(practice.getByRole("status")).toContainText("swapped");
      await practice.getByRole("button", { name: "Try again" }).click();
      await practice
        .getByLabel("Slope 3, intercept 2, and f(4) = 14", { exact: true })
        .focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await expect(practice.getByRole("status")).toContainText("Correct");

      // Lab: Function Grapher Lab interactions
      const lab = page.locator(
        "#lab [role='region'][aria-label='Function Grapher Lab']",
      );
      await expect(lab).toBeVisible();
      await expect(lab).toContainText("f(x) = 2x + 1");
      await expect(lab).toContainText("f(2) = 2 × 2 + 1 = 5");
      await expect(lab).toContainText("Point: (2, 5)");

      // Active button hover contrast (WCAG AA >= 4.5:1)
      const linearBtn = lab.getByRole("button", { name: "Linear: w·x + b" });
      await expect(linearBtn).toHaveAttribute("aria-pressed", "true");
      await linearBtn.hover();
      const ratio = await linearBtn.evaluate((el) => {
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

      // Switch to ReLU via keyboard -> starts at max(0, 1x) with w = 1, b = 0
      const reluBtn = lab.getByRole("button", {
        name: "ReLU: max(0, w·x + b)",
      });
      await reluBtn.focus();
      await page.keyboard.press("Enter");
      await expect(reluBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab).toContainText("f(x) = max(0, 1x)");
      await expect(lab).toContainText("y-intercept: (0, 0)");

      // Change b to -2 in ReLU -> y-intercept stays (0, 0) via (0, f(0)), never (0, -2)
      await lab.getByLabel("Inner bias b").fill("-2");
      await expect(lab).toContainText("f(x) = max(0, 1x - 2)");
      await expect(lab).toContainText("y-intercept: (0, 0)");
      // Verify the SVG y-intercept marker is actually drawn at y = 0 (cy ≈ 182.67)
      const interceptCy = await lab
        .getByTestId("intercept-marker")
        .getAttribute("cy");
      expect(Number(interceptCy)).toBeCloseTo(16 + ((8 - 0) / 12) * 250, 1);

      // Test negative weight w = -1 in ReLU -> readout describes falling toward 0 on the left
      await lab.getByLabel("Inner weight w").fill("-1");
      await expect(lab).toContainText("falling toward 0 on the left");

      // Switch to Square mode and test negative input x = -2 -> (-2)^2 = 4, and off-grid x = 3 -> (3, 9)
      const squareBtn = lab.getByRole("button", { name: "Square: x² + b" });
      await squareBtn.click();
      await lab.getByLabel("Input x").fill("-2");
      await expect(lab).toContainText("f(-2) = (-2)² = 4");
      await expect(lab).toContainText("Point: (-2, 4)");
      await lab.getByLabel("Input x").fill("3");
      await expect(lab).toContainText("Point (3, 9) (off grid)");
      await expect(lab.getByRole("status")).toContainText(
        "Point: (3, 9) (off grid)",
      );
      await lab.getByLabel("Input x").fill("-2");

      // Final check: wrong feedback + retry + correct
      const check = page.locator("#check");
      await expect(check.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await check.getByLabel("f(x) = 2x + 5", { exact: true }).check();
      await check.getByRole("button", { name: "Check answer" }).click();
      await expect(check.getByRole("status")).toContainText("straight line");
      await check.getByRole("button", { name: "Try again" }).click();
      await check.getByLabel("f(x) = max(0, x)", { exact: true }).check();
      await check.getByRole("button", { name: "Check answer" }).click();
      await expect(check.getByRole("status")).toContainText("Correct");

      // Theme toggle preserves both lab state and quiz state
      const themeToggle = page.getByRole("button", {
        name: "Switch color theme",
      });
      await themeToggle.click();
      await expect(lab).toContainText("f(-2) = (-2)² = 4");
      await expect(check.getByRole("status")).toContainText("Correct");

      // Reset lab restores initial linear state
      await lab.getByRole("button", { name: "Reset" }).click();
      await expect(lab).toContainText("f(x) = 2x + 1");
      await expect(lab).toContainText("Point: (2, 5)");
    });
  }
}
