import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c9-04/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px ${theme}: c9-04 agent state, memory and planning lesson`, async ({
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

      await page.goto("/learn/genai-basics/c9-04");

      // Section order matches meta.json.
      const ids = await page
        .locator("article section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual(meta.sections.map((s) => s.id));

      // Both explainer images load and have descriptive alt text.
      const figures = page.locator("article figure img");
      await expect(figures).toHaveCount(2);
      await expect(figures.nth(0)).toHaveAttribute("alt", /Checkpoint/);
      await expect(figures.nth(1)).toHaveAttribute("alt", /signature page/);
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

      // Sorting lab: a wrong role gets its own feedback; the score counts both questions.
      const item1 = page.locator("li").filter({
        hasText: "A risk score the run worked out",
      });
      await item1
        .getByRole("group", { name: /Role:/ })
        .getByLabel("Plan", { exact: true })
        .check();
      await expect(item1.locator("p").last()).toContainText("Not quite");
      await expect(item1.locator("p").last()).toContainText(
        "A plan is a list of next steps",
      );
      await item1
        .getByRole("group", { name: /Role:/ })
        .getByLabel("State", { exact: true })
        .check();
      await expect(item1.locator("p").last()).toContainText(
        "Role is right. Now choose a lifetime.",
      );
      await item1
        .getByRole("group", { name: /Lifetime:/ })
        .getByLabel("Ends with this run", { exact: true })
        .check();
      await expect(item1.locator("p").last()).toContainText("Correct.");
      await expect(page.getByTestId("score")).toContainText("2 of 10 correct");

      // Changing an answer updates the score in both directions.
      await item1
        .getByRole("group", { name: /Lifetime:/ })
        .getByLabel("Available to later runs", { exact: true })
        .check();
      await expect(page.getByTestId("score")).toContainText("1 of 10 correct");

      // Answer the rest correctly, then reset.
      const correct: [string, string, string][] = [
        ["A risk score the run worked out", "State", "Ends with this run"],
        [
          "The list of documents the run still has to check",
          "Plan",
          "Ends with this run",
        ],
        [
          "A copy of the working data written to disk",
          "Memory",
          "Survives a pause or crash of this run",
        ],
        ["The client's billing contact", "Memory", "Available to later runs"],
        [
          "The model's learned numbers",
          "Weights",
          "Fixed in the model until a separate training process",
        ],
      ];
      for (const [text, role, life] of correct) {
        const li = page.locator("li").filter({ hasText: text });
        await li
          .getByRole("group", { name: /Role:/ })
          .getByLabel(role, { exact: true })
          .check();
        await li
          .getByRole("group", { name: /Lifetime:/ })
          .getByLabel(life, { exact: true })
          .check();
      }
      await expect(page.getByTestId("score")).toContainText("10 of 10 correct");
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(page.getByTestId("score")).toContainText("0 of 10 correct");

      // Knowledge check: wrong option gives its own feedback, then retry.
      const check = page.locator("#check");
      await check
        .getByRole("radio", { name: /The note is a new plan/ })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText(
        "Writing a plan is a step in a run",
      );
      await check.getByRole("button", { name: "Try again" }).click();
      await check
        .getByRole("radio", {
          name: /The note is kept in a store; weights change only in training/,
        })
        .check();
      await check.getByRole("button", { name: "Check answer →" }).click();
      await expect(check.getByRole("status")).toContainText("Correct.");

      // Back link goes to the Chapter 9 course page.
      await expect(
        page.getByRole("link", { name: /Back to Chapter 9/ }),
      ).toHaveAttribute("href", "/course/chapter-9");

      // No horizontal page overflow at this width.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(problems).toEqual([]);
    });
  }

test("c9-04: theme switch keeps lab and check state", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/learn/genai-basics/c9-04");
  const item1 = page
    .locator("li")
    .filter({ hasText: "A risk score the run worked out" });
  await item1
    .getByRole("group", { name: /Role:/ })
    .getByLabel("State", { exact: true })
    .check();
  await item1
    .getByRole("group", { name: /Lifetime:/ })
    .getByLabel("Ends with this run", { exact: true })
    .check();
  const check = page.locator("#check");
  await check.getByRole("radio", { name: /The note is a new plan/ }).check();
  await check.getByRole("button", { name: "Check answer →" }).click();
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.getByTestId("score")).toContainText("2 of 10 correct");
  await expect(check.getByRole("status")).toContainText(
    "Writing a plan is a step in a run",
  );
});

test("c9-04: lab feedback never gives the answer away in wrong-choice text", async ({
  page,
}) => {
  await page.goto("/learn/genai-basics/c9-04");
  const labels = /\b(State|Plan|Memory|Weights)\b/;
  const lifetimes = [
    "Ends with this run",
    "Survives a pause or crash of this run",
    "Available to later runs",
    "Fixed in the model until a separate training process",
  ];
  const count = await page
    .locator("li")
    .filter({ has: page.getByRole("group", { name: /Role:/ }) })
    .count();
  expect(count).toBe(5);
  for (let i = 0; i < count; i++) {
    const li = page
      .locator("li")
      .filter({ has: page.getByRole("group", { name: /Role:/ }) })
      .nth(i);
    for (const role of ["State", "Plan", "Memory", "Weights"]) {
      const radio = li
        .getByRole("group", { name: /Role:/ })
        .getByLabel(role, { exact: true });
      await radio.check();
      const text = (await li.locator("p").last().textContent()) ?? "";
      if (text.includes("Not quite")) {
        expect(text).not.toMatch(labels);
        for (const other of lifetimes)
          expect(text.toLowerCase()).not.toContain(other.toLowerCase());
      }
    }
    for (const life of lifetimes) {
      await li
        .getByRole("group", { name: /Lifetime:/ })
        .getByLabel(life, { exact: true })
        .check();
      const text = (await li.locator("p").last().textContent()) ?? "";
      if (text.includes("Not quite")) {
        expect(text).not.toMatch(labels);
        for (const other of lifetimes)
          expect(text.toLowerCase()).not.toContain(other.toLowerCase());
      }
    }
  }
});
