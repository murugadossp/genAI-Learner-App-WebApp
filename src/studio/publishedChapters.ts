import curriculum from "../data/curriculum/curriculum.json";
import moduleRegistry from "../data/curriculum/module_registry.json";
import webLessons from "../data/web-lessons.json";

export type PublishedChapter = {
  id: string;
  title: string;
  purpose?: string;
  module: string;
  lessonCount: number;
  href: string;
};

const groupedModuleTitles: Record<string, string> = {
  "mathematics-for-ai": "Mathematics for AI",
};

// Companion modules with groupFolder: "none" that span multiple chapters in
// curriculum.json (such as mathematics-for-ai across M1-M8) are presented as
// a single course card and route (/course/<module>).
const groupedModules = new Set(
  moduleRegistry.modules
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

const seenGroupedModules = new Set<string>();

// Every curriculum chapter (or grouped companion module) with at least one
// published web lesson, in curriculum order. The Studio cards and the chapter
// routes both come from the same curriculum and web-lessons data, so they
// cannot drift apart.
export const publishedChapters: PublishedChapter[] =
  curriculum.chapters.flatMap((chapter) => {
    const published = chapter.lessons.flatMap((lesson) =>
      webLessons.filter(
        (webLesson) =>
          webLesson.lessonId === lesson.slug &&
          webLesson.webStatus === "published",
      ),
    );
    if (published.length === 0) return [];
    const mod = published[0].module;
    if (groupedModules.has(mod)) {
      if (seenGroupedModules.has(mod)) return [];
      seenGroupedModules.add(mod);
      const totalPublished = webLessons.filter(
        (webLesson) =>
          webLesson.module === mod && webLesson.webStatus === "published",
      ).length;
      return [
        {
          id: mod,
          title: groupedModuleTitles[mod] ?? mod,
          module: mod,
          lessonCount: totalPublished,
          href: `/course/${mod}`,
        },
      ];
    }
    return [
      {
        id: String(chapter.id),
        title: chapter.title,
        purpose: (chapter as { purpose?: string }).purpose,
        module: mod,
        lessonCount: published.length,
        href: `/course/chapter-${String(chapter.id).toLowerCase()}`,
      },
    ];
  });
