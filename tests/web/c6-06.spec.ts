import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c6-06/meta.json";

const screenshotDir = "/tmp/c6-06-rendered";

const EXPECTED_IMAGES = [
  {
    sectionId: "vectors",
    alt: "Infographic: Item to vector. An embedding represents an item as numbers. Flow: Iced coffee to Toy scoring rule to Vector: (2, 3) to Plot on 2D map on a 0 to 10 square grid with axis ticks 0, 5, 10 and a dot at (2, 3). Analogy: Like a map pin turning a place into coordinates. Key takeaways: A vector is an ordered list of numbers; An embedding can have many coordinates.",
  },
  {
    sectionId: "distance",
    alt: "Infographic: Embedding distance. On this map, closer points score as more similar. On a 2D plot, Iced coffee (2, 3) connects by a straight segment labeled 4.00 to Lemonade (2, 7) and by a straight segment labeled 7.07 to Hot coffee (9, 2). Analogy: Like seating guests by one rule, not every trait. Key takeaways: Distance reflects what the map measures; Close points need not share the same meaning.",
  },
  {
    sectionId: "model-task",
    alt: "Infographic: Two maps, different nearest neighbor. In these maps, changing the map changes the nearest item. Nearest other item to Iced coffee: Map A: Temp & sweet links Iced coffee (2, 3) by 4.00 to Lemonade (2, 7); Map B: Menu & caffeine links Iced coffee (2, 9) by 1.00 to Hot coffee (2, 8). Analogy: Like sorting the same books by color or by topic. Key takeaways: Usefulness depends on the model and task; Embedding distance is not fixed meaning.",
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
      width + "px " + theme + ": c6-06 embeddings lesson",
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

        await page.goto("/learn/genai-basics/c6-06");

        await expect(page.locator(".eyebrow").first()).toContainText(
          "Neural Networks and Deep Learning / Lesson 06",
        );
        await expect(
          page.getByRole("link", { name: "← Learning path" }),
        ).toHaveAttribute("href", "/course/chapter-6");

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
          "Embeddings: representing similarity",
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
          `c6-06-${width}-${theme}.png`,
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

test("c6-06 interactive map lab, active-button hover contrast, practice, and check", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-06");

  const lab = page.getByTestId("embedding-map-lab");
  const neighborList = lab.getByTestId("neighbor-list");
  const pinStatus = lab.getByTestId("pin-status");
  const liveStatus = lab.getByTestId("lab-live-status");

  // Default: Map A snapped to Iced coffee (excluded from its own neighbor list).
  await expect(pinStatus).toContainText("Snapped to Iced coffee");
  await expect(pinStatus).toContainText("(2, 3)");
  await expect(neighborList.locator("li")).toHaveCount(5);
  await expect(neighborList.getByTestId("neighbor-iced-coffee")).toHaveCount(0);
  await expect(neighborList.getByTestId("neighbor-lemonade")).toContainText(
    "#1",
  );
  await expect(neighborList.getByTestId("neighbor-lemonade")).toContainText(
    "4.00",
  );
  await expect(neighborList.getByTestId("neighbor-hot-coffee")).toContainText(
    "Tie #4",
  );
  await expect(neighborList.getByTestId("neighbor-hot-coffee")).toContainText(
    "7.07",
  );

  // Hover active aria-pressed="true" Map A button and verify contrast >= 4.5:1.
  const mapABtn = lab.getByRole("button", { name: "Map A: Temp & sweetness" });
  await expect(mapABtn).toHaveAttribute("aria-pressed", "true");
  await mapABtn.hover();
  const hoverColors = await mapABtn.evaluate((btn) => {
    const cs = getComputedStyle(btn);
    return { color: cs.color, bg: cs.backgroundColor };
  });
  expect(
    contrastRatio(hoverColors.color, hoverColors.bg),
  ).toBeGreaterThanOrEqual(4.5);

  // Switch to Map B while staying snapped to Iced coffee.
  const mapBBtn = lab.getByRole("button", { name: "Map B: Menu & caffeine" });
  await mapBBtn.click();
  await expect(mapBBtn).toHaveAttribute("aria-pressed", "true");
  await expect(pinStatus).toContainText("Snapped to Iced coffee");
  await expect(pinStatus).toContainText("(2, 9)");
  await expect(neighborList.locator("li")).toHaveCount(5);
  await expect(neighborList.getByTestId("neighbor-iced-coffee")).toHaveCount(0);
  await expect(neighborList.getByTestId("neighbor-hot-coffee")).toContainText(
    "#1",
  );
  await expect(neighborList.getByTestId("neighbor-hot-coffee")).toContainText(
    "1.00",
  );
  await expect(neighborList.getByTestId("neighbor-lemonade")).toContainText(
    "8.00",
  );
  await lab.scrollIntoViewIfNeeded();
  mkdirSync(screenshotDir, { recursive: true });
  const mapBScreenshotPath = join(screenshotDir, "c6-06-lab-map-b.png");
  rmSync(mapBScreenshotPath, { force: true });
  await lab.screenshot({ path: mapBScreenshotPath });

  // Clicking an SVG marker snaps to that item.
  await lab.getByTestId("marker-apple-pie").click();
  await expect(pinStatus).toContainText("Snapped to Apple pie");
  await expect(pinStatus).toContainText("(8, 1)");
  await expect(neighborList.getByTestId("neighbor-ice-cream")).toContainText(
    "1.00",
  );

  // Free pin (2, 5) on Map A -> exact 2.00 tie for #1 between Iced coffee & Lemonade.
  await lab.getByRole("button", { name: "Free pin (2, 5)" }).click();
  await expect(pinStatus).toContainText("Free pin");
  await expect(pinStatus).toContainText("(2, 5)");
  await expect(neighborList.locator("li")).toHaveCount(6);
  await expect(neighborList.getByTestId("neighbor-iced-coffee")).toContainText(
    "Tie #1",
  );
  await expect(neighborList.getByTestId("neighbor-iced-coffee")).toContainText(
    "2.00",
  );
  await expect(neighborList.getByTestId("neighbor-lemonade")).toContainText(
    "Tie #1",
  );
  await expect(neighborList.getByTestId("neighbor-lemonade")).toContainText(
    "2.00",
  );

  // Keyboard move button updates coordinates and keeps free mode.
  const rightBtn = lab.getByRole("button", { name: "Right (x + 1)" });
  await rightBtn.focus();
  await page.keyboard.press("Enter");
  await expect(pinStatus).toContainText("(3, 5)");
  await expect(liveStatus).toContainText("Free pin at (3, 5)");

  // Dragging the SVG pin updates coordinates and enters free mode.
  await lab.getByRole("button", { name: "Snap to Iced coffee" }).click();
  await expect(pinStatus).toContainText("Snapped to Iced coffee");
  await lab.getByTestId("embedding-svg").scrollIntoViewIfNeeded();
  const pinBox = await lab.getByTestId("active-pin").boundingBox();
  if (!pinBox) throw new Error("Expected active-pin bounding box");
  await page.mouse.move(
    pinBox.x + pinBox.width / 2,
    pinBox.y + pinBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    pinBox.x + pinBox.width / 2 + 80,
    pinBox.y + pinBox.height / 2 - 40,
    { steps: 5 },
  );
  await page.mouse.up();
  await expect(pinStatus).toContainText("Free pin");
  await expect(pinStatus).not.toContainText("(2, 3)");

  // Theme switch preserves lab state.
  const beforeThemeText = (await pinStatus.textContent()) ?? "";
  await page
    .getByRole("button", { name: "Switch color theme" })
    .first()
    .click();
  await expect(pinStatus).toHaveText(beforeThemeText);
  await expect(mapABtn).toHaveAttribute("aria-pressed", "true");

  // Reset restores Map A snapped to Iced coffee (2, 3).
  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(pinStatus).toContainText("Snapped to Iced coffee");
  await expect(pinStatus).toContainText("(2, 3)");
  await expect(neighborList.locator("li")).toHaveCount(5);

  // Keyboard Enter on a neighbor-row button moves focus into the active-pin summary (not document.body).
  const lemonadeRowBtn = neighborList
    .getByTestId("neighbor-lemonade")
    .getByRole("button");
  await lemonadeRowBtn.focus();
  await page.keyboard.press("Enter");
  await expect(pinStatus).toContainText("Snapped to Lemonade");
  await expect(pinStatus).toContainText("(2, 7)");
  await expect(pinStatus).toBeFocused();
  expect(
    await page.evaluate(
      () =>
        document.activeElement !== document.body &&
        Boolean(
          document
            .querySelector('[data-testid="embedding-map-lab"]')
            ?.contains(document.activeElement),
        ),
    ),
  ).toBeTruthy();

  // Practice items: fieldset aria-describedby + feedback + active aria-pressed hover contrast.
  const practice1 = page.getByTestId("practice-antonyms");
  await expect(practice1.locator("fieldset")).not.toHaveAttribute(
    "aria-describedby",
    /.+/,
  );
  const wrongPracticeBtn = practice1.getByRole("button", {
    name: /The two words have the same dictionary meaning/,
  });
  await wrongPracticeBtn.click();
  await expect(practice1.locator("fieldset")).toHaveAttribute(
    "aria-describedby",
    "practice-feedback-antonyms",
  );
  await expect(wrongPracticeBtn).not.toHaveAttribute("aria-describedby", /.+/);
  await expect(practice1.getByRole("status")).toContainText(
    /does not show that two words share a dictionary definition/,
  );

  const rightPracticeBtn = practice1.getByRole("button", {
    name: /In this space, the model treats the two words as similar/,
  });
  await rightPracticeBtn.click();
  await expect(rightPracticeBtn).toHaveAttribute("aria-pressed", "true");
  await rightPracticeBtn.hover();
  const practiceColors = await rightPracticeBtn.evaluate((btn) => {
    const cs = getComputedStyle(btn);
    return { color: cs.color, bg: cs.backgroundColor };
  });
  expect(
    contrastRatio(practiceColors.color, practiceColors.bg),
  ).toBeGreaterThanOrEqual(4.5);
  await expect(practice1.getByRole("status")).toContainText("Correct.");

  // Knowledge check: wrong -> retry -> correct.
  const quiz = page.locator("#check");
  const feedback = quiz.getByRole("status");
  await quiz
    .getByLabel(
      /The closeness proves that hiking boots and waterproof socks have the same dictionary meaning/,
    )
    .check();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  await expect(feedback).toContainText("Not quite.");
  await expect(feedback).toContainText("how this model scored the items");

  await quiz.getByRole("button", { name: "Try again" }).click();
  await quiz
    .getByLabel(/That ranking shows only how this search-trained model/)
    .check();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  await expect(feedback).toContainText("Correct.");
  await expect(feedback).toContainText(
    "only how this search-trained model ranked the items",
  );
});
