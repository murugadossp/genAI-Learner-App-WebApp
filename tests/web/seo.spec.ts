import { test, expect } from "@playwright/test";

const SITE_URL = "https://academy.genprimer.com";

test("home page exports canonical, description, OpenGraph, and Twitter metadata", async ({
  page,
  request,
}) => {
  await page.goto("/");

  await expect(page).toHaveTitle("GenPrimer — Interactive AI Learning Studio");

  const canonical = await page
    .locator('link[rel="canonical"]')
    .getAttribute("href");
  expect(canonical).toBe(SITE_URL);

  const description = await page
    .locator('meta[name="description"]')
    .getAttribute("content");
  expect(description).toBeTruthy();
  expect(description!.length).toBeGreaterThan(30);

  const ogTitle = await page
    .locator('meta[property="og:title"]')
    .getAttribute("content");
  expect(ogTitle).toBe("GenPrimer — Interactive AI Learning Studio");

  const ogDescription = await page
    .locator('meta[property="og:description"]')
    .getAttribute("content");
  expect(ogDescription).toBe(description);

  const ogImage = await page
    .locator('meta[property="og:image"]')
    .getAttribute("content");
  expect(ogImage).toMatch(
    new RegExp(`^${SITE_URL.replaceAll(".", "\\.")}/opengraph-image`),
  );

  const twitterCard = await page
    .locator('meta[name="twitter:card"]')
    .getAttribute("content");
  expect(twitterCard).toBe("summary_large_image");

  // Verify the generated OpenGraph image route actually serves a PNG.
  const ogPath = new URL(ogImage!).pathname;
  const ogResponse = await request.get(ogPath);
  expect(ogResponse.status()).toBe(200);
  expect(ogResponse.headers()["content-type"]).toContain("image/png");
});

test("studio, course, and lesson routes have distinct titles, descriptions, and canonicals", async ({
  page,
}) => {
  const routes = [
    {
      path: "/studio",
      expectedTitle: "Learning Studio · GenPrimer",
      expectedDescriptionPart: "learning paths",
    },
    {
      path: "/course/mathematics-for-ai",
      expectedTitle: "Mathematics for AI · GenPrimer",
      expectedDescriptionPart: "vectors, matrices, probability",
    },
    {
      path: "/learn/mathematics-for-ai/math-01",
      expectedTitle: "Vectors and similarity · GenPrimer",
      expectedDescriptionPart: "Mathematics for AI",
    },
  ];

  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const route of routes) {
    await page.goto(route.path);

    const title = await page.title();
    expect(title).toBe(route.expectedTitle);
    titles.add(title);

    const description =
      (await page
        .locator('meta[name="description"]')
        .getAttribute("content")) ?? "";
    expect(description.toLowerCase()).toContain(
      route.expectedDescriptionPart.toLowerCase(),
    );
    descriptions.add(description);

    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    expect(canonical).toBe(`${SITE_URL}${route.path}`);

    const ogImage = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(ogImage).toContain(`${SITE_URL}/opengraph-image`);
  }

  expect(titles.size).toBe(routes.length);
  expect(descriptions.size).toBe(routes.length);
});

test("robots.txt allows crawlers and advertises sitemap.xml", async ({
  request,
}) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("User-Agent: *");
  expect(body).toContain("Allow: /");
  expect(body).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
});

test("sitemap.xml lists home, studio, published chapters, and published lessons", async ({
  request,
}) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const xml = await response.text();
  expect(xml).toContain("<urlset");
  expect(xml).toContain(`<loc>${SITE_URL}/</loc>`);
  expect(xml).toContain(`<loc>${SITE_URL}/studio</loc>`);
  expect(xml).toContain(`<loc>${SITE_URL}/course/mathematics-for-ai</loc>`);
  expect(xml).toContain(
    `<loc>${SITE_URL}/learn/mathematics-for-ai/math-01</loc>`,
  );
  expect(xml).toContain(`<loc>${SITE_URL}/learn/rag-advanced/ra-14</loc>`);
});
