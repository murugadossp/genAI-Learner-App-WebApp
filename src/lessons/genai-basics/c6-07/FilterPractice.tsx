"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

interface PracticeOption {
  label: string;
  description: string;
}

interface PracticeItem {
  id: string;
  prompt: string;
  options: PracticeOption[];
  correct: number;
  feedback: string[];
}

const PRACTICE_ITEMS: PracticeItem[] = [
  {
    id: "uniform-patch",
    prompt:
      "1. Slide the Vertical step filter ([−1, 0, 1] on each row) to patch (2, 2), which sits completely inside the bright 3×3 square of 9s. What score does it output?",
    options: [
      {
        label: "+27",
        description: "Same peak score as on the bright square's left edge.",
      },
      {
        label: "0",
        description:
          "The −1 left column (−27) and +1 right column (+27) cancel out.",
      },
      {
        label: "9",
        description: "The average brightness of a patch full of 9s.",
      },
    ],
    correct: 1,
    feedback: [
      "At (2, 2), the left column is 9s instead of 0s, so those −1 weights subtract 27 from the right column's +27.",
      "Inside the uniform bright square, every row is [9, 9, 9], giving −9 + 0 + 9 = 0 per row and a total score of 0.",
      "9 is the output of the Average brightness filter at (2, 2), not the Vertical step filter.",
    ],
  },
  {
    id: "weight-sharing",
    prompt:
      "2. Excluding bias, how many filter weights does a layer store when it slides one 3×3 filter across all 9 valid patch positions of our 5×5 grayscale grid?",
    options: [
      {
        label: "9 shared weights",
        description:
          "One 3×3 set of weights is reused at all 9 patch positions.",
      },
      {
        label: "81 separate weights",
        description:
          "Each of the 9 patches gets its own independent 3×3 weight set.",
      },
      {
        label: "25 weights",
        description:
          "One weight stored directly for each pixel in the 5×5 grid.",
      },
    ],
    correct: 0,
    feedback: [
      "Weight sharing reuses the same 9 weights at every valid patch instead of learning 81 separate weights across the nine 3×3 patches.",
      "Learning 9 separate weights per position would require 81 weights and allow weights to differ freely by position.",
      "25 is the number of pixels in the 5×5 input image, not the number of weights in one 3×3 filter.",
    ],
  },
  {
    id: "edges-claim",
    prompt:
      '3. Evaluate this claim: "Every CNN starts by learning 3×3 edge detectors in layer 1, then shapes, then whole objects." Suppose one CNN uses 1×1 filters in layer 1 (reading only one pixel location at a time, not neighbors), while some ImageNet-trained CNNs that do show early edge and color filters still more often pick texture labels over shape labels on cue-conflict tests.',
    options: [
      {
        label: "Accurate as stated",
        description:
          "All CNNs follow that exact three-stage edge-to-shape-to-object ladder.",
      },
      {
        label: "Never learns edges",
        description:
          "CNNs cannot develop edge-sensitive filters in any early layer.",
      },
      {
        label: "Too sweeping",
        description:
          "A 1×1 first layer cannot compare neighbors for edges, and early edge filters do not stop a model from relying strongly on cues like texture.",
      },
    ],
    correct: 2,
    feedback: [
      "The stated counterexamples disprove a universal rule: a 1×1 first-layer filter cannot detect spatial edges between neighboring pixels at all, and texture-biased classification choices can still occur even when early layers respond to edges or colors.",
      "Some trained CNNs do develop edge- and color-sensitive filters in early layers; the claim fails because it treats one pattern as universal across all CNN designs and training setups.",
      "A 1×1 first-layer filter inspects a single pixel position rather than spatial edges between neighbors, and texture-biased classification choices can occur even when some early filters respond to edges or colors.",
    ],
  },
];

function PracticeCard({
  item,
  choice,
  onSelect,
}: {
  item: PracticeItem;
  choice: number | null;
  onSelect: (index: number) => void;
}) {
  const uid = useId();
  const feedbackId = `${uid}-feedback`;
  const isCorrect = choice === item.correct;

  return (
    <div className={styles.practiceCard} data-testid={`practice-${item.id}`}>
      <fieldset
        className={styles.practiceFieldset}
        aria-describedby={feedbackId}
      >
        <legend>{item.prompt}</legend>
        <div className={styles.practiceOptions}>
          {item.options.map((option, index) => (
            <label key={option.label} className={styles.practiceOption}>
              <input
                type="radio"
                name={uid}
                checked={choice === index}
                onChange={() => onSelect(index)}
              />
              <span>
                <strong>{option.label}</strong> — {option.description}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div
        id={feedbackId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={
          choice === null ? "visually-hidden" : styles.practiceFeedback
        }
        data-result={
          choice === null ? undefined : isCorrect ? "correct" : "retry"
        }
      >
        {choice !== null
          ? `${isCorrect ? "✓ Correct." : "↻ Not quite."} ${item.feedback[choice]}`
          : ""}
      </div>
    </div>
  );
}

export function FilterPractice() {
  const [answers, setAnswers] = useState<Record<string, number | null>>({});

  const answeredCount = PRACTICE_ITEMS.filter(
    (item) => answers[item.id] !== undefined && answers[item.id] !== null,
  ).length;

  return (
    <div className={styles.practiceStack} data-testid="filter-practice">
      {PRACTICE_ITEMS.map((item) => (
        <PracticeCard
          key={item.id}
          item={item}
          choice={answers[item.id] ?? null}
          onSelect={(index) =>
            setAnswers((prev) => ({ ...prev, [item.id]: index }))
          }
        />
      ))}
      <div className={styles.practiceFooter}>
        <span className="micro">
          {answeredCount} of {PRACTICE_ITEMS.length} answered
        </span>
        <button
          type="button"
          disabled={answeredCount === 0}
          onClick={() => setAnswers({})}
        >
          Reset practice
        </button>
      </div>
    </div>
  );
}
