import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c12-05/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c12-05 misinformation and synthetic media`, async ({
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

      await page.goto("/learn/genai-basics/c12-05");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(
        page,
        "why-claims-mislead",
        /^Why pattern-based detectors err:/,
      );
      await expectFigure(
        page,
        "provenance-and-context",
        /^Provenance tracks history, not truth:/,
      );
      await expectFigure(
        page,
        "evidence-path",
        /^Follow the evidence path outside the post:/,
      );

      // Interactive ClaimInspectorLab walkthrough.
      const lab = page.locator("section#lab");
      const feedback = lab.locator('[role="status"]');

      await expect(lab).toContainText("Cases solved: 0 of 4");

      // Case 1: Bridge closure -> inspect all 3 layers, try wrong verdict, then Contradicted.
      await lab.getByRole("button", { name: /1\. Pattern detector/ }).click();
      await expect(lab).toContainText("14% AI (low signal)");
      await lab.getByRole("button", { name: /2\. Provenance check/ }).click();
      await expect(lab).toContainText("missing provenance proves neither");
      await lab.getByRole("button", { name: /3\. Outside evidence/ }).click();
      await expect(lab).toContainText("2019 flood in another city");

      await lab.getByRole("button", { name: /^Supported/ }).click();
      await expect(feedback).toContainText("Not supported");

      const contradictedBtn = lab.getByRole("button", {
        name: /^Contradicted/,
      });
      await contradictedBtn.click();
      await expect(contradictedBtn).toHaveAttribute("aria-pressed", "true");
      await expect(feedback).toContainText(
        "Right call — contradicted by outside evidence",
      );
      await expect(lab).toContainText("Cases solved: 1 of 4");

      // Hovering active tab, active check button, and active verdict button keeps WCAG AA contrast (>= 4.5).
      const activeTab = lab.getByRole("button", { name: /1\. Bridge closure/ });
      await assertHoverContrast(activeTab);
      const activeCheck = lab.getByRole("button", {
        name: /3\. Outside evidence/,
      });
      await assertHoverContrast(activeCheck);
      await assertHoverContrast(contradictedBtn);

      // Case 2: Storm delay -> inspect outside evidence -> Supported.
      await lab.getByRole("button", { name: /2\. Storm delay/ }).click();
      await lab.getByRole("button", { name: /1\. Pattern detector/ }).click();
      await expect(lab).toContainText("82% AI (high signal)");
      await lab.getByRole("button", { name: /3\. Outside evidence/ }).click();
      await expect(lab).toContainText("human dispatcher");
      await lab.getByRole("button", { name: /^Supported/ }).click();
      await expect(feedback).toContainText("detector false positive");
      await expect(lab).toContainText("Cases solved: 2 of 4");

      // Case 3: Free-pass video -> inspect provenance & outside evidence -> Contradicted.
      await lab.getByRole("button", { name: /3\. Free-pass video/ }).click();
      await lab.getByRole("button", { name: /2\. Provenance check/ }).click();
      await expect(lab).toContainText("validated Content Credential");
      await lab.getByRole("button", { name: /3\. Outside evidence/ }).click();
      await lab.getByRole("button", { name: /^Contradicted/ }).click();
      await expect(feedback).toContainText("contradicted by official denial");
      await expect(lab).toContainText("Cases solved: 3 of 4");

      // Case 4: Sinkhole photo -> inspect outside evidence -> Unverified.
      await lab.getByRole("button", { name: /4\. Sinkhole photo/ }).click();
      await lab.getByRole("button", { name: /3\. Outside evidence/ }).click();
      await lab.getByRole("button", { name: /^Unverified/ }).click();
      await expect(feedback).toContainText("pause before sharing");
      await expect(lab).toContainText("Cases solved: 4 of 4");

      // Knowledge check: wrong option -> specific feedback -> retry -> correct (index 2).
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /Dismiss it as AI-generated immediately/,
        })
        .check();
      await check.getByRole("button", { name: /Check answer/ }).click();
      await expect(check.locator('[role="status"]')).toContainText(
        "routinely strip metadata",
      );

      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Leave the post to check the ferry operator's official alerts/,
        })
        .check();
      await check.getByRole("button", { name: /Check answer/ }).click();
      await expect(check.locator('[role="status"]')).toContainText(
        "✓ Correct.",
      );

      // Theme toggle preserves lab progress and quiz feedback.
      await page.getByRole("button", { name: /theme/i }).click();
      await expect(lab).toContainText("Cases solved: 4 of 4");
      await expect(check.locator('[role="status"]')).toContainText(
        "✓ Correct.",
      );

      // Reset lab clears solved count.
      await lab.getByRole("button", { name: "Reset lab" }).click();
      await expect(lab).toContainText("Cases solved: 0 of 4");

      // No horizontal overflow and no console/page errors.
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    });
  }

async function expectFigure(page: Page, sectionId: string, pattern: RegExp) {
  const img = page.locator(`section#${sectionId} figure img`);
  await img.scrollIntoViewIfNeeded();
  const alt = await img.getAttribute("alt");
  expect(alt).toBeTruthy();
  expect(alt!.length).toBeGreaterThan(40);
  expect(alt!).toMatch(pattern);
  await expect
    .poll(async () =>
      img.evaluate(
        (el) =>
          (el as HTMLImageElement).complete &&
          (el as HTMLImageElement).naturalWidth > 0,
      ),
    )
    .toBe(true);
}

async function assertHoverContrast(locator: ReturnType<Page["locator"]>) {
  await locator.hover();
  const style = await locator.evaluate((el) => {
    const s = getComputedStyle(el);
    return { bg: s.backgroundColor, color: s.color };
  });
  expect(contrastRatio(style.color, style.bg)).toBeGreaterThanOrEqual(4.5);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

function parseRgb(color: string): [number, number, number] {
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) throw new Error(`Cannot parse color: ${color}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const ch = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
