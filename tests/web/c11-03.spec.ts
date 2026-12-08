import { test, expect, type Locator, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c11-03/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c11-03 model compression and re-evaluation`, async ({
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

      await page.goto("/learn/genai-basics/c11-03");

      // Section order matches meta.json.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All 4 educational figures load cleanly with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(4);
      await expectFigure(page, "roadmap", /^Left-to-right flow from Full-size/);
      await expectFigure(
        page,
        "quantisation",
        /^Branching diagram from 16-bit/,
      );
      await expectFigure(
        page,
        "distillation",
        /^Left-to-right flow where Task/,
      );
      await expectFigure(
        page,
        "re-evaluation",
        /^Flow from Compressed candidate/,
      );

      // Concrete quantisation table, compression comparison table, and paired diff render cleanly.
      const quantTable = page.getByTestId("quant-math-table");
      const methodsTable = page.getByTestId("methods-compare-table");
      await expect(quantTable).toContainText("+0.2118 (+0.0284)");
      await expect(quantTable).toHaveAttribute("tabindex", "0");
      await expect(quantTable).toHaveAttribute("role", "region");
      await expect(methodsTable).toContainText("Pruning");
      await expect(methodsTable).toHaveAttribute("tabindex", "0");
      await expect(methodsTable).toHaveAttribute("role", "region");
      if (width === 390) {
        await quantTable.focus();
        await expect(quantTable).toBeFocused();
        await page.keyboard.press("ArrowRight");
        await expect
          .poll(() => quantTable.evaluate((el) => el.scrollLeft))
          .toBeGreaterThan(0);
        await methodsTable.focus();
        await expect(methodsTable).toBeFocused();
        await page.keyboard.press("ArrowRight");
        await expect
          .poll(() => methodsTable.evaluate((el) => el.scrollLeft))
          .toBeGreaterThan(0);
      }
      await expect(page.getByTestId("paired-diff-example")).toContainText(
        "16-bit baseline · Pass (strict JSON)",
      );

      // Interactive compression lab: start on Baseline, keyboard-switch to 4-bit, run re-evaluation.
      const lab = page.getByTestId("compression-lab");
      const baselineBtn = lab.getByRole("button", {
        name: "Baseline (16-bit)",
      });
      const quant4Btn = lab.getByRole("button", {
        name: "Quantised (4-bit)",
      });
      const distilledBtn = lab.getByRole("button", {
        name: "Distilled student",
      });
      const quant8Btn = lab.getByRole("button", {
        name: "Quantised (8-bit)",
      });
      const runBtn = lab.getByRole("button", {
        name: /Run task re-evaluation/,
      });
      const resetBtn = lab.getByRole("button", { name: "Reset lab" });

      await expect(baselineBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab.getByTestId("reeval-results")).toHaveCount(0);

      // Keyboard activation on Quantised (4-bit) tab.
      await quant4Btn.focus();
      await expect(quant4Btn).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(quant4Btn).toHaveAttribute("aria-pressed", "true");

      // Hovering active pressed tab maintains >= 4.5:1 WCAG contrast.
      await expectHoverContrast(quant4Btn, 4.5);

      // Run task re-evaluation via keyboard Enter, verify focus moves to verdict, and check 2/4 failure reveal for 4-bit.
      await runBtn.focus();
      await expect(runBtn).toBeFocused();
      await page.keyboard.press("Enter");
      const results = lab.getByTestId("reeval-results");
      const verdictHeading = lab.getByTestId("verdict-heading");
      await expect(verdictHeading).toBeFocused();
      await expect(results).toContainText("2/4 holdout passes");
      await expect(results).toContainText("Markdown code fence");
      await expect(results).toContainText("duplicate charge");
      await expect(lab.getByRole("status")).toContainText(
        "Re-evaluation complete for Quantised (4-bit): 2 of 4 holdout tickets passed.",
      );

      // Verify Pass and Fail badges both meet >= 4.5:1 WCAG AA text contrast in light and dark themes.
      const passBadge = results.getByText("Pass", { exact: true }).first();
      const failBadge = results.getByText("Fail", { exact: true }).first();
      await expectContrast(passBadge, 4.5);
      await expectContrast(failBadge, 4.5);

      // Switch to Distilled student and verify Case 4 failure.
      await distilledBtn.click();
      await expect(distilledBtn).toHaveAttribute("aria-pressed", "true");
      await expect(results).toContainText("3/4 holdout passes");
      await expect(results).toContainText(
        "Classifies the renewal as refund".toLowerCase(),
        {
          ignoreCase: true,
        },
      );

      // Reset clears reveal and returns to Baseline.
      await resetBtn.click();
      await expect(baselineBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab.getByTestId("reeval-results")).toHaveCount(0);

      // Select Quantised (8-bit) and reveal passing gate.
      await quant8Btn.click();
      await lab.getByRole("button", { name: "Run task re-evaluation" }).click();
      await expect(results).toContainText("Passes toy gate");
      await expect(results).toContainText("4/4 holdout passes");

      // Knowledge check: wrong feedback, retry, then correct answer (index 2).
      const check = page.locator("#check");
      await check
        .getByRole("radio", { name: /Switch all traffic immediately/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "small change on a broad benchmark",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Re-evaluate the 4-bit model on a holdout/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Toggle theme and assert the theme changed while both lab and quiz states persist.
      const themeBtn = page.getByRole("button", {
        name: "Switch color theme",
      });
      await expect(themeBtn).toHaveCount(1);
      const expectedNextTheme = theme === "light" ? "dark" : "light";
      await themeBtn.click();
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        expectedNextTheme,
      );
      await expect(results).toContainText("Passes toy gate");
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Bounded horizontal overflow.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }

async function expectHoverContrast(locator: Locator, minRatio: number) {
  await locator.hover();
  await expectContrast(locator, minRatio);
}

async function expectContrast(locator: Locator, minRatio: number) {
  const ratio = await locator.evaluate((el) => {
    const s = getComputedStyle(el);
    const parseRgb = (str: string) => {
      const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      return m ? [+m[1], +m[2], +m[3]] : [0, 0, 0];
    };
    const lum = ([r, g, b]: number[]) =>
      [r, g, b]
        .map((c) => {
          const v = c / 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        })
        .reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
    const l1 = lum(parseRgb(s.color));
    const l2 = lum(parseRgb(s.backgroundColor));
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  });
  expect(ratio).toBeGreaterThanOrEqual(minRatio);
}

async function expectFigure(page: Page, sectionId: string, altPattern: RegExp) {
  const img = page.locator(`#${sectionId} figure img`);
  await expect(img).toHaveCount(1);
  await img.scrollIntoViewIfNeeded();
  const alt = (await img.getAttribute("alt")) ?? "";
  expect(alt.length).toBeGreaterThan(40);
  expect(alt).toMatch(altPattern);
  await expect
    .poll(async () =>
      img.evaluate((el) => {
        const image = el as HTMLImageElement;
        return image.complete && image.naturalWidth > 0;
      }),
    )
    .toBe(true);
}
