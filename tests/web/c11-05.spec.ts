import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c11-05/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c11-05 reliability, rate limits and graceful fallbacks`, async ({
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

      await page.goto("/learn/genai-basics/c11-05");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // Chapter context links to Chapter 11.
      await expect(page.locator("article .eyebrow").first()).toContainText(
        "Operating AI Systems / Lesson 11.5",
      );

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(page, "why-calls-fail", /^Timeouts cut stuck waits:/);
      await expectFigure(
        page,
        "bounded-retries",
        /^Retry only transient errors:/,
      );
      await expectFigure(
        page,
        "layered-fallbacks",
        /^Step down the fallback ladder:/,
      );

      // Interactive Reliability & Fallback lab.
      const lab = page.locator("section#lab");
      const trace = lab.locator('[aria-live="polite"]');

      // Default state: Brief 429 burst + None timeout + Immediate unlimited -> Retry storm.
      await expect(trace).toContainText("Retry storm");

      // Switch to Bounded + backoff & jitter -> Patron helped at 2.3s.
      const boundedRetryBtn = lab.getByRole("button", {
        name: /Bounded \+ backoff & jitter/,
      });
      await boundedRetryBtn.click();
      await expect(boundedRetryBtn).toHaveAttribute("aria-pressed", "true");
      await expect(trace).toContainText("Patron helped");
      await expect(trace).toContainText("2.3s");

      // Hovering active pressed buttons keeps WCAG AA contrast (>= 4.5).
      await boundedRetryBtn.hover();
      const retryStyle = await boundedRetryBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(retryStyle.color, retryStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      // Scenario 2: Hung primary model with None timeout -> Stuck / Hung.
      const hungBtn = lab.getByRole("button", {
        name: "2. Hung primary model",
      });
      await hungBtn.click();
      await expect(trace).toContainText("Stuck / Hung");

      // Enable Bounded timeout + Fallback model -> Degraded but helped at 8.8s.
      await lab
        .getByRole("button", { name: /Bounded \(3s \/ attempt, 10s budget\)/ })
        .click();
      await expect(trace).toContainText("Dead end");
      await lab.getByRole("button", { name: "Fallback model only" }).click();
      await expect(trace).toContainText("Degraded but helped");
      await expect(trace).toContainText("8.8s");

      // Scenario 3: Primary overloaded (503/529) -> Fallback model succeeds at 6.3s.
      await lab
        .getByRole("button", { name: "3. Primary overloaded (503/529)" })
        .click();
      await expect(trace).toContainText("Degraded but helped");
      await expect(trace).toContainText("6.3s");

      // Scenario 4: Shared spend cap -> Fallback model only hits Dead end; Full ladder succeeds via Non-AI catalog search.
      await lab
        .getByRole("button", { name: "4. Shared spend cap (429)" })
        .click();
      await expect(trace).toContainText("Dead end");
      await lab
        .getByRole("button", {
          name: "Fallback model → Non-AI catalog search",
        })
        .click();
      await expect(trace).toContainText("Degraded but helped");
      await expect(trace).toContainText("Non-AI fallback");

      // Theme toggle preserves lab state (still on Scenario 4 + Full ladder).
      const themeBtn = page.getByRole("button", { name: /theme/i });
      if ((await themeBtn.count()) > 0) {
        await themeBtn.first().click();
        await expect(trace).toContainText("Degraded but helped");
        await expect(trace).toContainText("Non-AI fallback");
        await themeBtn.first().click();
      }

      // Reset defaults restores Scenario 1 + Retry storm.
      await lab.getByRole("button", { name: "Reset defaults" }).click();
      await expect(trace).toContainText("Retry storm");

      // Knowledge check: wrong option gives specific feedback, retry -> correct.
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /Retry up to five times with exponential backoff/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "helps short rate-limit bursts, not a billing spend cap",
      );

      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Stop retrying the non-retryable error immediately/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("✓ Correct.");

      // No horizontal overflow at this viewport width.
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
  const alt = await img.getAttribute("alt");
  expect(alt).toBeTruthy();
  expect(alt!.length).toBeGreaterThan(40);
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
  if (!match) throw new Error(`Unexpected RGB color: ${color}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  const [bright, dark] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (bright + 0.05) / (dark + 0.05);
}
