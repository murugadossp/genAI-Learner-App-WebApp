import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c7-02/meta.json";
import {
  NOISE,
  PICTURE,
  formatValue,
} from "../../src/lessons/genai-basics/c7-02/denoisingPath";

const screenshotDir = mkdtempSync(join(tmpdir(), "c7-02-rendered-"));

const EXPECTED_ALTS: Record<string, string> = {
  "add-noise":
    "Forward noising: a glowing ball on a dark square is covered by more static at each step. Four frames labelled Clean image, Add a little noise, Mostly noise, and Nearly pure noise, with one shared label, Add noise step by step, above the arrows. Key takeaways: Each step adds random noise. Later steps hide the picture. The last step is close to pure noise.",
  denoise:
    "One denoising step: a frame of static labelled Noisy picture and a Step number input both enter a Denoiser box, which outputs Predicts the noise. That output points down into a step labelled Remove a little noise. The noisy picture and the step number also go into that step, giving a frame labelled Less noisy picture. Key takeaways: Each step removes only a little noise. The denoiser predicts the noise. Many steps make the final picture.",
};

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript(
    (value) => localStorage.setItem("genai-theme", value),
    theme,
  );
  await page.emulateMedia({ colorScheme: theme });
}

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

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c7-02 layout, images, chapter link, and metadata`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await setTheme(page, theme);
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));

      await page.goto("/learn/genai-basics/c7-02");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      await expect(page.locator(".eyebrow").first()).toContainText(
        "Multimodal, Adaptation and Alignment / Lesson 02",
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
      expect(sections.map((section) => section.id)).toEqual(
        meta.sections.map((section) => section.id),
      );
      expect(sections.map((section) => section.title)).toEqual(
        meta.sections.map((section) => section.title),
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
      await page.screenshot({
        path: join(screenshotDir, `c7-02-${width}-${theme}.png`),
        fullPage: true,
      });
      expect(errors).toEqual([]);
    });
  }
}

test("c7-02 slider: keyboard steps, worked cell values, reset, and theme keeps state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await setTheme(page, "light");
  await page.goto("/learn/genai-basics/c7-02");

  const lab = page.getByTestId("denoising-lab");
  const slider = lab.getByRole("slider", { name: "Denoising step" });
  await expect(slider).toHaveAttribute("value", "0");
  await expect(lab.getByTestId("cell-2-2")).toHaveText("2.0");
  await expect(lab.getByTestId("worked-readout")).toContainText("shows 2.0");

  await slider.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("5");
  await expect(lab.getByTestId("step-readout")).toContainText(
    "Step 5 of 10: 50% picture, 50% static",
  );
  await expect(lab.getByTestId("cell-2-2")).toHaveText("5.5");
  await expect(lab.getByTestId("worked-readout")).toContainText("shows 5.5");
  // Step 6 reads 6.2, step 7 reads 6.9, and step 8 is the first step above 7 (7.6).
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("6");
  await expect(lab.getByTestId("cell-2-2")).toHaveText("6.2");
  await expect(lab.getByTestId("worked-readout")).toContainText("shows 6.2");
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("7");
  await expect(lab.getByTestId("cell-2-2")).toHaveText("6.9");
  await page.keyboard.press("ArrowRight");
  await expect(lab.getByTestId("cell-2-2")).toHaveText("7.6");
  await expect(lab.getByTestId("worked-readout")).toContainText("shows 7.6");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveValue("5");

  // Toggling the theme must change the theme and must not reset the lab.
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(slider).toHaveValue("5");
  await expect(lab.getByTestId("cell-2-2")).toHaveText("5.5");
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(slider).toHaveValue("5");

  await expect(lab.getByRole("table")).toBeVisible();
  await expect(
    lab.getByRole("table", {
      name: "Shown values at step 5. Rows and columns count from 0.",
    }),
  ).toBeVisible();
  await expect(slider).toHaveAttribute(
    "aria-valuetext",
    "Step 5 of 10: 50% picture, 50% static. Cell row 2, column 2 shows 5.5.",
  );
  await expect(lab.getByRole("columnheader")).toHaveCount(6);
  await expect(lab.getByRole("rowheader")).toHaveCount(6);

  await slider.focus();
  await page.keyboard.press("End");
  await expect(slider).toHaveValue("10");
  await expect(lab.getByTestId("cell-2-2")).toHaveText("9.0");
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      await expect(lab.getByTestId(`cell-${row}-${col}`)).toHaveText(
        formatValue(PICTURE[row][col]),
      );
    }
  }

  await lab.getByRole("button", { name: "Back to static" }).click();
  await expect(slider).toHaveValue("0");
  await expect(lab.getByTestId("cell-2-2")).toHaveText("2.0");
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      await expect(lab.getByTestId(`cell-${row}-${col}`)).toHaveText(
        formatValue(NOISE[row][col]),
      );
    }
  }
});

test("c7-02 practice answers reveal on demand and check feedback works", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await setTheme(page, "light");
  await page.goto("/learn/genai-basics/c7-02");

  const practice = page.locator("#practice");
  const firstAnswer = practice.locator("details").nth(0);
  await expect(firstAnswer).not.toHaveAttribute("open", "");
  const secondAnswer = practice.locator("details").nth(1);
  await firstAnswer.locator("summary").click();
  await expect(firstAnswer).toHaveAttribute("open", "");
  await expect(firstAnswer.getByText("6.9", { exact: false })).toBeVisible();
  await secondAnswer.locator("summary").click();
  await expect(secondAnswer).toHaveAttribute("open", "");
  await expect(
    secondAnswer.getByText("Step 0", { exact: false }),
  ).toBeVisible();

  const check = page.locator("#check");
  const wrongOption = check.getByLabel(
    "Image generation models always copy the closest stored image.",
  );
  const correctOption = check.getByLabel(
    "A standard diffusion model starts from noise and repeatedly removes noise in small steps; other models use other methods.",
  );
  const feedback = check.getByRole("status");

  await wrongOption.check();
  await check.getByRole("button", { name: "Check answer →" }).click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toContainText("learned weights");
  const statusId = await feedback.getAttribute("id");
  expect(statusId).toBeTruthy();
  await expect(check.locator("fieldset")).toHaveAttribute(
    "aria-describedby",
    statusId as string,
  );

  await check.getByRole("button", { name: "Try again" }).click();
  await expect(wrongOption).not.toBeChecked();
  await expect(check.getByRole("radio").first()).toBeFocused();
  await expect(feedback).toBeEmpty();

  await correctOption.check();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(correctOption).toBeChecked();
  await check.getByRole("button", { name: "Check answer →" }).click();
  await expect(feedback).toContainText("✓ Correct.");
});

test("c7-02 image renders and the figure has a caption (dark, 1440)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await setTheme(page, "dark");
  await page.goto("/learn/genai-basics/c7-02");
  const figure = page.locator("#denoise figure");
  await expect(figure.locator("figcaption")).toContainText("One step is shown");
  await expect(figure.locator("img")).toHaveAttribute("src", /denoising/);
  await expect
    .poll(() =>
      figure
        .locator("img")
        .evaluate((element) => (element as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
});
