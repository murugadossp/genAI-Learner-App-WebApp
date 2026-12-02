import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c6-07/meta.json";

const screenshotDir = "/tmp/c6-07-rendered";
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
  pixels:
    "Pixels as numbers: A vision model reads brightness values in a grid. A 5x5 icon flows across an arrow labelled Write each tile's value to Pixel numbers showing two rows of 0 0 0 0 0 and three rows of 0 0 9 9 9, with Dark = 0 and Bright = 9. Analogy: Like a mosaic where every tile has a brightness score. Key takeaways: One brightness value per pixel in this grayscale example. Color images typically stack three grids (RGB).",
  filters:
    "Local 3x3 filter: Multiply matching cells and add them up. Patch at (2, 1) with three rows of 0, 9, 9 and a 3x3 filter with three rows of -1, 0, 1 flow across Multiply and add to Score: +27. Analogy: Like sliding a small window over one patch at a time. Key takeaways: A filter scores one local patch at a time. The same 9 weights slide across the grid.",
  "feature-maps":
    "Feature map: One score for every filter position. 5x5 pixels with patch (2, 1) outlined flows across Slide 3x3 filter to a 3x3 feature map showing 9 9 0, 18 18 0, and 27 27 0 with 27 highlighted. Analogy: Like a grid marking where a pattern stands out. Key takeaways: +27 marks the largest right-minus-left difference in this image. A layer can run many learned filters at once.",
};

for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c6-07 layout, images, and metadata`, async ({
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

      await page.goto("/learn/genai-basics/c6-07");

      await expect(page.locator(".eyebrow").first()).toContainText(
        "Neural Networks and Deep Learning / Lesson 07",
      );
      await expect(
        page.getByRole("link", { name: "← Learning path" }),
      ).toHaveAttribute("href", "/course/chapter-6");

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
        path: join(screenshotDir, `c6-07-${width}-${theme}.png`),
        fullPage: true,
      });
      expect(errors).toEqual([]);
    });
  }
}

test("c6-07 convolution lab, hover contrast, theme persistence, practice, and check", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-07");

  const lab = page.getByTestId("convolution-lab");
  const verticalBtn = lab.getByRole("button", { name: "Vertical step" });
  const horizontalBtn = lab.getByRole("button", { name: "Horizontal step" });
  const averageBtn = lab.getByRole("button", { name: "Average brightness" });

  await expect(verticalBtn).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("active-score")).toHaveText("Score: +27");
  await expect(lab.getByTestId("patch-position")).toContainText("Patch (2, 1)");
  await expect(lab.getByRole("status")).toContainText(
    "Vertical step at patch (2, 1) gives score +27",
  );

  // Hover active filter button and verify >= 4.5:1 contrast
  await verticalBtn.hover();
  const activeFilterColors = await verticalBtn.evaluate((element) => {
    const style = getComputedStyle(element);
    return { fg: style.color, bg: style.backgroundColor };
  });
  expect(
    contrastRatio(activeFilterColors.fg, activeFilterColors.bg),
  ).toBeGreaterThanOrEqual(4.5);

  // Click (2, 2) inside uniform 9s -> 0
  const cell22 = lab.getByTestId("map-cell-2-2");
  await cell22.click();
  await expect(cell22).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("active-score")).toHaveText("Score: 0");

  // Hover active feature map cell and verify >= 4.5:1 contrast
  await cell22.hover();
  const activeCellColors = await cell22.evaluate((element) => {
    const style = getComputedStyle(element);
    return { fg: style.color, bg: style.backgroundColor };
  });
  expect(
    contrastRatio(activeCellColors.fg, activeCellColors.bg),
  ).toBeGreaterThanOrEqual(4.5);

  // Switch to Horizontal step -> (2, 2) stays 0, click (1, 2) -> +27
  await horizontalBtn.click();
  await expect(horizontalBtn).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("active-score")).toHaveText("Score: 0");
  await lab.getByTestId("map-cell-1-2").click();
  await expect(lab.getByTestId("active-score")).toHaveText("Score: +27");

  // Switch to Average brightness and click (2, 2) -> 9
  await averageBtn.click();
  await expect(averageBtn).toHaveAttribute("aria-pressed", "true");
  await cell22.click();
  await expect(lab.getByTestId("active-score")).toHaveText("Score: 9");

  // Previous / Next patch buttons
  await lab.getByRole("button", { name: "Previous patch" }).click();
  await expect(lab.getByTestId("patch-position")).toContainText("Patch (2, 1)");
  await expect(lab.getByTestId("active-score")).toHaveText("Score: 6");
  await lab.getByRole("button", { name: "Next patch" }).click();
  await expect(lab.getByTestId("patch-position")).toContainText("Patch (2, 2)");
  await expect(lab.getByTestId("active-score")).toHaveText("Score: 9");

  // Reset returns to Vertical step at (2, 1)
  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(verticalBtn).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("patch-position")).toContainText("Patch (2, 1)");
  await expect(lab.getByTestId("active-score")).toHaveText("Score: +27");

  // Move to Average brightness at (2, 2) and answer practice item before theme toggle
  await averageBtn.click();
  await cell22.click();

  const practice = page.getByTestId("filter-practice");
  const item1 = practice.getByTestId("practice-uniform-patch");
  const item1Group = item1.getByRole("group");
  const item1Desc = await item1Group.getAttribute("aria-describedby");
  expect(item1Desc).toBeTruthy();
  await expect(item1.locator(`[id="${item1Desc}"]`)).toHaveAttribute(
    "role",
    "status",
  );
  await item1.getByRole("radio", { name: /^0\s/ }).check();
  await expect(item1.getByRole("status")).toContainText("Correct");

  const item2 = practice.getByTestId("practice-weight-sharing");
  await item2.getByRole("radio", { name: /^9 shared weights/ }).check();
  await expect(item2.getByRole("status")).toContainText("9 weights");

  const item3 = practice.getByTestId("practice-edges-claim");
  await item3.getByRole("radio", { name: /^Too sweeping/ }).check();
  await expect(item3.getByRole("status")).toContainText("texture");

  // Quiz wrong -> retry -> correct
  const check = page.locator("#check");
  const fieldset = check.getByRole("group");
  const feedbackId = await fieldset.getAttribute("aria-describedby");
  expect(feedbackId).toBeTruthy();
  await expect(check.locator(`[id="${feedbackId}"]`)).toHaveAttribute(
    "role",
    "status",
  );

  await check
    .getByRole("radio", {
      name: /Only 1 weight is applied to the center pixel/,
    })
    .check();
  await check.getByRole("button", { name: "Check answer" }).click();
  await expect(check.getByRole("status")).toContainText("uses all 9 weights");

  // Switch theme mid-flow and verify lab, practice, and check state persist
  await page
    .getByRole("button", { name: "Switch color theme" })
    .first()
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(averageBtn).toHaveAttribute("aria-pressed", "true");
  await expect(lab.getByTestId("active-score")).toHaveText("Score: 9");
  await expect(item1.getByRole("radio", { name: /^0\s/ })).toBeChecked();
  await expect(check.getByRole("status")).toContainText("uses all 9 weights");

  await check.getByRole("button", { name: "Try again" }).click();
  await expect(check.getByRole("status")).toBeEmpty();
  await check
    .getByRole("radio", {
      name: /same 9 weights are reused at all 9 valid 3×3 patch positions/,
    })
    .check();
  await check.getByRole("button", { name: "Check answer" }).click();
  await expect(check.getByRole("status")).toContainText("Correct");
});
