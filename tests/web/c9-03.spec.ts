import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c9-03/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c9-03 agent loop lesson`, async ({ page }) => {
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

      await page.goto("/learn/genai-basics/c9-03");
      // Loading the page does not move focus into the lab. Wait until the lab has hydrated.
      await expect(page.locator("[data-hydrated='true']")).toHaveCount(1);
      expect(
        await page.evaluate(
          () =>
            document.activeElement === document.body ||
            document.activeElement === document.documentElement,
        ),
      ).toBe(true);

      // Section order matches meta.json.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // The explainer image renders with descriptive alt text.
      const img = page.locator("article figure img");
      await expect(img).toHaveCount(1);
      await expect(img).toBeVisible();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
      expect((await img.getAttribute("alt"))?.length ?? 0).toBeGreaterThan(40);

      // Chapter context and back link use the curriculum chapter title.
      await expect(page.locator("article .eyebrow").first()).toContainText(
        "Tools and Agents Fundamentals / Lesson 03",
      );
      await expect(
        page.getByRole("link", {
          name: "Back to Tools and Agents Fundamentals →",
        }),
      ).toHaveAttribute("href", "/course/chapter-9");

      // Lab: a wrong first action gives feedback and changes nothing.
      const lab = page.locator("fieldset", {
        hasText: "What is the next action? (No observations yet.)",
      });
      const feedback = page.getByTestId("lab-feedback");
      // Lab feedback is the one live status in the lab (the quiz has its own).
      await expect(feedback).toHaveAttribute("role", "status");
      // Exactly two live regions on the page: the lab feedback and the knowledge check.
      await expect(
        page.locator("#try-it [data-testid='lab-feedback']"),
      ).toHaveCount(1);
      await expect(page.locator("#try-it [role='status']")).toHaveCount(1);
      await expect(page.locator("#check [role='status']")).toHaveCount(1);
      await lab.getByLabel("Book Room 2 without checking").check();
      await page.getByRole("button", { name: "Run this action →" }).click();
      await expect(feedback).toContainText("Not quite");
      await expect(page.locator("ol[aria-label='Run log']")).toHaveCount(0);
      await expect(
        lab.getByLabel("Search rooms with at least 4 seats"),
      ).toBeVisible();

      // The right first action reveals the search results and advances.
      await lab.getByLabel("Search rooms with at least 4 seats").check();
      // Keyboard path: Tab from the chosen option reaches Run, and Enter runs it.
      await lab.getByLabel("Search rooms with at least 4 seats").focus();
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("button", { name: "Run this action →" }),
      ).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(feedback).toContainText("Right.");
      // The run log records the completed round, and focus moves to the new step.
      await expect(page.locator("ol[aria-label='Run log']")).toContainText(
        "search rooms (at least 4 seats)",
      );
      await expect(page.getByTestId("lab-knowledge")).toBeFocused();
      const midOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(midOverflow).toBeLessThanOrEqual(1);

      // Wrong second action: booking Room 2 (no screen).
      const lab2 = page.locator("fieldset", {
        hasText: "Latest observation: the search results.",
      });
      await lab2.getByLabel("Book Room 2, since it has 4 seats").check();
      await page.getByRole("button", { name: "Run this action →" }).click();
      await expect(feedback).toContainText("no screen");
      await lab2.getByLabel("Book Room 3").check();
      await page.getByRole("button", { name: "Run this action →" }).click();
      await expect(feedback).toContainText("only free room");
      // Before the second search, the earlier room list is still on the panel.
      await expect(page.getByTestId("lab-knowledge")).toContainText(
        "Earlier: Room 3: 8 seats, screen, free 2 to 3 pm.",
      );

      // Failed booking is observed; repeating it is wrong, searching again is right.
      const lab3 = page.locator("fieldset", {
        hasText: "Latest observation: the booking failed.",
      });
      await lab3.getByLabel("Book Room 3 again").check();
      await page.getByRole("button", { name: "Run this action →" }).click();
      await expect(feedback).toContainText("ignores it");
      await lab3.getByLabel("Search rooms again with the same goal").check();
      await page.getByRole("button", { name: "Run this action →" }).click();
      await expect(feedback).toContainText("Right.");
      // The fresh room list replaces the old one: the earlier "free" line for
      // Room 3 is gone and no line is left marked "Earlier".
      await expect(page.getByTestId("lab-knowledge")).not.toContainText(
        "Earlier:",
      );
      await expect(page.getByTestId("lab-knowledge")).not.toContainText(
        "Room 3: 8 seats, screen, free",
      );
      // The failed booking is still a past observation, so the panel keeps it.
      await expect(page.getByTestId("lab-knowledge")).toContainText(
        "Booking failed: Room 3",
      );
      // The fresh search shows Room 5 as free, which the next option relies on.
      await expect(page.getByTestId("lab-knowledge")).toContainText(
        "Room 5: 6 seats, screen, free 2 to 3 pm.",
      );

      // Final step reaches the goal check.
      const lab4 = page.locator("fieldset", {
        hasText: "Latest observation: the new search results.",
      });
      await lab4.getByLabel("Book Room 5").check();
      await page.getByRole("button", { name: "Run this action →" }).click();
      const log = page.locator("ol[aria-label='Run log'] li");
      await expect(log).toHaveCount(4);
      await expect(log.nth(0)).toContainText("Goal check: not met yet.");
      await expect(log.nth(1)).toContainText("Booking failed: Room 3");
      await expect(log.nth(1)).toContainText("Goal check: not met yet.");
      await expect(log.nth(2)).toContainText("Goal check: not met yet.");
      await expect(log.nth(3)).toContainText("Booked Room 5, 2 to 3 pm.");
      await expect(log.nth(3)).toContainText("Goal check: met.");
      await expect(
        page.getByText(/The goal is met, so the loop stops/),
      ).toBeVisible();
      await expect(
        page.getByText(/Goal check: Room 5 has 6 seats/),
      ).toBeFocused();
      const fullOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(fullOverflow).toBeLessThanOrEqual(1);

      // Reset restores the first step.
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(
        page.locator("fieldset", {
          hasText: "What is the next action? (No observations yet.)",
        }),
      ).toBeVisible();
      await expect(
        page.getByText(/The goal is met, so the loop stops/),
      ).toHaveCount(0);
      await expect(page.getByTestId("lab-knowledge")).toBeFocused();
      // Reset clears the run log too.
      await expect(page.locator("ol[aria-label='Run log'] li")).toHaveCount(0);
      // Reset from step one also returns focus to the step.
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(page.getByTestId("lab-knowledge")).toBeFocused();

      // Knowledge check: a wrong option gives its own feedback, then retry.
      const check = page.locator("#check");
      await check
        .getByRole("radio", { name: /Send the two copies to Printer 2 again/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("out of paper");
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", { name: /Send the two copies to Printer 1/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Theme switch changes the theme and keeps the lab round and the check answer.
      await lab.getByLabel("Search rooms with at least 4 seats").check();
      await page.getByRole("button", { name: "Run this action →" }).click();
      const round2 = page.locator("legend", {
        hasText: "Latest observation: the search results.",
      });
      await expect(round2).toBeVisible();
      const themeBefore = await page.evaluate(
        () => document.documentElement.dataset.theme ?? "",
      );
      expect(themeBefore).toBe(theme);
      await page
        .getByRole("button", { name: "Switch color theme" })
        .first()
        .click();
      const themeAfter = theme === "light" ? "dark" : "light";
      await expect
        .poll(() =>
          page.evaluate(() => document.documentElement.dataset.theme ?? ""),
        )
        .toBe(themeAfter);
      await expect(round2).toBeVisible();
      await expect(page.locator("ol[aria-label='Run log']")).toContainText(
        "search rooms (at least 4 seats)",
      );
      await expect(check.getByRole("status")).toContainText("Correct.");

      // No horizontal page overflow at this width.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }
