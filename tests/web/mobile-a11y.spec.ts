import { test, expect } from "@playwright/test";

function parseRgb(color: string): [number, number, number] {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) throw new Error(`Unexpected rgb string: ${color}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg));
  const l2 = relativeLuminance(parseRgb(bg));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

test("mobile header navigation at 390px opens, reveals links, closes on Escape, and restores focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const toggle = page.getByRole("button", { name: "Toggle navigation menu" });
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAttribute("aria-controls", "mobile-nav");
  await expect(page.locator("#mobile-nav")).toHaveCount(0);

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const mobileNav = page.locator("#mobile-nav");
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.locator("a").first()).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(mobileNav).toHaveCount(0);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});

test("dark-mode --green contrast on .resume-token, .pill.completed, and .pill.explored is >= 4.5:1", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => localStorage.setItem("genai-theme", "dark"));

  // Visit and complete a lesson so both .pill.completed and .pill.explored render.
  await page.goto("/learn/mathematics-for-ai/math-01");
  await page.locator(".lesson-complete-toggle").click();
  await page.goto("/learn/mathematics-for-ai/math-02");
  await page.goto("/studio");

  for (const selector of [
    ".resume-token",
    ".pill.completed",
    ".pill.explored",
  ]) {
    const el = page.locator(selector).first();
    await expect(el).toBeVisible();
    const { color, bg } = await el.evaluate((node) => {
      const cs = getComputedStyle(node);
      return { color: cs.color, bg: cs.backgroundColor };
    });
    expect(
      contrastRatio(color, bg),
      `${selector} dark-mode contrast (${color} on ${bg})`,
    ).toBeGreaterThanOrEqual(4.5);
  }
});

test("Studio filters have role='group' and ChapterCourse aside uses h2 without heading skip", async ({
  page,
}) => {
  await page.goto("/studio");
  await expect(page.locator(".filters")).toHaveAttribute("role", "group");
  await expect(page.getByRole("group", { name: "Filter paths" })).toBeVisible();

  await page.goto("/course/mathematics-for-ai");
  const aside = page.getByRole("complementary", { name: "Chapter outcomes" });
  await expect(aside).toBeVisible();
  await expect(aside.locator("h2.aside-title")).toHaveCount(1);
  await expect(aside.locator("h3.aside-title")).toHaveCount(0);
});

test("c2-02 mobile menu restores focus on Escape and lesson uses reading-lesson wrapper", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/genai-basics/c2-02");

  await expect(page.locator(".reading-lesson")).toHaveCount(1);

  const contentsBtn = page
    .locator(".mobile-lesson-bar")
    .getByRole("button", { name: "Contents" });
  await contentsBtn.click();
  const menuDialog = page.locator("dialog.menu-dialog");
  await expect(menuDialog).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(menuDialog).toHaveCount(0);
  await expect(contentsBtn).toBeFocused();
});

const MOBILE_ROUTES = [
  "/",
  "/studio",
  "/course/mathematics-for-ai",
  "/learn/genai-basics/c2-02",
  "/learn/mathematics-for-ai/math-01",
  "/learn/python-for-ai/p1-01",
];

for (const theme of ["light", "dark"] as const) {
  for (const route of MOBILE_ROUTES) {
    test(`390px ${theme}: zero horizontal overflow on ${route}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(
        (t) => localStorage.setItem("genai-theme", t),
        theme,
      );
      await page.goto(route);
      await expect(page.locator("h1").first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${route} (${theme}) overflow`).toBeLessThanOrEqual(0);
    });
  }
}
