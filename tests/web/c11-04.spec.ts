import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c11-04/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c11-04 caching, batching and model routing`, async ({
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

      await page.goto("/learn/genai-basics/c11-04");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(
        page,
        "caching",
        /^Prompt Caching vs\. Semantic Caching:/,
      );
      await expectFigure(page, "batching", /^Offline Batching:/);
      await expectFigure(page, "routing", /^Model Routing:/);

      // Interactive Workload Matcher lab.
      const lab = page.getByTestId("workload-matcher-lab");
      const feedback = lab.locator('[aria-live="polite"]');
      const feedbackId = await feedback.getAttribute("id");
      expect(feedbackId).toBeTruthy();
      await expect(
        lab.getByRole("group", { name: /Choose a lever for/ }),
      ).toHaveAttribute("aria-describedby", feedbackId!);

      await expect(lab.getByTestId("safe-count")).toContainText(
        "Safe matches: 0 of 5",
      );

      // Scenario 1: test unsafe option first, then safe option.
      await lab.getByRole("button", { name: /^Offline batching/ }).click();
      await expect(feedback).toContainText("Breaks live UX");

      const promptCacheBtn = lab.getByRole("button", {
        name: /^Prompt caching/,
      });
      await promptCacheBtn.click();
      await expect(promptCacheBtn).toHaveAttribute("aria-pressed", "true");
      await expect(feedback).toContainText("Safe match");
      await expect(lab.getByTestId("safe-count")).toContainText(
        "Safe matches: 1 of 5",
      );

      // Hovering a pressed tab button keeps readable WCAG AA contrast (>= 4.5).
      const activeTab = lab.getByRole("button", {
        name: /1\. Gift-guide chat/,
      });
      await activeTab.hover();
      const tabStyle = await activeTab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(tabStyle.color, tabStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      // Hovering a pressed option button keeps readable WCAG AA contrast (>= 4.5).
      await promptCacheBtn.hover();
      const optStyle = await promptCacheBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(optStyle.color, optStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      // Scenario 2: Shipping FAQ -> Semantic caching.
      await lab.getByRole("button", { name: /2\. Shipping FAQ/ }).click();
      await lab.getByRole("button", { name: /^Semantic caching/ }).click();
      await expect(lab.getByTestId("safe-count")).toContainText(
        "Safe matches: 2 of 5",
      );

      // Scenario 3: Weekend tagging -> Offline batching.
      await lab.getByRole("button", { name: /3\. Weekend tagging/ }).click();
      await lab.getByRole("button", { name: /^Offline batching/ }).click();
      await expect(lab.getByTestId("safe-count")).toContainText(
        "Safe matches: 3 of 5",
      );

      // Scenario 4: Inbox triage -> Model routing.
      await lab.getByRole("button", { name: /4\. Inbox triage/ }).click();
      await lab.getByRole("button", { name: /^Model routing/ }).click();
      await expect(lab.getByTestId("safe-count")).toContainText(
        "Safe matches: 4 of 5",
      );

      // Scenario 5: Order status -> test privacy trap first, then Prompt caching.
      await lab.getByRole("button", { name: /5\. Order status/ }).click();
      await lab.getByRole("button", { name: /^Semantic caching/ }).click();
      await expect(feedback).toContainText("High safety risk");
      await lab.getByRole("button", { name: /^Prompt caching/ }).click();
      await expect(lab.getByTestId("safe-count")).toContainText(
        "Safe matches: 5 of 5",
      );

      // Knowledge check: wrong option gives specific feedback, retry -> correct.
      const check = page.locator("#check");
      await check
        .getByRole("radio", { name: /Reuse saved final answers/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "outdated coverage answers",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", { name: /Reuse prefix computation/ })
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
      await expect(lab.getByTestId("safe-count")).toContainText(
        "Safe matches: 5 of 5",
      );
      await expect(check.getByRole("status")).toContainText("Correct.");
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // No horizontal overflow while feedback and metric cards are visible.
      const overflowWithCards = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflowWithCards).toBeLessThanOrEqual(1);

      // Reset clears all lab selections.
      await lab.getByRole("button", { name: "Reset lab" }).click();
      await expect(lab.getByTestId("safe-count")).toContainText(
        "Safe matches: 0 of 5",
      );

      // No horizontal overflow after reset.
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
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
