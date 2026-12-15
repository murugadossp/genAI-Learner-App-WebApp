// Server component: reads the curriculum data here, so only the featured
// cards and aggregated curriculum stats reach the client bundle.
import Landing, { type LandingStats } from "./Landing";
import { chapterPathCards, featuredChapterHrefs } from "./data";
import { publishedChapters } from "./publishedChapters";

export default function LandingPage() {
  const allCards = chapterPathCards(publishedChapters);
  const cardByHref = new Map(
    allCards
      .filter((card) => card.href !== undefined)
      .map((card) => [card.href!, card]),
  );

  const featured = allCards.filter(
    (c) => c.href !== undefined && featuredChapterHrefs.includes(c.href),
  );

  const foundationsChapters = publishedChapters.filter(
    (ch) => cardByHref.get(ch.href)?.group === "Foundations",
  );
  const genaiChapters = publishedChapters.filter(
    (ch) =>
      ch.module === "genai-basics" &&
      cardByHref.get(ch.href)?.group !== "Foundations",
  );
  const pythonChapters = publishedChapters.filter(
    (ch) => ch.module === "python-for-ai",
  );
  const mathChapters = publishedChapters.filter(
    (ch) => ch.module === "mathematics-for-ai",
  );

  const sumLessons = (chapters: typeof publishedChapters) =>
    chapters.reduce((sum, ch) => sum + ch.lessonCount, 0);

  const stats: LandingStats = {
    totalPaths: publishedChapters.length,
    totalLessons: sumLessons(publishedChapters),
    tracks: [
      {
        id: "foundations",
        label: "Core mental models",
        title: "Foundations of AI",
        description:
          "How AI systems learn from data, make predictions, and get evaluated reliably.",
        pathCount: foundationsChapters.length,
        lessonCount: sumLessons(foundationsChapters),
        href: "/studio?group=Foundations#catalog",
      },
      {
        id: "genai-basics",
        label: "LLMs to production",
        title: "GenAI basics",
        description:
          "Tokens, prompting, neural networks, RAG, tool-calling agents, operations, and safety.",
        pathCount: genaiChapters.length,
        lessonCount: sumLessons(genaiChapters),
        href: "/studio?group=GenAI+basics#catalog",
      },
      {
        id: "python-for-ai",
        label: "Hands-on coding",
        title: "Python for AI",
        description:
          "Variables, control flow, functions, data structures, and practical AI scripting.",
        pathCount: pythonChapters.length,
        lessonCount: sumLessons(pythonChapters),
        href: "/course/chapter-p1",
      },
      {
        id: "mathematics-for-ai",
        label: "Visual intuition",
        title: "Mathematics for AI",
        description:
          "Vectors, matrices, gradients, probability, entropy, and optimization made tangible.",
        pathCount: mathChapters.length,
        lessonCount: sumLessons(mathChapters),
        href: "/course/mathematics-for-ai",
      },
    ],
  };

  return <Landing featured={featured} stats={stats} />;
}
