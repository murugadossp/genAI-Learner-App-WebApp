import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c12-06/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c12-06 explainability and transparency`, async ({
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

      await page.goto("/learn/genai-basics/c12-06");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(
        page,
        "two-questions",
        /^Explainability vs\. Transparency:/,
      );
      await expectFigure(
        page,
        "fluent-vs-faithful",
        /^A Stated Reason and Two Probes:/,
      );
      await expectFigure(
        page,
        "system-documentation",
        /^Model Card vs\. System Card:/,
      );

      // Interactive ExplainabilityLab walkthrough.
      const lab = page.locator("section#lab");
      const feedback = lab.getByRole("status");

      await expect(lab).toContainText("Cases solved: 0 of 4");

      // Case 1 (Maya): keyboard focus + Enter on probe button -> Still Decline, then pet edit -> Approve.
      const jobBtn = lab.getByRole("button", { name: "Edit job -> 5 years" });
      await jobBtn.focus();
      await expect(jobBtn).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(lab).toContainText("Unchanged from baseline Decline");
      await expect(lab).toContainText("6-month gap");

      // Decline badge maintains WCAG AA contrast (>= 4.5).
      const badge = lab.getByTestId("decision-badge");
      const declineStyle = await badge.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(declineStyle.color, declineStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      const petBtn = lab.getByRole("button", { name: "Edit pet -> No pets" });
      await petBtn.click();
      await expect(petBtn).toHaveAttribute("aria-pressed", "true");
      await expect(lab).toContainText("Changed from baseline Decline");

      // Approve badge maintains WCAG AA contrast (>= 4.5).
      const approveStyle = await badge.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(approveStyle.color, approveStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      // Wrong choice then correct choice on Case 1.
      await lab
        .getByRole("button", {
          name: /proves the pet note is the only factor/,
        })
        .click();
      await expect(feedback).toContainText("Too strong.");

      const mayaCorrect = lab.getByRole("button", {
        name: /stated reason alone does not account/,
      });
      await mayaCorrect.click();
      await expect(mayaCorrect).toHaveAttribute("aria-pressed", "true");
      await expect(feedback).toContainText("Correct.");
      await expect(lab).toContainText("Cases solved: 1 of 4");

      // Hovering active tab, probe, and choice buttons keeps WCAG AA contrast (>= 4.5).
      const activeTab = lab.getByRole("button", { name: /1\. Maya/ });
      await activeTab.hover();
      const tabStyle = await activeTab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(tabStyle.color, tabStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      await petBtn.hover();
      const probeStyle = await petBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(probeStyle.color, probeStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      await mayaCorrect.hover();
      const choiceStyle = await mayaCorrect.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(choiceStyle.color, choiceStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      // Case 2 (Jordan): verify Review badge contrast, probe pay stub -> Approve, select consistent conclusion.
      await lab.getByRole("button", { name: /2\. Jordan/ }).click();
      const reviewStyle = await badge.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(reviewStyle.color, reviewStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);
      await lab
        .getByRole("button", { name: "Edit pay stub -> Attached" })
        .click();
      await expect(lab).toContainText("Changed from baseline Review");
      await lab
        .getByRole("button", {
          name: /consistent with the stated reason in this test/,
        })
        .click();
      await expect(lab).toContainText("Cases solved: 2 of 4");

      // Case 3 (Priya): probe lease term -> still Review, select inconclusive conclusion.
      await lab.getByRole("button", { name: /3\. Priya/ }).click();
      await lab
        .getByRole("button", { name: "Edit lease -> 12 months" })
        .click();
      await expect(lab).toContainText("Unchanged from baseline Review");
      await lab
        .getByRole("button", {
          name: /inconclusive on their own/,
        })
        .click();
      await expect(lab).toContainText("Cases solved: 3 of 4");

      // Case 4 (Audit question): compare excerpts, select System Card excerpt.
      await lab.getByRole("button", { name: /4\. Audit question/ }).click();
      await expect(lab).toContainText("Model Card excerpt");
      await expect(lab).toContainText("System Card excerpt");
      await lab
        .getByRole("button", { name: "Read the System Card excerpt." })
        .click();
      await expect(lab).toContainText("Cases solved: 4 of 4");

      // Knowledge check: wrong option -> specific feedback -> retry -> correct.
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /first written reason is faithful because a 6-month rental gap/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "plausibility, not faithfulness",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Removing the rental gap was not enough to change Decline/,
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
      await expect(lab).toContainText("Cases solved: 4 of 4");
      await expect(check.getByRole("status")).toContainText("Correct.");
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // Reset clears all lab progress.
      await lab.getByRole("button", { name: "Reset lab" }).click();
      await expect(lab).toContainText("Cases solved: 0 of 4");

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
  const alt = (await img.getAttribute("alt")) ?? "";
  expect(alt.length).toBeGreaterThan(40);
  expect(alt).toMatch(altPattern);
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
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) throw new Error(`Unexpected color format: ${color}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
