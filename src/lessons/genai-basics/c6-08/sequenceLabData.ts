export type SoundOrderKey = "pat" | "tap";
export type LengthMode = "short" | "long";

export const PRESET_DOG_CHASES_CAT = ["The", "dog", "chased", "the", "cat"];
export const PRESET_CAT_CHASES_DOG = ["The", "cat", "chased", "the", "dog"];

export const COUNT_WORDS = ["the", "dog", "cat", "chased"] as const;

export const SOUND_ORDERS: Record<
  SoundOrderKey,
  { label: string; sounds: string[]; word: string; note: string }
> = {
  pat: {
    label: 'p → a → t ("pat")',
    sounds: ["p", "a", "t"],
    word: "pat",
    note: 'Using letters as shorthand for speech sounds, "p", then "a", then "t" forms the spoken word "pat".',
  },
  tap: {
    label: 't → a → p ("tap")',
    sounds: ["t", "a", "p"],
    word: "tap",
    note: 'Reversing the exact same three speech sounds to "t", then "a", then "p" forms the spoken word "tap".',
  },
};

export const STEPPER_SENTENCES: Record<
  LengthMode,
  {
    label: string;
    words: string[];
    chasedStep: number;
  }
> = {
  short: {
    label: "Short (5 words)",
    words: ["The", "dog", "chased", "the", "cat"],
    chasedStep: 3,
  },
  long: {
    label: "Long with filler (12 words)",
    words: [
      "The",
      "dog",
      "near",
      "the",
      "old",
      "brick",
      "bakery",
      "on",
      "Elm",
      "chased",
      "the",
      "cat",
    ],
    chasedStep: 10,
  },
};

export function countBagOfWords(
  words: string[],
): Array<{ word: string; count: number }> {
  const counts = new Map<string, number>();
  for (const raw of words) {
    const key = raw.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return COUNT_WORDS.map((word) => ({
    word,
    count: counts.get(word) ?? 0,
  }));
}

export function describeArrangement(words: string[]): {
  status: "preset-a" | "preset-b" | "other";
  summary: string;
} {
  const joined = words.map((w) => w.toLowerCase()).join(" ");
  if (joined === "the dog chased the cat") {
    return {
      status: "preset-a",
      summary: "Matches preset A: the dog is chasing the cat.",
    };
  }
  if (joined === "the cat chased the dog") {
    return {
      status: "preset-b",
      summary: "Matches preset B: the cat is chasing the dog.",
    };
  }
  return {
    status: "other",
    summary:
      "Matches neither preset sentence. Word counts stay identical: the (2), dog (1), cat (1), chased (1).",
  };
}

/**
 * Toy carry-forward clue score for "dog" (step 2).
 * Returns null before step 2, 100 at step 2, and rounds 100 * 0.75^(step - 2) afterwards.
 */
export function toyClueStrength(step: number): number | null {
  if (step < 2) return null;
  if (step === 2) return 100;
  return Math.round(100 * Math.pow(0.75, step - 2));
}

export function stepNote(mode: LengthMode, step: number): string {
  if (step === 0) {
    return "Start state: a list filled with zeros before any word enters.";
  }
  const { words, chasedStep } = STEPPER_SENTENCES[mode];
  const word = words[step - 1];
  const clue = toyClueStrength(step);
  if (step === 1) {
    return `Update 1 reads "${word}" with the start state to create State 1.`;
  }
  if (step === 2) {
    return `Update 2 reads "${word}" alongside State 1. In this toy, the "dog" clue starts at 100%.`;
  }
  if (step === chasedStep) {
    return mode === "short"
      ? `Update ${step} reads "${word}" right after "dog": ${clue}% of the toy "dog" clue remains.`
      : `Update ${step} reads "${word}" after 7 filler words: the toy "dog" clue has dropped to ${clue}%.`;
  }
  return `Update ${step} reads "${word}" with State ${step - 1}: keeping 75% leaves ${clue}% of the toy "dog" clue.`;
}
