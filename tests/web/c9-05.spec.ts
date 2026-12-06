import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c9-05/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c9-05 permissions and approval gates lesson`, async ({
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

      await page.goto("/learn/genai-basics/c9-05");

      // Section order matches meta.json.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // Both code-drawn flows are labelled figures with visible steps.
      await expect(
        page.getByRole("figure", {
          name: "The scope check, one step at a time.",
        }),
      ).toContainText("Software checks scope");
      await expect(
        page.getByRole("figure", {
          name: "How a Tier 2 action passes the gate.",
        }),
      ).toContainText("Approval gate: a person reads");

      // The five-action table is reachable by role.
      const table = page.getByRole("table", {
        name: /Five actions in the shop/,
      });
      await expect(table.getByRole("row")).toHaveCount(6);

      // Lab: a wrong control gets its specific feedback; the score updates.
      const itemA = page.getByRole("group", {
        name: /^A\. A customer asks/,
      });
      await itemA.getByLabel("Never run from the agent").check();
      const feedbackA = page.getByText(
        /^Not quite\. Looking up a status is in scope/,
      );
      await expect(feedbackA).toBeVisible();
      // The explanation is announced when it changes, not only shown.
      await expect(feedbackA).toHaveAttribute("aria-live", "polite");
      await itemA.getByLabel("Run and log").check();
      await expect(
        page.getByText(/^Right\. The lookup is in scope/),
      ).toBeVisible();
      await expect(
        page.getByText("1 of 5 correct (1 answered)."),
      ).toBeVisible();

      // Lab theme persistence: a theme change keeps the answered control.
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
      await expect(itemA.getByLabel("Run and log")).toBeChecked();
      await expect(
        page.getByText("1 of 5 correct (1 answered)."),
      ).toBeVisible();

      // Answer the other four items with their correct controls.
      await page
        .getByRole("group", { name: /^B\. The agent saves a reply/ })
        .getByLabel("Run and log")
        .check();
      await page
        .getByRole("group", { name: /^C\. The agent sends a reply/ })
        .getByLabel("Run after a person approves")
        .check();
      await page
        .getByRole("group", { name: /^D\. The agent issues a \$25 refund/ })
        .getByLabel("Run after a person approves")
        .check();
      await page
        .getByRole("group", { name: /^E\. The agent is asked/ })
        .getByLabel("Never run from the agent")
        .check();
      await expect(
        page.getByText("5 of 5 correct (5 answered)."),
      ).toBeVisible();

      // Reset clears the lab and keeps keyboard focus on the Reset button.
      const reset = page.getByRole("button", { name: "Reset" });
      await reset.click();
      await expect(reset).toBeFocused();
      await expect(
        page.getByText("Choose a control for each action."),
      ).toBeVisible();
      await expect(itemA.getByLabel("Run and log")).not.toBeChecked();

      // Knowledge check: wrong option gives its own feedback, then retry.
      const check = page.locator("#check");
      await check.getByRole("radio", { name: /No limits/ }).check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "Usefulness does not require removing every check",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", { name: /Lookups and drafts run with logging/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Back link goes to the Chapter 9 course page.
      await expect(
        page.getByRole("link", { name: /Back to Chapter 9/ }),
      ).toHaveAttribute("href", "/course/chapter-9");

      // No horizontal page overflow at this width. The table scrolls inside its box.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }
