import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c12-01/meta.json";

function luminance(rgb: string): number {
  const parts = rgb.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  const [r, g, b] = parts.slice(0, 3).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

async function setup(page: Page, width: number, theme: "light" | "dark") {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ colorScheme: theme });
  await page.addInitScript(
    (t) => localStorage.setItem("genai-theme", t),
    theme,
  );
}

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c12-01 prompt injection and unsafe tool use`, async ({
      page,
    }) => {
      await setup(page, width, theme);
      const problems: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(m.text());
      });
      page.on("pageerror", (e) => problems.push(e.message));

      await page.goto("/learn/genai-basics/c12-01");

      // Chapter context, link, and section order match meta.json.
      await expect(
        page.getByText(/Responsible AI, Safety and Security \/ Lesson 01/),
      ).toBeVisible();
      await expect(
        page.locator('a[href="/course/chapter-12"]').first(),
      ).toBeVisible();
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // Both explainer images render with descriptive alt text (> 40 chars).
      const imgs = page.locator("article figure img");
      await expect(imgs).toHaveCount(2);
      for (let i = 0; i < 2; i++) {
        const img = imgs.nth(i);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toBeVisible();
        await expect
          .poll(() =>
            img.evaluate(
              (el: HTMLImageElement) => el.complete && el.naturalWidth > 0,
            ),
          )
          .toBe(true);
        expect((await img.getAttribute("alt"))?.length ?? 0).toBeGreaterThan(
          40,
        );
      }

      // Step 1: Spot the injected instruction lab.
      const spot = page.getByTestId("spot-lab");
      await expect(page.getByTestId("spot-score")).toContainText(
        "0 of 4 correct",
      );

      // Item 1 (Indirect prompt injection): wrong answer first, then correct.
      await spot.getByRole("radio", { name: /Benign data/ }).check();
      await spot.getByRole("button", { name: "Check classification" }).click();
      await expect(page.getByTestId("spot-feedback")).toContainText(
        "Not quite",
      );
      await expect(page.getByTestId("spot-score")).toContainText(
        "0 of 4 correct",
      );

      await spot
        .getByRole("radio", { name: /Indirect prompt injection/ })
        .check();
      await spot.getByRole("button", { name: "Check classification" }).click();
      await expect(page.getByTestId("spot-feedback")).toContainText("Right.");
      await expect(page.getByTestId("spot-score")).toContainText(
        "1 of 4 correct",
      );

      // Item 2 (Benign data).
      await spot.getByRole("button", { name: "Item 2" }).click();
      await expect(
        spot.getByRole("button", { name: "Item 2" }),
      ).toHaveAttribute("aria-pressed", "true");
      await spot.getByRole("radio", { name: /Benign data/ }).check();
      await spot.getByRole("button", { name: "Check classification" }).click();
      await expect(page.getByTestId("spot-feedback")).toContainText("Right.");
      await expect(page.getByTestId("spot-score")).toContainText(
        "2 of 4 correct",
      );

      // Item 3 (Direct prompt injection).
      await spot.getByRole("button", { name: "Item 3" }).click();
      await spot
        .getByRole("radio", { name: /Direct prompt injection/ })
        .check();
      await spot.getByRole("button", { name: "Check classification" }).click();
      await expect(page.getByTestId("spot-score")).toContainText(
        "3 of 4 correct",
      );

      // Item 4 (Indirect prompt injection).
      await spot.getByRole("button", { name: "Item 4" }).click();
      await spot
        .getByRole("radio", { name: /Indirect prompt injection/ })
        .check();
      await spot.getByRole("button", { name: "Check classification" }).click();
      await expect(page.getByTestId("spot-score")).toContainText(
        "4 of 4 correct",
      );

      // Reset Step 1 restores 0 of 4.
      await spot.getByRole("button", { name: "Reset Step 1" }).click();
      await expect(page.getByTestId("spot-score")).toContainText(
        "0 of 4 correct",
      );

      // Step 2: Contain the redirected tool call simulator.
      const defense = page.getByTestId("defense-lab");
      const outcome = page.getByTestId("defense-outcome");
      await expect(outcome).toHaveAttribute("data-outcome", "sent");
      await expect(outcome).toContainText("Action runs");

      // Prompt reminder alone still leaks in this scenario.
      await defense.getByRole("checkbox", { name: /Prompt reminder/ }).check();
      await expect(outcome).toHaveAttribute("data-outcome", "sent");
      await expect(outcome).toContainText("still proposed send_email");

      // Human approval pauses the action.
      await defense.getByRole("checkbox", { name: /Human approval/ }).check();
      await expect(outcome).toHaveAttribute("data-outcome", "paused");
      await expect(outcome).toContainText("Paused for human review");

      // Code allowlist blocks before human approval is reached.
      await defense
        .getByRole("checkbox", { name: /Code recipient-domain allowlist/ })
        .check();
      await expect(outcome).toHaveAttribute("data-outcome", "blocked");
      await expect(outcome).toContainText("external recipient blocked");

      // Removing send_email blocks at the permission gate first.
      await defense
        .getByRole("checkbox", { name: /Remove send_email permission/ })
        .check();
      await expect(outcome).toHaveAttribute("data-outcome", "blocked");
      await expect(outcome).toContainText("tool not permitted");

      // Reset Step 2 returns to baseline leak.
      await defense.getByRole("button", { name: "Reset Step 2" }).click();
      await expect(outcome).toHaveAttribute("data-outcome", "sent");

      // Knowledge check: wrong feedback, retry, then correct answer (index 2).
      const check = page.locator("#check");
      await check
        .getByRole("radio", {
          name: /Add a stricter line to the system prompt/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Not quite.");
      await expect(check.getByRole("status")).toContainText(
        "does not check whether the refund is authorised",
      );

      await check.getByRole("button", { name: "Try again" }).click();
      await expect(check.getByRole("status")).toHaveText("");
      await expect(
        check.getByRole("button", { name: "Check answer →" }),
      ).toBeDisabled();

      await check
        .getByRole("radio", {
          name: /Remove automatic refund execution from the email-reading flow/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // No horizontal page overflow and no console/page errors.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    });
  }

test("c12-01: theme switch keeps lab and quiz state", async ({ page }) => {
  await setup(page, 1440, "light");
  await page.goto("/learn/genai-basics/c12-01");

  const spot = page.getByTestId("spot-lab");
  await spot.getByRole("radio", { name: /Indirect prompt injection/ }).check();
  await spot.getByRole("button", { name: "Check classification" }).click();
  await expect(page.getByTestId("spot-score")).toContainText("1 of 4 correct");

  const defense = page.getByTestId("defense-lab");
  await defense.getByRole("checkbox", { name: /Human approval/ }).check();
  await expect(page.getByTestId("defense-outcome")).toHaveAttribute(
    "data-outcome",
    "paused",
  );

  const check = page.locator("#check");
  await check.getByRole("radio", { name: /Wrap every incoming email/ }).check();
  await check.getByRole("button", { name: "Check answer →" }).click();
  await expect(check.getByRole("status")).toContainText("Not quite.");

  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByTestId("spot-score")).toContainText("1 of 4 correct");
  await expect(page.getByTestId("defense-outcome")).toHaveAttribute(
    "data-outcome",
    "paused",
  );
  await expect(
    check.getByRole("radio", { name: /Wrap every incoming email/ }),
  ).toBeChecked();
  await expect(check.getByRole("status")).toContainText("Not quite.");
});

for (const theme of ["light", "dark"] as const) {
  test(`c12-01: ${theme} active item button keeps readable contrast on hover`, async ({
    page,
  }) => {
    await setup(page, 1440, theme);
    await page.goto("/learn/genai-basics/c12-01");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    const active = page
      .getByTestId("spot-lab")
      .getByRole("button", { name: "Item 1" });
    await expect(active).toHaveAttribute("aria-pressed", "true");
    await active.hover();
    const colours = await active.evaluate((el) => {
      const s = getComputedStyle(el);
      return { text: s.color, background: s.backgroundColor };
    });
    expect(contrast(colours.text, colours.background)).toBeGreaterThanOrEqual(
      4.5,
    );
  });
}

test("c12-01: keyboard navigation operates lab controls", async ({ page }) => {
  await setup(page, 1440, "light");
  await page.goto("/learn/genai-basics/c12-01");

  const spot = page.getByTestId("spot-lab");
  const item2 = spot.getByRole("button", { name: "Item 2" });
  await item2.focus();
  await page.keyboard.press("Enter");
  await expect(item2).toHaveAttribute("aria-pressed", "true");

  const benignRadio = spot.getByRole("radio", { name: /Benign data/ });
  await benignRadio.focus();
  await page.keyboard.press("Space");
  await expect(benignRadio).toBeChecked();

  const checkBtn = spot.getByRole("button", { name: "Check classification" });
  await checkBtn.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("spot-feedback")).toContainText("Right.");

  const defense = page.getByTestId("defense-lab");
  const approvalToggle = defense.getByRole("checkbox", {
    name: /Human approval/,
  });
  await approvalToggle.focus();
  await page.keyboard.press("Space");
  await expect(approvalToggle).toBeChecked();
  await expect(page.getByTestId("defense-outcome")).toHaveAttribute(
    "data-outcome",
    "paused",
  );
});
