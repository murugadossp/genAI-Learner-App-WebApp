import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c7-06/meta.json";

const screenshotDir = "test-results/c7-06-rendered";

const OPTIONS = [
  "S1 is used to make the answer, because the probe finds rain in it.",
  "Any signal a probe can read is the one the model uses for its answer.",
  "The probe can read rain from S1, and switching S1 off left the answer unchanged.",
  "The written explanation is wrong, so no model can ever be explained.",
];

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(
      width + "px " + theme + ": c7-06 interpretability lesson",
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

        await page.goto("/learn/genai-basics/c7-06");
        await expect
          .poll(() =>
            page.evaluate(() => document.documentElement.dataset.theme),
          )
          .toBe(theme);

        await expect(page.locator(".eyebrow").first()).toContainText(
          "Multimodal, Adaptation and Alignment / Lesson 06",
        );
        await expect(
          page.getByRole("link", { name: "← Learning path" }),
        ).toHaveAttribute("href", "/course/chapter-7");
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          "Interpretability: what we can and cannot see",
        );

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

        const img = page.locator("#idea figure img");
        await expect(img).toHaveAttribute(
          "alt",
          /^Infographic titled Explanation or mechanism\?.*Probe.*Key takeaways/,
        );
        const alt = (await img.getAttribute("alt")) ?? "";
        expect(alt.length).toBeGreaterThan(40);
        await img.scrollIntoViewIfNeeded();
        await expect
          .poll(() =>
            img.evaluate(
              (el) =>
                (el as HTMLImageElement).complete &&
                (el as HTMLImageElement).naturalWidth,
            ),
          )
          .toBeGreaterThan(0);

        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(1);

        const dir = join(screenshotDir, width + "-" + theme);
        rmSync(dir, { recursive: true, force: true });
        mkdirSync(dir, { recursive: true });
        await page.locator("#lab").screenshot({
          path: join(dir, "lab.png"),
        });
        expect(errors).toEqual([]);
      },
    );
  }

test("c7-06 toy lab: probe, explanation and switch-off tests", async ({
  page,
}) => {
  await page.goto("/learn/genai-basics/c7-06");
  const lab = page.locator("#lab");
  await lab.getByRole("button", { name: "Sunny with light wind." }).click();
  await expect(
    lab.getByRole("button", { name: "Sunny with light wind." }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByText("Says: no rain")).toBeVisible();
  await expect(lab.getByTestId("toy-answer")).toHaveText(
    "NO: leave the umbrella at home",
  );

  await lab.getByRole("button", { name: "Rain all afternoon." }).click();
  await expect(lab.getByText("Says: rain")).toBeVisible();
  await expect(lab.getByTestId("toy-answer")).toHaveText(
    "YES: bring an umbrella",
  );

  await expect(
    lab.locator("dd").getByText("Yes: the message mentions rain."),
  ).toBeVisible();
  const s1 = lab.getByRole("button", { name: "Switch off S1" });
  await s1.click();
  await expect(s1).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("toy-answer")).toHaveText(
    "YES: bring an umbrella",
  );
  await expect(lab.getByTestId("lab-status")).toContainText(
    "With the current switches (S1 off, S2 on), answer: YES: bring an umbrella.",
  );
  await s1.click();
  await expect(s1).toHaveAttribute("aria-pressed", "false");
  await lab.getByRole("button", { name: "Switch off S2" }).click();
  await expect(lab.getByTestId("toy-answer")).toHaveText(
    "NO: leave the umbrella at home",
  );
  // With S2 off, the probe and explanation still show the normal run.
  await expect(lab.getByText("Says: rain")).toBeVisible();
  await expect(
    lab.locator("dd").getByText("Yes: the message mentions rain."),
  ).toBeVisible();
  await expect(lab.getByTestId("lab-status")).toContainText(
    "Normal run: probe on S1 says rain",
  );

  // Turning S2 back on, then choosing a dry message: the answer stays NO.
  await lab.getByRole("button", { name: "Switch off S2" }).click();
  await expect(
    lab.getByRole("button", { name: "Switch off S2" }),
  ).toHaveAttribute("aria-pressed", "false");
  await expect(lab.getByTestId("toy-answer")).toHaveText(
    "YES: bring an umbrella",
  );
  await lab.getByRole("button", { name: "Sunny with light wind." }).click();
  await expect(lab.getByTestId("toy-answer")).toHaveText(
    "NO: leave the umbrella at home",
  );
  await lab.getByRole("button", { name: "Switch off S2" }).click();
  await expect(lab.getByTestId("toy-answer")).toHaveText(
    "NO: leave the umbrella at home",
  );

  // Hover over an active pressed button keeps readable text on its background.
  const active = lab.getByRole("button", {
    name: "Switch off S2",
  });
  const readColors = () =>
    active.evaluate((el) => {
      const style = getComputedStyle(el);
      return { text: style.color, background: style.backgroundColor };
    });
  const luminance = (rgb: string) => {
    const parts = rgb.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
    const [r, g, b] = parts.slice(0, 3).map((value) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  await page.mouse.move(0, 0);
  const before = await readColors();
  await active.hover();
  const after = await readColors();
  expect(after.background).toBe(before.background);
  expect(contrast(after.text, after.background)).toBeGreaterThanOrEqual(4.5);

  // Switching theme keeps the lab state, in both directions.
  const selected = lab.getByRole("button", { name: "Sunny with light wind." });
  const themeToggle = page
    .getByRole("button", { name: "Switch color theme" })
    .first();
  const themeNow = () =>
    page.evaluate(() => document.documentElement.dataset.theme);
  const themeBefore = await themeNow();
  await themeToggle.click();
  await expect.poll(themeNow).not.toBe(themeBefore);
  const themeAfterFirst = await themeNow();
  await expect(active).toHaveAttribute("aria-pressed", "true");
  await expect(selected).toHaveAttribute("aria-pressed", "true");
  await expect(s1).toHaveAttribute("aria-pressed", "false");
  await expect(lab.getByTestId("toy-answer")).toHaveText(
    "NO: leave the umbrella at home",
  );
  await themeToggle.click();
  await expect.poll(themeNow).not.toBe(themeAfterFirst);
  await expect(active).toHaveAttribute("aria-pressed", "true");
  await expect(selected).toHaveAttribute("aria-pressed", "true");
  await expect(s1).toHaveAttribute("aria-pressed", "false");
  await expect(lab.getByTestId("toy-answer")).toHaveText(
    "NO: leave the umbrella at home",
  );
});

test("c7-06 quiz: wrong feedback, retry and correct answer", async ({
  page,
}) => {
  await page.goto("/learn/genai-basics/c7-06");
  const quiz = page.locator("#check");
  const checkButton = quiz.getByRole("button", { name: "Check answer →" });
  await expect(checkButton).toBeDisabled();

  await quiz.getByRole("radio", { name: OPTIONS[0] }).check();
  const themeToggle = page
    .getByRole("button", { name: "Switch color theme" })
    .first();
  await themeToggle.click();
  await themeToggle.click();
  await expect(quiz.getByRole("radio", { name: OPTIONS[0] })).toBeChecked();
  await checkButton.click();
  await expect(quiz.getByRole("status")).toContainText("Not quite.");

  await quiz.getByRole("button", { name: "Try again" }).click();
  await expect(quiz.getByRole("radio", { name: OPTIONS[0] })).not.toBeChecked();
  await expect(quiz.getByRole("status")).toHaveText("");

  await quiz.getByRole("radio", { name: OPTIONS[2] }).check();
  await checkButton.click();
  await expect(quiz.getByRole("status")).toContainText("Correct.");
});

test("c7-06 reveal table: opens and fits at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/learn/genai-basics/c7-06");
  const reveal = page.locator("#lab details");
  await reveal.locator("summary").click();
  const table = reveal.locator("table");
  await expect(table).toBeVisible();
  await expect(table).toHaveAttribute("tabindex", "0");
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
  await table.focus();
  await expect(table).toBeFocused();
});
