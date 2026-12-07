import { test, expect, type Page } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c10-05/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c10-05 task-specific evaluation`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (t) => localStorage.setItem("genai-theme", t),
        theme,
      );
      const problems: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(m.text());
      });
      page.on("pageerror", (e) => problems.push(e.message));

      await page.goto("/learn/genai-basics/c10-05");

      // Section order matches meta.json.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // All 4 educational figures load cleanly with descriptive alt text (>40 chars).
      await expect(page.locator("article figure img")).toHaveCount(4);
      await expectFigure(page, "roadmap", /^Comparison of Public benchmark/);
      await expectFigure(page, "test-set", /^Three input groups/);
      await expectFigure(page, "rubric", /^Comparison of Vague rating/);
      await expectFigure(page, "graders", /^Three side-by-side cards/);

      // Interactive rubric lab: score "Invented date" and compare with graders.
      const lab = page.getByTestId("rubric-lab");
      const compareBtn = lab.getByRole("button", {
        name: "Compare with graders",
      });
      await expect(compareBtn).toBeDisabled();

      await lab
        .getByRole("group", { name: "1. Matches the order record" })
        .getByRole("button", { name: "Fail" })
        .click();
      await lab
        .getByRole("group", { name: "2. Addresses the customer's question" })
        .getByRole("button", { name: "Pass" })
        .click();
      await lab
        .getByRole("group", { name: "3. Follows format rules" })
        .getByRole("button", { name: "Pass" })
        .click();

      await expect(compareBtn).toBeEnabled();
      await compareBtn.click();

      const comparison = lab.getByTestId("grader-comparison");
      await expect(comparison).toContainText(
        "Your criterion scores match the example human review.",
      );
      await expect(comparison).toContainText(
        "Format only: Pass (2 criteria not checked)",
      );

      // Hovering an active pressed button maintains contrasting text and background.
      const activeTab = lab.getByRole("button", {
        name: "Case 1: Arrival time",
      });
      await expect(activeTab).toHaveAttribute("aria-pressed", "true");
      await activeTab.hover();
      const tabStyle = await activeTab.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(tabStyle.color).not.toBe(tabStyle.bg);
      // Should stay on accent fill, not fall back to --panel.
      const panelBg = await page.evaluate(() => {
        const div = document.createElement("div");
        div.style.backgroundColor = "var(--panel)";
        document.body.appendChild(div);
        const bg = getComputedStyle(div).backgroundColor;
        div.remove();
        return bg;
      });
      expect(tabStyle.bg).not.toBe(panelBg);

      // Reset clears the current case's marks and hides the comparison.
      await lab.getByRole("button", { name: "Reset case" }).click();
      await expect(compareBtn).toBeDisabled();
      await expect(comparison).toHaveCount(0);

      // Switch to "Case 3: Address change" and verify theme toggle preserves lab state.
      await lab.getByRole("button", { name: "Case 3: Address change" }).click();
      await lab
        .getByRole("group", { name: "1. Matches the order record" })
        .getByRole("button", { name: "Pass" })
        .click();
      await lab
        .getByRole("group", { name: "2. Addresses the customer's question" })
        .getByRole("button", { name: "Fail" })
        .click();
      await lab
        .getByRole("group", { name: "3. Follows format rules" })
        .getByRole("button", { name: "Pass" })
        .click();
      await compareBtn.click();
      await expect(comparison).toContainText(
        "Grader comparison: Case 3: Address change",
      );

      // Toggle theme via the header button and verify lab state persists.
      const themeBtn = page.getByRole("button", { name: /theme/i });
      if ((await themeBtn.count()) > 0) {
        await themeBtn.first().click();
        await expect(comparison).toContainText(
          "Grader comparison: Case 3: Address change",
        );
      }

      // Knowledge check: wrong feedback, retry, then correct answer.
      const check = page.locator("#check");
      await check
        .getByRole("radio", { name: /switching to a newer public benchmark/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "Another public benchmark still tests general tasks",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", { name: /verify only format rules/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Bounded horizontal overflow.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }

async function expectFigure(page: Page, section: string, alt: RegExp) {
  const figure = page.locator(`section#${section} figure img`);
  await expect(figure).toHaveCount(1);
  await expect(figure.locator("xpath=..").locator("figcaption")).toHaveText(
    /\S/,
  );
  await figure.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      figure.evaluate(
        (el) =>
          (el as HTMLImageElement).complete &&
          (el as HTMLImageElement).naturalWidth > 0,
      ),
    )
    .toBe(true);
  await expect(figure).toHaveAttribute("alt", alt);
  expect(((await figure.getAttribute("alt")) ?? "").length).toBeGreaterThan(40);
}
