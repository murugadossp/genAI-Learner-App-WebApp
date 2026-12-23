import type { LessonRef } from "../studio/metadata";

export type Lab = {
  slug: string;
  title: string;
  description: string;
  lesson: LessonRef;
};

export const tokensLab: Lab = {
  slug: "tokens",
  title: "Split your own text into tokens",
  description:
    "Type a sentence and watch it break into pieces, in a simplified version of how text is prepared for a language model.",
  lesson: {
    module: "genai-basics",
    lessonId: "c2-01",
    title: "What is a token",
  },
};

export const nextWordLab: Lab = {
  slug: "next-word",
  title: "Watch AI pick the next word",
  description:
    "Step through a short sentence as it is built, and see the odds change after every word.",
  lesson: {
    module: "genai-basics",
    lessonId: "c2-02",
    title: "One token at a time",
  },
};

export const vectorsLab: Lab = {
  slug: "vectors",
  title: "Move a vector, change the match",
  description:
    "Point one arrow in a new direction and compare three ways of scoring how similar it is to another.",
  lesson: {
    module: "mathematics-for-ai",
    lessonId: "math-01",
    title: "Vectors and similarity",
  },
};

export const labs = [tokensLab, nextWordLab, vectorsLab];

export function labPath(lab: Lab): string {
  return `/labs/${lab.slug}`;
}
