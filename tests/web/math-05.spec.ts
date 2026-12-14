import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/mathematics-for-ai/math-05/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: math-05 probability distributions`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (t) => localStorage.setItem("genai-theme", t),
        theme,
      );
      await page.goto("/learn/mathematics-for-ai/math-05");

      await expect(page.locator(".eyebrow").first()).toContainText(
        "Mathematics for AI / Lesson 01",
      );
      await expect(
        page.getByRole("link", { name: "← Learning path" }),
      ).toHaveAttribute("href", "/course/mathematics-for-ai");

      // Section order matches meta.json
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // No horizontal overflow
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      // All three explainer images load and have descriptive alt text (> 40 chars)
      for (const section of [
        "what-is-a-distribution",
        "discrete-vs-continuous",
        "center-and-spread",
      ]) {
        const illustration = page.locator(`#${section} figure img`);
        await illustration.scrollIntoViewIfNeeded();
        expect(
          (await illustration.getAttribute("alt"))?.length,
        ).toBeGreaterThan(40);
        await expect
          .poll(() =>
            illustration.evaluate(
              (image: HTMLImageElement) =>
                image.complete && image.naturalWidth > 0,
            ),
          )
          .toBe(true);
      }

      // Interactive lab
      const lab = page.getByTestId("distribution-lab");
      const discreteTab = lab.getByRole("button", {
        name: "1. Discrete: support desks",
      });
      await expect(discreteTab).toHaveAttribute("aria-pressed", "true");

      // Active tab hover contrast check (must not fall back to --panel)
      await discreteTab.hover();
      const tabHover = await discreteTab.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { bg: cs.backgroundColor, fg: cs.color };
      });
      expect(tabHover.bg).not.toBe(tabHover.fg);
      expect(tabHover.bg).not.toBe("rgb(237, 240, 231)");
      expect(tabHover.bg).not.toBe("rgb(44, 54, 46)");

      // Default Mode 1 state: Clear message
      const discreteSummary = lab.getByTestId("discrete-summary");
      await expect(discreteSummary).toContainText("1.00");
      await expect(discreteSummary).toContainText("70% (Delivery)");
      await expect(discreteSummary).toContainText("30%");

      // Active preset hover contrast check
      const clearBtn = lab.getByRole("button", { name: "Clear message" });
      await expect(clearBtn).toHaveAttribute("aria-pressed", "true");
      await clearBtn.hover();
      const presetHover = await clearBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { bg: cs.backgroundColor, fg: cs.color };
      });
      expect(presetHover.bg).not.toBe(presetHover.fg);
      expect(presetHover.bg).not.toBe("rgb(237, 240, 231)");
      expect(presetHover.bg).not.toBe("rgb(44, 54, 46)");

      // Worked click: +0.10 on Delivery raises it to 80% while keeping sum 1.00
      const boostDelivery = lab.getByRole("button", {
        name: "Boost Delivery by up to 0.10",
      });
      await boostDelivery.click();
      await expect(discreteSummary).toContainText("1.00");
      await expect(discreteSummary).toContainText("80% (Delivery)");
      await expect(discreteSummary).toContainText("20%");

      // Clicking until 100% caps cleanly and disables the button
      await boostDelivery.click();
      await boostDelivery.click();
      await expect(discreteSummary).toContainText("100% (Delivery)");
      await expect(discreteSummary).toContainText("1.00");
      await expect(boostDelivery).toBeDisabled();

      // Switch to Ambiguous message preset
      await lab.getByRole("button", { name: "Ambiguous message" }).click();
      await expect(discreteSummary).toContainText("40% (Billing)");
      await expect(discreteSummary).toContainText("60%");

      // Switch to Mode 2 via keyboard
      const continuousTab = lab.getByRole("button", {
        name: "2. Continuous: delivery time",
      });
      await continuousTab.focus();
      await page.keyboard.press("Enter");
      await expect(continuousTab).toHaveAttribute("aria-pressed", "true");

      const continuousSummary = lab.getByTestId("continuous-summary");
      await expect(continuousSummary).toContainText("90.4%");
      await expect(continuousSummary).toContainText("1.00 (100%)");

      // Switch to Standard courier (same mean 30, SD 10) -> 38.3% on 25-35 min
      await lab
        .getByRole("button", { name: "Standard (mean 30, SD 10)" })
        .click();
      await expect(continuousSummary).toContainText("38.3%");

      // Exact point 30-30 min -> 0.0%
      await lab
        .getByRole("button", { name: "30–30 min (exact point)" })
        .click();
      await expect(continuousSummary).toContainText("0.0%");

      // Theme toggle preserves lab state
      await page
        .getByRole("button", { name: "Switch color theme" })
        .first()
        .click();
      await expect(continuousTab).toHaveAttribute("aria-pressed", "true");
      await expect(continuousSummary).toContainText("0.0%");

      // Reset lab returns to Mode 1 Clear message
      await lab.getByRole("button", { name: "Reset lab" }).click();
      await expect(discreteTab).toHaveAttribute("aria-pressed", "true");
      await expect(lab.getByTestId("discrete-summary")).toContainText(
        "70% (Delivery)",
      );

      // Knowledge check: wrong feedback, retry, then correct
      const quiz = page.locator("#check");
      await quiz
        .getByLabel(
          "Both services have the same probability between 21 and 39 minutes because both have a mean of 30 minutes.",
        )
        .check();
      await quiz.getByRole("button", { name: "Check answer →" }).click();
      await expect(quiz.getByRole("status")).toContainText(
        "Not quite. The mean only marks the center.",
      );

      await quiz.getByRole("button", { name: "Try again" }).click();
      await quiz
        .getByLabel(
          "Express has the higher probability between 21 and 39 minutes because a smaller standard deviation keeps more area near 30 minutes.",
        )
        .check();
      await quiz.getByRole("button", { name: "Check answer →" }).click();
      await expect(quiz.getByRole("status")).toContainText("Correct.");
      await expect(quiz.getByRole("status")).toContainText("99.7%");

      // Companion lesson link in takeaway
      await expect(
        page.locator("#takeaway").getByRole("link", {
          name: "Lesson 5.3: Probability and uncertainty",
        }),
      ).toHaveAttribute("href", "/learn/genai-basics/c5-03");
    });
  }
