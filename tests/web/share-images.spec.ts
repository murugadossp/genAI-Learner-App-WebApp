import { test, expect } from "@playwright/test";

const SITE_URL = "https://academy.genprimer.com";

test("every published page advertises its own 1200x630 share image", async ({
  request,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => new URL(url).pathname)
    .filter((path) => /^\/(learn|course|labs)\//.test(path));
  expect(pages.length).toBeGreaterThan(100);

  const bodies = new Set<string>();
  for (const path of pages) {
    const image = `/share-image${path}.png`;
    const html = await (await request.get(path)).text();
    expect(html).toContain(
      `<meta property="og:image" content="${SITE_URL}${image}"/>`,
    );
    expect(html).toContain(
      `<meta name="twitter:image" content="${SITE_URL}${image}"/>`,
    );
    const response = await request.get(image);
    expect(response.status(), image).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
    const png = await response.body();
    // Width and height from the PNG header.
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    bodies.add(png.toString("base64"));
  }
  expect(bodies.size).toBe(pages.length);
});

test("unknown share images are not found", async ({ request }) => {
  for (const path of [
    "/share-image/learn/genai-basics/not-a-lesson.png",
    "/share-image/learn/genai-basics/c2-01",
    "/share-image/course/chapter-99.png",
    "/share-image/labs/nope.png",
  ])
    expect((await request.get(path)).status(), path).toBe(404);
});
