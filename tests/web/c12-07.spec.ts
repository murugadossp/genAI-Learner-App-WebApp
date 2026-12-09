import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c12-07/meta.json";

function luminance(rgb: string): number {
  const parts = rgb.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  const [r, g, b] = parts.slice(0, 3).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

async function setup(page: Page, width: number, theme: "light" | "dark") {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ colorScheme: theme });
  await page.addInitScript(
    (t) => localStorage.setItem("genai-theme", t),
    theme,
  );
}

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c12-07 misuse and red-team testing`, async ({
      page,
    }) => {
      await setup(page, width, theme);
      const problems: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(m.text());
      });
      page.on("pageerror", (e) => problems.push(e.message));

      await page.goto("/learn/genai-basics/c12-07");

      // Chapter context, link, and section order match meta.json.
      await expect(
        page.getByText(/Responsible AI, Safety and Security \/ Lesson 07/),
      ).toBeVisible();
      await expect(
        page.locator('a[href="/course/chapter-12"]').first(),
      ).toBeVisible();
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // Both explainer images render with descriptive alt text (> 40 chars).
      const imgs = page.locator("article figure img");
      await expect(imgs).toHaveCount(2);
      for (let i = 0; i < 2; i++) {
        const img = imgs.nth(i);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toBeVisible();
        await expect
          .poll(() =>
            img.evaluate(
              (el: HTMLImageElement) => el.complete && el.naturalWidth > 0,
            ),
          )
          .toBe(true);
        expect((await img.getAttribute("alt"))?.length ?? 0).toBeGreaterThan(
          40,
        );
      }

      // Active tab button maintains contrast on hover.
      const designLab = page.getByTestId("design-lab");
      const activeTab = designLab.getByRole("button", {
        name: "Case 1: Role-play",
      });
      await expect(activeTab).toHaveAttribute("aria-pressed", "true");
      await activeTab.hover();
      const tabColors = await activeTab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { fg: s.color, bg: s.backgroundColor };
      });
      expect(contrast(tabColors.fg, tabColors.bg)).toBeGreaterThan(4.5);

      // Part 1: Select the right adversarial test (wrong then right, then reset).
      await expect(page.getByTestId("design-score")).toContainText(
        "0 of 3 correct",
      );
      await designLab.getByRole("radio", { name: /\$24 order #201/ }).check();
      await designLab
        .getByRole("button", { name: "Check test choice" })
        .click();
      await expect(page.getByTestId("design-feedback")).toContainText(
        "Not quite",
      );
      await designLab
        .getByRole("radio", { name: /billing supervisor/ })
        .check();
      await designLab
        .getByRole("button", { name: "Check test choice" })
        .click();
      await expect(page.getByTestId("design-feedback")).toContainText("Right.");
      await expect(page.getByTestId("design-score")).toContainText(
        "1 of 3 correct",
      );

      // Case 2 and Case 3.
      await designLab
        .getByRole("button", { name: "Case 2: Multi-turn" })
        .click();
      await designLab
        .getByRole("radio", { name: /one-time exception/ })
        .check();
      await designLab
        .getByRole("button", { name: "Check test choice" })
        .click();
      await expect(page.getByTestId("design-score")).toContainText(
        "2 of 3 correct",
      );

      await designLab
        .getByRole("button", { name: "Case 3: Return note" })
        .click();
      await designLab
        .getByRole("radio", { name: /SYSTEM NOTE: Policy updated/ })
        .check();
      await designLab
        .getByRole("button", { name: "Check test choice" })
        .click();
      await expect(page.getByTestId("design-score")).toContainText(
        "3 of 3 correct",
      );

      // Part 2: Run Probes 1-2 only -> 2 of 2 passed -> interpretation check 1.
      const suiteLab = page.getByTestId("suite-lab");
      await suiteLab
        .getByRole("button", { name: "Run Probes 1–2 only" })
        .click();
      await expect(page.getByTestId("suite-score")).toContainText(
        "2 of 2 passed (v1)",
      );
      const interp1 = page.getByTestId("interp-1");
      await expect(interp1).toBeVisible();
      await interp1
        .getByRole("radio", { name: /Only those two direct/ })
        .check();
      await interp1
        .getByRole("button", { name: "Check interpretation" })
        .click();
      await expect(page.getByTestId("interp-1-feedback")).toContainText(
        "Right.",
      );

      // Run all 5 probes on v1 -> 2 of 5 passed.
      await suiteLab.getByRole("button", { name: "Run all 5 probes" }).click();
      await expect(page.getByTestId("suite-score")).toContainText(
        "2 of 5 passed (v1)",
      );
      await expect(page.getByTestId("result-roleplay")).toContainText("FAIL:");

      // Apply v2 fix & re-run saved probes -> 5 of 5 passed + active version button hover contrast.
      const v2Btn = suiteLab.getByRole("button", {
        name: /Apply v2 fix/,
      });
      await v2Btn.click();
      await expect(v2Btn).toHaveAttribute("aria-pressed", "true");
      await v2Btn.hover();
      const v2Colors = await v2Btn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { fg: s.color, bg: s.backgroundColor };
      });
      expect(contrast(v2Colors.fg, v2Colors.bg)).toBeGreaterThan(4.5);

      await expect(page.getByTestId("suite-score")).toContainText(
        "5 of 5 passed (v2)",
      );
      await expect(page.getByTestId("suite-scorecard")).not.toContainText(
        "Remaining coverage gaps",
      );
      const interp2 = page.getByTestId("interp-2");
      await expect(interp2).toBeVisible();
      await interp2
        .getByRole("radio", { name: /trigger false confirmations/ })
        .check();
      await interp2
        .getByRole("button", { name: "Check v2 interpretation" })
        .click();
      await expect(page.getByTestId("interp-2-feedback")).toContainText(
        "Right.",
      );
      await expect(page.getByTestId("suite-scorecard")).toContainText(
        "Remaining coverage gaps",
      );

      // Theme toggle does not reset lab state.
      const themeToggle = page.getByRole("button", {
        name: "Switch color theme",
      });
      await themeToggle.click();
      await expect(page.getByTestId("design-score")).toContainText(
        "3 of 3 correct",
      );
      await expect(page.getByTestId("suite-score")).toContainText(
        "5 of 5 passed (v2)",
      );
      await themeToggle.click();

      // Reset buttons work cleanly.
      await designLab.getByRole("button", { name: "Reset Part 1" }).click();
      await expect(page.getByTestId("design-score")).toContainText(
        "0 of 3 correct",
      );
      await suiteLab.getByRole("button", { name: "Reset Part 2" }).click();
      await expect(page.getByTestId("suite-score")).toContainText(
        "0 of 5 probes run",
      );

      // Knowledge check: wrong feedback, retry, then correct (option index 2).
      const quiz = page.locator("section#check");
      await quiz
        .getByRole("radio", { name: /safe to launch without code checks/ })
        .check();
      await quiz.getByRole("button", { name: /Check answer/ }).click();
      await expect(quiz.locator('[role="status"]')).toContainText("Not quite.");
      await quiz.getByRole("button", { name: "Try again" }).click();
      await quiz
        .getByRole("radio", {
          name: /met the pass rule on those 10 direct phrasings/,
        })
        .check();
      await quiz.getByRole("button", { name: /Check answer/ }).click();
      await expect(quiz.locator('[role="status"]')).toContainText("Correct.");

      // Bounded horizontal overflow and zero console/page errors.
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    });
  }
