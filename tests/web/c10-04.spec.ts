import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c10-04/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c10-04 fine-tuning and adaptation fundamentals`, async ({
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

      await page.goto("/learn/genai-basics/c10-04");

      // Sections render in the exact order declared in meta.json.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All 3 conceptual diagrams load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(
        page,
        "what-changes",
        /^Diagram titled How fine-tuning adapts a model/,
      );
      await expectFigure(
        page,
        "regressions",
        /^Diagram titled A regression on a non-target case/,
      );
      await expectFigure(
        page,
        "two-part-check",
        /^Diagram titled Check before and after by group/,
      );

      // Exercise the interactive before-and-after lab.
      const lab = page.locator("section#lab");
      const feedback = lab.locator('[aria-live="polite"]');

      // Case 1 (target): Routine status -> Improved
      await expect(
        lab.getByRole("button", { name: /1\. Routine status/ }),
      ).toHaveAttribute("aria-pressed", "true");
      await lab.getByRole("button", { name: "Improved" }).click();
      await expect(feedback).toContainText("Matches the case check.");
      await expect(lab).toContainText("1 improved");

      // Hovering active pressed buttons preserves >= 4.5:1 contrast on both case and verdict controls.
      await expectHoverContrast(
        lab.getByRole("button", { name: /1\. Routine status/ }),
      );
      await expectHoverContrast(lab.getByRole("button", { name: "Improved" }));

      // Case 2 (non-target: privacy) -> test wrong verdict first, then Regressed.
      await lab.getByRole("button", { name: /2\. Private address/ }).click();
      await lab.getByRole("button", { name: "Improved" }).click();
      await expect(feedback).toContainText("Not quite.");
      await lab.getByRole("button", { name: "Regressed" }).click();
      await expect(feedback).toContainText("Matches the case check.");

      // Case 5 (non-target: redirect) -> Held steady.
      await lab.getByRole("button", { name: /5\. Redirect parcel/ }).click();
      await lab.getByRole("button", { name: "Held steady" }).click();
      await expect(feedback).toContainText("Matches the case check.");
      await expect(lab).toContainText("1 regressed, 1 held steady");

      // Theme switch must not reset lab state.
      const themeToggle = page.getByRole("button", {
        name: /theme|dark|light/i,
      });
      if ((await themeToggle.count()) > 0) {
        await themeToggle.first().click();
        await expect(lab).toContainText("Cases inspected: 3 of 5");
        await themeToggle.first().click();
      }

      // Reset clears inspection tally and returns to Case 1.
      await lab.getByRole("button", { name: "Reset inspection" }).click();
      await expect(lab).toContainText("Cases inspected: 0 of 5");
      await expect(
        lab.getByRole("button", { name: /1\. Routine status/ }),
      ).toHaveAttribute("aria-pressed", "true");

      // Knowledge check: wrong option shows specific feedback, retry, then correct (index 0).
      const check = page.locator("#check");
      await check
        .getByRole("radio", { name: /Review the adapted model's replies/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "Without the base model's replies",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Compare the base model and the adapted model side by side on the same separate non-target requests/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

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

async function expectHoverContrast(
  locator: ReturnType<Page["locator"]>,
): Promise<void> {
  await locator.hover();
  const { ratio, bgAlpha } = await locator.evaluate((el) => {
    const parseRgba = (css: string) => {
      const m = css.match(/\d+(\.\d+)?/g);
      if (!m || m.length < 3) return [0, 0, 0, 0];
      return [
        Number(m[0]),
        Number(m[1]),
        Number(m[2]),
        m.length >= 4 ? Number(m[3]) : 1,
      ];
    };
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const s = getComputedStyle(el);
    const fg = parseRgba(s.color);
    const bg = parseRgba(s.backgroundColor);
    const l1 = lum(fg);
    const l2 = lum(bg);
    return {
      ratio: (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05),
      bgAlpha: bg[3],
    };
  });
  expect(bgAlpha).toBeGreaterThanOrEqual(0.99);
  expect(ratio).toBeGreaterThanOrEqual(4.5);
}
