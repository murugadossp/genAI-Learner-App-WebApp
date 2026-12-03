import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c7-03/meta.json";

const screenshotDir =
  "/private/tmp/claude-501/-Users-murugadoss-projects-genAI-Learner-App-WebApp/41660893-0e3f-485b-9f71-dc67571bbe7d/scratchpad/c7-03-rendered";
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

const EXPECTED_ALTS: Record<string, string> = {
  comparisons:
    "A prompt leads to Reply A and Reply B, both replies lead to a rater who picks one, and the pick is saved as a preference record.",
  "preferred-not-true":
    "A reply branches into two tracks: a rater reads it and it is marked Preferred, and a checker compares it with a source and it is marked Supported, Contradicted or Unresolved. The pick is a choice between replies, so it is one judgment.",
};

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c7-03 layout, images, and metadata`, async ({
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

      await page.goto("/learn/genai-basics/c7-03");

      await expect(page.locator(".eyebrow").first()).toContainText(
        "Multimodal, Adaptation and Alignment / Lesson 03",
      );
      await expect(
        page.getByRole("link", { name: "← Learning path" }),
      ).toHaveAttribute("href", "/course/chapter-7");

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
      expect(sections.map((s) => s.id)).toEqual(meta.sections.map((s) => s.id));
      expect(sections.map((s) => s.title)).toEqual(
        meta.sections.map((s) => s.title),
      );

      for (const [sectionId, expectedAlt] of Object.entries(EXPECTED_ALTS)) {
        const img = page.locator(`#${sectionId} figure img`);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toHaveAttribute("alt", expectedAlt);
        expect(expectedAlt.length).toBeGreaterThan(40);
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
      const shot = join(screenshotDir, `c7-03-${width}-${theme}.png`);
      rmSync(shot, { force: true });
      await page.screenshot({ path: shot, fullPage: true });
      expect(errors).toEqual([]);
    });
  }
}

test("c7-03 pick lab: reveal, summary, hover contrast, reset", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c7-03");

  const lab = page.getByTestId("preference-lab");
  const pair1 = lab.getByTestId("pair-1");
  const replyB = pair1.getByRole("button", { name: /Reply B/ });
  const replyA = pair1.getByRole("button", { name: /Reply A/ });

  await expect(lab.getByTestId("lab-summary")).toHaveText("No picks yet.");
  await expect(replyB).toHaveAttribute("aria-pressed", "false");

  await replyB.click();
  await expect(replyB).toHaveAttribute("aria-pressed", "true");
  await expect(replyA).toHaveAttribute("aria-pressed", "false");
  const reveal = lab.getByTestId("reveal-1");
  await expect(reveal.getByRole("row", { name: /^B / })).toContainText(
    "Contradicted",
  );
  await expect(reveal.getByRole("row", { name: /^A / })).toContainText(
    "Supported",
  );
  await expect(lab.getByRole("status")).toContainText(
    "Pair 1: you picked Reply B. Your pick is the contradicted reply.",
  );
  await expect(lab.getByTestId("lab-summary")).toContainText(
    "You have picked 1 of 3. 0 of those are supported replies.",
  );

  // Hover the active pick and keep its text and background readable.
  await replyB.hover();
  const activeColors = await replyB.evaluate((element) => {
    const style = getComputedStyle(element);
    return { fg: style.color, bg: style.backgroundColor };
  });
  expect(
    contrastRatio(activeColors.fg, activeColors.bg),
  ).toBeGreaterThanOrEqual(4.5);

  await replyA.click();
  await expect(replyA).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("lab-summary")).toContainText(
    "1 of those is a supported reply.",
  );
  await expect(lab.getByRole("status")).toContainText(
    "Your pick is the supported reply.",
  );

  await lab.getByRole("button", { name: "Start over" }).click();
  await expect(lab.getByTestId("lab-summary")).toHaveText("No picks yet.");
  await expect(lab.getByTestId("reveal-1")).toHaveCount(0);
});

test("c7-03 quiz feedback, retry, and theme switch keeps lab state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c7-03");

  const lab = page.getByTestId("preference-lab");
  await lab
    .getByTestId("pair-2")
    .getByRole("button", { name: /Reply A/ })
    .click();

  const check = page.locator("#check");
  const feedback = check.getByRole("status");
  const checkButton = check.getByRole("button", { name: "Check answer →" });

  await expect(checkButton).toBeDisabled();
  await check.getByLabel(/reward score for that reply now predicts/).check({
    force: true,
  });
  await checkButton.click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toContainText(
    "The reward model is trained to predict picks, so its score is a prediction, not a measure of truth.",
  );
  await expect(feedback).toHaveAttribute("data-result", "retry");

  await check.getByRole("button", { name: "Try again" }).click();
  await expect(feedback).toHaveAttribute("data-result", "retry");
  await expect(feedback).toBeEmpty();

  await check.getByLabel(/rater read both replies/).check({ force: true });
  await checkButton.click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toContainText("Reading both replies is not a check");

  await check.getByRole("button", { name: "Try again" }).click();
  await check.getByLabel(/One pick records/).check({ force: true });
  await checkButton.click();
  await expect(feedback).toContainText("✓ Correct.");
  await expect(feedback).toHaveAttribute("data-result", "correct");

  // Theme switch must not reset the lab or the quiz.
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(lab.getByTestId("lab-summary")).toContainText(
    "You have picked 1 of 3.",
  );
  await expect(feedback).toContainText("✓ Correct.");
});
