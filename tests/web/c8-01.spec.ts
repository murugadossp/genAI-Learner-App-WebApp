import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c8-01/meta.json";

const screenshotDir = "/tmp/c8-01-shots";

const EXPECTED_IMAGES = [
  {
    sectionId: "private-and-recent",
    alt: "Private and live facts: Fixed model parameters cannot see them. Prompt (Order #8421 status?, Today's price?) points to Model memory (Public data before cutoff, Missing private & live facts) and to External sources (Private orders, Live inventory) flowing to Fetched into context. Analogy: Like a librarian in a closed room who cannot see your inbox or today's board. Key takeaways: Private records are missing from pretraining; Live facts change after the cutoff.",
  },
  {
    sectionId: "exact-and-grounded",
    alt: "Guessing vs grounding: Exact records need verifiable source text. Policy question (Return window in Section 4.2?) branches to Memory alone then Fluent guess (unverified), or to Snippet in context then Grounded answer + source. Analogy: Like quoting a contract from memory instead of reading the printed clause. Key takeaways: Fluent wording is not proof of accuracy; Retrieved text gives an auditable source.",
  },
  {
    sectionId: "decision-rule",
    alt: "Model knowledge or retrieve first? One check before answering. User prompt points to Missing private, live, exact, or verifiable source? Branch No leads to Model knowledge (General patterns or pasted text). Branch Yes leads to Retrieve first (Fetch source into context). Analogy: Like answering a general question from experience vs checking the file first. Key takeaways: Use model knowledge for general patterns or pasted text; Retrieve first when private, live, exact, or cited facts are missing.",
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

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c8-01 external knowledge lesson`, async ({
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

      await page.goto("/learn/genai-basics/c8-01");

      await expect(page.locator(".eyebrow").first()).toContainText(
        "Retrieval and RAG Fundamentals / Lesson 01",
      );
      await expect(
        page.getByRole("link", { name: "← Learning path" }),
      ).toHaveAttribute("href", "/course/chapter-8");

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
        "Why models need external knowledge",
      );

      for (const item of EXPECTED_IMAGES) {
        const img = page.locator(`#${item.sectionId} figure img`);
        await expect(img).toHaveAttribute("alt", item.alt);
        expect(item.alt.length).toBeGreaterThan(40);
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
      const screenshotPath = join(screenshotDir, `c8-01-${width}-${theme}.png`);
      rmSync(screenshotPath, { force: true });
      await page.screenshot({
        path: screenshotPath,
        fullPage: true,
      });

      expect(errors).toEqual([]);
    });
  }
}

test("c8-01 sorting lab, active-button hover contrast, quiz, and theme persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));

  await page.goto("/learn/genai-basics/c8-01");

  const lab = page.getByTestId("knowledge-sort-lab");
  const progress = page.getByTestId("lab-progress");
  await expect(progress).toHaveText("Sorted 0 of 6 · 0 matched");

  // Sort Prompt 1 (Out-of-office email -> Model knowledge) via keyboard focus + Enter
  const card1 = page.getByTestId("sort-card-ooo-email");
  const card1ModelBtn = card1.getByRole("button", { name: "Model knowledge" });
  await card1ModelBtn.focus();
  await page.keyboard.press("Enter");
  await expect(card1ModelBtn).toHaveAttribute("aria-pressed", "true");
  await expect(card1.locator('[data-result="match"]')).toContainText(
    "General pattern",
  );
  await expect(
    card1.getByRole("group", { name: "Sort Out-of-office email" }),
  ).toHaveAttribute("aria-describedby", "sort-feedback-ooo-email");
  await expect(lab.getByRole("status")).toContainText(
    "Out-of-office email: chosen Model knowledge. Matches the rule.",
  );

  // Check active button contrast on hover in light theme
  await card1ModelBtn.hover();
  const lightColors = await card1ModelBtn.evaluate((el) => {
    const style = getComputedStyle(el);
    return { fg: style.color, bg: style.backgroundColor };
  });
  expect(contrastRatio(lightColors.fg, lightColors.bg)).toBeGreaterThanOrEqual(
    4.5,
  );

  // Sort Prompt 2 (Warranty Ticket #519 -> choose wrong bucket first, then correct)
  const card2 = page.getByTestId("sort-card-warranty-ticket");
  await card2.getByRole("button", { name: "Model knowledge" }).click();
  await expect(card2.locator('[data-result="miss"]')).toContainText(
    "Private + recent/changing",
  );
  await expect(progress).toHaveText("Sorted 2 of 6 · 1 matched");

  // Sort Prompt 5 (Customer note summary -> Model knowledge)
  const card5 = page.getByTestId("sort-card-customer-notes");
  await card5.getByRole("button", { name: "Model knowledge" }).click();
  await expect(card5.locator('[data-result="match"]')).toContainText(
    "All facts already in the prompt",
  );
  await expect(progress).toHaveText("Sorted 3 of 6 · 2 matched");

  // Knowledge check: wrong answer -> retry -> correct answer
  const checkSection = page.locator("#check");
  await checkSection
    .getByRole("radio", {
      name: "Because a larger pretrained model is needed to access a company's private order records.",
    })
    .check();
  await checkSection.getByRole("button", { name: "Check answer →" }).click();
  await expect(checkSection.locator('[data-result="retry"]')).toContainText(
    "Model size changes capacity",
  );

  await checkSection.getByRole("button", { name: "Try again" }).click();
  await checkSection
    .getByRole("radio", {
      name: "Because yesterday's private order record is missing from the model's fixed pretraining data, so answering without it risks a plausible-sounding guess.",
    })
    .check();
  await checkSection.getByRole("button", { name: "Check answer →" }).click();
  await expect(checkSection.locator('[data-result="correct"]')).toContainText(
    "Order #9034",
  );

  // Toggle theme to dark and verify lab + quiz state persist AND hover contrast holds in dark mode
  const themeBtn = page.getByRole("button", { name: /dark|theme/i }).first();
  await themeBtn.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await expect(progress).toHaveText("Sorted 3 of 6 · 2 matched");
  await expect(card1ModelBtn).toHaveAttribute("aria-pressed", "true");
  await expect(checkSection.locator('[data-result="correct"]')).toContainText(
    "Order #9034",
  );

  await card1ModelBtn.hover();
  const darkColors = await card1ModelBtn.evaluate((el) => {
    const style = getComputedStyle(el);
    return { fg: style.color, bg: style.backgroundColor };
  });
  expect(contrastRatio(darkColors.fg, darkColors.bg)).toBeGreaterThanOrEqual(
    4.5,
  );

  // Reset sorting lab
  await lab.getByRole("button", { name: "Reset sorting" }).click();
  await expect(progress).toHaveText("Sorted 0 of 6 · 0 matched");
  await expect(card1ModelBtn).toHaveAttribute("aria-pressed", "false");
});
