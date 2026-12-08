import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c11-08/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c11-08 experiments, staged releases and rollback`, async ({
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

      await page.goto("/learn/genai-basics/c11-08");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(
        page,
        "release-gap",
        /^Staged release versus direct launch:/,
      );
      await expectFigure(page, "offline-and-shadow", /^Shadow run flow:/);
      await expectFigure(
        page,
        "canary-and-rollback",
        /^Canary rollout and rollback triggers:/,
      );

      // Interactive ReleaseGateLab walkthrough.
      const lab = page.locator("section#lab");
      const feedback = lab.locator('[aria-live="polite"]');

      await expect(lab).toContainText("Gates solved: 0 of 5");

      // Stage 1: Offline replay -> test weak choice, then Advance.
      await lab.getByRole("button", { name: /Pause & inspect/ }).click();
      await expect(feedback).toContainText("Too cautious");

      const advance1 = lab.getByRole("button", {
        name: /Advance to Shadow run/,
      });
      await advance1.click();
      await expect(advance1).toHaveAttribute("aria-pressed", "true");
      await expect(feedback).toContainText(
        "Right call — advance to Shadow run",
      );
      await expect(lab).toContainText("Gates solved: 1 of 5");

      // Hovering active tab and action buttons keeps WCAG AA contrast (>= 4.5).
      const activeTab = lab.getByRole("button", { name: /1\. Offline replay/ });
      await activeTab.hover();
      const tabStyle = await activeTab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(tabStyle.color, tabStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      await advance1.hover();
      const actionStyle = await advance1.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(actionStyle.color, actionStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      // Stage 2: Shadow run -> Advance to 5% Canary.
      await lab.getByRole("button", { name: /2\. Shadow run/ }).click();
      await lab.getByRole("button", { name: /Advance to 5% Canary/ }).click();
      await expect(lab).toContainText("Gates solved: 2 of 5");

      // Stage 3: 5% Canary (early) -> Pause & inspect.
      await lab
        .getByRole("button", { name: /3\. 5% Canary \(early\)/ })
        .click();
      await lab.getByRole("button", { name: /Pause & inspect/ }).click();
      await expect(feedback).toContainText(
        "hold at 5% and let the soak finish",
      );
      await expect(lab).toContainText("Gates solved: 3 of 5");

      // Stage 4: 5% Canary (soak done) -> Advance to 25% Canary.
      await lab
        .getByRole("button", { name: /4\. 5% Canary \(soak done\)/ })
        .click();
      await lab.getByRole("button", { name: /Advance to 25% Canary/ }).click();
      await expect(lab).toContainText("Gates solved: 4 of 5");

      // Stage 5: 25% Canary (peak rush) -> Roll back to v1 updates traffic banner.
      await lab
        .getByRole("button", { name: /5\. 25% Canary \(peak rush\)/ })
        .click();
      await lab.getByRole("button", { name: /Roll back to v1/ }).click();
      await expect(feedback).toContainText("rolled back to 100% v1");
      await expect(lab).toContainText("v1: 100% · v2: 0%");
      await expect(lab).toContainText("Gates solved: 5 of 5");

      // Knowledge check: wrong option -> specific feedback -> retry -> correct.
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /Leave the rollout running because the server has zero crashes/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "return polite text with zero server crashes",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Flip the routing switch so new requests return to the warm v1 version/,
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
      await expect(lab).toContainText("Gates solved: 5 of 5");
      await expect(check.getByRole("status")).toContainText("Correct.");
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // Reset clears all lab selections.
      await lab.getByRole("button", { name: "Reset release" }).click();
      await expect(lab).toContainText("Gates solved: 0 of 5");

      // No horizontal overflow.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }

async function expectFigure(page: Page, section: string, alt: RegExp) {
  const figure = page.locator(`section#${section} figure img`);
  await expect(figure).toHaveCount(1);
  await expect(figure.locator("xpath=..").locator("figcaption")).toHaveText(
    /\S/,
  );
  await figure.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      figure.evaluate(
        (el) =>
          (el as HTMLImageElement).complete &&
          (el as HTMLImageElement).naturalWidth > 0,
      ),
    )
    .toBe(true);
  await expect(figure).toHaveAttribute("alt", alt);
  expect(((await figure.getAttribute("alt")) ?? "").length).toBeGreaterThan(40);
}

function parseRgb(color: string): [number, number, number] {
  const match = color.match(/\d+(\.\d+)?/g);
  if (!match || match.length < 3) {
    throw new Error(`Unexpected RGB color: ${color}`);
  }
  return [Number(match[0]), Number(match[1]), Number(match[2])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.7152 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
