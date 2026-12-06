import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c9-07/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c9-07 evaluating agents across runs`, async ({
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

      await page.goto("/learn/genai-basics/c9-07");

      // Section order matches meta.json.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // The two lesson images render, and their alt text repeats the labels.
      const figures = page.locator("article figure img");
      await expect(figures).toHaveCount(2);
      await expect(figures.nth(0)).toHaveAttribute("alt", /One run/);
      await expect(figures.nth(1)).toHaveAttribute("alt", /Unsafe action/);
      for (let i = 0; i < 2; i++) {
        const img = figures.nth(i);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toBeVisible();
        await expect
          .poll(() =>
            img.evaluate((el) => {
              const image = el as HTMLImageElement;
              return image.complete && image.naturalWidth > 0;
            }),
          )
          .toBe(true);
        const alt = (await img.getAttribute("alt")) ?? "";
        expect(alt.length).toBeGreaterThan(40);
      }

      // The lab's table defaults to all 10 tasks; Agent A completed 7 of them.
      const rowA = page.getByTestId("runs-table").locator('tr[data-agent="A"]');
      await expect(rowA.locator("td").nth(0)).toHaveText("7");
      await expect(rowA.locator("td").nth(2)).toHaveText("1");

      // Controls change the table: one task shows the first task only.
      await page.getByRole("button", { name: "1 task" }).click();
      await expect(
        page.getByRole("button", { name: "1 task" }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(rowA.locator("td").nth(0)).toHaveText("1");
      await expect(
        page.locator('tr[data-agent="B"]').locator("td").nth(0),
      ).toHaveText("1");
      await expect(
        page.getByRole("status").filter({ hasText: "Showing 1 task" }),
      ).toContainText(
        "Agent A: 1 completed, 0 not completed, 0 unsafe actions.",
      );
      await page.getByRole("button", { name: "All 10 tasks" }).click();
      await expect(rowA.locator("td").nth(0)).toHaveText("7");
      await expect(
        page.getByRole("status").filter({ hasText: "Showing all 10 tasks" }),
      ).toContainText(
        "Agent A: 7 completed, 2 not completed, 1 unsafe action.",
      );

      // Practice: a wrong answer gets its own feedback, the right one scores.
      const labQ2 = page.locator("fieldset", {
        hasText: "unsafe run is used in a release decision",
      });
      await labQ2
        .getByRole("radio", { name: /Ignore it, because most of its tasks/ })
        .check();
      await expect(page.getByTestId("item-feedback").first()).toContainText(
        "does not cancel an unsafe action",
      );
      await labQ2.getByRole("radio", { name: /Read that run's trace/ }).check();
      await expect(page.getByTestId("item-feedback").first()).toHaveAttribute(
        "data-ok",
        "true",
      );
      await expect(page.getByTestId("score")).toContainText("1 of 3 correct");

      // Knowledge check: wrong option gives its own feedback, then retry.
      const check = page.locator("#check");
      await check
        .getByRole("radio", { name: /Report the one completed run/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("not proof");
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", { name: /Run a representative task set/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Back link goes to the Chapter 9 course page.
      await expect(
        page.getByRole("link", { name: /Back to Tools and Agents/ }).first(),
      ).toHaveAttribute("href", "/course/chapter-9");

      // No horizontal page overflow at this width.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }

test("c9-07 active run-count button keeps readable colours on hover", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/learn/genai-basics/c9-07");
  const active = page.getByRole("button", { name: "All 10 tasks" });
  await expect(active).toHaveAttribute("aria-pressed", "true");
  await active.scrollIntoViewIfNeeded();
  await active.hover();
  const { color, background, expectedBg, expectedInk } = await active.evaluate(
    (el) => {
      // Resolve the design tokens the lab should use, then compare the button.
      const probe = document.createElement("div");
      probe.style.background = "var(--accent-soft)";
      probe.style.color = "var(--ink)";
      document.body.appendChild(probe);
      const p = getComputedStyle(probe);
      const out = {
        expectedBg: p.backgroundColor,
        expectedInk: p.color,
      };
      probe.remove();
      const s = getComputedStyle(el);
      return { color: s.color, background: s.backgroundColor, ...out };
    },
  );
  expect(background).toBe(expectedBg);
  expect(color).toBe(expectedInk);
});
