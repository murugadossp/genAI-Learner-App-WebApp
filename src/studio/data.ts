import type { PublishedChapter } from "./publishedChapters";

export type PathCard = {
  title: string;
  href?: string;
  group: string;
  icon: string;
  level: string;
  body: string;
  meta: string;
  // Underlying curriculum module and canonical chapter title, for filtering
  // and search. Topic cards without a chapter leave them out.
  module?: string;
  moduleLabel?: string;
  canonicalTitle?: string;
};

// Hand-written copy for the chapters that have it. Any other published
// chapter gets its card from the curriculum (title, purpose, lesson count).
const pathCopy: Record<string, Partial<PathCard>> = {
  "9": {
    group: "Agents",
  },
  "1": {
    title: "AI foundations",
    group: "Foundations",
    icon: "◎",
    level: "Start here",
    body: "Build a mental model of AI, from data and training to the systems around a model.",
    meta: "Concepts · Everyday examples",
  },
  "2": {
    title: "How language models work",
    group: "LLMs",
    icon: "▥",
    level: "Core concepts",
    body: "Follow the journey from tokens to predictions, context, and generation.",
    meta: "Visual labs · Guided explanations",
  },
  P1: {
    title: "Python for AI",
    group: "Python",
    icon: "{ }",
    level: "Practical",
    body: "Work with data, write useful functions, and build your programming foundations.",
    meta: "Code examples · Exercises",
  },
};

// Display label for a curriculum module. Modules without an entry show their
// raw key, so a new module is filterable without a code change.
export function moduleLabel(module: string): string {
  return moduleLabels[module] ?? module;
}

export const moduleLabels: Record<string, string> = {
  "genai-basics": "GenAI basics",
  "python-for-ai": "Python",
};

// One Explore card per published chapter, linked to its course page.
export function chapterPathCards(chapters: PublishedChapter[]): PathCard[] {
  return chapters.map((chapter) => {
    const copy = pathCopy[chapter.id] ?? {};
    return {
      title: copy.title ?? chapter.title,
      href: chapter.href,
      group: copy.group ?? moduleLabel(chapter.module),
      icon: copy.icon ?? chapter.id,
      level: copy.level ?? `Chapter ${chapter.id}`,
      body: copy.body ?? chapter.purpose ?? chapter.title,
      meta: copy.meta ?? `${chapter.lessonCount} published lessons`,
      module: chapter.module,
      moduleLabel: moduleLabel(chapter.module),
      canonicalTitle: chapter.title,
    };
  });
}

// A filter matches a card by its topic group or by its module label, so a
// module stays filterable even when its chapters have custom topic groups.
export const matchesFilter = (card: PathCard, filter: string) =>
  filter === "All" || card.group === filter || card.moduleLabel === filter;

// Filter buttons: each topic group plus each card's module label, deduplicated
// in first-seen order.
export function filterOptions(cards: PathCard[]): string[] {
  const labels = cards.flatMap((card) =>
    [card.group, card.moduleLabel].filter((x): x is string => Boolean(x)),
  );
  return [...new Set(labels)];
}

// Topics without a published chapter yet. They stay unlinked until they have
// a course page.
export const topicPaths: PathCard[] = [
  {
    title: "Mathematics you can see",
    group: "Mathematics",
    icon: "∑",
    level: "Foundations",
    body: "Make vectors, probability, and gradients tangible through visual experiments.",
    meta: "Visual intuition · Applied maths",
  },
  {
    title: "Retrieval & RAG",
    group: "RAG",
    icon: "⌕",
    level: "Build on basics",
    body: "Connect models to useful information. Explore retrieval, grounding, and evaluation.",
    meta: "System diagrams · Tradeoffs",
  },
  {
    title: "Agents & LangGraph",
    group: "Agents",
    icon: "⋈",
    level: "Intermediate",
    body: "Explore tools, state, orchestration, and resilient multi-agent workflows.",
    meta: "Workflow labs · Case studies",
  },
  {
    title: "Designing AI systems",
    group: "Systems",
    icon: "▧",
    level: "Engineering",
    body: "Connect architecture, evaluation, operations, and responsible AI decisions.",
    meta: "Architecture · Real-world reasoning",
  },
];

// The three cards the landing page features, when they are published.
export const featuredChapterHrefs = [
  "/course/chapter-1",
  "/course/chapter-2",
  "/course/chapter-p1",
];

export const firstLessonUrl = "/learn/genai-basics/c2-01";
export const lessonUrl = "/learn/genai-basics/c2-02";
