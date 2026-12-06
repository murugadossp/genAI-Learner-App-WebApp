import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c7-05/meta.json";

const screenshotDir = "test-results/c7-05-rendered";

const IMAGE_ALT =
  /^Illustrative chart with the labels Scaling: diminishing gains, Quality on the vertical axis and Scale \(compute, data, parameters\).*then extra adds little.*Key takeaways/;

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(width + "px " + theme + ": c7-05 scaling lesson", async ({ page }) => {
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

      await page.goto("/learn/genai-basics/c7-05");
      await expect
        .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
        .toBe(theme);

      await expect(page.locator(".eyebrow").first()).toContainText(
        "Multimodal, Adaptation and Alignment / Lesson 05",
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
        "Scaling: why bigger helped and its limits",
      );

      const img = page.locator("#curve figure img");
      await expect(img).toHaveAttribute("alt", IMAGE_ALT);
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
      const box = await img.boundingBox();
      expect(box?.width ?? 0).toBeGreaterThan(Math.min(width, 700) - 80);

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBeTruthy();

      await page.evaluate(() => window.scrollTo(0, 0));
      mkdirSync(screenshotDir, { recursive: true });
      const screenshotPath = join(screenshotDir, `c7-05-${width}-${theme}.png`);
      rmSync(screenshotPath, { force: true });
      await page.screenshot({ path: screenshotPath, fullPage: true });
      expect(errors).toEqual([]);
    });
  }

test("c7-05 scaling lab: slider, status, reset, keyboard and theme persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c7-05");

  const lab = page.locator("#lab");
  const slider = lab.getByRole("slider");
  const status = lab.getByRole("status");
  const reset = lab.getByRole("button", { name: "Reset to step 1" });

  await expect(slider).toHaveValue("1");
  await expect(slider).toHaveAttribute("aria-valuetext", "Step 1 of 5");
  await expect(status).toContainText("starting point");
  await expect(reset).toBeDisabled();

  await slider.fill("2");
  await expect(slider).toHaveAttribute("aria-valuetext", "Step 2 of 5");
  await expect(status).toContainText("Gain from this step: large");
  await expect(reset).toBeEnabled();

  await slider.fill("3");
  await expect(status).toContainText("Gain from this step: medium");
  await expect(status).toContainText(
    "smaller than the gain from the step before",
  );

  await slider.fill("5");
  await expect(status).toContainText("Gain from this step: very small");
  await expect(
    lab.getByText("Each step's run uses twice the compute of the step before."),
  ).toBeVisible();

  // Keyboard: focus the slider and step back with the arrow key.
  await slider.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveValue("4");

  // Theme switch changes the theme and keeps the lab state.
  const themeBefore = await page.evaluate(
    () => document.documentElement.dataset.theme,
  );
  await page
    .getByRole("button", { name: "Switch color theme" })
    .first()
    .click();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
    .not.toBe(themeBefore);
  await expect(slider).toHaveValue("4");

  await reset.click();
  await expect(slider).toHaveValue("1");
  await expect(slider).toBeFocused();
  await expect(status).toContainText("starting point");

  // The compute bar exposes its value to assistive technology.
  const meter = lab.getByRole("meter", {
    name: "Relative training compute, with step 5 as the full bar",
  });
  await expect(meter).toHaveAttribute(
    "aria-valuetext",
    "Step 1 of 5: one sixteenth of the step 5 amount",
  );
  await expect(meter.locator("div").first()).toHaveAttribute(
    "style",
    /(?:^|;\s*)width: 6\.25%/,
  );
  await slider.fill("4");
  await expect(meter).toHaveAttribute(
    "aria-valuetext",
    "Step 4 of 5: one half of the step 5 amount",
  );
  await expect(meter.locator("div").first()).toHaveAttribute(
    "style",
    /(?:^|;\s*)width: 50%/,
  );
});

test("c7-05 quiz: wrong feedback per option, retry and correct answer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c7-05");

  const quiz = page.locator("#check");
  const checkButton = quiz.getByRole("button", { name: "Check answer →" });
  const feedback = quiz.locator('[role="status"]');

  await expect(checkButton).toBeDisabled();

  // Option A: a misconception that overall quality implies every mistake improved.
  await quiz
    .getByRole("radio", { name: /Overall quality improved, so every/ })
    .check();
  await checkButton.click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toContainText(
    "An overall score can hide specific errors",
  );
  await expect(quiz.getByRole("button", { name: "Try again" })).toBeVisible();

  // Retry clears the answer and returns focus to the first option.
  await quiz.getByRole("button", { name: "Try again" }).click();
  await expect(quiz.getByRole("radio").first()).toBeFocused();
  await expect(feedback).toHaveText("");

  // Option C: a single mistake does not prove a parameter count problem.
  await quiz
    .getByRole("radio", { name: /proves the model has too few parameters/ })
    .check();
  await checkButton.click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toContainText("It could come from the training data");

  await quiz.getByRole("button", { name: "Try again" }).click();

  // Option B: the correct reading.
  await quiz
    .getByRole("radio", {
      name: /The overall improvement does not show what caused/,
    })
    .check();
  await checkButton.click();
  await expect(feedback).toContainText("Correct.");
  await expect(feedback).toContainText("It does not show the cause");
});
