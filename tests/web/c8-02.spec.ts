import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c8-02/meta.json";

const screenshotDir = "/tmp/c8-02-shots";
mkdirSync(screenshotDir, { recursive: true });

function parseRgb(color: string): [number, number, number] {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) throw new Error(`Unable to parse RGB color: ${color}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const IMAGE_SECTIONS = [
  "overview",
  "retrieve-and-build-context",
  "generate-without-updating",
] as const;

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c8-02 layout, images, and metadata`, async ({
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

      await page.goto("/learn/genai-basics/c8-02");

      await expect(page.locator(".eyebrow").first()).toContainText(
        "Retrieval and RAG Fundamentals / Lesson 02",
      );
      await expect(
        page.getByRole("link", { name: "← Learning path" }),
      ).toHaveAttribute("href", "/course/chapter-8");

      const sections = await page
        .locator("article section[id]")
        .evaluateAll((elements) =>
          elements.map((element) => ({
            id: element.id,
            title:
              element
                .querySelector("h2")
                ?.textContent?.replace(/\s+/g, " ")
                .trim() ?? "",
          })),
        );
      expect(sections).toEqual(meta.sections);

      for (const sectionId of IMAGE_SECTIONS) {
        const img = page.locator(`#${sectionId} figure img`);
        await img.scrollIntoViewIfNeeded();
        const alt = await img.getAttribute("alt");
        expect(alt).toBeTruthy();
        expect((alt ?? "").length).toBeGreaterThan(40);
        await expect
          .poll(() =>
            img.evaluate((element) => {
              const image = element as HTMLImageElement;
              return image.complete && image.naturalWidth > 0;
            }),
          )
          .toBe(true);
      }

      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        )
        .toBe(true);

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: join(screenshotDir, `c8-02-${width}-${theme}.png`),
        fullPage: true,
        animations: "disabled",
      });

      expect(errors).toEqual([]);
    });
  }
}

test("c8-02 RAG pipeline lab, active-button hover contrast, quiz, and theme persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));

  await page.goto("/learn/genai-basics/c8-02");

  const lab = page.getByTestId("rag-pipeline-lab");
  const weightsBanner = page.getByTestId("weights-status-banner");
  const stagePanel = page.getByTestId("rag-stage-panel");

  await expect(weightsBanner).toContainText("Unchanged (inference time only)");
  await expect(stagePanel).toContainText("Start: The user asks a question");

  const retrieveBtn = lab.getByRole("button", { name: "1. Retrieve" });
  const contextBtn = lab.getByRole("button", { name: "2. Build context" });
  const generateBtn = lab.getByRole("button", { name: "3. Generate" });
  const currentBtn = lab.getByRole("button", {
    name: "Current handbook (14 days)",
  });
  const updatedBtn = lab.getByRole("button", {
    name: "Updated handbook (21 days)",
  });
  const resetBtn = lab.getByRole("button", { name: "Reset" });

  // Step through pipeline under 14-day policy
  await retrieveBtn.click();
  await expect(retrieveBtn).toHaveAttribute("aria-pressed", "true");
  await expect(stagePanel).toContainText("Snippet A · Retrieved");
  await expect(stagePanel).toContainText("14 days");

  await contextBtn.click();
  await expect(contextBtn).toHaveAttribute("aria-pressed", "true");
  await expect(stagePanel).toContainText("1. System instruction");
  await expect(stagePanel).toContainText("2. Retrieved passage");
  await expect(stagePanel).toContainText("3. User question");

  await generateBtn.click();
  await expect(generateBtn).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("rag-answer-box")).toContainText(
    "Answer: No — past the 14-day return window.",
  );
  await expect(weightsBanner).toContainText("Unchanged (inference time only)");

  // Toggle policy to updated 21-day handbook
  await updatedBtn.click();
  await expect(updatedBtn).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("rag-answer-box")).toContainText(
    "Answer: Yes — within the updated 21-day return window.",
  );
  await expect(weightsBanner).toContainText("Unchanged (inference time only)");

  // Verify WCAG >= 4.5 contrast on weights status badge and hovered active buttons in light theme
  const weightsBadge = weightsBanner.locator("span").nth(1);
  for (const el of [weightsBadge, generateBtn, updatedBtn]) {
    await el.hover();
    const { color, backgroundColor } = await el.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        color: style.color,
        backgroundColor: style.backgroundColor,
      };
    });
    expect(contrastRatio(color, backgroundColor)).toBeGreaterThanOrEqual(4.5);
  }

  // Toggle theme to dark and verify lab state persists and WCAG >= 4.5 contrast holds
  const themeToggle = page.getByRole("button", {
    name: /switch to dark|dark mode|theme/i,
  });
  await themeToggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(generateBtn).toHaveAttribute("aria-pressed", "true");
  await expect(updatedBtn).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("rag-answer-box")).toContainText(
    "Answer: Yes — within the updated 21-day return window.",
  );

  for (const el of [weightsBadge, generateBtn, updatedBtn]) {
    await el.hover();
    const darkColors = await el.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        color: style.color,
        backgroundColor: style.backgroundColor,
      };
    });
    expect(
      contrastRatio(darkColors.color, darkColors.backgroundColor),
    ).toBeGreaterThanOrEqual(4.5);
  }

  // Keyboard operation: focus and activate Reset via Enter key
  await resetBtn.focus();
  await expect(resetBtn).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    lab.getByRole("button", { name: "Start: Question" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(currentBtn).toHaveAttribute("aria-pressed", "true");
  await expect(stagePanel).toContainText("Start: The user asks a question");

  // Knowledge check: wrong answer -> feedback -> retry -> correct answer -> theme toggle persistence
  const checkSection = page.locator("#check");
  const checkBtn = checkSection.getByRole("button", {
    name: "Check answer →",
  });
  await checkSection
    .getByRole("radio", {
      name: /Editing the handbook automatically adjusted/,
    })
    .check();
  await checkBtn.click();
  await expect(checkSection.getByRole("status")).toContainText("Not quite.");
  await expect(checkSection.getByRole("status")).toContainText(
    "does not modify the model's weights",
  );

  await checkSection.getByRole("button", { name: "Try again" }).click();
  await checkSection
    .getByRole("radio", {
      name: /At inference time, retrieval pulls the updated 14-day passage/,
    })
    .check();
  await checkBtn.click();
  await expect(checkSection.getByRole("status")).toContainText("✓ Correct.");

  // Toggle theme back to light and verify quiz feedback persists
  await themeToggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(checkSection.getByRole("status")).toContainText("✓ Correct.");
});
