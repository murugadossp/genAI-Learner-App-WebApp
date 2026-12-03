import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c7-01/meta.json";

const screenshotDir = "test-results/c7-01-rendered";

const EXPECTED_IMAGES = [
  {
    sectionId: "understanding",
    alt: /^Infographic: Understanding\. A photo of a red apple/,
  },
  {
    sectionId: "generation",
    alt: /^Infographic: Generation\. The text prompt a red apple on a table/,
  },
  {
    sectionId: "transcription",
    alt: /^Infographic: Transcription\. A voice recording saying I like red apples/,
  },
] as const;

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(
      width + "px " + theme + ": c7-01 multimodal lesson",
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

        await page.goto("/learn/genai-basics/c7-01");

        await expect(page.locator(".eyebrow").first()).toContainText(
          "Multimodal, Adaptation and Alignment / Lesson 01",
        );
        await expect(
          page.getByRole("link", { name: "← Learning path" }),
        ).toHaveAttribute("href", "/course/chapter-7");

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
          "Multimodal AI: text, image, audio, video",
        );

        for (const item of EXPECTED_IMAGES) {
          const img = page.locator(`#${item.sectionId} figure img`);
          await expect(img).toHaveAttribute("alt", item.alt);
          const alt = (await img.getAttribute("alt")) ?? "";
          expect(alt.length).toBeGreaterThan(40);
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
          // The image must still be readable on a phone: rendered width close to the column.
          const box = await img.boundingBox();
          expect(box?.width ?? 0).toBeGreaterThan(Math.min(width, 700) - 80);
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
          `c7-01-${width}-${theme}.png`,
        );
        rmSync(screenshotPath, { force: true });
        await page.screenshot({ path: screenshotPath, fullPage: true });
        expect(errors).toEqual([]);
      },
    );
  }

test("c7-01 match lab: feedback per choice, status, reset and theme persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c7-01");

  const lab = page.getByTestId("multimodal-match-lab");
  const status = lab.getByTestId("lab-status");

  await expect(status).toHaveText("0 of 4 matched");

  // Card 1: photo + "What fruit is this?" -> Understanding is the match.
  const photo = page.getByLabel("Task for photo of a red apple");
  await photo.selectOption("generation");
  await expect(page.getByTestId("feedback-photo")).toContainText(
    "Nothing in this request asks for a new picture.",
  );
  await expect(page.getByTestId("feedback-photo")).toContainText(
    "Expected output: a text answer",
  );
  await photo.selectOption("understanding");
  await expect(page.getByTestId("feedback-photo")).toContainText("Match.");
  await expect(status).toHaveText("1 of 4 matched");

  // Card 2: voice recording + "Write down what I said." -> Transcription.
  const voice = page.getByLabel("Task for voice recording");
  await voice.selectOption("understanding");
  await expect(page.getByTestId("feedback-voice")).toContainText(
    "This request asks for the spoken words to be written down.",
  );
  await voice.selectOption("transcription");
  await expect(page.getByTestId("feedback-voice")).toContainText("Match.");
  await expect(status).toHaveText("2 of 4 matched");

  // Card 3: typed prompt + "Draw it." -> Generation.
  const typed = page.getByLabel("Task for typed text");
  await typed.selectOption("transcription");
  await expect(page.getByTestId("feedback-typed")).toContainText(
    "there are no spoken words to write down",
  );
  await typed.selectOption("generation");
  await expect(page.getByTestId("feedback-typed")).toContainText("Match.");
  await expect(status).toHaveText("3 of 4 matched");

  // Card 4: silent video + "Describe what happens." -> Understanding.
  const video = page.getByLabel("Task for silent video");
  await video.selectOption("transcription");
  await expect(page.getByTestId("feedback-video")).toContainText(
    "This clip has no speech",
  );
  await video.selectOption("understanding");
  await expect(page.getByTestId("feedback-video")).toContainText("Match.");
  await expect(status).toHaveText("4 of 4 matched");

  // Theme switch keeps the lab state.
  await page
    .getByRole("button", { name: "Switch color theme" })
    .first()
    .click();
  await expect(status).toHaveText("4 of 4 matched");
  await expect(photo).toHaveValue("understanding");

  // Reset clears every card.
  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(status).toHaveText("0 of 4 matched");
  await expect(photo).toHaveValue("");
  await expect(video).toHaveValue("");
  await expect(page.getByTestId("feedback-photo")).toHaveText("");
});

test("c7-01 knowledge check: wrong feedback, retry and correct answer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c7-01");

  const quiz = page.locator("#check");
  const feedback = quiz.getByRole("status");

  await quiz
    .getByLabel(
      /It must be one model that performs all three tasks equally well/,
    )
    .check();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toContainText("does not require one model");

  await quiz.getByRole("button", { name: "Try again" }).click();
  await quiz
    .getByLabel(
      /Reading photos, generating images and transcribing audio are different tasks/,
    )
    .check();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  await expect(feedback).toContainText("Correct.");
  await expect(feedback).toContainText(
    "one model or several behind one interface",
  );
});
