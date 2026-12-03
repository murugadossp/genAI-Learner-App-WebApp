import { test, expect } from "@playwright/test";
import meta from "../../src/lessons/genai-basics/c6-04/meta.json";

for (const width of [390, 768, 1440])
  for (const theme of ["light", "dark"] as const) {
    test(
      width + "px " + theme + ": c6-04 backpropagation lesson",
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
        await page.goto("/learn/genai-basics/c6-04");

        const ids = await page
          .locator("article section[id]")
          .evaluateAll((elements) => elements.map((element) => element.id));
        expect(ids).toEqual(meta.sections.map((section) => section.id));
        await expect(page.locator(".lesson-toolbar a").first()).toHaveAttribute(
          "href",
          "/course/chapter-6",
        );
        await expect(
          page.getByText("Neural Networks and Deep Learning / Lesson 04"),
        ).toBeVisible();

        const lab = page.getByTestId("backprop-lab");
        await expect(lab.getByTestId("loss")).toHaveText("9");
        await expect(
          lab.getByRole("status", { name: "dL/dy", exact: true }),
        ).toHaveText("-6");
        await expect(
          lab.getByRole("status", { name: "dL/dw2", exact: true }),
        ).toHaveText("-12");
        await expect(
          lab.getByRole("status", { name: "dL/dh", exact: true }),
        ).toHaveText("-6");
        await expect(
          lab.getByRole("status", { name: "dL/dw1", exact: true }),
        ).toHaveText("-12");

        const figures = page.locator("article figure img");
        await expect(figures).toHaveCount(3);
        const figureCount = await figures.count();
        for (let i = 0; i < figureCount; i++) {
          const image = figures.nth(i);
          await image.scrollIntoViewIfNeeded();
          await expect
            .poll(async () =>
              image.evaluate((node) => {
                const img = node as HTMLImageElement;
                return img.complete && img.naturalWidth > 0;
              }),
            )
            .toBe(true);
          const alt = await image.getAttribute("alt");
          expect((alt ?? "").trim().length).toBeGreaterThan(40);
        }

        if (width >= 768) {
          const noteSpan = await lab.evaluate((el) => {
            const fieldset = el.querySelector("fieldset");
            const note = fieldset?.querySelector("p.micro");
            if (!fieldset || !note) return false;
            return (
              note.getBoundingClientRect().width >=
              fieldset.getBoundingClientRect().width - 2
            );
          });
          expect(noteSpan).toBeTruthy();
        }

        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBeTruthy();
        expect(errors).toEqual([]);
      },
    );
  }

test("c6-04 lab: defaults, one update, two-weight step, and reset", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-04");

  const lab = page.getByTestId("backprop-lab");
  const w1 = lab.getByLabel("w1 (first weight)");
  const w2 = lab.getByLabel("w2 (second weight)");
  const target = lab.getByLabel("t (target)");
  const gradient = (name: string) =>
    lab.getByRole("status", { name, exact: true });
  const announce = lab.getByTestId("backprop-announce");
  const applyButton = lab.getByRole("button", {
    name: "Apply one update (learning rate 0.01)",
  });

  await expect(w1).toHaveValue("1");
  await expect(w2).toHaveValue("1");
  await expect(target).toHaveValue("5");

  await applyButton.click();
  await expect(w1).toHaveValue("1.12");
  await expect(w2).toHaveValue("1.12");
  await expect(lab.getByTestId("loss")).toHaveText("6.2061");
  await expect(announce).toContainText("w1 = 1.12, w2 = 1.12");
  await expect(announce).toContainText("loss = 6.2061");

  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(w1).toHaveValue("1");
  await expect(w2).toHaveValue("1");
  await expect(lab.getByTestId("loss")).toHaveText("9");
  await expect(gradient("dL/dw1")).toHaveText("-12");

  await w2.fill("2");
  await expect(gradient("dL/dy")).toHaveText("hidden");
  await expect(gradient("dL/dw1")).toHaveText("hidden");
  await lab.getByRole("button", { name: "Show gradients" }).click();
  await expect(announce).toHaveText(
    "Gradients shown: dL/dw1 = -8, dL/dw2 = -4.",
  );
  await expect(gradient("dL/dy")).toHaveText("-2");
  await expect(gradient("dL/dw2")).toHaveText("-4");
  await expect(gradient("dL/dh")).toHaveText("-4");
  await expect(gradient("dL/dw1")).toHaveText("-8");

  await applyButton.click();
  await expect(w1).toHaveValue("1.08");
  await expect(w2).toHaveValue("2.04");
  await expect(
    lab.getByRole("heading", { name: "Gradients used for this update" }),
  ).toBeVisible();
  await expect(gradient("dL/dw1")).toHaveText("-8");
  await expect(gradient("dL/dw2")).toHaveText("-4");
  await expect(
    lab.getByRole("button", { name: "Show gradients" }),
  ).toBeDisabled();

  await lab.getByRole("button", { name: "Reset" }).click();
  await target.fill("");
  await expect(applyButton).toBeDisabled();
  await expect(
    lab.getByRole("button", { name: "Show gradients" }),
  ).toBeDisabled();
  await expect(lab).toContainText("Enter a number in each box");
  await expect(target).toHaveAttribute("aria-invalid", "true");
  await expect(target).toHaveAttribute(
    "aria-describedby",
    "backprop-missing-warning",
  );
  await expect(announce).toHaveText(
    "Enter a number in each box to see the values.",
  );

  await target.fill("5");
  await expect(applyButton).toBeEnabled();
  await expect(
    lab.getByRole("button", { name: "Show gradients" }),
  ).toBeEnabled();
  await expect(target).toHaveAttribute("aria-invalid", "false");
  await expect(announce).toHaveText("");
});

test("c6-04 quiz: wrong answer gives feedback, then retry is correct", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-04");

  const quiz = page.locator("#check");
  await quiz
    .getByLabel("Backprop changes w1 to 1.12 in this same pass.", {
      exact: true,
    })
    .check();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  const feedback = quiz.getByRole("status");
  await expect(feedback).toContainText("Not quite");
  await expect(feedback).toContainText("it does not change weights");

  await quiz.getByRole("button", { name: "Try again" }).click();
  await quiz.getByLabel("The gradient for w1 is −12.", { exact: true }).check();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  await expect(feedback).toContainText("Correct");
  await expect(feedback).toContainText("−6 × 1 × 2 = −12");
});

test("c6-04 lab: small values stay distinguishable from zero", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-04");

  const lab = page.getByTestId("backprop-lab");
  await lab.getByLabel("t (target)").fill("2.01");
  await expect(lab.getByTestId("loss")).toHaveText("1.000e-4");
  await lab
    .getByRole("button", { name: "Apply one update (learning rate 0.01)" })
    .click();
  await expect(lab.getByLabel("w1 (first weight)")).toHaveValue("1.0004");
  await expect(lab.getByLabel("w2 (second weight)")).toHaveValue("1.0004");
  await expect(lab.getByTestId("loss")).toHaveText("7.055e-5");
  await expect(lab.getByTestId("backprop-announce")).toContainText(
    "loss = 7.055e-5",
  );
});

test("c6-04 lab: tiny weights keep full precision in state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-04");

  const lab = page.getByTestId("backprop-lab");
  await lab.getByLabel("w1 (first weight)").fill("0.01");
  await lab.getByLabel("w2 (second weight)").fill("0.01");
  await lab.getByLabel("t (target)").fill("0");
  await lab
    .getByRole("button", { name: "Apply one update (learning rate 0.01)" })
    .click();
  await expect(lab.getByLabel("w1 (first weight)")).toHaveValue("0.00999992");
  await expect(lab.getByLabel("w2 (second weight)")).toHaveValue("0.00999992");
  await expect(lab.getByTestId("backprop-announce")).toContainText(
    "w1 = 1.000e-2",
  );
  await expect(lab.getByTestId("loss")).toHaveText("4.000e-8");
});

test("c6-04 lab: focus stays in the lab after Show gradients", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-04");

  const lab = page.getByTestId("backprop-lab");
  await lab.getByLabel("w2 (second weight)").fill("2");
  const showButton = lab.getByRole("button", { name: "Show gradients" });
  await showButton.focus();
  await page.keyboard.press("Enter");
  await expect(
    lab.getByRole("status", { name: "dL/dw1", exact: true }),
  ).toHaveText("-8");
  await expect(showButton).toBeFocused();
  const insideLab = await page.evaluate(
    () =>
      document.activeElement?.closest('[data-testid="backprop-lab"]') !== null,
  );
  expect(insideLab).toBeTruthy();
});

test("c6-04 lab: overflow refuses the update and asks for a reset", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-04");

  const lab = page.getByTestId("backprop-lab");
  const w1 = lab.getByLabel("w1 (first weight)");
  const announce = lab.getByTestId("backprop-announce");
  const applyButton = lab.getByRole("button", {
    name: "Apply one update (learning rate 0.01)",
  });
  await lab.getByLabel("t (target)").fill("1000");
  for (let i = 0; i < 5; i++) await applyButton.click();

  await expect(announce).toHaveText(
    "Values became too large. Reset to continue.",
  );
  await expect(lab.getByTestId("loss")).not.toHaveText(/Infinity|NaN/);
  const stored = await w1.inputValue();
  expect(Number.isFinite(Number(stored))).toBeTruthy();

  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(w1).toHaveValue("1");
  await expect(lab.getByLabel("t (target)")).toHaveValue("5");
});

test("c6-04 lab: editing a value clears the earlier gradient message", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-04");

  const lab = page.getByTestId("backprop-lab");
  const announce = lab.getByTestId("backprop-announce");
  await lab.getByLabel("w2 (second weight)").fill("2");
  await lab.getByRole("button", { name: "Show gradients" }).click();
  await expect(announce).toHaveText(
    "Gradients shown: dL/dw1 = -8, dL/dw2 = -4.",
  );
  await lab.getByLabel("t (target)").fill("6");
  await expect(
    lab.getByRole("status", { name: "dL/dw1", exact: true }),
  ).toHaveText("hidden");
  await expect(announce).toHaveText("");
});

test("c6-04 lab: Show gradients refuses non-finite gradient overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-04");

  const lab = page.getByTestId("backprop-lab");
  await lab.getByLabel("w1 (first weight)").fill("1e200");
  await lab.getByLabel("w2 (second weight)").fill("1e200");
  await lab.getByRole("button", { name: "Show gradients" }).click();
  await expect(lab.getByTestId("backprop-announce")).toHaveText(
    "Values became too large. Reset to continue.",
  );
  await expect(
    lab.getByRole("status", { name: "dL/dw1", exact: true }),
  ).toHaveText("hidden");
});

test("c6-04 theme toggle preserves lab and quiz state", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-04");

  const lab = page.getByTestId("backprop-lab");
  const w2 = lab.getByLabel("w2 (second weight)");
  await w2.fill("2");
  await lab.getByRole("button", { name: "Show gradients" }).click();
  await expect(
    lab.getByRole("status", { name: "dL/dw1", exact: true }),
  ).toHaveText("-8");

  const quiz = page.locator("#check");
  await quiz.getByLabel("The gradient for w1 is −12.", { exact: true }).check();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  await expect(quiz.getByRole("status")).toContainText("Correct");

  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.dataset.theme ?? ""),
    )
    .toBe("dark");

  await expect(w2).toHaveValue("2");
  await expect(
    lab.getByRole("status", { name: "dL/dw1", exact: true }),
  ).toHaveText("-8");
  await expect(quiz.getByRole("status")).toContainText("Correct");
});

test("c6-04 diagrams: enlarge dialog expands image, keeps lab state, Escape closes, focus returns", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "light"));
  await page.goto("/learn/genai-basics/c6-04");

  const lab = page.getByTestId("backprop-lab");
  const w2 = lab.getByLabel("w2 (second weight)");
  await w2.fill("2");

  const enlargeBtn = page.getByRole("button", {
    name: "Enlarge diagram: Forward pass",
  });
  await enlargeBtn.scrollIntoViewIfNeeded();
  await enlargeBtn.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Forward pass" });
  await expect(dialog).toBeVisible();
  const enlargedImg = dialog.locator("img");
  await expect
    .poll(async () =>
      enlargedImg.evaluate((node) => {
        const img = node as HTMLImageElement;
        return img.complete && img.naturalWidth > 0 ? img.clientWidth : 0;
      }),
    )
    .toBeGreaterThanOrEqual(700);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(enlargeBtn).toBeFocused();
  await expect(w2).toHaveValue("2");
});
