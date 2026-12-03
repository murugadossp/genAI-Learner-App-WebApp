import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c6-10/meta.json";

const screenshotDir = process.env.C6_10_SHOTS_DIR ?? "/tmp/c6-10-shots";
mkdirSync(screenshotDir, { recursive: true });

function parseRgb(color: string): [number, number, number] {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) {
    throw new Error(`Could not parse RGB color: ${color}`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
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
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const EXPECTED_IMAGES = [
  {
    section: "linear-baseline",
    alt: "Logistic baseline: Clean table columns to one risk score. Table columns Distance, Stops, and Rain flow left to right to Weighted sum with Weights + bias, then to Convert to risk showing Late-arrival risk. Analogy: Adding grocery items at fixed unit prices. Key takeaways: Fast CPU run and clear column weights; Sets a fast reference score; May miss curved column rules.",
  },
  {
    section: "tree-ensembles",
    alt: "Tree-based ensemble: Many yes-or-no splits combined on tables. Mixed table with Numbers + tags flows left to right to Split rules across Tree 1, Tree 2, and Tree 3, then merges into Combine tree outputs for Strong tabular fit. Analogy: Combining several specialist checklists together. Key takeaways: Captures sharp threshold rules; Often leads on medium mixed tables; Less suited to raw pixel layout.",
  },
  {
    section: "neural-networks",
    alt: "Neural network: Stacked layers learn patterns from raw photos. Raw box photo with Grid of pixels flows left to right through Hidden layers from Edges to dents to Damage prediction showing Learns visual features. Analogy: Spotting a dent directly by looking at a box. Key takeaways: Reads raw grids without hand-built columns; Often needs more data and training compute; Not automatic winner on small tables.",
  },
] as const;

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c6-10 layout, images, section order, and contrast`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (value) => localStorage.setItem("genai-theme", value),
        theme,
      );
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));

      await page.goto("/learn/genai-basics/c6-10");

      const ids = await page
        .locator("article section[id]")
        .evaluateAll((elements) => elements.map((element) => element.id));
      expect(ids).toEqual(meta.sections.map((section) => section.id));

      const headings = await page
        .locator("article section[id] h2")
        .evaluateAll((elements) =>
          elements.map((element) => element.textContent?.trim() ?? ""),
        );
      expect(headings).toEqual(meta.sections.map((section) => section.title));

      await expect(page.locator(".lesson-toolbar a").first()).toHaveAttribute(
        "href",
        "/course/chapter-6",
      );
      await expect(
        page.getByText("Neural Networks and Deep Learning / Lesson 10"),
      ).toBeVisible();

      for (const item of EXPECTED_IMAGES) {
        const img = page.locator(`#${item.section} figure img`);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toHaveAttribute("alt", item.alt);
        expect((await img.getAttribute("alt"))?.length).toBeGreaterThan(40);
        await expect
          .poll(() =>
            img.evaluate(
              (image: HTMLImageElement) =>
                image.complete && image.naturalWidth > 0,
            ),
          )
          .toBe(true);
      }

      const lab = page.getByTestId("model-chooser-lab");
      const activeCaseTab = lab
        .getByRole("group", { name: "Select a scenario case" })
        .getByRole("button", { name: /Case 1/ });
      await expect(activeCaseTab).toHaveAttribute("aria-pressed", "true");
      await activeCaseTab.hover();
      const hoverColors = await activeCaseTab.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { fg: cs.color, bg: cs.backgroundColor };
      });
      expect(
        contrastRatio(hoverColors.fg, hoverColors.bg),
      ).toBeGreaterThanOrEqual(4.5);

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 2,
        ),
      ).toBe(true);

      const tables = page.locator("#compare-and-measure table");
      const tableCount = await tables.count();
      expect(tableCount).toBe(2);
      for (let i = 0; i < tableCount; i++) {
        const table = tables.nth(i);
        expect(
          await table.evaluate(
            (el) => el.scrollWidth <= el.parentElement!.clientWidth + 2,
          ),
        ).toBe(true);
        expect(await table.locator('tbody th[scope="row"]').count()).toBe(3);
      }

      const winnerBadges = page.locator(
        "#compare-and-measure table tbody td span",
      );
      const badgeCount = await winnerBadges.count();
      expect(badgeCount).toBe(3);
      for (let i = 0; i < badgeCount; i++) {
        const badgeColors = await winnerBadges.nth(i).evaluate((el) => {
          const cs = getComputedStyle(el);
          return { fg: cs.color, bg: cs.backgroundColor };
        });
        expect(
          contrastRatio(badgeColors.fg, badgeColors.bg),
        ).toBeGreaterThanOrEqual(4.5);
      }

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: join(screenshotDir, `c6-10-${width}-${theme}.png`),
        fullPage: true,
      });
      expect(errors).toEqual([]);
    });
  }
}

test("c6-10 lab interactions, active hover contrast in light & dark, practice aria-describedby, theme persistence, and quiz flow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-10");

  const lab = page.getByTestId("model-chooser-lab");
  const caseTabs = lab.getByRole("group", { name: "Select a scenario case" });
  const feedback = lab.getByTestId("lab-feedback");

  // Case 1: Clinic -> wrong then right, check light hover contrast on active choice
  await lab.getByRole("button", { name: /Tree-based ensemble/ }).click();
  await expect(feedback).toContainText("Check the clues.");
  await lab
    .getByRole("button", { name: /Linear \/ logistic baseline/ })
    .click();
  await expect(feedback).toContainText("Best fit.");
  await expect(lab).toContainText("1 of 5 cases matched");

  const activeChoice = lab.getByRole("button", {
    name: /Linear \/ logistic baseline/,
  });
  await expect(activeChoice).toHaveAttribute("aria-pressed", "true");
  await activeChoice.hover();
  const lightHover = await activeChoice.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fg: cs.color, bg: cs.backgroundColor };
  });
  expect(contrastRatio(lightHover.fg, lightHover.bg)).toBeGreaterThanOrEqual(
    4.5,
  );

  // Switch theme to dark and verify lab state persists + dark hover contrast passes
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(lab).toContainText("1 of 5 cases matched");
  await activeChoice.hover();
  const darkHover = await activeChoice.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fg: cs.color, bg: cs.backgroundColor };
  });
  expect(contrastRatio(darkHover.fg, darkHover.bg)).toBeGreaterThanOrEqual(4.5);

  // Case 2 -> Tree-based ensemble
  await caseTabs.getByRole("button", { name: /Case 2/ }).click();
  await lab.getByRole("button", { name: /Neural network/ }).click();
  await expect(feedback).toContainText("Check the clues.");
  await lab.getByRole("button", { name: /Tree-based ensemble/ }).click();
  await expect(feedback).toContainText("Best fit.");

  // Case 3 -> Neural network
  await caseTabs.getByRole("button", { name: /Case 3/ }).click();
  await lab.getByRole("button", { name: /Neural network/ }).click();
  await expect(feedback).toContainText("Best fit.");

  // Case 4 -> Tree-based ensemble (Fraud F1)
  await caseTabs.getByRole("button", { name: /Case 4/ }).click();
  await lab.getByRole("button", { name: /Tree-based ensemble/ }).click();
  await expect(feedback).toContainText("0.86");

  // Case 5 -> Neural network (Smart-meter smooth curve)
  await caseTabs.getByRole("button", { name: /Case 5/ }).click();
  await lab.getByRole("button", { name: /Tree-based ensemble/ }).click();
  await expect(feedback).toContainText("Check the clues.");
  await lab.getByRole("button", { name: /Neural network/ }).click();
  await expect(feedback).toContainText("19 kW");
  await expect(lab).toContainText("5 of 5 cases matched");

  // Reset lab
  await lab.getByRole("button", { name: "Reset lab" }).click();
  await expect(lab).toContainText("0 of 5 cases matched");
  await expect(
    caseTabs.getByRole("button", { name: /Case 1/ }),
  ).toHaveAttribute("aria-pressed", "true");

  // Practice items with aria-describedby (wrong + right + active hover contrast in light & dark)
  const practice = page.getByTestId("model-practice");
  const groups = practice.locator("fieldset");
  expect(await groups.count()).toBe(3);

  const q1Fieldset = groups.nth(0);
  const q1DescId = await q1Fieldset.getAttribute("aria-describedby");
  expect(q1DescId).toBeTruthy();
  await q1Fieldset.getByRole("button", { name: /Skip straight/ }).click();
  await expect(page.locator(`#${q1DescId}`)).toContainText("Not quite.");
  const q1CorrectBtn = q1Fieldset.getByRole("button", {
    name: /Train a fast linear baseline/,
  });
  await q1CorrectBtn.click();
  await expect(page.locator(`#${q1DescId}`)).toContainText("Correct.");
  await expect(q1CorrectBtn).toHaveAttribute("aria-pressed", "true");
  await q1CorrectBtn.hover();
  const practiceHoverDark = await q1CorrectBtn.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fg: cs.color, bg: cs.backgroundColor };
  });
  expect(
    contrastRatio(practiceHoverDark.fg, practiceHoverDark.bg),
  ).toBeGreaterThanOrEqual(4.5);

  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await q1CorrectBtn.hover();
  const practiceHoverLight = await q1CorrectBtn.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fg: cs.color, bg: cs.backgroundColor };
  });
  expect(
    contrastRatio(practiceHoverLight.fg, practiceHoverLight.bg),
  ).toBeGreaterThanOrEqual(4.5);

  const q2Fieldset = groups.nth(1);
  const q2DescId = await q2Fieldset.getAttribute("aria-describedby");
  await q2Fieldset.getByRole("button", { name: /Logistic regression/ }).click();
  await expect(page.locator(`#${q2DescId}`)).toContainText("Not quite.");
  await q2Fieldset
    .getByRole("button", { name: /Gradient-boosted trees/ })
    .click();
  await expect(page.locator(`#${q2DescId}`)).toContainText("86%");

  const q3Fieldset = groups.nth(2);
  const q3DescId = await q3Fieldset.getAttribute("aria-describedby");
  await q3Fieldset
    .getByRole("button", { name: /The tree ensemble on color averages/ })
    .click();
  await expect(page.locator(`#${q3DescId}`)).toContainText("Not quite.");
  await q3Fieldset
    .getByRole("button", { name: /The vision neural network on raw pixels/ })
    .click();
  await expect(page.locator(`#${q3DescId}`)).toContainText("94%");

  // Knowledge check: wrong feedback, retry, focus, correct answer
  const checkSection = page.locator("#check");
  const checkFieldset = checkSection.locator("fieldset");
  const checkFeedbackId = await checkFieldset.getAttribute("aria-describedby");
  expect(checkFeedbackId).toBeTruthy();

  await checkSection
    .getByRole("radio", {
      name: /Pick the dense neural network because multi-layer/,
    })
    .check();
  await checkSection.getByRole("button", { name: /Check answer/ }).click();
  await expect(page.locator(`#${checkFeedbackId}`)).toContainText("Not quite.");

  await checkSection.getByRole("button", { name: "Try again" }).click();
  await expect(checkSection.getByRole("radio").first()).toBeFocused();

  await checkSection
    .getByRole("radio", { name: /Pick the gradient-boosted tree ensemble/ })
    .check();
  await checkSection.getByRole("button", { name: /Check answer/ }).click();
  await expect(page.locator(`#${checkFeedbackId}`)).toContainText("Correct.");
});
