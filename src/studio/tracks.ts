import { normalizeChapterHref, type LearningProgress } from "./progress";
import { publishedChapters, type PublishedChapter } from "./publishedChapters";

export type TrackStep = {
  chapterId: string;
  shortLabel: string;
};

export type TrackDefinition = {
  id: string;
  title: string;
  audience: string;
  description: string;
  steps: TrackStep[];
};

export type ResolvedTrackChapter = {
  id: string;
  title: string;
  shortLabel: string;
  href: string;
  lessonCount: number;
};

export type GuidedTrack = {
  id: string;
  title: string;
  audience: string;
  description: string;
  chapters: ResolvedTrackChapter[];
  totalLessons: number;
};

export type TrackChapterProgress = ResolvedTrackChapter & {
  completedLessons: number;
  exploredLessons: number;
  isComplete: boolean;
  isStarted: boolean;
};

export type TrackProgressSummary = {
  track: GuidedTrack;
  chapters: TrackChapterProgress[];
  completedLessons: number;
  totalLessons: number;
  completedChapters: number;
  startedChapters: number;
  percent: number;
  nextChapter: TrackChapterProgress;
  isComplete: boolean;
};

const chaptersById = new Map<string, PublishedChapter>(
  publishedChapters.map((chapter) => [chapter.id, chapter]),
);

const TRACK_DEFINITIONS: TrackDefinition[] = [
  {
    id: "ai-foundations",
    title: "AI Foundations",
    audience: "Start here",
    description:
      "Build clear intuition for how AI systems learn, how language models generate text, and how to evaluate results.",
    steps: [
      { chapterId: "1", shortLabel: "AI foundations" },
      { chapterId: "2", shortLabel: "Language models" },
      { chapterId: "3", shortLabel: "Prompting" },
      { chapterId: "4", shortLabel: "How machines learn" },
      { chapterId: "5", shortLabel: "Data & evaluation" },
    ],
  },
  {
    id: "llm-rag-builder",
    title: "LLM & RAG Builder",
    audience: "Builders",
    description:
      "Go from transformer mechanics and deep learning to retrieval pipelines, metadata filtering, and tool-using agents.",
    steps: [
      { chapterId: "2", shortLabel: "Language models" },
      { chapterId: "6", shortLabel: "Neural networks" },
      { chapterId: "8", shortLabel: "Retrieval & RAG" },
      { chapterId: "R1", shortLabel: "RAG Advanced" },
      { chapterId: "9", shortLabel: "Tools & agents" },
    ],
  },
  {
    id: "production-applied-ai",
    title: "Production & Applied AI",
    audience: "Production",
    description:
      "Design, operate, and govern reliable AI systems—backed by practical Python and the mathematics behind models.",
    steps: [
      { chapterId: "10", shortLabel: "Designing AI" },
      { chapterId: "11", shortLabel: "Operating AI" },
      { chapterId: "12", shortLabel: "Safety & governance" },
      { chapterId: "P1", shortLabel: "Python for AI" },
      { chapterId: "mathematics-for-ai", shortLabel: "Applied maths" },
    ],
  },
];

export const guidedTracks: GuidedTrack[] = TRACK_DEFINITIONS.map((def) => {
  const chapters: ResolvedTrackChapter[] = def.steps.flatMap((step) => {
    const chapter = chaptersById.get(step.chapterId);
    if (!chapter) return [];
    return [
      {
        id: chapter.id,
        title: chapter.title,
        shortLabel: step.shortLabel,
        href: chapter.href,
        lessonCount: chapter.lessonCount,
      },
    ];
  });
  const totalLessons = chapters.reduce((sum, ch) => sum + ch.lessonCount, 0);
  return {
    id: def.id,
    title: def.title,
    audience: def.audience,
    description: def.description,
    chapters,
    totalLessons,
  };
});

export function computeTrackProgress(
  track: GuidedTrack,
  progress: LearningProgress,
): TrackProgressSummary {
  const visitedByChapter = new Map<
    string,
    { explored: number; completed: number }
  >();

  for (const item of Object.values(progress.visited)) {
    const key = normalizeChapterHref(item.chapterHref);
    const current = visitedByChapter.get(key) ?? { explored: 0, completed: 0 };
    current.explored += 1;
    if (progress.completed[item.href]) {
      current.completed += 1;
    }
    visitedByChapter.set(key, current);
  }

  const chapters: TrackChapterProgress[] = track.chapters.map((chapter) => {
    const counts = visitedByChapter.get(normalizeChapterHref(chapter.href)) ?? {
      explored: 0,
      completed: 0,
    };
    const completedLessons = Math.min(chapter.lessonCount, counts.completed);
    const exploredLessons = Math.min(chapter.lessonCount, counts.explored);
    const isComplete =
      chapter.lessonCount > 0 && completedLessons >= chapter.lessonCount;
    const isStarted = exploredLessons > 0 || completedLessons > 0;

    return {
      ...chapter,
      completedLessons,
      exploredLessons,
      isComplete,
      isStarted,
    };
  });

  const completedLessons = chapters.reduce(
    (sum, chapter) => sum + chapter.completedLessons,
    0,
  );
  const completedChapters = chapters.filter(
    (chapter) => chapter.isComplete,
  ).length;
  const startedChapters = chapters.filter(
    (chapter) => chapter.isStarted,
  ).length;
  const percent =
    track.totalLessons > 0
      ? Math.min(100, Math.round((completedLessons / track.totalLessons) * 100))
      : 0;
  const nextChapter =
    chapters.find((chapter) => !chapter.isComplete) ?? chapters[0];
  const isComplete =
    track.totalLessons > 0 && completedLessons >= track.totalLessons;

  return {
    track,
    chapters,
    completedLessons,
    totalLessons: track.totalLessons,
    completedChapters,
    startedChapters,
    percent,
    nextChapter,
    isComplete,
  };
}
