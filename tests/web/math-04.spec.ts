import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/mathematics-for-ai/math-04/meta.json";

function parseRgb(rgb: string): [number, number, number] {
  const match = rgb.match(/\d+/g);
  if (!match || match.length < 3) return [0, 0, 0];
  return [Number(match[0]), Number(match[1]), Number(match[2])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: math-04 derivatives and gradients lesson`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (value) => localStorage.setItem("genai-theme", value),
        theme,
      );
      await page.goto("/learn/mathematics-for-ai/math-04");

      // Sections render in exact order as meta.json
      expect(
        await page
          .locator("article section[id]")
          .evaluateAll((els) => els.map((el) => el.id)),
      ).toEqual(meta.sections.map((s) => s.id));

      await expect(page.locator(".eyebrow").first()).toContainText(
        "Mathematics for AI / Lesson M4.1",
      );

      // No horizontal overflow at this viewport
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      // All three educational diagrams load with descriptive alt text (>40 chars)
      for (const section of ["derivative", "partial", "gradient"]) {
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

      // Quick check in #derivative: wrong feedback, retry, correct
      const q1 = page.locator("#derivative .knowledge-check");
      await expect(q1.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await q1
        .getByLabel("The error at w = 3 must also be 0.", { exact: true })
        .check();
      await q1.getByRole("button", { name: "Check answer" }).click();
      await expect(q1.getByRole("status")).toContainText("slope as the error");
      await q1.getByRole("button", { name: "Try again" }).click();
      await q1
        .getByLabel(
          "The curve is flat at w = 3, even though the error value is still 1.",
          { exact: true },
        )
        .check();
      await q1.getByRole("button", { name: "Check answer" }).click();
      await expect(q1.getByRole("status")).toContainText("Correct");

      // Practice check in #practice: wrong feedback, retry, keyboard navigation
      const practice = page.locator("#practice");
      await expect(practice.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await practice
        .getByLabel("Increase w and decrease b (direction [+2, -2]).", {
          exact: true,
        })
        .check();
      await practice.getByRole("button", { name: "Check answer" }).click();
      await expect(practice.getByRole("status")).toContainText("uphill");
      await practice.getByRole("button", { name: "Try again" }).click();
      await practice
        .getByLabel("Decrease w and increase b (direction [-2, +2]).", {
          exact: true,
        })
        .focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await expect(practice.getByRole("status")).toContainText("Correct");

      // Interactive Lab
      const lab = page.locator(
        '#lab [role="region"][aria-label="Slope and Gradient Lab"]',
      );
      await lab.scrollIntoViewIfNeeded();
      await expect(lab).toBeVisible();
      await expect(lab).toContainText("6.00");
      await expect(lab).toContainText("[-4.00, +2.00]");

      // Active preset button maintains WCAG AA contrast (>= 4.5) on hover
      const activePresetBtn = lab.getByRole("button", {
        name: "(1, 3) Worked example",
      });
      await expect(activePresetBtn).toHaveAttribute("aria-pressed", "true");
      await activePresetBtn.hover();
      const colors = await activePresetBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { color: cs.color, bg: cs.backgroundColor };
      });
      expect(contrastRatio(colors.color, colors.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      // Take 1 downhill step: (1, 3) -> (1.40, 2.80), E: 6.00 -> 4.20
      await lab
        .getByRole("button", { name: "Take 1 downhill step (−0.1 · ∇E)" })
        .click();
      await expect(lab.getByRole("status")).toContainText("4.20");

      // Reset returns to (1.00, 3.00) and E = 6.00
      await lab.getByRole("button", { name: "Reset" }).click();
      await expect(lab.getByRole("status")).toContainText("6.00");

      // Take 1 uphill step: (1, 3) -> (0.60, 3.20), E: 6.00 -> 8.20
      await lab
        .getByRole("button", { name: "Take 1 uphill step (+0.1 · ∇E)" })
        .click();
      await expect(lab.getByRole("status")).toContainText("8.20");

      // Switch to Flat minimum (3, 2) preset
      await lab.getByRole("button", { name: "(3, 2) Flat minimum" }).click();
      await expect(lab).toContainText("[0.00, 0.00]");
      await lab
        .getByRole("button", { name: "Take 1 downhill step (−0.1 · ∇E)" })
        .click();
      await expect(lab.getByRole("status")).toContainText("makes no change");

      // Near-minimum regression: (3.01, 2) stays nonzero after 7 downhill steps
      await lab.getByLabel("Weight w").fill("3.01");
      await lab.getByLabel("Bias b").fill("2");
      const downBtn = lab.getByRole("button", {
        name: "Take 1 downhill step (−0.1 · ∇E)",
      });
      for (let i = 0; i < 8; i++) {
        await downBtn.click();
      }
      await expect(
        lab.getByRole("button", { name: "(3, 2) Flat minimum" }),
      ).toHaveAttribute("aria-pressed", "false");
      await expect(lab.getByRole("status")).toContainText("moved to");

      // Slider and edge clamping behavior at (0, 5)
      await lab.getByLabel("Weight w").fill("0");
      await lab.getByLabel("Bias b").fill("5");
      await expect(lab).toContainText("19.00");
      await lab
        .getByRole("button", { name: "Take 1 uphill step (+0.1 · ∇E)" })
        .click();
      await expect(lab.getByRole("status")).toContainText("stayed at");

      // Verify contour ring and uphill arrow graphical contrast >= 3:1 against plot paper
      const graphColors = await lab.evaluate((el) => {
        const ring = el.querySelector("svg ellipse");
        const paper = el.querySelector("svg rect");
        const uphill = el.querySelector(
          'svg line[marker-end="url(#math04-arrow-up)"]',
        );
        return {
          paperBg: paper ? getComputedStyle(paper).fill : "",
          ringStroke: ring ? getComputedStyle(ring).stroke : "",
          uphillStroke: uphill ? getComputedStyle(uphill).stroke : "",
        };
      });
      expect(
        contrastRatio(graphColors.ringStroke, graphColors.paperBg),
      ).toBeGreaterThanOrEqual(3.0);
      expect(
        contrastRatio(graphColors.uphillStroke, graphColors.paperBg),
      ).toBeGreaterThanOrEqual(3.0);

      // Switch to Practice point (4, 1) and verify theme toggle keeps lab & quiz state
      await lab.getByRole("button", { name: "(4, 1) Practice point" }).click();
      await expect(lab).toContainText("[+2.00, -2.00]");
      const themeToggle = page.getByRole("button", {
        name: "Switch color theme",
      });
      await expect(themeToggle).toBeVisible();
      const beforeTheme = await page.evaluate(
        () => document.documentElement.dataset.theme,
      );
      await themeToggle.click();
      const afterTheme = await page.evaluate(
        () => document.documentElement.dataset.theme,
      );
      expect(afterTheme).not.toBe(beforeTheme);
      await expect(lab).toContainText("[+2.00, -2.00]");
      await expect(practice.getByRole("status")).toContainText("Correct");
      await expect(q1.getByRole("status")).toContainText("Correct");

      // Final knowledge check in #check
      const finalCheck = page.locator("#check");
      await finalCheck.scrollIntoViewIfNeeded();
      await expect(finalCheck.locator("fieldset")).toHaveAttribute(
        "aria-describedby",
        /.+/,
      );
      await finalCheck
        .getByLabel(
          "These weights are guaranteed to have the lowest error anywhere on the surface.",
          { exact: true },
        )
        .check();
      await finalCheck.getByRole("button", { name: "Check answer" }).click();
      await expect(finalCheck.getByRole("status")).toContainText("saddle");
      await finalCheck.getByRole("button", { name: "Try again" }).click();
      await finalCheck
        .getByLabel(
          "The slope is zero at this point, so a plain gradient-descent step makes no change even though the error is still 4.5.",
          { exact: true },
        )
        .check();
      await finalCheck.getByRole("button", { name: "Check answer" }).click();
      await expect(finalCheck.getByRole("status")).toContainText("Correct");

      // Takeaway links exist
      await expect(
        page.locator('#takeaway a[href="/learn/genai-basics/c6-03"]'),
      ).toBeVisible();
      await expect(
        page.locator('#takeaway a[href="/course/mathematics-for-ai"]'),
      ).toBeVisible();
    });
  }
}
