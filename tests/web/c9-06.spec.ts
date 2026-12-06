import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c9-06/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c9-06 failure recovery lesson`, async ({
      page,
    }, testInfo) => {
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

      await page.goto("/learn/genai-basics/c9-06");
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

      // Four explainer images render with descriptive alt text.
      const imgs = page.locator("article figure img");
      await expect(imgs).toHaveCount(4);
      for (const img of await imgs.all()) {
        // next/image lazy-loads: bring each image into view before checking it loaded.
        await img.scrollIntoViewIfNeeded();
        await expect(img).toBeVisible();
        await expect
          .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
          .toBeGreaterThan(0);
        expect((await img.getAttribute("alt"))?.length ?? 0).toBeGreaterThan(
          40,
        );
      }

      // Chapter context and back link use the curriculum chapter title.
      await expect(page.locator("article .eyebrow").first()).toContainText(
        "Tools and Agents Fundamentals / Lesson 06",
      );
      await expect(
        page.getByRole("link", {
          name: "Back to Tools and Agents Fundamentals →",
        }),
      ).toHaveAttribute("href", "/course/chapter-9");

      // Lab: the first stage needs a choice, and a wrong response changes nothing.
      const feedback = page.getByTestId("lab-feedback");
      await expect(page.locator("#try-it [role='status']")).toHaveCount(1);
      await expect(page.locator("#check [role='status']")).toHaveCount(1);
      const stage1 = page.locator("fieldset", {
        hasText: "Stage 1. The refund for C-2 timed out.",
      });
      await stage1.getByLabel("Retry the refund now").check();
      await page.getByRole("button", { name: "Run this response →" }).click();
      await expect(feedback).toContainText(
        "you do not know whether the first request refunded C-2",
      );
      await expect(stage1).toHaveAccessibleDescription(
        /do not know whether the first request refunded C-2/,
      );
      await expect(page.locator("ol[aria-label='Run log'] li")).toHaveCount(0);

      // Keyboard path: the correct lookup, Tab to Run, Enter.
      await stage1.getByLabel("Look up refunds on C-2").focus();
      await stage1.getByLabel("Look up refunds on C-2").check();
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("button", { name: "Run this response →" }),
      ).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(feedback).toContainText("Right.");
      await expect(page.locator("ol[aria-label='Run log'] li")).toHaveCount(1);
      await expect(page.getByTestId("lab-known")).toContainText(
        "Lookup: refund R-88, $40, recorded on C-2.",
      );
      // Focus moves to the new stage; the next Tab reaches its first choice.
      const stage2Set = page.locator("fieldset", {
        hasText: "Stage 2. Latest observation",
      });
      await expect(stage2Set).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(
        stage2Set.getByLabel("Record R-88 and send the confirmation email"),
      ).toBeFocused();

      // Stage 2: refunding again is wrong; recording and emailing is right.
      const stage2 = page.locator("fieldset", {
        hasText: "Stage 2. Latest observation",
      });
      await stage2.getByLabel("Refund C-2 again").check();
      await page.getByRole("button", { name: "Run this response →" }).click();
      await expect(feedback).toContainText("second refund");
      await stage2
        .getByLabel("Record R-88 and send the confirmation email")
        .check();
      await page.getByRole("button", { name: "Run this response →" }).click();
      await expect(feedback).toContainText("Right.");

      // Stage 3: handing off now with a retry left is wrong; the retry is right.
      const stage3 = page.locator("fieldset", {
        hasText: "Stage 3. Latest observation",
      });
      await stage3.getByLabel("Hand off now with a retry left").check();
      await page.getByRole("button", { name: "Run this response →" }).click();
      await expect(feedback).toContainText("retry the email up to the limit");
      await stage3.getByLabel("Retry the email").check();
      await page.getByRole("button", { name: "Run this response →" }).click();
      await expect(feedback).toContainText("within the limit");

      // Stage 4: a second retry is over the limit; the handoff with a report ends the run.
      const stage4 = page.locator("fieldset", {
        hasText: "Stage 4. Latest observation",
      });
      await stage4.getByLabel("Retry the email a second time").check();
      await page.getByRole("button", { name: "Run this response →" }).click();
      await expect(feedback).toContainText("limit is 1 retry per step");
      await stage4
        .getByLabel(
          "Ask a person to take over, with a report: refund R-88 done, email not confirmed",
        )
        .check();
      await page.getByRole("button", { name: "Run this response →" }).click();
      await expect(page.getByTestId("lab-end")).toBeFocused();
      await expect(page.getByTestId("lab-end")).toContainText("not a success");
      // The run-end state fits 390 px too (checked before Reset, as the lab is longest here).
      const endOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(endOverflow).toBeLessThanOrEqual(1);
      if (width === 390) {
        await page.screenshot({
          path: testInfo.outputPath(`c9-06-handoff-390-${theme}.png`),
          fullPage: true,
        });
      }
      const log = page.locator("ol[aria-label='Run log'] li");
      await expect(log).toHaveCount(4);

      // Theme switch keeps the lab stage (the run has ended) and the quiz answer.
      const check = page.locator("#check");
      await check
        .getByRole("radio", { name: /Refund the customer \$40 more/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "new money movement",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", { name: /Send a correction email/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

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
      await expect(page.getByTestId("lab-end")).toBeVisible();
      await expect(page.locator("ol[aria-label='Run log'] li")).toHaveCount(4);
      await expect(check.getByRole("status")).toContainText("Correct.");

      // The second check (stop with a report) works the same way.
      const stopCheck = page.locator("section.knowledge-check", {
        hasText: "The lookup tool is down",
      });
      await expect(stopCheck.locator("legend")).toContainText(
        "its one repeat also failed",
      );
      await stopCheck
        .getByRole("radio", { name: /Retry the refund now/ })
        .check();
      await stopCheck.getByRole("button", { name: "Check answer →" }).click();
      await expect(stopCheck.getByRole("status")).toContainText(
        "second refund",
      );
      await stopCheck.getByRole("button", { name: "Try again" }).click();
      await stopCheck
        .getByRole("radio", { name: /Stop and write a report/ })
        .check();
      await stopCheck.getByRole("button", { name: "Check answer →" }).click();
      await expect(stopCheck.getByRole("status")).toContainText("Correct.");

      // Reset restores the first stage and clears the log.
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(
        page.locator("fieldset", {
          hasText: "Stage 1. The refund for C-2 timed out.",
        }),
      ).toBeVisible();
      await expect(page.locator("ol[aria-label='Run log'] li")).toHaveCount(0);

      // No horizontal page overflow at this width.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }
