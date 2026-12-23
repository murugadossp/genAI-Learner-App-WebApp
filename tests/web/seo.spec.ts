import { test, expect } from "@playwright/test";
import { serializeJsonLd } from "../../src/lib/serializeJsonLd";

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
    expect(ogImage).toBe(
      route.path === "/studio"
        ? `${SITE_URL}/opengraph-image`
        : `${SITE_URL}/share-image${route.path}.png`,
    );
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

test("lessons publish LearningResource and breadcrumb structured data", async ({
  page,
  request,
}) => {
  for (const lesson of [
    {
      path: "/learn/genai-basics/c2-01",
      name: "What is a token",
      chapter: "How GenAI Works",
      chapterPath: "/course/chapter-2",
    },
    {
      path: "/learn/mathematics-for-ai/math-01",
      name: "Vectors and similarity",
      chapter: "Mathematics for AI",
      chapterPath: "/course/mathematics-for-ai",
    },
    {
      path: "/learn/rag-advanced/ra-14",
      chapterPath: "/course/chapter-r1",
    },
  ]) {
    await page.goto(lesson.path);
    const scripts = page.locator('script[type="application/ld+json"]');
    await expect(scripts).toHaveCount(1);
    const data = JSON.parse((await scripts.textContent())!);
    expect(data["@context"]).toBe("https://schema.org");
    const [resource, breadcrumbs] = data["@graph"];

    expect(resource).toMatchObject({
      "@type": "LearningResource",
      url: `${SITE_URL}${lesson.path}`,
      isAccessibleForFree: true,
      provider: { "@type": "Organization", name: "GenPrimer" },
    });
    if (lesson.name) expect(resource.name).toBe(lesson.name);
    expect(resource.description).toBe(
      await page.locator('meta[name="description"]').getAttribute("content"),
    );
    for (const invented of ["author", "aggregateRating", "datePublished"])
      expect(resource).not.toHaveProperty(invented);

    expect(breadcrumbs["@type"]).toBe("BreadcrumbList");
    expect(
      breadcrumbs.itemListElement.map(
        (item: { position: number; item: string }) => [
          item.position,
          item.item,
        ],
      ),
    ).toEqual([
      [1, `${SITE_URL}/`],
      [2, `${SITE_URL}${lesson.chapterPath}`],
      [3, `${SITE_URL}${lesson.path}`],
    ]);
    if (lesson.chapter)
      expect(breadcrumbs.itemListElement[1].name).toBe(lesson.chapter);
    expect((await request.get(lesson.chapterPath)).status()).toBe(200);
  }
});

test("chapter pages publish Course structured data", async ({ page }) => {
  for (const [path, name] of [
    ["/course/chapter-2", "How GenAI Works"],
    ["/course/mathematics-for-ai", "Mathematics for AI"],
  ]) {
    await page.goto(path);
    const scripts = page.locator('script[type="application/ld+json"]');
    await expect(scripts).toHaveCount(1);
    expect(JSON.parse((await scripts.textContent())!)).toMatchObject({
      "@type": "Course",
      name,
      url: `${SITE_URL}${path}`,
      isAccessibleForFree: true,
      provider: { "@type": "Organization", name: "GenPrimer" },
    });
  }
});

test("structured data cannot break out of its script element", () => {
  const text = "</script><script>alert(1)</script> & more";
  const json = serializeJsonLd({ text });
  expect(json).not.toMatch(/[<>&]/);
  expect(JSON.parse(json)).toEqual({ text });
});
