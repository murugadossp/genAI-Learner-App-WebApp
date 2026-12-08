import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c11-01/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c11-01 cost, latency and quality trade-offs`, async ({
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

      await page.goto("/learn/genai-basics/c11-01");

      // Sections render in exact meta.json order.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All three concept figures load with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(3);
      await expectFigure(
        page,
        "three-way-tradeoff",
        /^Balancing AI trade-offs:/,
      );
      await expectFigure(
        page,
        "streaming-vs-total",
        /^Streaming vs total latency/,
      );
      await expectFigure(
        page,
        "cost-per-success",
        /^Price per call vs cost per success:/,
      );

      // Interactive Trade-off Simulator lab.
      const lab = page.locator("section#lab");
      const status = lab.getByRole("status");

      // Default: Live order-status chat + Budget-Small + Streaming OFF -> fails quality.
      await expect(status).toContainText("Misses 1 of 3 workload targets");

      // Switch to Balanced-Mid (Streaming OFF) -> fails speed (2.5s > 1.0s).
      const midBtn = lab.getByRole("button", { name: /Balanced-Mid/ });
      await midBtn.click();
      await expect(midBtn).toHaveAttribute("aria-pressed", "true");
      await expect(status).toContainText("Misses 1 of 3 workload targets");

      // Turn Streaming ON -> passes all 3 targets on Live chat (0.6s).
      const streamOnBtn = lab.getByRole("button", { name: "Streaming ON" });
      await streamOnBtn.click();
      await expect(streamOnBtn).toHaveAttribute("aria-pressed", "true");
      await expect(status).toContainText("Meets all three workload targets");

      // Hovering active pressed buttons keeps WCAG AA contrast (>= 4.5).
      for (const activeBtn of [midBtn, streamOnBtn]) {
        await activeBtn.hover();
        const style = await activeBtn.evaluate((el) => {
          const s = getComputedStyle(el);
          return { bg: s.backgroundColor, color: s.color };
        });
        expect(contrastRatio(style.color, style.bg)).toBeGreaterThanOrEqual(
          4.5,
        );
      }

      // Pass/fail metric badges meet WCAG AA contrast (>= 4.5) in both themes.
      const badges = lab.locator("[data-status] > span[data-status]");
      const badgeCount = await badges.count();
      expect(badgeCount).toBe(3);
      for (let i = 0; i < badgeCount; i++) {
        const badgeStyle = await badges.nth(i).evaluate((el) => {
          const s = getComputedStyle(el);
          return { bg: s.backgroundColor, color: s.color };
        });
        expect(
          contrastRatio(badgeStyle.color, badgeStyle.bg),
        ).toBeGreaterThanOrEqual(4.5);
      }

      // Switch to Refund ticket extraction -> Balanced-Mid fails 85% bar; Frontier-Large passes.
      await lab
        .getByRole("button", { name: "Refund ticket extraction" })
        .click();
      await expect(status).toContainText("Misses 1 of 3 workload targets");
      await lab.getByRole("button", { name: /Frontier-Large/ }).click();
      await expect(status).toContainText("Meets all three workload targets");
      // Toggling Streaming OFF still passes and keeps total wait 6.0s.
      await lab.getByRole("button", { name: "Streaming OFF" }).click();
      await expect(status).toContainText("Meets all three workload targets");
      await expect(lab).toContainText("6.0s");

      // Switch to Simple FAQ tagger -> Budget-Small passes all 3 targets.
      await lab.getByRole("button", { name: "Simple FAQ tagger" }).click();
      await lab.getByRole("button", { name: /Budget-Small/ }).click();
      await expect(status).toContainText("Meets all three workload targets");
      await expect(lab).toContainText("2.5¢");

      // Knowledge check: wrong option gives specific feedback, retry -> correct.
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /Setup Y costs less per successful record \(8¢ vs 12¢\), and streaming lets billing start/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "billing software still waits until the full 3.0s response finishes",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /Setup Y costs less per successful record \(8¢ vs 12¢\), and billing must wait/,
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
      await expect(status).toContainText("Meets all three workload targets");
      await expect(check.getByRole("status")).toContainText("Correct.");
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // Switch to non-default model and streaming before testing Reset so all three setters are verified.
      await lab.getByRole("button", { name: /Frontier-Large/ }).click();
      await lab.getByRole("button", { name: "Streaming ON" }).click();
      await lab.getByRole("button", { name: "Reset simulator" }).focus();
      await page.keyboard.press("Enter");
      await expect(
        lab.getByRole("button", { name: "Live order-status chat" }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(
        lab.getByRole("button", { name: /Budget-Small/ }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(
        lab.getByRole("button", { name: "Streaming OFF" }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(status).toContainText("Misses 1 of 3 workload targets");

      // No document overflow and no horizontal scroll inside the refund table wrapper.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      const tableOverflow = await page
        .locator("#cost-per-success table")
        .evaluate((el) => {
          const wrap = el.parentElement;
          return wrap ? wrap.scrollWidth - wrap.clientWidth : 0;
        });
      expect(tableOverflow).toBeLessThanOrEqual(1);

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
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
