import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c11-02/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c11-02 deployment choices`, async ({ page }) => {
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

      await page.goto("/learn/genai-basics/c11-02");

      // Chapter label and link match Chapter 11.
      await expect(page.locator("article .eyebrow").first()).toContainText(
        "Operating AI Systems / Lesson 11.2",
      );
      await expect(
        page.getByRole("link", { name: "← Learning path" }),
      ).toHaveAttribute("href", "/course/chapter-11");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(page, "three-modes", /^Three ways to deploy a model:/);
      await expectFigure(
        page,
        "control-and-data",
        /^Where inference requests travel:/,
      );
      await expectFigure(page, "cost-and-ops", /^Cost shape and ops work:/);

      // Interactive Deployment Decision Lab.
      const lab = page.locator("section#lab");
      const feedback = lab.locator('[aria-live="polite"]');

      await expect(lab).toContainText("Matched workloads: 0 of 4");

      // Workload 1: Customer portal — test a mismatch first, then Hosted API.
      await lab.getByRole("button", { name: /^Local execution/ }).click();
      await expect(feedback).toContainText(
        "Mismatch — customer devices cannot run it",
      );

      const hostedBtn = lab.getByRole("button", { name: /^Hosted API/ });
      await hostedBtn.click();
      await expect(hostedBtn).toHaveAttribute("aria-pressed", "true");
      await expect(feedback).toContainText("Best fit — Hosted API");
      await expect(lab).toContainText("Matched workloads: 1 of 4");

      // Hovering a pressed tab button keeps readable WCAG AA contrast (>= 4.5).
      const activeTab = lab.getByRole("button", { name: "1. Customer portal" });
      await activeTab.hover();
      const tabStyle = await activeTab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(tabStyle.color, tabStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      // Hovering a pressed option button keeps readable WCAG AA contrast (>= 4.5).
      await hostedBtn.hover();
      const optStyle = await hostedBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(optStyle.color, optStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      // Workload 2: Compliance archive -> Self-managed serving.
      await lab.getByRole("button", { name: "2. Compliance archive" }).click();
      await lab.getByRole("button", { name: /^Self-managed serving/ }).click();
      await expect(feedback).toContainText("Best fit — Self-managed serving");
      await expect(lab).toContainText("Matched workloads: 2 of 4");

      // Workload 3: Basement tablet -> Local execution.
      await lab.getByRole("button", { name: "3. Basement tablet" }).click();
      await lab.getByRole("button", { name: /^Local execution/ }).click();
      await expect(feedback).toContainText("Best fit — Local execution");
      await expect(lab).toContainText("Matched workloads: 3 of 4");

      // Workload 4: Office pilot -> Hosted API.
      await lab.getByRole("button", { name: "4. Office pilot" }).click();
      await lab.getByRole("button", { name: /^Hosted API/ }).click();
      await expect(feedback).toContainText("Best fit — Hosted API");
      await expect(lab).toContainText("Matched workloads: 4 of 4");

      // Knowledge check: wrong option gives specific feedback, then retry -> correct.
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /Hosted API over a private network link/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "vendor-operated serving service",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Self-managed serving, because the hospital's team operates/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Theme toggle switches data-theme and preserves both lab and quiz state.
      const themeToggle = page.getByRole("button", {
        name: "Switch color theme",
      });
      const expectedNextTheme = theme === "light" ? "dark" : "light";
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        expectedNextTheme,
      );
      await expect(lab).toContainText("Matched workloads: 4 of 4");
      await expect(check.getByRole("status")).toContainText("Correct.");
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // Reset clears all lab selections.
      await lab.getByRole("button", { name: "Reset choices" }).click();
      await expect(lab).toContainText("Matched workloads: 0 of 4");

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
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
