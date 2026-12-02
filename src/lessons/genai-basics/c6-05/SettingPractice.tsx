"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type SettingKey = "batch-size" | "epochs" | "learning-rate";

const OPTIONS: readonly {
  key: SettingKey;
  label: string;
  description: string;
}[] = [
  {
    key: "batch-size",
    label: "Batch size",
    description: "Sets how many training examples guide each update.",
  },
  {
    key: "epochs",
    label: "Epochs",
    description:
      "Sets how many full passes the run makes through the training set.",
  },
  {
    key: "learning-rate",
    label: "Learning rate",
    description:
      "Scales how big a step each update takes downhill, opposite the batch average slope.",
  },
];

const PRACTICE_ITEMS: readonly {
  id: string;
  prompt: string;
  correct: SettingKey;
  feedback: Record<SettingKey, string>;
}[] = [
  {
    id: "item-1",
    prompt:
      "Each weight change should use four delivery orders instead of one.",
    correct: "batch-size",
    feedback: {
      "batch-size":
        "Correct. Batch size controls how many examples’ slopes are averaged for each update.",
      epochs:
        "Not quite. Epochs control how many full passes run through the dataset, not how many examples’ slopes are averaged for a single update.",
      "learning-rate":
        "Not quite. Learning rate scales the size of each step after the batch gradient is computed; it does not change how many examples’ slopes are averaged.",
    },
  },
  {
    id: "item-2",
    prompt:
      "After reaching the final order, start again at the first order three more times while keeping the same batch size and step multiplier.",
    correct: "epochs",
    feedback: {
      "batch-size":
        "Not quite. Changing batch size changes how many examples’ slopes are averaged for each update, not how many full passes run through the whole set.",
      epochs:
        "Correct. Epochs count full passes through the training set, so starting over across all orders repeats passes across the set.",
      "learning-rate":
        "Not quite. Learning rate scales each update step; it does not change how many passes run through the training set.",
    },
  },
  {
    id: "item-3",
    prompt:
      "Using the toy’s update rule (new w = current w − learning rate × batch average slope) with the same starting prediction, batch, and epoch count, the first update jumps far past the batch average (w = 8 to 29). Which setting should you lower to make that first step smaller?",
    correct: "learning-rate",
    feedback: {
      "batch-size":
        "Not quite. The prompt keeps the batch the same, so the batch gradient is unchanged; you need to scale the step size down.",
      epochs:
        "Not quite. Epochs count full passes across the set and do not shrink the size of the very first update step.",
      "learning-rate":
        "Correct. Lowering the learning rate directly shrinks the step multiplier applied to the batch average slope on that first update.",
    },
  },
];

export function SettingPractice() {
  const uid = useId();
  const [answers, setAnswers] = useState<(SettingKey | null)[]>(() =>
    PRACTICE_ITEMS.map(() => null),
  );
  const [liveMessage, setLiveMessage] = useState("");

  const correctCount = answers.filter(
    (choice, idx) => choice === PRACTICE_ITEMS[idx].correct,
  ).length;

  function choose(index: number, option: SettingKey) {
    const item = PRACTICE_ITEMS[index];
    setAnswers((prev) =>
      prev.map((current, i) => (i === index ? option : current)),
    );
    setLiveMessage(`Question ${index + 1}. ${item.feedback[option]}`);
  }

  function resetAll() {
    setAnswers(PRACTICE_ITEMS.map(() => null));
    setLiveMessage("Practice choices cleared.");
  }

  return (
    <div className="lab" data-testid="setting-practice">
      <div className="lab-head">
        <strong>02 / Which single setting controls this change?</strong>
        <span className="pill">PRACTICE</span>
      </div>
      <div className={`lab-body ${styles.labBody}`}>
        <p className={styles.labIntro}>
          Use one question for every item: which single training setting
          directly controls the change described?
        </p>

        <ol className={styles.practiceList}>
          {PRACTICE_ITEMS.map((item, idx) => {
            const selected = answers[idx];
            const fbId = `${uid}-feedback-${item.id}`;
            const isCorrect = selected === item.correct;

            return (
              <li className={styles.practiceItem} key={item.id}>
                <fieldset
                  className={styles.practiceFieldset}
                  aria-describedby={selected ? fbId : undefined}
                >
                  <legend className={styles.practiceLegend}>
                    {idx + 1}. {item.prompt}
                  </legend>
                  <div className={styles.optionGrid}>
                    {OPTIONS.map((option) => {
                      const isPressed = selected === option.key;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          className={styles.optionBtn}
                          aria-pressed={isPressed}
                          aria-describedby={selected ? fbId : undefined}
                          onClick={() => choose(idx, option.key)}
                        >
                          <span className={styles.optionTitle}>
                            {option.label}
                          </span>
                          <span className={styles.optionDesc}>
                            {option.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {selected && (
                  <p
                    id={fbId}
                    className={styles.practiceFeedback}
                    data-ok={isCorrect}
                    data-testid={`practice-feedback-${idx + 1}`}
                  >
                    {isCorrect ? "✓ " : "↻ "}
                    {item.feedback[selected]}
                  </p>
                )}
              </li>
            );
          })}
        </ol>

        <div className={styles.practiceFooter}>
          <strong data-testid="practice-score">
            {correctCount} of {PRACTICE_ITEMS.length} matched
          </strong>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={resetAll}
            data-testid="practice-reset"
          >
            Reset practice
          </button>
        </div>

        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="visually-hidden"
        >
          {liveMessage}
        </div>
      </div>
    </div>
  );
}
