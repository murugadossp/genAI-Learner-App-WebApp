import type { Metadata } from "next";
import curriculum from "../data/curriculum/curriculum.json";
import { chapterCopy } from "./chapterCopy";

export const SITE_URL = "https://academy.genprimer.com";
export const SITE_NAME = "GenPrimer";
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

export function chapterMetadata({
  chapterId,
  module,
}: {
  chapterId?: number | string;
  module: string;
}): Metadata {
  if (chapterId === undefined) {
    const title = moduleLabel(module);
    const fullTitle = `${title} · ${SITE_NAME}`;
    const override = chapterCopy[module] ?? {};
    const description =
      override.subtitle ??
      `Interactive lessons and visual labs for ${title} on ${SITE_NAME}.`;
    const canonical = `/course/${module}`;
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        title: fullTitle,
        description,
        url: canonical,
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

  const chapter = chapters.find(
    (item) => String(item.id) === String(chapterId),
  );
  const title = chapter?.title ?? moduleLabel(module);
  const fullTitle = `${title} · ${SITE_NAME}`;
  const override = chapterCopy[String(chapterId)] ?? {};
  const description =
    override.subtitle ??
    chapter?.purpose ??
    `Interactive lessons and visual labs for ${title} on ${SITE_NAME}.`;
  const canonical = `/course/chapter-${String(chapterId).toLowerCase()}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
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

export function lessonMetadata({
  module,
  lessonId,
  title,
}: {
  module: string;
  lessonId: string;
  title: string;
}): Metadata {
  let matchedChapter: CurriculumChapter | undefined;
  let matchedLesson: CurriculumLesson | undefined;
  for (const chapter of chapters) {
    const found = chapter.lessons.find((lesson) => lesson.slug === lessonId);
    if (found) {
      matchedChapter = chapter;
      matchedLesson = found;
      break;
    }
  }

  const trackName =
    module === "mathematics-for-ai"
      ? moduleLabel(module)
      : (matchedChapter?.title ?? moduleLabel(module));
  const fullTitle = `${title} · ${SITE_NAME}`;
  const summary = matchedLesson?.learner_summary?.trim();
  const description = summary
    ? `${summary} Interactive lesson in ${trackName}.`
    : `Interactive lesson on ${title} in ${trackName} on ${SITE_NAME}.`;
  const canonical = `/learn/${module}/${lessonId}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      type: "article",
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
