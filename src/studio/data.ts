import type { PublishedChapter } from "./publishedChapters";

export type PathCard = {
  title: string;
  href?: string;
  group: string;
  icon: string;
  level: string;
  body: string;
  // Underlying curriculum module and canonical chapter title, for filtering
  // and search. Topic cards without a chapter leave them out.
  module?: string;
  moduleLabel?: string;
  canonicalTitle?: string;
  // Search-only words (former visible meta text). Never rendered on the card.
  keywords?: string;
};

// Hand-written copy for the chapters that have it. Any other published
// chapter gets its card from the curriculum (title, purpose, lesson count).
const pathCopy: Record<string, Partial<PathCard>> = {
  "3": {
    level: "Prompting with AI",
  },
  "4": {
    level: "How machines learn",
  },
  "5": {
    level: "Data and evaluation",
  },
  "6": {
    level: "Neural networks",
  },
  "9": {
    group: "Agents",
    level: "Agents and tools",
  },
  "1": {
    title: "AI foundations",
    keywords: "Concepts · Everyday examples",
    group: "Foundations",
    icon: "◎",
    level: "Foundations of AI",
    body: "Build a mental model of AI, from data and training to the systems around a model.",
  },
  "2": {
    title: "How language models work",
    keywords: "Visual labs · Guided explanations",
    group: "LLMs",
    icon: "▥",
    level: "Tokens and prediction",
    body: "Follow the journey from tokens to predictions, context, and generation.",
  },
  P1: {
    title: "Python for AI",
    keywords: "Code examples · Exercises",
    group: "Python",
    icon: "{ }",
    level: "Python basics",
    body: "Work with data, write useful functions, and build your programming foundations.",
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

// Curriculum chapters that belong to a topic collection. Numeric ids need an
// explicit entry; M and R prefixed ids map by prefix.
const chapterTopics: Record<string, string> = {
  "8": "RAG",
};
const chapterTopicPrefixes: Record<string, string> = {
  M: "Mathematics",
  R: "RAG",
};
const chapterTopic = (id: string) =>
  chapterTopics[id] ?? chapterTopicPrefixes[id[0]];

// One Explore card per published chapter, linked to its course page.
export function chapterPathCards(chapters: PublishedChapter[]): PathCard[] {
  return chapters.map((chapter) => {
    const copy = pathCopy[chapter.id] ?? {};
    return {
      title: copy.title ?? chapter.title,
      href: chapter.href,
      group:
        copy.group ??
        chapterTopic(String(chapter.id)) ??
        moduleLabel(chapter.module),
      icon: copy.icon ?? "◇",
      level: copy.level ?? moduleLabel(chapter.module),
      body: copy.body ?? chapter.purpose ?? chapter.title,
      // Curated copy when present; otherwise the module name. No counts.
      module: chapter.module,
      moduleLabel: moduleLabel(chapter.module),
      canonicalTitle: chapter.title,
      keywords: copy.keywords,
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

// Topic collections without a published chapter yet. A placeholder is hidden
// once a published card has one of its `covers` groups. Agents & LangGraph and
// Designing AI systems cover no group yet, so they stay visible.
export const topicPaths: (PathCard & { covers: string[] })[] = [
  {
    title: "Mathematics you can see",
    covers: ["Mathematics"],
    keywords: "Visual intuition · Applied maths",
    group: "Mathematics",
    icon: "∑",
    level: "Foundations",
    body: "Make vectors, probability, and gradients tangible through visual experiments.",
  },
  {
    title: "Retrieval & RAG",
    covers: ["RAG"],
    keywords: "System diagrams · Tradeoffs",
    group: "RAG",
    icon: "⌕",
    level: "Build on basics",
    body: "Connect models to useful information. Explore retrieval, grounding, and evaluation.",
  },
  {
    title: "Agents & LangGraph",
    covers: [],
    keywords: "Workflow labs · Case studies",
    group: "Agents",
    icon: "⋈",
    level: "Intermediate",
    body: "Explore tools, state, orchestration, and resilient multi-agent workflows.",
  },
  {
    title: "Designing AI systems",
    covers: [],
    keywords: "Architecture · Real-world reasoning",
    group: "Systems",
    icon: "▧",
    level: "Engineering",
    body: "Connect architecture, evaluation, operations, and responsible AI decisions.",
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

// Published cards that replace a placeholder carry the placeholder's search
// keywords, so search still finds the topic after it is published.
export function withCoveredKeywords(
  cards: PathCard[],
  topics: typeof topicPaths,
): PathCard[] {
  return cards.map((card) => {
    const extra = topics
      .filter((topic) => topic.covers.includes(card.group) && topic.keywords)
      .map((topic) => topic.keywords as string);
    if (extra.length === 0) return card;
    return {
      ...card,
      keywords: [card.keywords, ...extra].filter(Boolean).join(" · "),
    };
  });
}

// Placeholders that no published card covers, without the internal `covers`
// field, so they can be shown and searched like any other card.
export function uncoveredTopics(
  topics: typeof topicPaths,
  published: PathCard[],
): PathCard[] {
  return topics
    .filter(
      (topic) => !published.some((card) => topic.covers.includes(card.group)),
    )
    .map(({ covers: _covers, ...card }) => card);
}
