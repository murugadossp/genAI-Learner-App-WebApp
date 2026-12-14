import ChapterCourse, { type ChapterCopy } from "./ChapterCourse";
import curriculum from "../data/curriculum/curriculum.json";
import moduleRegistry from "../data/curriculum/module_registry.json";
import webLessons from "../data/web-lessons.json";
import { chapterCopy } from "./chapterCopy";

const moduleLabels: Record<string, string> = {
  "genai-basics": "GenAI Basics",
  "python-for-ai": "Python for AI",
  "mathematics-for-ai": "Mathematics for AI",
};
const moduleLabel = (key: string) =>
  moduleLabels[key] ??
  key
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");

type CurriculumLesson = {
  slug: string;
  title: string;
  learner_summary?: string;
};

// One course page for any chapter or multi-chapter companion module. Copy comes
// from chapterCopy.ts when an entry has hand-written text, otherwise from the
// curriculum itself.
export function buildChapterCopy({
  chapterId,
  module,
}: {
  chapterId?: number | string;
  module: string;
}): ChapterCopy {
  if (chapterId === undefined) {
    const mod = moduleRegistry.modules.find((item) => item.key === module);
    const pattern = mod ? new RegExp(mod.slugPattern) : null;
    const moduleLessons: CurriculumLesson[] = curriculum.chapters.flatMap(
      (chapter) =>
        chapter.lessons.filter((lesson) =>
          pattern
            ? pattern.test(lesson.slug)
            : webLessons.some(
                (item) =>
                  item.module === module && item.lessonId === lesson.slug,
              ),
        ),
    );
    const available = moduleLessons.filter((lesson) =>
      webLessons.some(
        (item) => item.module === module && item.lessonId === lesson.slug,
      ),
    );
    const firstPublished = available.find((lesson) =>
      webLessons.some(
        (item) =>
          item.module === module &&
          item.lessonId === lesson.slug &&
          item.webStatus === "published",
      ),
    );
    const title = moduleLabel(module);
    const override = chapterCopy[module] ?? {};
    return {
      module,
      title,
      lessons: moduleLessons,
      sectionLabel: "Course preview",
      summaryTitle: title,
      icon: override.icon,
      eyebrow: `${title} / Companion module`,
      subtitle: override.subtitle ?? title,
      callout: override.callout ?? title,
      asideTitle: override.asideTitle ?? title,
      outcomes:
        override.outcomes ??
        available
          .slice(0, 4)
          .map((lesson) => lesson.learner_summary ?? lesson.title),
      startHref: firstPublished
        ? `/learn/${module}/${firstPublished.slug}`
        : "/",
    };
  }
  const chapter: {
    id: number | string;
    title: string;
    purpose?: string;
    lessons: CurriculumLesson[];
  } = curriculum.chapters.find(
    (item) => String(item.id) === String(chapterId),
  )!;
  const available = chapter.lessons.filter((lesson) =>
    webLessons.some(
      (item) => item.module === module && item.lessonId === lesson.slug,
    ),
  );
  // The start link must go to a published lesson, even when drafts are listed
  // in non-production builds.
  const firstPublished = available.find((lesson) =>
    webLessons.some(
      (item) =>
        item.module === module &&
        item.lessonId === lesson.slug &&
        item.webStatus === "published",
    ),
  );
  const override = chapterCopy[String(chapter.id)] ?? {};
  return {
    chapterId: chapter.id,
    module,
    icon: override.icon,
    eyebrow: `${moduleLabel(module)} / Chapter ${chapter.id}`,
    subtitle: override.subtitle ?? chapter.purpose ?? chapter.title,
    callout: override.callout ?? chapter.purpose ?? chapter.title,
    asideTitle: override.asideTitle ?? chapter.title,
    outcomes:
      override.outcomes ??
      available
        .slice(0, 4)
        .map((lesson) => lesson.learner_summary ?? lesson.title),
    startHref: firstPublished ? `/learn/${module}/${firstPublished.slug}` : "/",
  };
}

export default function ChapterPage({
  chapterId,
  module,
}: {
  chapterId?: number | string;
  module: string;
}) {
  return <ChapterCourse copy={buildChapterCopy({ chapterId, module })} />;
}
