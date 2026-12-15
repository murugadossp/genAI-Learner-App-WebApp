import { test, expect } from "@playwright/test";

const CORE_ROUTES = ["/", "/studio", "/learn/genai-basics/c2-02"] as const;
const STATIC_LESSON_IMAGES = [
  "/lessons/c1-01/ai-rules.jpg",
  "/lessons/c1-01/ai-ml.jpg",
  "/lessons/c1-01/ai-dl.jpg",
  "/lessons/c1-01/ai-genai.jpg",
] as const;

test("responses do not expose x-powered-by header", async ({ request }) => {
  for (const route of CORE_ROUTES) {
    const res = await request.get(route);
    expect(res.status()).toBe(200);
    expect(res.headers()["x-powered-by"]).toBeUndefined();
  }
});

test("core pages render without console errors or failed network requests", async ({
  page,
}) => {
  for (const route of CORE_ROUTES) {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedResponses: string[] = [];
    const requestFailures: string[] = [];

    const onConsole = (msg: { type(): string; text(): string }) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    };
    const onPageError = (err: Error) => {
      pageErrors.push(err.message);
    };
    const onResponse = (res: { status(): number; url(): string }) => {
      if (res.status() >= 400) {
        failedResponses.push(`${res.status()} ${res.url()}`);
      }
    };
    const onRequestFailed = (req: {
      url(): string;
      failure(): { errorText: string } | null;
    }) => {
      requestFailures.push(
        `${req.url()} (${req.failure()?.errorText ?? "failed"})`,
      );
    };

    page.on("console", onConsole);
    page.on("pageerror", onPageError);
    page.on("response", onResponse);
    page.on("requestfailed", onRequestFailed);

    try {
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response, `Expected a response for ${route}`).not.toBeNull();
      expect(response!.status()).toBe(200);
      expect(response!.headers()["x-powered-by"]).toBeUndefined();
    } finally {
      page.off("console", onConsole);
      page.off("pageerror", onPageError);
      page.off("response", onResponse);
      page.off("requestfailed", onRequestFailed);
    }

    expect(consoleErrors, `Console errors on ${route}`).toEqual([]);
    expect(pageErrors, `Page errors on ${route}`).toEqual([]);
    expect(failedResponses, `Failed HTTP responses on ${route}`).toEqual([]);
    expect(requestFailures, `Failed network requests on ${route}`).toEqual([]);
  }
});

test("static lesson images return 200 with immutable cache headers", async ({
  request,
}) => {
  for (const imagePath of STATIC_LESSON_IMAGES) {
    const res = await request.get(imagePath);
    expect(res.status(), `Expected 200 for ${imagePath}`).toBe(200);
    expect(res.headers()["x-powered-by"]).toBeUndefined();
    const cacheControl = res.headers()["cache-control"] ?? "";
    expect(cacheControl).toContain("public");
    expect(cacheControl).toContain("max-age=31536000");
    expect(cacheControl).toContain("immutable");
  }
});
