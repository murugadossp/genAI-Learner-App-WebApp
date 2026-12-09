import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c12-03/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c12-03 fairness and discrimination`, async ({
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

      await page.goto("/learn/genai-basics/c12-03");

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
        "neutral-data-myth",
        /^Where disadvantage enters:/,
      );
      await expectFigure(page, "data-and-proxies", /^How proxy features work:/);
      await expectFigure(
        page,
        "labels-and-decisions",
        /^Fairness measures trade-off comparing two GrantScreen cutoff policies:/,
      );

      // Interactive FairnessLab walkthrough.
      const lab = page.getByTestId("fairness-lab");
      await expect(lab).toContainText("Audits solved: 0 of 3");

      // Default Policy A shows Equalized odds met (0-pt gap) and 80 total shortlisted.
      const policyABtn = lab.getByRole("button", {
        name: /Policy A: Strict single cutoff/,
      });
      await expect(policyABtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab).toContainText("80 of 200 total shortlisted");

      // Hovering active policy button maintains WCAG AA contrast (>= 4.5).
      await policyABtn.hover();
      const policyAStyle = await policyABtn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(policyAStyle.color, policyAStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      // Metric status badges ("Met" and gap) maintain WCAG AA contrast (>= 4.5).
      for (const badge of [
        lab.getByText("Met (0-pt gap)").first(),
        lab.getByText("12-pt gap").first(),
      ]) {
        const badgeStyle = await badge.evaluate((el) => {
          const s = getComputedStyle(el);
          return { bg: s.backgroundColor, color: s.color };
        });
        expect(
          contrastRatio(badgeStyle.color, badgeStyle.bg),
        ).toBeGreaterThanOrEqual(4.5);
      }

      // Switch to Policy B -> demographic parity met + legal caveat shown.
      const policyBBtn = lab.getByRole("button", {
        name: /Policy B: Equal shortlist rate/,
      });
      await policyBBtn.click();
      await expect(policyBBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab).toContainText("92 of 200 total shortlisted");
      await expect(lab).toContainText("Important legal caveat:");

      // Switch to Policy C -> 112 total shortlisted.
      const policyCBtn = lab.getByRole("button", {
        name: /Policy C: Broad single cutoff/,
      });
      await policyCBtn.click();
      await expect(policyCBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab).toContainText("112 of 200 total shortlisted");

      // Answer the 3 audit checks (including a wrong answer first on #1).
      const audit1Group = lab.getByRole("group", {
        name: /1\. Which policy meets equalized odds/,
      });
      await audit1Group.getByRole("button", { name: "Policy B" }).click();
      await expect(lab).toContainText("opens a 15-point gap");
      const audit1Correct = audit1Group.getByRole("button", {
        name: "Policy A",
      });
      await audit1Correct.click();
      await expect(audit1Correct).toHaveAttribute("aria-pressed", "true");

      // Hovering active audit choice button maintains WCAG AA contrast (>= 4.5).
      await audit1Correct.hover();
      const choiceStyle = await audit1Correct.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(choiceStyle.color, choiceStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      const audit2Group = lab.getByRole("group", {
        name: /2\. Which policy meets demographic parity/,
      });
      await audit2Group.getByRole("button", { name: "Policy B" }).click();

      const audit3Group = lab.getByRole("group", {
        name: /3\. Which policy shortlists the most qualified/,
      });
      await audit3Group.getByRole("button", { name: "Policy C" }).click();

      await expect(lab).toContainText("Audits solved: 3 of 3");

      // Knowledge check: wrong option -> specific feedback -> retry -> correct (index 2).
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /An AI model can only disadvantage a group when developers intentionally code/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "without any discriminatory intent",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Remaining features can act as proxies for neighborhood/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Theme toggle switches data-theme and preserves lab and quiz state.
      const themeToggle = page.getByRole("button", {
        name: "Switch color theme",
      });
      const expectedNextTheme = theme === "light" ? "dark" : "light";
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        expectedNextTheme,
      );
      await expect(lab).toContainText("Audits solved: 3 of 3");
      await expect(policyCBtn).toHaveAttribute("aria-pressed", "true");
      await expect(check.getByRole("status")).toContainText("Correct.");
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // Reset explorer clears audit answers and returns to Policy A.
      await lab.getByRole("button", { name: "Reset explorer" }).click();
      await expect(lab).toContainText("Audits solved: 0 of 3");
      await expect(policyABtn).toHaveAttribute("aria-pressed", "true");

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
