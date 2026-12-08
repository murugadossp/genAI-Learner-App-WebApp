import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c11-07/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c11-07 feedback and improvement loops`, async ({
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

      await page.goto("/learn/genai-basics/c11-07");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(page, "why-thumbs-fail", /^Improvement loop:/);
      await expectFigure(
        page,
        "explicit-vs-implicit",
        /^Explicit vs\. implicit feedback:/,
      );
      await expectFigure(page, "failures-to-tests", /^From failure to test:/);

      // Interactive Feedback Triage Lab.
      const lab = page.locator("section#lab");
      await expect(lab).toContainText("Cases triaged: 0 of 4");
      await expect(lab).toContainText("Tests queued: 0 of 2");

      // Verdict group links to its aria-live="polite" feedback region via aria-describedby.
      const verdictGroup = lab.getByRole("group", {
        name: "Triage verdict options",
      });
      const verdictFeedbackId =
        await verdictGroup.getAttribute("aria-describedby");
      expect(verdictFeedbackId).toBeTruthy();
      await expect(lab.locator(`[id="${verdictFeedbackId}"]`)).toHaveAttribute(
        "aria-live",
        "polite",
      );

      // Case 1: Explicit thumbs-down -> try wrong verdict first, then Requirement met.
      await lab.getByRole("button", { name: /^Validated failure/ }).click();
      await expect(lab).toContainText("Re-check the trace");

      const reqMetBtn = lab.getByRole("button", { name: /^Requirement met/ });
      await reqMetBtn.click();
      await expect(reqMetBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab).toContainText("Matches trace evidence");
      await expect(lab).toContainText("Cases triaged: 1 of 4");

      // Hovering a pressed tab button keeps readable WCAG AA contrast (>= 4.5).
      const activeTab = lab.getByRole("button", {
        name: /1\. Late-fee rating/,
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
      await reqMetBtn.hover();
      const optStyle = await reqMetBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(optStyle.color, optStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      // Case 2: Explicit late-fee dispute -> Validated failure + checkable test rule.
      await lab.getByRole("button", { name: /2\. Late-fee dispute/ }).click();
      await lab.getByRole("button", { name: /^Validated failure/ }).click();
      await expect(lab).toContainText("Cases triaged: 2 of 4");
      await lab
        .getByRole("button", { name: /Give accurate and helpful answers/ })
        .click();
      await expect(lab).toContainText("Needs a clearer rule");
      await lab
        .getByRole("button", { name: /Must state the current \$5 fee/ })
        .click();
      await expect(lab).toContainText("Tests queued: 1 of 2");

      // Case 3: Implicit dock-light retry -> Validated failure + checkable test rule.
      await lab.getByRole("button", { name: /3\. Dock-light retry/ }).click();
      await lab.getByRole("button", { name: /^Validated failure/ }).click();
      await expect(lab).toContainText("Cases triaged: 3 of 4");
      await lab
        .getByRole("button", {
          name: /Must identify a dock fault and advise trying another dock/,
        })
        .click();
      await expect(lab).toContainText("Tests queued: 2 of 2");

      // Check overflow while Step B options and populated queue are visible.
      const populatedOverflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(populatedOverflow).toBeLessThanOrEqual(2);

      // Case 4: Implicit promo-code exit -> Insufficient evidence.
      await lab.getByRole("button", { name: /4\. Promo-code exit/ }).click();
      await lab.getByRole("button", { name: /^Insufficient evidence/ }).click();
      await expect(lab).toContainText("Cases triaged: 4 of 4");

      // Knowledge check: wrong option gives specific feedback, then retry -> correct.
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /Dismiss the retries because thumbs-down counts stayed low/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "Explicit ratings can be sparse",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Inspect a sample of those retry traces against expected behavior/,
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
      await expect(lab).toContainText("Cases triaged: 4 of 4");
      await expect(lab).toContainText("Tests queued: 2 of 2");
      await expect(check.getByRole("status")).toContainText("Correct.");
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // Reset clears all lab selections.
      await lab.getByRole("button", { name: "Reset lab" }).click();
      await expect(lab).toContainText("Cases triaged: 0 of 4");
      await expect(lab).toContainText("Tests queued: 0 of 2");

      // No horizontal overflow at this viewport width.
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(2);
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

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  const [bright, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (bright + 0.05) / (dark + 0.05);
}

function parseRgb(color: string): [number, number, number] {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) throw new Error(`Unexpected color: ${color}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const linear = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
