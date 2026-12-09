import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c12-08/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c12-08 human oversight, accountability and governance`, async ({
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

      await page.goto("/learn/genai-basics/c12-08");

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
        "shared-responsibility",
        /^Shared AI responsibility:/,
      );
      await expectFigure(
        page,
        "human-oversight",
        /^Two human oversight modes:/,
      );
      await expectFigure(
        page,
        "incidents-and-recourse",
        /^Incident response and recourse flow:/,
      );

      // Interactive GovernanceLab walkthrough.
      const lab = page.getByTestId("governance-lab");
      await expect(lab).toContainText("Decisions assigned: 0 of 8");

      const scenario1Tab = lab.getByRole("button", {
        name: /1\. Dropped form field/,
      });
      await expect(scenario1Tab).toHaveAttribute("aria-pressed", "true");

      // Hovering active scenario tab maintains WCAG AA contrast (>= 4.5).
      await scenario1Tab.hover();
      const tabStyle = await scenario1Tab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(tabStyle.color, tabStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      // Scenario 1: wrong answer first, then correct answer on Q1 and Q2.
      const s1q1 = lab.getByRole("group", {
        name: /1\. Immediate containment:/,
      });
      await s1q1
        .getByRole("button", { name: /Model Supplier \(ApexML\)/ })
        .click();
      await expect(lab).toContainText(
        "cannot pause Pinecrest's clinic workflow",
      );

      const s1q1Correct = s1q1.getByRole("button", {
        name: /Operations Lead \(Pinecrest\)/,
      });
      await s1q1Correct.click();
      await expect(s1q1Correct).toHaveAttribute("aria-pressed", "true");
      await expect(lab).toContainText("Decisions assigned: 1 of 8");

      // Hovering active option button maintains WCAG AA contrast (>= 4.5).
      await s1q1Correct.hover();
      const optStyle = await s1q1Correct.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(optStyle.color, optStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      const s1q2 = lab.getByRole("group", { name: /2\. Root-cause repair:/ });
      await s1q2
        .getByRole("button", { name: /Integration Engineering \(Pinecrest\)/ })
        .click();
      await expect(lab).toContainText("Decisions assigned: 2 of 8");

      // Switch to Scenario 2 and answer both prompts.
      const scenario2Tab = lab.getByRole("button", {
        name: /2\. Vendor model update/,
      });
      await scenario2Tab.click();
      await expect(scenario2Tab).toHaveAttribute("aria-pressed", "true");

      await lab
        .getByRole("group", { name: /1\. Containment and user recourse:/ })
        .getByRole("button", {
          name: /Operations Lead & Clinical Review Lead \(Pinecrest\)/,
        })
        .click();
      await lab
        .getByRole("group", { name: /2\. Model repair:/ })
        .getByRole("button", { name: /Model Supplier \(ApexML\)/ })
        .click();
      await expect(lab).toContainText("Decisions assigned: 4 of 8");

      // Knowledge check: wrong answer -> specific feedback -> retry -> correct answer.
      const check = page.locator("section#check");
      await check
        .getByRole("radio", { name: /ApexML, because its hosted model/ })
        .check();
      await check.getByRole("button", { name: /Check answer/ }).click();
      await expect(check).toContainText("does not decide patient coverage");

      await check.getByRole("button", { name: /Try again/ }).click();
      await check
        .getByRole("radio", {
          name: /Pinecrest Health's authorized clinical/,
        })
        .check();
      await check.getByRole("button", { name: /Check answer/ }).click();
      await expect(check).toContainText("✓ Correct.");

      // Switching theme preserves lab and quiz state.
      const themeToggle = page.getByRole("button", {
        name: /Switch to (dark|light) theme/i,
      });
      if ((await themeToggle.count()) > 0) {
        await themeToggle.click();
        await expect(lab).toContainText("Decisions assigned: 4 of 8");
        await expect(check).toContainText("✓ Correct.");
        await themeToggle.click();
      }

      // Reset lab clears assigned decisions and returns to Scenario 1.
      await lab.getByRole("button", { name: "Reset lab" }).click();
      await expect(lab).toContainText("Decisions assigned: 0 of 8");
      await expect(scenario1Tab).toHaveAttribute("aria-pressed", "true");

      // Bounded horizontal overflow.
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
  const alt = await img.getAttribute("alt");
  expect(alt ?? "").toMatch(altPattern);
  expect((alt ?? "").length).toBeGreaterThan(40);
  await expect
    .poll(async () =>
      img.evaluate((el) => {
        const image = el as HTMLImageElement;
        return image.complete && image.naturalWidth > 0;
      }),
    )
    .toBe(true);
}

function parseRgb(rgb: string): [number, number, number] {
  const m = rgb.match(/\d+(\.\d+)?/g);
  if (!m || m.length < 3) return [0, 0, 0];
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}

function luminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = luminance(parseRgb(fg));
  const l2 = luminance(parseRgb(bg));
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}
