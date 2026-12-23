import { test, expect } from "@playwright/test";

const SITE_URL = "https://academy.genprimer.com";
const labs = [
  {
    path: "/labs/tokens",
    title: "Split your own text into tokens",
    lesson: "/learn/genai-basics/c2-01",
  },
  {
    path: "/labs/next-word",
    title: "Watch AI pick the next word",
    lesson: "/learn/genai-basics/c2-02",
  },
  {
    path: "/labs/vectors",
    title: "Move a vector, change the match",
    lesson: "/learn/mathematics-for-ai/math-01",
  },
];

for (const lab of labs) {
  test(`${lab.path}: metadata, lesson link and sitemap entry`, async ({
    page,
    request,
  }) => {
    await page.goto(lab.path);
    await expect(page).toHaveTitle(`${lab.title} · GenPrimer`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(lab.title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${SITE_URL}${lab.path}`,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      `${SITE_URL}/share-image${lab.path}.png`,
    );
    await expect(
      page.getByRole("link", { name: "Open the full lesson" }),
    ).toHaveAttribute("href", lab.lesson);
    await expect(
      page.getByRole("button", { name: "Share this lab" }),
    ).toBeVisible();
    // The lab comes before the explanation.
    expect(
      await page
        .locator(".lab")
        .evaluate((node) =>
          Boolean(
            node.compareDocumentPosition(
              [...document.querySelectorAll("h2")].find(
                (heading) => heading.textContent === "What you are seeing",
              )!,
            ) & Node.DOCUMENT_POSITION_FOLLOWING,
          ),
        ),
    ).toBe(true);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain(`<loc>${SITE_URL}${lab.path}</loc>`);
  });

  for (const width of [320, 375, 768, 1440])
    for (const theme of ["light", "dark"] as const)
      test(`${lab.path}: fits at ${width}px in ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: theme });
        await page.goto(lab.path);
        await expect(page.locator(".lab")).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      });
}

test("tokens lab splits typed text", async ({ page }) => {
  await page.goto("/labs/tokens");
  await page.getByLabel("Your text").fill("Hello world!");
  await expect(page.locator(".token-piece")).toHaveText([
    "Hell",
    "o",
    "worl",
    "d",
    "!",
  ]);
});

test("next-word lab steps, expands and returns to the lab", async ({
  page,
}) => {
  await page.goto("/labs/next-word");
  await page.getByRole("button", { name: "Choose next token" }).click();
  await expect(page.locator(".sentence")).toHaveText("The sky is blue");
  const expand = page.getByRole("button", { name: "Expand workspace" });
  await expand.click();
  await page
    .getByRole("dialog", { name: "The generation loop" })
    .getByRole("button", { name: "Return to lab" })
    .click();
  await expect(expand).toBeFocused();
  await expect(page.locator(".sentence")).toHaveText("The sky is blue");
});

test("vectors lab recalculates for a preset", async ({ page }) => {
  await page.goto("/labs/vectors");
  await page.getByRole("button", { name: "c (4, -3)" }).click();
  await expect(page.getByTestId("metric-cosine-value")).toHaveText("0.00");
  await expect(page.getByTestId("metric-dot-value")).toHaveText("0.00");
});
