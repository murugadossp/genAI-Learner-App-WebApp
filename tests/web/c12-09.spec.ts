import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c12-09/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c12-09 capstone design and evaluate an AI feature`, async ({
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

      await page.goto("/learn/genai-basics/c12-09");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // Chapter link points to Chapter 12.
      await expect(
        page.locator(".lesson-toolbar a", { hasText: "Learning path" }),
      ).toHaveAttribute("href", "/course/chapter-12");

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(
        page,
        "feature-list-gap",
        /^Feature list vs\. linked AI design:/,
      );
      await expectFigure(
        page,
        "scope-and-safety",
        /^Data and permission boundaries:/,
      );
      await expectFigure(
        page,
        "oversight-and-eval",
        /^Pre-launch evaluation gate:/,
      );

      // Interactive CapstoneChecklistLab walkthrough.
      const lab = page.getByTestId("capstone-lab");
      await expect(lab.getByTestId("linked-count")).toContainText(
        "Decisions linked: 0 of 6",
      );

      // Pick a flawed shortcut first and verify hover contrast on active option button.
      const autoBotBtn = lab.getByRole("button", {
        name: /Autonomous refund bot/,
      });
      await autoBotBtn.click();
      await expect(autoBotBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab).toContainText("Gap open");

      await autoBotBtn.hover();
      const activeBtnStyle = await autoBotBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(activeBtnStyle.color, activeBtnStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      // Run stress tests while gaps remain -> 0 of 3 passed, Fails badge has AA contrast.
      await lab.getByRole("button", { name: "Run 3 stress tests" }).click();
      const stressResults = lab.getByTestId("stress-results");
      await expect(lab).toContainText("0 of 3 passed");
      const failBadge = stressResults
        .getByText("Fails", { exact: true })
        .first();
      const failStyle = await failBadge.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(failStyle.color, failStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      // Select all 6 linked design choices.
      const linkedChoices = [
        /Grounded draft assistant/,
        /Small fast model \+ 3s timeout/,
        /Single-order read-only, personal data stripped/,
        /Isolate email \+ check forbidden promises/,
        /Human approves; preserve work on outage/,
        /Automated \+ human audit \+ paired fairness/,
      ];
      for (const pattern of linkedChoices) {
        const btn = lab.getByRole("button", { name: pattern });
        await btn.click();
        await expect(btn).toHaveAttribute("aria-pressed", "true");
      }

      await expect(lab.getByTestId("linked-count")).toContainText(
        "Decisions linked: 6 of 6",
      );
      await expect(lab).toContainText("3 of 3 passed");

      // Pass badge maintains WCAG AA contrast (>= 4.5).
      const passBadge = stressResults
        .getByText("Pass", { exact: true })
        .first();
      const passStyle = await passBadge.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(passStyle.color, passStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      // Knowledge check: wrong answer shows specific feedback, retry clears, correct option (index 2) passes.
      const check = page.locator("section#check");
      const radios = check.locator('input[type="radio"]');
      await expect(radios).toHaveCount(4);

      await radios.nth(1).check();
      await check.getByRole("button", { name: /Check answer/ }).click();
      await expect(check.getByRole("status")).toHaveAttribute(
        "data-result",
        "retry",
      );
      await expect(check.getByRole("status")).toContainText(
        "100 more friendly messages",
      );

      await check.getByRole("button", { name: "Try again" }).click();
      await radios.nth(2).check();
      await check.getByRole("button", { name: /Check answer/ }).click();
      await expect(check.getByRole("status")).toHaveAttribute(
        "data-result",
        "correct",
      );
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Theme toggle preserves both lab state and quiz state.
      const themeToggle = page.getByRole("button", {
        name: "Switch color theme",
      });
      const expectedNextTheme = theme === "light" ? "dark" : "light";
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        expectedNextTheme,
      );
      await expect(lab.getByTestId("linked-count")).toContainText(
        "Decisions linked: 6 of 6",
      );
      await expect(check.getByRole("status")).toContainText("Correct.");
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // Reset checklist returns to 0 of 6 and hides stress results.
      await lab.getByRole("button", { name: "Reset checklist" }).click();
      await expect(lab.getByTestId("linked-count")).toContainText(
        "Decisions linked: 0 of 6",
      );
      await expect(lab.getByTestId("stress-results")).toHaveCount(0);

      // No horizontal overflow.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }

async function expectFigure(page: Page, sectionId: string, altPattern: RegExp) {
  const img = page.locator(`section#${sectionId} figure img`);
  await img.scrollIntoViewIfNeeded();
  await expect(img).toBeVisible();
  const alt = await img.getAttribute("alt");
  expect(alt).toMatch(altPattern);
  expect((alt ?? "").length).toBeGreaterThan(40);
  await expect
    .poll(() =>
      img.evaluate((el) => {
        const image = el as HTMLImageElement;
        return image.complete && image.naturalWidth > 0;
      }),
    )
    .toBe(true);
}

function parseRgb(color: string): [number, number, number] {
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) throw new Error(`Unexpected CSS color: ${color}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function relLuminance([r, g, b]: [number, number, number]): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relLuminance(parseRgb(fg));
  const l2 = relLuminance(parseRgb(bg));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
