import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c11-06/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c11-06 tracing, monitoring and drift`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript((t) => {
        if (!localStorage.getItem("genai-theme")) {
          localStorage.setItem("genai-theme", t);
        }
      }, theme);
      const problems: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(m.text());
      });
      page.on("pageerror", (e) => problems.push(e.message));

      await page.goto("/learn/genai-basics/c11-06");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(
        page,
        "why-uptime-misses",
        /^Investigating live AI anomalies:/,
      );
      await expectFigure(page, "request-traces", /^Inside one request trace:/);
      await expectFigure(
        page,
        "live-monitoring-and-drift",
        /^Three ways live traffic drifts:/,
      );

      // Interactive Anomaly Investigator lab.
      const lab = page.locator("section#lab");
      const feedback = lab.locator('[aria-live="polite"]');

      await expect(lab).toContainText("Anomalies diagnosed: 0 of 3");

      // Incident 1: inspect trace, try a wrong diagnosis, then the best-supported diagnosis.
      const traceBtn = lab.getByRole("button", {
        name: /(Inspect|Hide) sampled request trace/,
      });
      await traceBtn.click();
      await expect(traceBtn).toHaveAttribute("aria-expanded", "true");
      await expect(lab.getByTestId("trace-panel")).toContainText(
        "returns-2024.pdf",
      );

      // Hovering expanded trace button keeps readable WCAG AA contrast (>= 4.5).
      await traceBtn.hover();
      const traceStyle = await traceBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(
        contrastRatio(traceStyle.color, traceStyle.bg),
      ).toBeGreaterThanOrEqual(4.5);

      await lab
        .getByRole("button", {
          name: "Model outage in Draft reply",
        })
        .click();
      await expect(feedback).toContainText("Not supported");

      const inc1Correct = lab.getByRole("button", {
        name: "Data drift in retrieved content",
      });
      await inc1Correct.click();
      await expect(inc1Correct).toHaveAttribute("aria-pressed", "true");
      await expect(feedback).toContainText("Best-supported diagnosis");
      await expect(lab).toContainText("Anomalies diagnosed: 1 of 3");

      // Hovering pressed tab and option buttons keeps WCAG AA contrast (>= 4.5).
      const activeTab = lab.getByRole("button", { name: "1. Quality drop" });
      await activeTab.hover();
      const tabStyle = await activeTab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(tabStyle.color, tabStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      await inc1Correct.hover();
      const optStyle = await inc1Correct.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(contrastRatio(optStyle.color, optStyle.bg)).toBeGreaterThanOrEqual(
        4.5,
      );

      // Incident 2: retrieval latency bottleneck (no evidence of drift).
      await lab.getByRole("button", { name: "2. Slow replies" }).click();
      await lab
        .getByRole("button", { name: "Inspect sampled request trace" })
        .click();
      await expect(lab.getByTestId("trace-panel")).toContainText("4.9 s");
      await lab
        .getByRole("button", {
          name: "Retrieval latency bottleneck (no evidence of drift)",
        })
        .click();
      await expect(lab).toContainText("Anomalies diagnosed: 2 of 3");

      // Incident 3: behavior drift from unpinned model alias.
      await lab.getByRole("button", { name: "3. Length warnings" }).click();
      await lab
        .getByRole("button", { name: "Inspect sampled request trace" })
        .click();
      await expect(lab.getByTestId("trace-panel")).toContainText("v06-15");
      await lab
        .getByRole("button", {
          name: "Behavior drift in Draft reply",
        })
        .click();
      await expect(lab).toContainText("Anomalies diagnosed: 3 of 3");

      // Check no horizontal overflow while the trace panel is expanded.
      const expandedOverflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(expandedOverflow).toBeLessThanOrEqual(1);

      // Knowledge check: wrong option gives specific feedback, retry -> correct.
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /Inspect only the failed live replies/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "shows symptoms, not what shifted",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Compare sampled failing and passing traces across baseline and live windows/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Theme toggle switches data-theme and preserves both lab and quiz state.
      const toggledTheme = theme === "light" ? "dark" : "light";
      await page.getByRole("button", { name: "Switch color theme" }).click();
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        toggledTheme,
      );
      await expect(lab).toContainText("Anomalies diagnosed: 3 of 3");
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Reset lab clears state.
      await lab.getByRole("button", { name: "Reset lab" }).click();
      await expect(lab).toContainText("Anomalies diagnosed: 0 of 3");

      // Theme choice persists across reload.
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        toggledTheme,
      );
      await page.getByRole("button", { name: "Switch color theme" }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // No horizontal overflow after reset.
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    });
  }

async function expectFigure(page: Page, sectionId: string, altPattern: RegExp) {
  const img = page.locator(`section#${sectionId} figure img`);
  await expect(img).toHaveCount(1);
  await img.scrollIntoViewIfNeeded();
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
  const m = color.match(/\d+/g);
  if (!m || m.length < 3) return [0, 0, 0];
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}

function relLuminance([r, g, b]: [number, number, number]): number {
  const toLin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relLuminance(parseRgb(fg));
  const l2 = relLuminance(parseRgb(bg));
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}
