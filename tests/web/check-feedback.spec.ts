import { test, expect } from "@playwright/test";

// Shared Check component: feedback is linked to the answer group, and Try again
// returns focus to the first answer with the old feedback cleared.
test("quiz feedback is linked to the answer group and Try again restores focus", async ({
  page,
}) => {
  await page.goto("/learn/genai-basics/c1-01");
  const quiz = page.locator(".knowledge-check");
  const group = quiz.locator("fieldset");
  const feedback = quiz.getByRole("status");

  await page.getByLabel(/It is not AI, because nothing/).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(feedback).toContainText("Not quite");

  const describedBy = await group.getAttribute("aria-describedby");
  expect(describedBy).toBeTruthy();
  expect(await feedback.getAttribute("id")).toBe(describedBy);

  await page.getByRole("button", { name: "Try again" }).click();

  await expect(feedback).toHaveText("");
  await expect(page.getByRole("button", { name: "Try again" })).toHaveCount(0);
  const focusedIsFirstRadio = await quiz.evaluate((section) => {
    const first = section.querySelector<HTMLInputElement>(
      'fieldset input[type="radio"]',
    );
    return document.activeElement === first;
  });
  expect(focusedIsFirstRadio).toBe(true);
});
