"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

interface PracticeItem {
  id: string;
  prompt: string;
  clues: string[];
  options: string[];
  correct: number;
  feedback: string[];
}

const PRACTICE_ITEMS: PracticeItem[] = [
  {
    id: "practice-baseline",
    prompt:
      "1. A team has 6,000 clean housing-price rows and plans to test boosted trees and a neural network on a shared validation error score. Why should they still train a linear baseline on day one?",
    clues: [
      "Goal: pick a reliable workflow before spending days tuning complex models.",
    ],
    options: [
      "Skip straight to boosted trees because trees usually outscore linear models on tables.",
      "Train a fast linear baseline first to check the data pipeline early and set a reference error score.",
      "Skip the baseline and deploy a neural network because layered models fit curved housing prices.",
    ],
    correct: 1,
    feedback: [
      "Not quite. Jumping straight to trees skips checking the pipeline early and leaves no simple reference score to measure real gains against.",
      "Correct. A fast baseline catches data bugs early and sets a concrete validation reference score that heavier models should beat.",
      "Not quite. Deploying a neural network without a baseline leaves you guessing whether its extra complexity actually improved validation error.",
    ],
  },
  {
    id: "practice-hospital",
    prompt:
      "2. A hospital wants the highest validation accuracy for 30-day readmission within a 4 ms CPU prediction limit (no single-column weights needed). All three candidates are evaluated on the same held-out validation split, with all prediction latencies measured on the target CPU:",
    clues: [
      "Data & signal: 14,000 spreadsheet rows of lab numbers, visit categories, and 3 unrelated tags; risk spikes when two lab values cross thresholds together.",
      "Results: logistic baseline 73% (0.2s CPU train, 0.1 ms CPU pred); gradient-boosted trees 86% (4s CPU train, 0.9 ms CPU pred); dense neural net 82% (80s GPU train, 6 ms CPU pred).",
    ],
    options: [
      "Logistic regression, because 0.1 ms is the fastest prediction latency.",
      "The dense neural network, because 82% is close and extra tuning might capture subtler curves.",
      "Gradient-boosted trees, because they fit the 4 ms CPU limit (0.9 ms) and lead on validation accuracy (86%).",
    ],
    correct: 2,
    feedback: [
      "Not quite. Both logistic regression (0.1 ms) and boosted trees (0.9 ms) stay under the 4 ms CPU limit, while boosted trees score 13 points higher on validation accuracy.",
      "Not quite. On this validation split, the dense neural net exceeds the 4 ms prediction limit (6 ms) and scores 4 points lower than boosted trees (82% vs 86%).",
      "Correct. Boosted trees match mixed-column thresholds, stay well under the 4 ms CPU limit at 0.9 ms, and achieve the highest validation accuracy (86%).",
    ],
  },
  {
    id: "practice-leaf",
    prompt:
      "3. A plant-care app wants the highest validation accuracy for detecting leaf disease within an overnight GPU training cap and a 20 ms prediction limit (per-pixel weights not needed). All three pipelines use the same held-out validation photos:",
    clues: [
      "Data & signal: 190,000 raw leaf photos; disease lesions depend on fine spatial shapes across the leaf rather than overall color alone.",
      "Results: logistic baseline on color averages 56% (0.5s CPU train, 0.2 ms pred); tree ensemble on color averages 61% (5s CPU train, 1 ms pred); vision neural network on raw pixels 94% (2 hours GPU train within overnight cap, 12 ms pred).",
    ],
    options: [
      "The tree ensemble on color averages, because 1 ms prediction is faster than 12 ms.",
      "The vision neural network on raw pixels, because it fits both hardware budgets and leads on validation accuracy (94%).",
      "The logistic baseline on color averages, because it trains in half a second on CPU.",
    ],
    correct: 1,
    feedback: [
      "Not quite. 12 ms already clears the 20 ms prediction limit, and the color-average tree pipeline lags by 33 validation points (61% vs 94%).",
      "Correct. With 190,000 raw photos, the vision neural network fits the overnight training cap (2 hours) and 20 ms prediction limit (12 ms) while scoring 94%.",
      "Not quite. Fast training helps only if quality meets the task; 56% trails the vision neural network by 38 validation points.",
    ],
  },
];

export function ModelPractice() {
  const [selected, setSelected] = useState<Record<string, number | undefined>>(
    {},
  );

  return (
    <div className={styles.practiceList} data-testid="model-practice">
      <p className="micro">
        Disclosure: All row counts, limits, training times, prediction
        latencies, and validation scores across all three items below are
        invented examples assuming a shared held-out validation split.
      </p>
      {PRACTICE_ITEMS.map((item) => {
        const picked = selected[item.id];
        const feedbackId = `${item.id}-feedback`;
        const isCorrect = picked === item.correct;
        return (
          <div className={styles.practiceCard} key={item.id}>
            <fieldset
              className={styles.practiceFieldset}
              aria-describedby={feedbackId}
            >
              <legend>{item.prompt}</legend>
              <ul className={styles.practiceClues}>
                {item.clues.map((clue) => (
                  <li key={clue}>{clue}</li>
                ))}
              </ul>
              <div className={styles.practiceOptions}>
                {item.options.map((option, idx) => (
                  <button
                    key={option}
                    type="button"
                    className={styles.practiceOption}
                    aria-pressed={picked === idx}
                    onClick={() =>
                      setSelected((prev) => ({ ...prev, [item.id]: idx }))
                    }
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>
            <div
              id={feedbackId}
              role="status"
              aria-live="polite"
              className={
                picked === undefined
                  ? "visually-hidden"
                  : styles.practiceFeedback
              }
            >
              {picked !== undefined
                ? `${isCorrect ? "✓ " : "↻ "}${item.feedback[picked]}`
                : ""}
            </div>
          </div>
        );
      })}
    </div>
  );
}
