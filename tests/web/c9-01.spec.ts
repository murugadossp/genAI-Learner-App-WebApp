import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c9-01/meta.json";

function luminance(rgb: string): number {
  const parts = rgb.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  const [r, g, b] = parts.slice(0, 3).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

async function setup(page: Page, width: number, theme: "light" | "dark") {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ colorScheme: theme });
  await page.addInitScript(
    (t) => localStorage.setItem("genai-theme", t),
    theme,
  );
}

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c9-01 tool calling lesson`, async ({ page }) => {
      await setup(page, width, theme);
      const problems: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(m.text());
      });
      page.on("pageerror", (e) => problems.push(e.message));

      await page.goto("/learn/genai-basics/c9-01");

      // Chapter context and section order match meta.json.
      await expect(
        page.getByText(/Tools and Agents Fundamentals \/ Lesson 01/),
      ).toBeVisible();
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));
      await expect(
        page.locator('a[href="/course/chapter-9"]').first(),
      ).toBeVisible();

      // The flow lists the four stages in order.
      const stages = page
        .getByRole("list", { name: "Four stages in order" })
        .getByRole("listitem");
      await expect(stages).toHaveCount(4);
      await expect(stages.nth(0)).toContainText("Validate");
      await expect(stages.nth(1)).toContainText("Authorise");
      await expect(stages.nth(2)).toContainText("Run tool");
      await expect(stages.nth(3)).toContainText("Result to model");

      // The explainer image renders with descriptive alt text.
      const img = page.locator("article figure img");
      await expect(img).toHaveCount(1);
      await expect(img).toBeVisible();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
      expect((await img.getAttribute("alt"))?.length ?? 0).toBeGreaterThan(40);

      // Lab: the stepper stays locked until a prediction is made.
      const lab = page.getByTestId("trace-lab");
      const next = lab.getByRole("button", { name: "Next check →" });
      const feedback = page.getByTestId("prediction-feedback");
      await expect(next).toBeDisabled();
      await expect(page.getByTestId("score")).toContainText("0 of 4 correct");

      // Proposal A: before the first Next check the prediction can still change.
      await lab.getByLabel("fails validation", { exact: true }).check();
      await expect(next).toBeEnabled();
      await lab.getByLabel("tool runs", { exact: true }).check();
      await expect(page.getByTestId("score")).toContainText("0 of 4 correct");
      await next.click();
      // The first Next check locks the prediction and scores it.
      await expect(feedback).toContainText("Right.");
      await expect(lab.getByLabel("tool runs", { exact: true })).toBeChecked();
      await expect(
        lab.getByLabel("fails validation", { exact: true }),
      ).toBeDisabled();
      await expect(page.getByTestId("score")).toContainText("1 of 4 correct");
      await next.click();
      await next.click();
      // The rule for "tool runs" appears when Run tool is revealed.
      await expect(feedback).toContainText("Why:");
      await next.click();
      await expect(lab.getByTestId("stage").nth(0)).toHaveAttribute(
        "data-status",
        "Passed",
      );
      await expect(lab.getByTestId("stage").nth(2)).toHaveAttribute(
        "data-status",
        "Ran",
      );
      await expect(lab.getByTestId("stage").nth(3)).toHaveAttribute(
        "data-status",
        "Sent to model",
      );
      await expect(next).toBeDisabled();

      // Proposal B: approval pauses at Authorise; later stages are not reached.
      await lab.getByRole("button", { name: "Proposal B" }).click();
      await expect(
        lab.getByRole("button", { name: "Proposal B" }),
      ).toHaveAttribute("aria-pressed", "true");
      await lab.getByLabel("tool runs", { exact: true }).check();
      await next.click();
      await expect(feedback).toContainText("Not quite");
      await expect(feedback).toContainText(
        '"tool runs" is not the outcome here',
      );
      await next.click();
      await expect(lab.getByTestId("stage").nth(0)).toHaveAttribute(
        "data-status",
        "Passed",
      );
      await expect(lab.getByTestId("stage").nth(1)).toHaveAttribute(
        "data-status",
        "Paused: waiting for approval",
      );
      await expect(lab.getByTestId("stage").nth(2)).toHaveAttribute(
        "data-status",
        "Not reached",
      );
      await expect(lab.getByTestId("stage").nth(3)).toHaveAttribute(
        "data-status",
        "Not reached",
      );
      await expect(feedback).toContainText("Why:");
      await expect(feedback).toContainText("has not run");
      await expect(feedback).toContainText(
        "Authorise: Paused: waiting for approval.",
      );
      await expect(next).toBeDisabled();
      await expect(page.getByTestId("score")).toContainText("1 of 4 correct");

      // Proposal C: ownership is checked before the $50 rule.
      await lab.getByRole("button", { name: "Proposal C" }).click();
      await lab.getByLabel("denied by permissions", { exact: true }).check();
      await next.click();
      await expect(feedback).toContainText("Right.");
      await expect(page.getByTestId("score")).toContainText("2 of 4 correct");
      await next.click();
      await expect(lab.getByTestId("stage").nth(1)).toHaveAttribute(
        "data-status",
        "Stopped: denied by permissions",
      );

      // Proposal D: a bad ID stops at validation.
      await lab.getByRole("button", { name: "Proposal D" }).click();
      await lab.getByLabel("fails validation", { exact: true }).check();
      await next.click();
      await expect(page.getByTestId("score")).toContainText("3 of 4 correct");
      await expect(lab.getByTestId("stage").nth(0)).toHaveAttribute(
        "data-status",
        "Stopped: fails validation",
      );
      await expect(lab.getByTestId("stage").nth(1)).toHaveAttribute(
        "data-status",
        "Not reached",
      );
      await expect(
        lab.getByRole("list", { name: "Checks for this proposal" }),
      ).toBeFocused();

      // Proposal A keeps its locked prediction and its progress when revisited.
      await lab.getByRole("button", { name: "Proposal A" }).click();
      await expect(lab.getByLabel("tool runs", { exact: true })).toBeChecked();
      await expect(lab.getByLabel("tool runs", { exact: true })).toBeDisabled();
      await expect(lab.getByTestId("stage").nth(3)).toHaveAttribute(
        "data-status",
        "Sent to model",
      );

      // Knowledge check: a wrong option gets its own feedback, then retry.
      const check = page.locator("#check");
      await check.getByRole("radio", { name: /The tool runs at once/ }).check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "The model only proposes the request",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      // Retry clears the previous answer and its feedback.
      await expect(
        check.getByRole("radio", { name: /The tool runs at once/ }),
      ).not.toBeChecked();
      await expect(check.getByRole("status")).toHaveText("");
      await expect(
        check.getByRole("button", { name: "Check answer →" }),
      ).toBeDisabled();
      await check
        .getByRole("radio", {
          name: /Software checks that the shop offers issue_refund/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Next lesson link and no horizontal page overflow.
      await expect(
        page
          .locator("#takeaway")
          .getByRole("link", { name: /Workflows versus agents/ }),
      ).toHaveAttribute("href", "/learn/genai-basics/c9-02");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }

test("c9-01: theme switch keeps lab and quiz state", async ({ page }) => {
  await setup(page, 1440, "light");
  await page.goto("/learn/genai-basics/c9-01");
  const lab = page.getByTestId("trace-lab");
  await lab.getByLabel("tool runs", { exact: true }).check();
  await lab.getByRole("button", { name: "Next check →" }).click();
  const check = page.locator("#check");
  await check.getByRole("radio", { name: /The model re-reads/ }).check();
  await check.getByRole("button", { name: "Check answer →" }).click();
  await expect(check.getByRole("status")).toContainText("Not quite");

  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(lab.getByLabel("tool runs", { exact: true })).toBeChecked();
  await expect(page.getByTestId("score")).toContainText("1 of 4 correct");
  await expect(lab.getByLabel("tool runs", { exact: true })).toBeDisabled();
  await expect(lab.getByTestId("stage").nth(0)).toHaveAttribute(
    "data-status",
    "Passed",
  );
  await expect(
    check.getByRole("radio", { name: /The model re-reads/ }),
  ).toBeChecked();
  await expect(check.getByRole("status")).toContainText("Not quite");
});

test("c9-01: active proposal button keeps readable contrast on hover", async ({
  page,
}) => {
  await setup(page, 1440, "light");
  await page.goto("/learn/genai-basics/c9-01");
  const active = page
    .getByTestId("trace-lab")
    .getByRole("button", { name: "Proposal A" });
  await expect(active).toHaveAttribute("aria-pressed", "true");
  await active.hover();
  const colours = await active.evaluate((el) => {
    const s = getComputedStyle(el);
    return { text: s.color, background: s.backgroundColor };
  });
  expect(contrast(colours.text, colours.background)).toBeGreaterThanOrEqual(
    4.5,
  );
});
