import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c8-06/meta.json";

const screenshotDir = process.env.C8_06_SHOTS_DIR ?? "/tmp/c8-06-shots";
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
    section: "evidence-check",
    alt: "Check 1: Evidence relevance. Do the passages hold enough applicable facts? User question (Renew museum pass?) and Retrieved passage (Print book renewals) both point right to Evidence check: Fail (Museum pass fact missing). Analogy: Asking for the pet clause and getting parking rules. Key takeaways: Compare question and passage; Keyword overlap can still miss; Inspect search or docs first.",
  },
  {
    section: "support-check",
    alt: "Check 2: Answer support. Does the evidence support each claim? Retrieved passage (2 hours max; no extensions) and Generated answer (2 hours + 1-hour extension) both point right to Support check: Fail (Extra claim contradicts text). Analogy: An open-book answer that contradicts the open page. Key takeaways: Compare answer against evidence; Unsupported claims fail support; Honest refusal passes support.",
  },
  {
    section: "diagnosis-grid",
    alt: "Two checks, four diagnoses. Combine both checks to guide your next step. A 2 by 2 matrix with columns Support: Yes and Support: No and rows Evidence: Yes and Evidence: No shows four outcomes: Passes both checks; Generation failure only (Inspect prompt or model); Retrieval failure only (Inspect search or docs); and Both failed (Inspect retrieval + prompt). Analogy: Checking both the recipe card and the finished dish. Key takeaways: Fluency alone can't verify retrieval; Evidence Yes + Support No = generation only; Evidence No + Support Yes = retrieval only.",
  },
] as const;

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c8-06 layout, images, section order, and contrast`, async ({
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

      await page.goto("/learn/genai-basics/c8-06");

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
        "/course/chapter-8",
      );
      await expect(
        page.getByText("Retrieval and RAG Fundamentals / Lesson 06"),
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

      // Verify badge contrast in both light and dark themes
      const badgeSelectors = [
        "[data-testid='diagnosis-matrix'] span",
        "[data-testid='lab-progress']",
      ];
      for (const selector of badgeSelectors) {
        const badges = page.locator(selector);
        const count = await badges.count();
        expect(count).toBeGreaterThan(0);
        for (let i = 0; i < count; i++) {
          const { color, backgroundColor } = await badges
            .nth(i)
            .evaluate((el) => {
              const s = getComputedStyle(el);
              return { color: s.color, backgroundColor: s.backgroundColor };
            });
          expect(contrastRatio(color, backgroundColor)).toBeGreaterThanOrEqual(
            4.5,
          );
        }
      }

      // Verify active pressed button hover contrast >= 4.5:1
      const lab = page.getByTestId("rag-triage-lab");
      await lab.scrollIntoViewIfNeeded();
      const activeCaseTab = lab.locator('button[aria-pressed="true"]').first();
      await activeCaseTab.hover();
      const tabColors = await activeCaseTab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { color: s.color, backgroundColor: s.backgroundColor };
      });
      expect(
        contrastRatio(tabColors.color, tabColors.backgroundColor),
      ).toBeGreaterThanOrEqual(4.5);

      const evNoBtn = lab.getByTestId("evidence-no");
      await evNoBtn.click();
      await evNoBtn.hover();
      const choiceColors = await evNoBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        return { color: s.color, backgroundColor: s.backgroundColor };
      });
      expect(
        contrastRatio(choiceColors.color, choiceColors.backgroundColor),
      ).toBeGreaterThanOrEqual(4.5);

      // Reset before screenshot so screenshots show clean initial state
      await lab.getByRole("button", { name: "Reset lab" }).click();

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);

      await page.screenshot({
        path: join(screenshotDir, `c8-06-${width}-${theme}.png`),
        fullPage: true,
      });
    });
  }
}

test("c8-06 RAG Failure Triage Lab, quiz feedback, retry, and theme persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/learn/genai-basics/c8-06");

  const lab = page.getByTestId("rag-triage-lab");
  const progress = lab.getByTestId("lab-progress");
  const feedback = lab.getByTestId("lab-feedback");
  const checkBtn = lab.getByRole("button", { name: "Check diagnosis" });

  await expect(progress).toHaveText("0 of 4 diagnosed");
  await expect(checkBtn).toBeDisabled();

  // Case 1 wrong attempt first -> targeted recheck feedback
  await lab.getByTestId("evidence-yes").click();
  await lab.getByTestId("support-no").click();
  await expect(checkBtn).toBeEnabled();
  await checkBtn.click();
  await expect(feedback).toContainText("Recheck one or both scores");
  await expect(feedback).toContainText("print books, not museum passes");

  // Case 1 correct (Evidence: No, Support: Yes -> Retrieval failure only)
  await lab.getByTestId("evidence-no").click();
  await lab.getByTestId("support-yes").click();
  await checkBtn.click();
  await expect(feedback).toContainText("Retrieval failure only");
  await expect(progress).toHaveText("1 of 4 diagnosed");

  // Case 2 (Evidence: Yes, Support: No -> Generation failure only)
  await lab.getByRole("button", { name: "Next case →" }).click();
  await lab.getByTestId("evidence-yes").click();
  await lab.getByTestId("support-no").click();
  await checkBtn.click();
  await expect(feedback).toContainText("Generation failure only");
  await expect(progress).toHaveText("2 of 4 diagnosed");

  // Case 3 (Evidence: No, Support: No -> Both failed)
  await lab.getByRole("button", { name: "Next case →" }).click();
  await lab.getByTestId("evidence-no").click();
  await lab.getByTestId("support-no").click();
  await checkBtn.click();
  await expect(feedback).toContainText("Both failed");
  await expect(progress).toHaveText("3 of 4 diagnosed");

  // Case 4 (Evidence: Yes, Support: Yes -> Passes both checks)
  await lab.getByRole("button", { name: "Next case →" }).click();
  await lab.getByTestId("evidence-yes").click();
  await lab.getByTestId("support-yes").click();
  await checkBtn.click();
  await expect(feedback).toContainText("Passes both checks");
  await expect(progress).toHaveText("4 of 4 diagnosed");

  // Knowledge check: wrong feedback -> retry -> correct answer
  const quiz = page.locator("#check");
  const radios = quiz.locator('input[type="radio"]');
  await radios.nth(0).check();
  await quiz.getByRole("button", { name: /Check answer/i }).click();
  await expect(quiz.getByRole("status")).toContainText("Not quite.");
  await expect(quiz.getByRole("status")).toContainText(
    "policy passage on a different format",
  );

  await quiz.getByRole("button", { name: "Try again" }).click();
  await expect(radios.nth(0)).not.toBeChecked();

  await radios.nth(2).check();
  await quiz.getByRole("button", { name: /Check answer/i }).click();
  await expect(quiz.getByRole("status")).toContainText("✓ Correct.");

  // Theme switch preserves both lab progress and quiz state
  const themeBtn = page
    .getByRole("button", { name: /theme|dark|light/i })
    .first();
  await themeBtn.click();
  await expect(progress).toHaveText("4 of 4 diagnosed");
  await expect(quiz.getByRole("status")).toContainText("✓ Correct.");

  // Reset lab works cleanly
  await lab.getByRole("button", { name: "Reset lab" }).click();
  await expect(progress).toHaveText("0 of 4 diagnosed");
  await expect(lab.getByText("Case 1: Museum pass renewal")).toBeVisible();
});
