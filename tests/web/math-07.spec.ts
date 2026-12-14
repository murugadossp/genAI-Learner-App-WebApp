import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/mathematics-for-ai/math-07/meta.json";

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: math-07 information, entropy and cross-entropy lesson`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (value) => localStorage.setItem("genai-theme", value),
        theme,
      );
      await page.goto("/learn/mathematics-for-ai/math-07");

      // Sections render in exact order as meta.json
      expect(
        await page
          .locator("article section[id]")
          .evaluateAll((els) => els.map((el) => el.id)),
      ).toEqual(meta.sections.map((s) => s.id));
      await expect(page.locator(".eyebrow").first()).toContainText(
        "Information, entropy and cross-entropy / Lesson M7.1",
      );

      // No horizontal overflow at page level or inside any table wrapper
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

      // Four conceptual diagrams render with descriptive alt text (>40 chars)
      for (const section of [
        "surprise-bits",
        "entropy-average",
        "cross-entropy-mismatch",
        "next-token-loss",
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

      // Mid-lesson practice check: wrong feedback, retry, keyboard selection
      const practice = page.locator("#practice");
      await expect(practice.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await practice
        .getByLabel(
          "The true entropy H(P) increases above 1.00 bit because the model is biased.",
          { exact: true },
        )
        .check();
      await practice.getByRole("button", { name: "Check answer" }).click();
      await expect(practice.getByRole("status")).toContainText(
        "depends only on reality P",
      );
      await practice.getByRole("button", { name: "Try again" }).click();
      await practice
        .getByLabel(
          "Cross-entropy H(P, Q) is strictly higher than 1.00 bit because Q disagrees with P.",
          { exact: true },
        )
        .focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await expect(practice.getByRole("status")).toContainText("Correct");

      // Interactive Lab: initial state Skewed P + Flat guess -> 1.75 / 2.00 / 0.25
      const lab = page.locator(
        "#lab [role='region'][aria-label='Surprise and Cross-Entropy Lab']",
      );
      await expect(lab).toBeVisible();
      await expect(lab.getByTestId("entropy-value")).toHaveText("1.75 bits");
      await expect(lab.getByTestId("cross-entropy-value")).toHaveText(
        "2.00 bits",
      );
      await expect(lab.getByTestId("extra-bits-value")).toHaveText("0.25 bits");

      // Active button hover contrast (WCAG AA >= 4.5:1)
      const skewedBtn = lab.getByRole("button", {
        name: "Skewed P (1.75 bits)",
      });
      await expect(skewedBtn).toHaveAttribute("aria-pressed", "true");
      await skewedBtn.hover();
      const ratio = await skewedBtn.evaluate((el) => {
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

      // Match P preset drops extra mismatch to 0.00 bits
      await lab.getByRole("button", { name: "Match P" }).click();
      await expect(lab.getByTestId("cross-entropy-value")).toHaveText(
        "1.75 bits",
      );
      await expect(lab.getByTestId("extra-bits-value")).toHaveText("0.00 bits");

      // Switching to One-hot target y while Match P is active keeps exact 0.00 bits match
      await lab
        .getByRole("button", { name: 'One-hot target y: "mat" (0.00 bits)' })
        .click();
      await expect(lab.getByTestId("entropy-value")).toHaveText("0.00 bits");
      await expect(lab.getByTestId("cross-entropy-value")).toHaveText(
        "0.00 bits",
      );
      await expect(lab.getByTestId("extra-bits-value")).toHaveText("0.00 bits");

      // Favors moon on One-hot y gives 3.00 bits
      await lab.getByRole("button", { name: "Favors moon" }).click();
      await expect(lab.getByTestId("cross-entropy-value")).toHaveText(
        "3.00 bits",
      );

      // Switch back to Skewed P with Favors moon -> 2.625 bits / 0.875 extra
      await skewedBtn.click();
      await expect(lab.getByTestId("cross-entropy-value")).toHaveText(
        "2.625 bits",
      );
      await expect(lab.getByTestId("extra-bits-value")).toHaveText(
        "0.875 bits",
      );

      // Custom sliders: aria-valuetext matches weight + Q, and all-zero fallback shows notice
      const matSlider = lab.getByLabel(/Model weight for.*mat/);
      await expect(matSlider).toHaveAttribute(
        "aria-valuetext",
        "weight 23, Q = 12.5%",
      );
      for (const word of ["mat", "bed", "roof", "moon"]) {
        await lab.getByLabel(new RegExp(`Model weight for.*${word}`)).fill("0");
      }
      await expect(lab).toContainText(
        "All four weights are 0, so the model defaults to a flat 25% split",
      );
      await expect(lab.getByTestId("cross-entropy-value")).toHaveText(
        "2.00 bits",
      );
      await lab.getByRole("button", { name: "Favors moon" }).click();

      // Final check: wrong feedback, retry, correct
      const check = page.locator("#check");
      await expect(check.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await check
        .getByLabel(
          "Model A (1.00 bit vs 0.125 bits), because higher probability creates more surprise.",
          { exact: true },
        )
        .check();
      await check.getByRole("button", { name: "Check answer" }).click();
      await expect(check.getByRole("status")).toContainText(
        "opposite directions",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByLabel(
          "Model B (3.00 bits vs 1.00 bit), because assigning a lower probability to the observed token increases its surprise −log₂(q).",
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
      await expect(lab.getByTestId("cross-entropy-value")).toHaveText(
        "2.625 bits",
      );
      await expect(check.getByRole("status")).toContainText("Correct");

      // Reset lab restores initial Skewed P + Flat guess state
      await lab.getByRole("button", { name: "Reset" }).click();
      await expect(lab.getByTestId("entropy-value")).toHaveText("1.75 bits");
      await expect(lab.getByTestId("cross-entropy-value")).toHaveText(
        "2.00 bits",
      );
      await expect(lab.getByTestId("extra-bits-value")).toHaveText("0.25 bits");
    });
  }
}
