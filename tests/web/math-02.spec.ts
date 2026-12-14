import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/mathematics-for-ai/math-02/meta.json";

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: math-02 matrices and transformations lesson`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (value) => localStorage.setItem("genai-theme", value),
        theme,
      );
      await page.goto("/learn/mathematics-for-ai/math-02");

      // Sections render in exact order as meta.json
      expect(
        await page
          .locator("article section[id]")
          .evaluateAll((els) => els.map((el) => el.id)),
      ).toEqual(meta.sections.map((s) => s.id));
      await expect(page.locator(".eyebrow").first()).toContainText(
        "Matrices and transformations / Lesson M2.1",
      );

      // No horizontal overflow at this viewport
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      // Each of the three educational diagrams renders with descriptive alt text
      for (const section of ["multiply", "transform", "ai-layers"]) {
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

      // Quick check 1 in #multiply
      const q1 = page.locator("#multiply .knowledge-check");
      await expect(q1.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await q1
        .getByLabel("12 numbers, because 4 × 3 = 12.", { exact: true })
        .check();
      await q1.getByRole("button", { name: "Check answer" }).click();
      await expect(q1.getByRole("status")).toContainText(
        "1 output number per row",
      );
      await q1.getByRole("button", { name: "Try again" }).click();
      await q1
        .getByLabel("4 numbers, one from each row of the matrix.", {
          exact: true,
        })
        .check();
      await q1.getByRole("button", { name: "Check answer" }).click();
      await expect(q1.getByRole("status")).toContainText("Correct");

      // Quick check 2 in #transform
      const q2 = page.locator("#transform .knowledge-check");
      await expect(q2.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await q2
        .getByLabel(
          "Every input vector shifts 2 units right by adding [2, 0].",
          {
            exact: true,
          },
        )
        .check();
      await q2.getByRole("button", { name: "Check answer" }).click();
      await expect(q2.getByRole("status")).toContainText("moves the origin");
      await q2.getByRole("button", { name: "Try again" }).click();
      await q2
        .getByLabel(
          "The origin (0, 0) stays fixed, and doubling any input vector doubles its output.",
          { exact: true },
        )
        .check();
      await q2.getByRole("button", { name: "Check answer" }).click();
      await expect(q2.getByRole("status")).toContainText("Correct");

      // Interactive Lab: Matrix Transformation Studio
      const lab = page.locator(
        "#lab [role='region'][aria-label='Matrix Transformation Studio']",
      );
      await expect(lab).toBeVisible();
      const liveCalc = lab.locator("[aria-live='polite']");
      await expect(liveCalc).toContainText("Output vector: [4, 1]");
      await expect(liveCalc).toContainText(
        "Unit square maps to a parallelogram",
      );

      // Switch to Rotate 90° via keyboard
      const rotateBtn = lab.getByRole("button", { name: "Rotate 90°" });
      await rotateBtn.focus();
      await page.keyboard.press("Enter");
      await expect(rotateBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab).toContainText("Output vector: [-1, 2]");

      // Active button hover contrast (WCAG AA >= 4.5:1)
      await rotateBtn.hover();
      const { ratio, color, bg } = await rotateBtn.evaluate((el) => {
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
        return {
          ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
          color: s.color,
          bg: s.backgroundColor,
        };
      });
      expect(ratio, `color=${color} bg=${bg}`).toBeGreaterThan(4.5);

      // Try Shear -> [3, 1], then Squash -> [2, 0]
      await lab.getByRole("button", { name: "Shear" }).click();
      await expect(lab).toContainText("Output vector: [3, 1]");
      await lab.getByRole("button", { name: "Squash to x-axis" }).click();
      await expect(lab).toContainText("Output vector: [2, 0]");
      await expect(liveCalc).toContainText(
        "Unit square flattens onto a straight line",
      );

      // Edit Row 1, Col 1 (+1 -> 2) => [4, 0]
      await lab.getByRole("button", { name: "Increase Row 1, Col 1" }).click();
      await expect(lab).toContainText("Output vector: [4, 0]");
      await expect(liveCalc).toContainText("(2, 0)");

      // Final check: wrong feedback + retry + keyboard correct
      const check = page.locator("#check");
      await expect(check.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await check.getByLabel("[6, 7]", { exact: true }).check();
      await check.getByRole("button", { name: "Check answer" }).click();
      await expect(check.getByRole("status")).toContainText("negative sign");
      await check.getByRole("button", { name: "Try again" }).click();
      await check.getByLabel("[-2, 7]", { exact: true }).focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await expect(check.getByRole("status")).toContainText("Correct");

      // Theme toggle preserves both lab state and quiz state
      const themeToggle = page.getByRole("button", {
        name: "Switch color theme",
      });
      await themeToggle.click();
      await expect(lab).toContainText("Output vector: [4, 0]");
      await expect(check.getByRole("status")).toContainText("Correct");

      // Reset lab restores initial Scale preset [4, 1]
      await lab.getByRole("button", { name: "Reset" }).click();
      await expect(lab).toContainText("Output vector: [4, 1]");
    });
  }
}
