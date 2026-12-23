import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, basename } from "node:path";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { lessons } from "./lesson-registry.mjs";
import { chapterRoutes } from "./chapters.mjs";

const labPaths = ["/labs/tokens", "/labs/next-word", "/labs/vectors"];

const root = resolve(import.meta.dirname, "..");
const dir = await mkdtemp(join(tmpdir(), "web-production-check-"));
const ignored = new Set([
  ".git",
  ".next",
  "node_modules",
  "test-results",
  "playwright-report",
]);
let server;
function command(program, args, options = {}) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(program, args, {
      cwd: dir,
      stdio: "inherit",
      ...options,
    });
    child.on("error", reject);
    child.on("exit", (code) =>
      code === 0
        ? resolvePromise()
        : reject(new Error(`${program} exited with ${code}`)),
    );
  });
}
try {
  await cp(root, dir, {
    recursive: true,
    filter: (path) => path === root || !ignored.has(basename(path)),
  });
  await cp(join(root, "node_modules"), join(dir, "node_modules"), {
    recursive: true,
    verbatimSymlinks: true,
  });
  await command("npm", ["run", "build"], {
    env: { ...process.env, APP_ENV: "production", VERCEL_ENV: "" },
  });
  const port = await new Promise((resolvePromise, reject) => {
    const listener = createServer();
    listener.on("error", reject);
    listener.listen(0, "127.0.0.1", () => {
      const port = listener.address().port;
      listener.close(() => resolvePromise(port));
    });
  });
  server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-p",
      String(port),
      "-H",
      "127.0.0.1",
    ],
    { cwd: dir, stdio: "ignore" },
  );
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(`http://127.0.0.1:${port}/`);
      ready = true;
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  if (!ready) throw new Error("Production server failed to start");
  for (const [path, expected] of [
    ["/", 200],
    ["/studio", 200],
    // /course redirects permanently to the chapter 2 course page.
    ["/course", 308],
    // Every chapter course page: public exactly when it has a published lesson.
    ...chapterRoutes().map((chapter) => [
      chapter.url,
      chapter.published ? 200 : 404,
    ]),
    ...lessons().map((lesson) => [
      `/learn/${lesson.module}/${lesson.lessonId}`,
      lesson.webStatus === "published" ? 200 : 404,
    ]),
    ...labPaths.map((path) => [path, 200]),
    // Share images exist for exactly the public pages, so a draft's title
    // cannot leak through its image URL.
    ...chapterRoutes().map((chapter) => [
      `/share-image${chapter.url}.png`,
      chapter.published ? 200 : 404,
    ]),
    ...lessons().map((lesson) => [
      `/share-image/learn/${lesson.module}/${lesson.lessonId}.png`,
      lesson.webStatus === "published" ? 200 : 404,
    ]),
    ...labPaths.map((path) => [`/share-image${path}.png`, 200]),
    ["/share-image/learn/genai-basics/not-a-lesson.png", 404],
  ]) {
    const response = await fetch(`http://127.0.0.1:${port}${path}`, {
      redirect: "manual",
    });
    if (response.status !== expected)
      throw new Error(`${path}: expected ${expected}, got ${response.status}`);
    const html = await response.text();
    if (path === "/" && html.includes("coming soon"))
      throw new Error("Production home is still the placeholder");
    if (
      path === "/" ||
      path === "/studio" ||
      path.startsWith("/course") ||
      path.startsWith("/labs/") ||
      (path.startsWith("/learn/") && expected === 200)
    ) {
      const published = new Set(
        lessons()
          .filter((lesson) => lesson.webStatus === "published")
          .map((lesson) => `/learn/${lesson.module}/${lesson.lessonId}`),
      );
      for (const [, href] of html.matchAll(/href="(\/learn\/[^"#?]+)/g))
        if (!published.has(href))
          throw new Error(`${path}: links to unpublished ${href}`);
    }
    console.log(`${path}: ${response.status}`);
  }
} finally {
  if (server) {
    server.kill();
    await new Promise((r) => server.once("exit", r));
  }
  await rm(dir, { recursive: true, force: true });
}
