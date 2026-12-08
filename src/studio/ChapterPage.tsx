import ChapterCourse, { type ChapterCopy } from "./ChapterCourse";
import curriculum from "../data/curriculum/curriculum.json";
import webLessons from "../data/web-lessons.json";
import { chapterCopy } from "./chapterCopy";

const moduleLabels: Record<string, string> = {
  "genai-basics": "GenAI Basics",
  "python-for-ai": "Python for AI",
};
const moduleLabel = (key: string) =>
  moduleLabels[key] ??
  key
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");

// One course page for any chapter. Copy comes from chapterCopy.ts when a
// chapter has hand-written text, otherwise from the curriculum itself.
export function buildChapterCopy({
  chapterId,
  module,
}: {
  chapterId: number | string;
  module: string;
}): ChapterCopy {
  const chapter: {
    id: number | string;
    title: string;
    purpose?: string;
    lessons: { slug: string; title: string; learner_summary?: string }[];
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
  chapterId: number | string;
  module: string;
}) {
  return <ChapterCourse copy={buildChapterCopy({ chapterId, module })} />;
}
