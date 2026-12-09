import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c12-02/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c12-02 privacy and sensitive data`, async ({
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

      await page.goto("/learn/genai-basics/c12-02");

      // Chapter context points to chapter 12.
      await expect(
        page.locator(".lesson-toolbar a[href='/course/chapter-12']").first(),
      ).toBeVisible();
      await expect(page.locator("article > .eyebrow")).toContainText(
        "Responsible AI, Safety and Security / Lesson 12.2",
      );

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(
        page,
        "prompts-not-private",
        /^Where personal data travels/,
      );
      await expectFigure(
        page,
        "collect-and-send",
        /^Minimize before you send:/,
      );
      await expectFigure(
        page,
        "store-and-expose",
        /^How stored copies become exposure/,
      );

      // Interactive PrivacyAuditLab walkthrough.
      const lab = page.getByTestId("privacy-audit-lab");
      const feedback = lab.getByRole("status");

      // Both fieldsets link to the live feedback element via aria-describedby.
      const feedbackId = await feedback.getAttribute("id");
      expect(feedbackId).toBeTruthy();
      const describedByIds = await lab
        .locator("fieldset")
        .evaluateAll((els) =>
          els.map((el) => el.getAttribute("aria-describedby")),
        );
      expect(describedByIds).toEqual([feedbackId, feedbackId]);

      await expect(lab).toContainText("Risks audited: 0 of 5");

      // Card 1: test wrong event type, then keyboard-activate Collect + wrong safeguard, then correct safeguard.
      await lab.getByRole("button", { name: /^Send\b/ }).click();
      await expect(feedback).toContainText("Not Send.");

      const collectBtn = lab.getByRole("button", { name: /^Collect\b/ });
      await collectBtn.focus();
      await page.keyboard.press("Enter");
      await expect(collectBtn).toHaveAttribute("aria-pressed", "true");
      await expect(feedback).toContainText("Event type Collect is right");

      await lab
        .getByRole("button", { name: /Scrub sensitive fields before saving/ })
        .click();
      await expect(feedback).toContainText("that safeguard misses the mark");

      const minimizeBtn = lab.getByRole("button", {
        name: /Minimize inputs and replace identifiers with placeholders/,
      });
      await minimizeBtn.click();
      await expect(minimizeBtn).toHaveAttribute("aria-pressed", "true");
      await expect(feedback).toContainText(
        "Right call. This is a Collect risk",
      );
      await expect(lab).toContainText("Risks audited: 1 of 5");

      // Hovering active tab and active choice buttons preserves WCAG AA contrast (>= 4.5).
      const activeTab = lab.getByRole("button", { name: /1\. Intake form/ });
      await activeTab.hover();
      const tabStyle = await activeTab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(tabStyle.color, tabStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      await minimizeBtn.hover();
      const choiceStyle = await minimizeBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(choiceStyle.color, choiceStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      // Card 2: Send + Block unapproved transfers.
      await lab.getByRole("button", { name: /2\. X-ray chat/ }).click();
      await lab.getByRole("button", { name: /^Send\b/ }).click();
      await lab
        .getByRole("button", {
          name: /Block unapproved transfers and route only to an approved destination/,
        })
        .click();
      await expect(lab).toContainText("Risks audited: 2 of 5");

      // Card 3: Store + Scrub sensitive fields before writing logs.
      await lab.getByRole("button", { name: /3\. Debug logs/ }).click();
      await lab.getByRole("button", { name: /^Store\b/ }).click();
      await lab
        .getByRole("button", {
          name: /Scrub sensitive fields before writing logs and shorten retention/,
        })
        .click();
      await expect(lab).toContainText("Risks audited: 3 of 5");

      // Card 4: Expose + Enforce user permissions before retrieval.
      await lab.getByRole("button", { name: /4\. Shared search/ }).click();
      await lab.getByRole("button", { name: /^Expose\b/ }).click();
      await lab
        .getByRole("button", {
          name: /Enforce user permissions before retrieval/,
        })
        .click();
      await expect(lab).toContainText("Risks audited: 4 of 5");

      // Card 5: Store + Exclude or strip identifiable records before saving.
      await lab.getByRole("button", { name: /5\. Fine-tune copy/ }).click();
      await lab.getByRole("button", { name: /^Store\b/ }).click();
      await lab
        .getByRole("button", {
          name: /Exclude or strip identifiable records before saving the dataset/,
        })
        .click();
      await expect(lab).toContainText("Risks audited: 5 of 5");

      // Knowledge check: wrong option -> specific feedback -> retry -> correct (option index 3).
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /There is no privacy risk because the API provider does not train/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "Excluding prompts from provider training only limits that reuse",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Sensitive data is still over-collected, sent externally, and stored in unredacted logs/,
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
      await expect(lab).toContainText("Risks audited: 5 of 5");
      await expect(check.getByRole("status")).toContainText("Correct.");
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // Reset via keyboard clears all lab selections and returns focus to the first tab.
      const resetBtn = lab.getByRole("button", { name: "Reset audit" });
      await resetBtn.focus();
      await page.keyboard.press("Space");
      await expect(lab).toContainText("Risks audited: 0 of 5");
      await expect(activeTab).toBeFocused();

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
