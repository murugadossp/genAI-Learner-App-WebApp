import { test, expect } from "@playwright/test";

test("header Search button opens Quick Jump, finds Metadata filtering, and Enter navigates to ra-14", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const trigger = page.getByRole("button", {
    name: "Search lessons and chapters",
  });
  await expect(trigger).toBeVisible();
  await expect(trigger).toContainText("Search");

  await trigger.click();

  const dialog = page.getByRole("dialog", {
    name: "Quick Jump: search lessons and chapters",
  });
  await expect(dialog).toBeVisible();

  const combobox = dialog.getByRole("combobox", {
    name: "Search lessons and chapters",
  });
  await expect(combobox).toBeFocused();
  await expect(dialog).toContainText("120 lessons · 15 paths");

  await combobox.fill("Metadata filtering");
  const firstOption = dialog.getByRole("option").first();
  await expect(firstOption).toContainText("Metadata filtering");
  await expect(firstOption).toContainText("Lesson R1.14");
  await expect(firstOption).toHaveAttribute("aria-selected", "true");

  await combobox.press("Enter");
  await expect(page).toHaveURL(/\/learn\/rag-advanced\/ra-14$/);
  await expect(dialog).toBeHidden();
});

test("Control+k and Meta+k open Quick Jump, Escape restores focus, and ArrowDown + Enter navigates", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/studio");

  const trigger = page.getByRole("button", {
    name: "Search lessons and chapters",
  });
  await trigger.focus();
  await expect(trigger).toBeFocused();

  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", {
    name: "Quick Jump: search lessons and chapters",
  });
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.keyboard.press("Meta+k");
  await expect(dialog).toBeVisible();

  const combobox = dialog.getByRole("combobox", {
    name: "Search lessons and chapters",
  });
  await expect(combobox).toBeFocused();

  const secondOption = dialog.getByRole("option").nth(1);
  await combobox.press("ArrowDown");
  await expect(secondOption).toHaveAttribute("aria-selected", "true");

  await combobox.press("Enter");
  await expect(page).toHaveURL(/\/course\/chapter-2$/);
  await expect(dialog).toBeHidden();
});

test("slash shortcut opens Quick Jump outside inputs, ignores inputs, and backdrop click closes it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/studio", { waitUntil: "networkidle" });

  const dialog = page.getByRole("dialog", {
    name: "Quick Jump: search lessons and chapters",
  });

  // Pressing "/" while focused inside an input must not hijack typing.
  const studioSearch = page.locator("#search");
  await studioSearch.click();
  await page.keyboard.press("/");
  await expect(dialog).toBeHidden();
  await expect(studioSearch).toHaveValue("/");

  // Pressing "/" outside inputs opens Quick Jump.
  await page.locator("h1").first().click();
  await page.keyboard.press("/");
  await expect(dialog).toBeVisible();

  // Clicking outside the dialog panel (on the dialog backdrop) closes it.
  await page.mouse.click(10, 10);
  await expect(dialog).toBeHidden();
});

for (const theme of ["light", "dark"] as const) {
  for (const route of ["/", "/studio"] as const) {
    test(`390px ${theme}: zero horizontal overflow with Quick Jump trigger on ${route}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (t) => localStorage.setItem("genai-theme", t),
        theme,
      );

      await page.goto(route);
      const trigger = page.getByRole("button", {
        name: "Search lessons and chapters",
      });
      await expect(trigger).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${route} (${theme}) overflow`).toBeLessThanOrEqual(0);
    });
  }
}
