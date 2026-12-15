import curriculum from "../data/curriculum/curriculum.json";
import webLessons from "../data/web-lessons.json";
import { chapterPathCards, moduleLabel } from "./data";
import { publishedChapters } from "./publishedChapters";

export type SearchItemKind = "chapter" | "lesson";

export type SearchItem = {
  id: string;
  kind: SearchItemKind;
  title: string;
  chapterLabel: string;
  moduleLabel: string;
  lessonNumber?: string;
  href: string;
  keywords: string;
};

type WebLessonEntry = {
  module: string;
  lessonId: string;
  title: string;
  webStatus: string;
  sections?: Array<{ id: string; title: string }>;
};

const publishedWebLessons = (webLessons as WebLessonEntry[]).filter(
  (lesson) => lesson.webStatus === "published",
);

const publishedBySlug = new Map(
  publishedWebLessons.map((lesson) => [lesson.lessonId, lesson]),
);

const chapterCards = chapterPathCards(publishedChapters);

const cardByChapterId = new Map(
  publishedChapters.map((chapter, index) => [chapter.id, chapterCards[index]]),
);

const cardByModule = new Map(
  publishedChapters.map((chapter, index) => [
    chapter.module,
    chapterCards[index],
  ]),
);

function buildChapterItems(): SearchItem[] {
  return publishedChapters.map((chapter) => {
    const card = cardByChapterId.get(chapter.id);
    const modLabel = moduleLabel(chapter.module);
    const lessonWord = chapter.lessonCount === 1 ? "lesson" : "lessons";
    const title = card?.title ?? chapter.title;
    const keywordParts = [
      chapter.id,
      chapter.title,
      title,
      card?.level,
      card?.group,
      card?.keywords,
      chapter.purpose,
      chapter.module,
      modLabel,
    ].filter((part): part is string => Boolean(part));

    return {
      id: `chapter:${chapter.id}`,
      kind: "chapter",
      title,
      chapterLabel: `Learning path · ${chapter.lessonCount} ${lessonWord}`,
      moduleLabel: modLabel,
      href: chapter.href,
      keywords: keywordParts.join(" "),
    };
  });
}

function buildLessonItems(): SearchItem[] {
  const items: SearchItem[] = [];

  for (const chapter of curriculum.chapters) {
    const chapterId = String(chapter.id);
    const chapterCard = cardByChapterId.get(chapterId);

    for (const lesson of chapter.lessons) {
      const webLesson = publishedBySlug.get(lesson.slug);
      if (!webLesson) continue;

      const modLabel = moduleLabel(webLesson.module);
      const card = chapterCard ?? cardByModule.get(webLesson.module);
      const chapterTitle = card?.title ?? chapter.title;
      const sectionTitles = (webLesson.sections ?? []).map(
        (section) => section.title,
      );

      const keywordParts = [
        lesson.slug,
        lesson.id,
        lesson.title,
        webLesson.title,
        (lesson as { learner_summary?: string }).learner_summary,
        chapter.title,
        chapterTitle,
        card?.group,
        card?.keywords,
        webLesson.module,
        modLabel,
        ...sectionTitles,
      ].filter((part): part is string => Boolean(part));

      items.push({
        id: `lesson:${webLesson.module}:${webLesson.lessonId}`,
        kind: "lesson",
        title: webLesson.title,
        chapterLabel: chapterTitle,
        moduleLabel: modLabel,
        lessonNumber: lesson.id,
        href: `/learn/${webLesson.module}/${webLesson.lessonId}`,
        keywords: keywordParts.join(" "),
      });
    }
  }

  return items;
}

export const quickJumpItems: SearchItem[] = [
  ...buildChapterItems(),
  ...buildLessonItems(),
];
