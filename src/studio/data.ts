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
    group: "LLMs",
    icon: "⌘",
    level: "Prompting with AI",
    keywords: "Prompt engineering · Structured outputs · Iteration",
  },
  "4": {
    group: "Foundations",
    icon: "⟐",
    level: "How machines learn",
    keywords: "Supervised · Unsupervised · Reinforcement learning",
  },
  "5": {
    group: "Foundations",
    icon: "⊞",
    level: "Data and evaluation",
    keywords: "Metrics · Overfitting · Precision and recall",
  },
  "6": {
    group: "LLMs",
    icon: "◈",
    level: "Neural networks",
    keywords: "Transformers · Attention · Backpropagation · Embeddings",
  },
  "7": {
    group: "LLMs",
    icon: "◩",
    level: "Multimodal & alignment",
    keywords: "Diffusion · Fine-tuning · Alignment · Interpretability",
  },
  "8": {
    group: "RAG",
    icon: "⌕",
    level: "Retrieval & grounding",
    keywords: "Vector search · Chunking · Reranking · Tradeoffs",
  },
  "9": {
    group: "Agents",
    icon: "⋈",
    level: "Agents and tools",
    keywords: "Tool calling · Agent loops · Workflows · Guardrails",
  },
  "10": {
    group: "Systems",
    icon: "▧",
    level: "Product & design",
    keywords: "Architecture · Baselines · Success criteria",
  },
  "11": {
    group: "Systems",
    icon: "⛭",
    level: "AI operations",
    keywords: "Latency · Cost · Routing · Monitoring · Rollback",
  },
  "12": {
    group: "Systems",
    icon: "⛨",
    level: "Safety & governance",
    keywords: "Prompt injection · Privacy · Fairness · Governance",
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
  "mathematics-for-ai": {
    title: "Mathematics for AI",
    keywords: "Visual intuition · Applied maths",
    group: "Mathematics",
    icon: "∑",
    level: "Applied maths",
    body: "Make vectors, matrices, probability, and gradients tangible through visual experiments.",
  },
  R1: {
    title: "RAG Advanced",
    keywords:
      "Metadata filtering · Pre-filtering · Post-filtering · Hybrid RAG",
    group: "RAG",
    icon: "⛁",
    level: "Advanced retrieval",
    body: "Combine vector similarity with structured metadata filters, selectivity trade-offs, and hybrid retrieval.",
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
  "mathematics-for-ai": "Mathematics",
  "rag-advanced": "RAG",
};

// One Explore card per published chapter, linked to its course page.
export function chapterPathCards(chapters: PublishedChapter[]): PathCard[] {
  return chapters.map((chapter) => {
    const copy = pathCopy[chapter.id] ?? {};
    return {
      title: copy.title ?? chapter.title,
      href: chapter.href,
      group: copy.group ?? moduleLabel(chapter.module),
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

// Topic collections without a published chapter yet. Currently empty because
// RAG, Agents, and Systems all have published chapters; keep this export so
// future "Coming soon" paths can be re-enabled cleanly.
export const topicPaths: PathCard[] = [];

// The three cards the landing page features, when they are published.
export const featuredChapterHrefs = [
  "/course/chapter-1",
  "/course/chapter-2",
  "/course/chapter-p1",
];

export const firstLessonUrl = "/learn/genai-basics/c2-01";
export const lessonUrl = "/learn/genai-basics/c2-02";
