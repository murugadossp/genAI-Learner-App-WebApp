import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/mathematics-for-ai/math-01/meta.json";

const screenshotDir = "/tmp/math-01-rendered";

const EXPECTED_IMAGES = [
  {
    sectionId: "vectors",
    alt: "Infographic: Vector: direction and length. Ordered numbers form an arrow from (0, 0). On a coordinate grid from (0, 0), shorter arrow q = (3, 4) with Length 5 and longer arrow a = (6, 8) with Length 10 point along the exact same straight line labeled Same direction. Analogy: Like a compass step: direction plus distance. Key takeaways: A vector is an ordered list of numbers; Positive scaling changes length, not direction.",
  },
  {
    sectionId: "dot-cosine",
    alt: "Infographic: Dot product vs cosine similarity. Dividing by vector lengths isolates direction. Two comparison cards plot q = (3, 4), b = (4, 3), and e = (10, 0). Dot product card shows q · e = 30 beating q · b = 24. Cosine similarity card shows angle arcs where cos(q, b) = 0.96 beats cos(q, e) = 0.60. Analogy: Like matching topic proportions regardless of article length. Key takeaways: Dot product depends on length and angle; Cosine similarity compares direction only.",
  },
  {
    sectionId: "distance-norm",
    alt: "Infographic: Distance and normalization. Scaling to length 1 aligns all three measures. Left card Before normalization shows q (3, 4) closer to b (4, 3) at distance 1.41 than to a (6, 8) at 5.00. Rightward arrow Normalize all three leads to right card On the unit circle where q, a (0.60, 0.80) coincide at distance 0.00 and b (0.80, 0.60) is at distance 0.28. Analogy: Like turning hike arrows into 1-meter compass pointers. Key takeaways: Euclidean distance depends on vector length; Unit vectors make all three rankings match.",
  },
] as const;

function parseRgb(color: string): [number, number, number] {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) throw new Error(`Unexpected rgb string: ${color}`);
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
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(
      width + "px " + theme + ": math-01 vectors and similarity lesson",
      async ({ page }) => {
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

        await page.goto("/learn/mathematics-for-ai/math-01");

        await expect(page.locator(".eyebrow").first()).toContainText(
          "Mathematics for AI / Lesson 01",
        );
        await expect(
          page.getByRole("link", { name: "← Learning path" }),
        ).toHaveAttribute("href", "/course/mathematics-for-ai");

        const ids = await page
          .locator("article section[id]")
          .evaluateAll((elements) => elements.map((el) => el.id));
        expect(ids).toEqual(meta.sections.map((section) => section.id));

        const headings = await page
          .locator("article section[id] h2")
          .evaluateAll((elements) =>
            elements.map((el) => (el.textContent ?? "").trim()),
          );
        expect(headings).toEqual(meta.sections.map((section) => section.title));

        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          "Vectors and similarity",
        );

        for (const item of EXPECTED_IMAGES) {
          const img = page.locator(`#${item.sectionId} figure img`);
          await expect(img).toHaveAttribute("alt", item.alt);
          await img.scrollIntoViewIfNeeded();
          await expect
            .poll(() =>
              img.evaluate(
                (el) =>
                  (el as HTMLImageElement).complete &&
                  (el as HTMLImageElement).naturalWidth > 0,
              ),
            )
            .toBeTruthy();
        }

        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBeTruthy();

        await page.evaluate(() => window.scrollTo(0, 0));
        mkdirSync(screenshotDir, { recursive: true });
        const screenshotPath = join(
          screenshotDir,
          `math-01-${width}-${theme}.png`,
        );
        rmSync(screenshotPath, { force: true });
        await page.screenshot({
          path: screenshotPath,
          fullPage: true,
        });
        expect(errors).toEqual([]);
      },
    );
  }

test("math-01 interactive vector lab, zero-vector edge case, hover contrast, theme persistence, and check", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/mathematics-for-ai/math-01");

  const lab = page.getByTestId("vector-similarity-lab");
  const dotCard = lab.getByTestId("metric-dot");
  const cosCard = lab.getByTestId("metric-cosine");
  const distCard = lab.getByTestId("metric-distance");

  // Default state: preset a (6, 8) in raw mode.
  const presetA = lab.getByRole("button", { name: "a (6, 8)" });
  await expect(presetA).toHaveAttribute("aria-pressed", "true");
  await expect(dotCard).toContainText("50.00");
  await expect(cosCard).toContainText("1.00");
  await expect(distCard).toContainText("5.00");

  // Hover contrast on active preset button >= 4.5:1.
  await presetA.hover();
  const presetHoverColors = await presetA.evaluate((btn) => {
    const cs = getComputedStyle(btn);
    return { color: cs.color, bg: cs.backgroundColor };
  });
  expect(
    contrastRatio(presetHoverColors.color, presetHoverColors.bg),
  ).toBeGreaterThanOrEqual(4.5);

  // Switch to b (4, 3), then e (10, 0): dot increases 24 -> 30 while cosine drops 0.96 -> 0.60.
  await lab.getByRole("button", { name: "b (4, 3)" }).click();
  await expect(dotCard).toContainText("24.00");
  await expect(cosCard).toContainText("0.96");
  await expect(distCard).toContainText("1.41");

  await lab.getByRole("button", { name: "e (10, 0)" }).click();
  await expect(dotCard).toContainText("30.00");
  await expect(cosCard).toContainText("0.60");
  await expect(distCard).toContainText("8.06");

  // Perpendicular c (4, -3) and opposite d (-3, -4).
  await lab.getByRole("button", { name: "c (4, -3)" }).click();
  await expect(dotCard).toContainText("0.00");
  await expect(cosCard).toContainText("0.00");

  await lab.getByRole("button", { name: "d (-3, -4)" }).click();
  await expect(dotCard).toContainText("-25.00");
  await expect(cosCard).toContainText("-1.00");

  // Zero-vector edge case via sliders: (0, 0).
  const vxSlider = lab.getByLabel(/Sci-Fi coordinate/);
  const vySlider = lab.getByLabel(/Comedy coordinate/);
  await vxSlider.fill("0");
  await vySlider.fill("0");
  await expect(lab.getByTestId("metric-dot-value")).toHaveText("0.00");
  await expect(lab.getByTestId("metric-cosine-value")).toHaveText("Undefined");
  await expect(lab.getByTestId("metric-distance-value")).toHaveText("5.00");
  await expect(lab.getByTestId("angle-arc")).toHaveCount(0);

  // Toggle Normalize on while at (0, 0): badge reflects only q̂ = 1, notice appears, dot=0.00, cos=Undefined, dist=1.00.
  const normBtn = lab.getByRole("button", { name: "Normalize to unit length" });
  await normBtn.click();
  await expect(normBtn).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("lab-mode-badge")).toHaveText(
    "Normalized mode (only ‖q̂‖ = 1)",
  );
  await expect(lab.getByTestId("zero-norm-notice")).toBeVisible();
  await expect(lab.getByTestId("metric-dot-value")).toHaveText("0.00");
  await expect(lab.getByTestId("metric-cosine-value")).toHaveText("Undefined");
  await expect(lab.getByTestId("metric-distance-value")).toHaveText("1.00");
  await normBtn.hover();
  const normHoverColors = await normBtn.evaluate((btn) => {
    const cs = getComputedStyle(btn);
    return { color: cs.color, bg: cs.backgroundColor };
  });
  expect(
    contrastRatio(normHoverColors.color, normHoverColors.bg),
  ).toBeGreaterThanOrEqual(4.5);

  // Near-collinear custom vectors: (9, 10) -> 0.996, (7, 9) -> 0.9998 (never rounded to 1.00).
  await normBtn.click();
  await vxSlider.fill("9");
  await vySlider.fill("10");
  await expect(lab.getByTestId("metric-cosine-value")).toHaveText("0.996");
  await expect(lab.getByTestId("lab-interpretation")).toContainText(
    "Nearly the same direction",
  );
  await vxSlider.fill("7");
  await vySlider.fill("9");
  await expect(lab.getByTestId("metric-cosine-value")).toHaveText("0.9998");
  await normBtn.click();
  await expect(lab.getByTestId("metric-dot-value")).toHaveText("0.9998");
  await expect(lab.getByTestId("metric-cosine-value")).toHaveText("0.9998");

  // Select preset a (6, 8) in normalized mode: unit circle shown, dot = cos = 1.00, dist = 0.00.
  await presetA.click();
  await expect(lab.getByTestId("lab-mode-badge")).toHaveText(
    "Unit length (‖q̂‖ = ‖v̂‖ = 1)",
  );
  await expect(lab.getByTestId("unit-circle")).toBeVisible();
  await expect(dotCard).toContainText("1.00");
  await expect(cosCard).toContainText("1.00");
  await expect(distCard).toContainText("0.00");

  // Theme switch preserves lab state.
  await page
    .getByRole("button", { name: "Switch color theme" })
    .first()
    .click();
  await expect(normBtn).toHaveAttribute("aria-pressed", "true");
  await expect(presetA).toHaveAttribute("aria-pressed", "true");
  await expect(distCard).toContainText("0.00");

  // Keyboard focus + Enter on a preset button works (still in normalized mode: dot = cos = 0.96).
  const presetB = lab.getByRole("button", { name: "b (4, 3)" });
  await presetB.focus();
  await expect(presetB).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(presetB).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("metric-dot-value")).toHaveText("0.96");

  // Reset restores raw mode on a (6, 8).
  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(normBtn).toHaveAttribute("aria-pressed", "false");
  await expect(presetA).toHaveAttribute("aria-pressed", "true");
  await expect(dotCard).toContainText("50.00");
  await expect(distCard).toContainText("5.00");

  // Knowledge check: wrong -> retry (focus returns to radio group) -> correct -> theme switch preserves quiz state.
  const quiz = page.locator("#check");
  const feedback = quiz.getByRole("status");
  await quiz
    .getByLabel(
      /Both rankings stay the same: Y' still wins on dot product and X still wins on cosine similarity/,
    )
    .check();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toContainText("30 down to 15");

  await quiz.getByRole("button", { name: "Try again" }).click();
  await expect(quiz.locator('input[type="radio"]').first()).toBeFocused();
  await quiz
    .getByLabel(
      /Only the dot-product ranking flips \(X now beats Y'\), while the cosine-similarity ranking stays the same/,
    )
    .check();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  await expect(feedback).toContainText("Correct.");
  await expect(feedback).toContainText("15 / (5 × 5) = 0.60");

  // Theme switch preserves quiz state and feedback.
  await page
    .getByRole("button", { name: "Switch color theme" })
    .first()
    .click();
  await expect(feedback).toContainText("Correct.");
  await expect(feedback).toContainText("15 / (5 × 5) = 0.60");
});
