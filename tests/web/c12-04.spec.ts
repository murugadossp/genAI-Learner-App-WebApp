import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c12-04/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c12-04 copyright, ownership and provenance`, async ({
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

      await page.goto("/learn/genai-basics/c12-04");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(
        page,
        "why-not-free",
        /^Four Rights Checks Along the AI Chain:/,
      );
      await expectFigure(
        page,
        "inputs-and-terms",
        /^Two Independent Gates Before Release:/,
      );
      await expectFigure(
        page,
        "ownership-and-provenance",
        /^How Content Provenance Can Be Lost:/,
      );

      // Interactive RightsCheckLab walkthrough.
      const lab = page.locator("section#lab");
      const feedback = lab.locator('[aria-live="polite"]');

      await expect(lab).toContainText("Scenarios solved: 0 of 5");

      // Scenario 1: Wiki trail blurb -> try weak choice, then Input & source licensing.
      await lab.getByRole("button", { name: /Model & service terms/ }).click();
      await expect(feedback).toContainText("Not the immediate blocker");

      const inputChoice = lab.getByRole("button", {
        name: /Input & source licensing/,
      });
      await inputChoice.click();
      await expect(inputChoice).toHaveAttribute("aria-pressed", "true");
      await expect(feedback).toContainText(
        "Right call — check Input & source licensing first",
      );
      await expect(lab).toContainText("Scenarios solved: 1 of 5");

      // Hovering active tab and option buttons maintains WCAG AA contrast (>= 4.5).
      const activeTab = lab.getByRole("button", {
        name: /1\. Wiki trail blurb/,
      });
      await activeTab.hover();
      const tabStyle = await activeTab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(tabStyle.color, tabStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      await inputChoice.hover();
      const optionStyle = await inputChoice.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(optionStyle.color, optionStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      // Scenario 2: Open-weight cover -> Model & service terms.
      await lab.getByRole("button", { name: /2\. Open-weight cover/ }).click();
      await lab.getByRole("button", { name: /Model & service terms/ }).click();
      await expect(feedback).toContainText(
        "Right call — check Model & service terms first",
      );
      await expect(lab).toContainText("Scenarios solved: 2 of 5");

      // Scenario 3: Unedited map icons -> Copyright & ownership.
      await lab.getByRole("button", { name: /3\. Unedited map icons/ }).click();
      await lab.getByRole("button", { name: /Copyright & ownership/ }).click();
      await expect(feedback).toContainText(
        "Right call — check Copyright & ownership first",
      );
      await expect(lab).toContainText("Scenarios solved: 3 of 5");

      // Scenario 4: Stripped photo -> Attribution & provenance.
      await lab.getByRole("button", { name: /4\. Stripped photo/ }).click();
      await lab
        .getByRole("button", { name: /Attribution & provenance/ })
        .click();
      await expect(feedback).toContainText(
        "Right call — check Attribution & provenance first",
      );
      await expect(lab).toContainText("Scenarios solved: 4 of 5");

      // Scenario 5: Missing license credit -> Attribution & provenance.
      await lab
        .getByRole("button", { name: /5\. Missing license credit/ })
        .click();
      await lab
        .getByRole("button", { name: /Attribution & provenance/ })
        .click();
      await expect(feedback).toContainText(
        "Right call — check Attribution & provenance first",
      );
      await expect(lab).toContainText("Scenarios solved: 5 of 5");

      // Knowledge check: wrong option -> specific feedback -> retry -> correct.
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /Yes to both: a commercial plan grants both permission to print/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "Paying for a commercial plan addresses tool permission, not copyrightability",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Terms may allow printing it \(if no third-party rights are infringed\)/,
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
      await expect(lab).toContainText("Scenarios solved: 5 of 5");
      await expect(check.getByRole("status")).toContainText("Correct.");
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // Reset clears all lab selections.
      await lab.getByRole("button", { name: "Reset checks" }).click();
      await expect(lab).toContainText("Scenarios solved: 0 of 5");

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
