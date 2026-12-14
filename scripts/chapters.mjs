import { readFileSync } from "node:fs";
import { lessons } from "./lesson-registry.mjs";
// Every curriculum chapter (or multi-chapter companion module with
// groupFolder: "none") that has at least one web lesson, with its module,
// its course-page route and whether that page is public (some lesson published).
export function chapterRoutes() {
  const curriculum = JSON.parse(
    readFileSync("src/data/curriculum/curriculum.json", "utf8"),
  );
  const registry = JSON.parse(
    readFileSync("src/data/curriculum/module_registry.json", "utf8"),
  );
  const groupedModules = new Set(
    registry.modules
      .filter((mod) => {
        if (mod.groupFolder !== "none") return false;
        const pattern = new RegExp(mod.slugPattern);
        const chapterCount = curriculum.chapters.filter((chapter) =>
          chapter.lessons.some((lesson) => pattern.test(lesson.slug)),
        ).length;
        return chapterCount > 1;
      })
      .map((mod) => mod.key),
  );
  const chapterOf = new Map();
  for (const chapter of curriculum.chapters)
    for (const lesson of chapter.lessons) chapterOf.set(lesson.slug, chapter);
  const found = new Map();
  for (const meta of lessons()) {
    const chapter = chapterOf.get(meta.lessonId);
    if (!chapter) continue;
    const isGrouped = groupedModules.has(meta.module);
    const key = isGrouped ? meta.module : chapter.id;
    const entry = found.get(key) ?? {
      id: key,
      module: meta.module,
      published: false,
      grouped: isGrouped,
    };
    // One course page per chapter needs one module. Fail loudly rather than
    // silently showing only one module's lessons.
    if (entry.module !== meta.module)
      throw new Error(
        `Chapter ${chapter.id} has lessons in more than one module ` +
          `(${entry.module}, ${meta.module}). Split it before adding a course page.`,
      );
    entry.published ||= meta.webStatus === "published";
    found.set(key, entry);
  }
  return [...found.values()].map(({ grouped, ...entry }) => {
    const slug = grouped
      ? entry.module
      : `chapter-${String(entry.id).toLowerCase()}`;
    return {
      ...entry,
      path: `app/course/${slug}/page.tsx`,
      url: `/course/${slug}`,
    };
  });
}
