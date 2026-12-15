import { expect, test } from "@playwright/test";

const ROUTE = "/learn/rag-advanced/ra-14";

const EXPECTED_SECTIONS = [
  "roadmap",
  "structured-predicates",
  "pre-vs-post",
  "selectivity-and-hybrid",
  "explore",
  "quick-questions",
  "check-execution",
  "check-selectivity",
  "takeaway",
];

function parseRgb(cssColor: string): [number, number, number] {
  const match = cssColor.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/);
  if (!match) {
    throw new Error(`Unable to parse RGB color: ${cssColor}`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(
  fg: [number, number, number],
  bg: [number, number, number],
): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

test.describe("ra-14 Metadata filtering", () => {
  test("renders sections in meta.json order with chapter breadcrumb", async ({
    page,
  }) => {
    await page.goto(ROUTE);

    await expect(
      page.getByRole("heading", { level: 1, name: "Metadata filtering" }),
    ).toBeVisible();

    await expect(page.getByText("RAG Advanced / Lesson 14")).toBeVisible();

    const sectionIds = await page
      .locator("article section[id]")
      .evaluateAll((els) => els.map((el) => el.id));
    expect(sectionIds).toEqual(EXPECTED_SECTIONS);
  });

  test("exercises execution strategies, presets, predicates, reset, and active-button hover contrast", async ({
    page,
  }) => {
    await page.goto(ROUTE);

    const postBtn = page.getByRole("button", {
      name: "Post-filtering (ANN → filter)",
    });
    const preBtn = page.getByRole("button", {
      name: "Pre-filtering (filter → vector)",
    });
    const singleBtn = page.getByRole("button", {
      name: "Filter-aware (single-stage)",
    });
    const strictPresetBtn = page.getByRole("button", {
      name: "Strict EU HR 2025+ (narrow)",
    });
    const unfilteredPresetBtn = page.getByRole("button", {
      name: "Unfiltered baseline",
    });
    const zeroPresetBtn = page.getByRole("button", {
      name: "Over-constrained (0 matches)",
    });
    const resetBtn = page.getByRole("button", { name: "Reset" });
    const status = page.locator("#explore").getByRole("status");
    const strategyGroup = page.getByRole("group", {
      name: "Choose execution strategy",
    });

    const statusId = await status.getAttribute("id");
    expect(statusId).toBeTruthy();
    await expect(strategyGroup).toHaveAttribute("aria-describedby", statusId!);

    // Initial state: Post-filtering + Strict EU HR 2025+ returns 0 chunks
    await expect(postBtn).toHaveAttribute("aria-pressed", "true");
    await expect(strictPresetBtn).toHaveAttribute("aria-pressed", "true");
    await expect(status).toContainText("Post-filtering returned 0 of 3");
    await expect(status).toContainText("C07");

    // Hover active pressed buttons and verify WCAG contrast >= 4.5
    for (const activeBtn of [postBtn, strictPresetBtn]) {
      await activeBtn.hover();
      const { color, backgroundColor } = await activeBtn.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, backgroundColor: cs.backgroundColor };
      });
      const ratio = contrastRatio(parseRgb(color), parseRgb(backgroundColor));
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }

    // Switch to Pre-filtering -> C07 and C09 retrieved immediately
    await preBtn.click();
    await expect(preBtn).toHaveAttribute("aria-pressed", "true");
    await expect(status).toContainText(
      "Pre-filtering returned 2 chunks (C07, C09)",
    );

    // Switch to Filter-aware single-stage
    await singleBtn.click();
    await expect(singleBtn).toHaveAttribute("aria-pressed", "true");
    await expect(status).toContainText(
      "Filter-aware single-stage returned 2 chunks (C07, C09)",
    );

    // Switch to Unfiltered baseline -> restricted chunk C02 leaks
    await unfilteredPresetBtn.click();
    await expect(status).toContainText("restricted chunk C02");

    // Switch to Over-constrained (0 matches) -> zero-results trap
    await zeroPresetBtn.click();
    await expect(status).toContainText("zero-results trap");

    // Change year select to Any year to recover US HR active chunk C04
    await page.getByLabel("year", { exact: true }).selectOption("any");
    await expect(status).toContainText("C04");

    // Reset restores initial state
    await resetBtn.click();
    await expect(postBtn).toHaveAttribute("aria-pressed", "true");
    await expect(strictPresetBtn).toHaveAttribute("aria-pressed", "true");
    await expect(status).toContainText("Post-filtering returned 0 of 3");
  });

  test("supports wrong feedback, retry, and correct answers on both knowledge checks", async ({
    page,
  }) => {
    await page.goto(ROUTE);

    // Check 1 (correct index = 2)
    const check1 = page.locator("#check-execution");
    await check1
      .getByRole("radio", {
        name: /Both post-filtering and pre-filtering return C07/i,
      })
      .check();
    await check1.getByRole("button", { name: "Check answer →" }).click();
    await expect(check1.getByRole("status")).toContainText("Not quite.");
    await expect(check1.getByRole("status")).toContainText("rank #7");

    await check1.getByRole("button", { name: "Try again" }).click();
    await check1
      .getByRole("radio", {
        name: /Post-filtering returns 0 chunks/i,
      })
      .check();
    await check1.getByRole("button", { name: "Check answer →" }).click();
    await expect(check1.getByRole("status")).toContainText("Correct.");

    // Check 2 (correct index = 1)
    const check2 = page.locator("#check-selectivity");
    await check2
      .getByRole("radio", {
        name: /Remove every predicate, including tenant_id/i,
      })
      .check();
    await check2.getByRole("button", { name: "Check answer →" }).click();
    await expect(check2.getByRole("status")).toContainText("Not quite.");
    await expect(check2.getByRole("status")).toContainText("other-tenant");

    await check2.getByRole("button", { name: "Try again" }).click();
    await check2
      .getByRole("radio", {
        name: /Keep tenant_id and access = public locked/i,
      })
      .check();
    await check2.getByRole("button", { name: "Check answer →" }).click();
    await expect(check2.getByRole("status")).toContainText("Correct.");
  });

  test("preserves lab and quiz state across theme toggle", async ({ page }) => {
    await page.goto(ROUTE);

    const preBtn = page.getByRole("button", {
      name: "Pre-filtering (filter → vector)",
    });
    await preBtn.click();
    await expect(preBtn).toHaveAttribute("aria-pressed", "true");

    const check1 = page.locator("#check-execution");
    await check1
      .getByRole("radio", { name: /Post-filtering returns 0 chunks/i })
      .check();
    await check1.getByRole("button", { name: "Check answer →" }).click();
    await expect(check1.getByRole("status")).toContainText("Correct.");

    const themeBtn = page
      .getByRole("button", {
        name: "Switch color theme",
      })
      .first();
    await themeBtn.click();

    await expect(preBtn).toHaveAttribute("aria-pressed", "true");
    await expect(check1.getByRole("status")).toContainText("Correct.");

    // Verify active button hover contrast in toggled theme too
    await preBtn.hover();
    const { color, backgroundColor } = await preBtn.evaluate((el) => {
      const cs = window.getComputedStyle(el);
      return { color: cs.color, backgroundColor: cs.backgroundColor };
    });
    expect(
      contrastRatio(parseRgb(color), parseRgb(backgroundColor)),
    ).toBeGreaterThanOrEqual(4.5);
  });

  for (const width of [390, 768, 1440]) {
    for (const theme of ["light", "dark"] as const) {
      test(`has no horizontal overflow at ${width}px in ${theme} theme`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(ROUTE);
        await page.evaluate((t) => {
          document.documentElement.setAttribute("data-theme", t);
        }, theme);

        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(1);
      });
    }
  }
});
