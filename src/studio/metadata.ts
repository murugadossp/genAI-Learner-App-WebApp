import type { Metadata } from "next";
import curriculum from "../data/curriculum/curriculum.json";
import { chapterCopy } from "./chapterCopy";
import { SITE_NAME, SITE_URL, shareImagePath } from "./site";

export { SITE_NAME, SITE_URL };
export const DEFAULT_TITLE = "GenPrimer — Interactive AI Learning Studio";
export const DEFAULT_DESCRIPTION =
  "A hands-on interactive studio for understanding and building AI — from foundations and mathematics to LLMs, RAG, and agents.";

const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: DEFAULT_TITLE,
};

const moduleLabels: Record<string, string> = {
  "genai-basics": "GenAI Basics",
  "python-for-ai": "Python for AI",
  "mathematics-for-ai": "Mathematics for AI",
  "rag-advanced": "Advanced RAG",
};

function moduleLabel(key: string): string {
  return (
    moduleLabels[key] ??
    key
      .split("-")
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(" ")
  );
}

type CurriculumLesson = {
  slug: string;
  title: string;
  learner_summary?: string;
};

type CurriculumChapter = {
  id: number | string;
  title: string;
  purpose?: string;
  lessons: CurriculumLesson[];
};

const chapters = curriculum.chapters as CurriculumChapter[];

export function studioMetadata(): Metadata {
  const title = "Learning Studio";
  const fullTitle = `${title} · ${SITE_NAME}`;
  const description =
    "Browse interactive AI learning paths, visual labs, and hands-on lessons across foundations, LLMs, Python, and mathematics.";
  return {
    title,
    description,
    alternates: { canonical: "/studio" },
    openGraph: {
      title: fullTitle,
      description,
      url: "/studio",
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

// What the metadata, structured data and share image of a page all describe.
export type PageInfo = { title: string; description: string; path: string };

export function pageMetadata(
  { title, description, path }: PageInfo,
  type: "website" | "article",
): Metadata {
  const fullTitle = `${title} · ${SITE_NAME}`;
  const image = {
    url: shareImagePath(path),
    width: 1200,
    height: 630,
    alt: fullTitle,
  };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      type,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

export type ChapterRef = { chapterId?: number | string; module: string };

export function chapterInfo({ chapterId, module }: ChapterRef): PageInfo {
  if (chapterId === undefined) {
    const title = moduleLabel(module);
    return {
      title,
      description:
        chapterCopy[module]?.subtitle ??
        `Interactive lessons and visual labs for ${title} on ${SITE_NAME}.`,
      path: `/course/${module}`,
    };
  }
  const chapter = chapters.find(
    (item) => String(item.id) === String(chapterId),
  );
  const title = chapter?.title ?? moduleLabel(module);
  return {
    title,
    description:
      chapterCopy[String(chapterId)]?.subtitle ??
      chapter?.purpose ??
      `Interactive lessons and visual labs for ${title} on ${SITE_NAME}.`,
    path: `/course/chapter-${String(chapterId).toLowerCase()}`,
  };
}

export function chapterMetadata(ref: ChapterRef): Metadata {
  return pageMetadata(chapterInfo(ref), "website");
}

export type LessonRef = { module: string; lessonId: string; title: string };

export function lessonInfo({ module, lessonId, title }: LessonRef): PageInfo & {
  summary?: string;
  chapter: PageInfo;
} {
  const chapter = chapters.find((item) =>
    item.lessons.some((lesson) => lesson.slug === lessonId),
  );
  // The mathematics module has one course page for all of its chapters.
  const parent = chapterInfo({
    chapterId: module === "mathematics-for-ai" ? undefined : chapter?.id,
    module,
  });
  const summary = chapter?.lessons
    .find((lesson) => lesson.slug === lessonId)
    ?.learner_summary?.trim();
  return {
    title,
    description: summary
      ? `${summary} Interactive lesson in ${parent.title}.`
      : `Interactive lesson on ${title} in ${parent.title} on ${SITE_NAME}.`,
    path: `/learn/${module}/${lessonId}`,
    summary,
    chapter: parent,
  };
}

export function lessonMetadata(ref: LessonRef): Metadata {
  return pageMetadata(lessonInfo(ref), "article");
}
