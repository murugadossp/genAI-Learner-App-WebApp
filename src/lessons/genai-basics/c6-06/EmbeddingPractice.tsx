"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

interface PracticeOption {
  label: string;
  detail: string;
  correct: boolean;
  feedback: string;
}

interface PracticeItem {
  id: string;
  prompt: string;
  options: readonly PracticeOption[];
}

const PRACTICE_ITEMS: readonly PracticeItem[] = [
  {
    id: "antonyms",
    prompt:
      "1. In a word-embedding space trained on surrounding text, 'hot' and 'cold' sit close together. What does that closeness tell you?",
    options: [
      {
        label: "The two words have the same dictionary meaning.",
        detail: "Identifies closeness in the space with matching definitions.",
        correct: false,
        feedback:
          "Not quite. Closeness in a context-trained space does not show that two words share a dictionary definition; opposites such as 'hot' and 'cold' can still sit nearby.",
      },
      {
        label:
          "In this space, the model treats the two words as similar—for example, because they can appear in similar surrounding contexts—not that they mean the same thing.",
        detail:
          "Ties closeness to patterns learned by this model rather than identical meaning.",
        correct: true,
        feedback:
          "Correct. The closeness shows how this model placed the words—possibly because they appear in similar surrounding contexts—without showing that their meanings match.",
      },
      {
        label:
          "The embedding failed, because opposites can never sit near each other.",
        detail: "Treats nearby opposites as proof of a broken embedding.",
        correct: false,
        feedback:
          "Not quite. Placing opposites nearby can occur in context-trained word embeddings; whether that helps or hurts depends on the downstream task.",
      },
    ],
  },
  {
    id: "recommender",
    prompt:
      "2. On Map A (temperature and sweetness), Iced coffee is closer to Lemonade (4.00) than to Hot coffee (7.07). For this exercise, Iced coffee and Hot coffee count as hot and cold versions of the same drink. You are building a recommender meant to suggest hot and cold versions of the same drink. What does this comparison show?",
    options: [
      {
        label:
          "For this comparison, Map A ranks Lemonade ahead of the hot version of the same drink, which conflicts with the recommender's goal.",
        detail: "Checks whether Map A's ranking fits this recommender goal.",
        correct: true,
        feedback:
          "Correct. Under Map A's temperature and sweetness scores, Lemonade ranks ahead of Hot coffee (4.00 vs. 7.07), which works against pairing hot and cold versions of the same drink.",
      },
      {
        label:
          "Map A guarantees Iced coffee and Lemonade have the same flavor.",
        detail: "Treats closeness on Map A as matching flavor.",
        correct: false,
        feedback:
          "Not quite. Map A compares only made-up serving-temperature and sweetness scores, so its distances cannot establish whether two drinks share a flavor.",
      },
      {
        label:
          "No 2D or high-dimensional embedding can ever place Iced coffee near Hot coffee.",
        detail: "Treats Map A's placement as fixed for all embeddings.",
        correct: false,
        feedback:
          "Not quite. Map A reflects only its two chosen scores; another map or model can place them close together—for example, Map B puts Hot coffee at 1.00 from Iced coffee.",
      },
    ],
  },
  {
    id: "cross-model",
    prompt:
      "3. Model X and Model Y embed the same jacket catalog. Model X puts Jacket 1 and Jacket 2 at distance 0.8; Model Y puts the same two jackets at distance 4.2. What can you conclude from those two numbers alone?",
    options: [
      {
        label: "Model X is more accurate because 0.8 is smaller than 4.2.",
        detail: "Treats a smaller raw distance number as higher accuracy.",
        correct: false,
        feedback:
          "Not quite. A smaller raw distance number does not establish better accuracy—for example, rescaling coordinates shrinks every distance without changing any ranking.",
      },
      {
        label: "The two jackets are less similar in reality under Model Y.",
        detail: "Reads raw numbers across both models as one shared scale.",
        correct: false,
        feedback:
          "Not quite. Real-world similarity did not change, and two raw numbers from separate models cannot show which model judges the pair more or less similar.",
      },
      {
        label:
          "These two numbers alone cannot establish which model judges the jackets more similar or more accurate, because different models can use different coordinate scales, comparison rules, and training goals.",
        detail: "Keeps raw distances tied to each model's own space.",
        correct: true,
        feedback:
          "Correct. Even if two models share a formula name, raw scores from independently trained spaces cannot be compared directly to judge similarity or accuracy.",
      },
    ],
  },
];

export function EmbeddingPractice() {
  const [selections, setSelections] = useState<Record<string, number>>({});

  return (
    <div className={styles.practiceList} data-testid="embedding-practice">
      {PRACTICE_ITEMS.map((item) => {
        const chosenIndex = selections[item.id];
        const chosenOption =
          chosenIndex !== undefined ? item.options[chosenIndex] : null;
        const feedbackId = `practice-feedback-${item.id}`;
        const promptId = `practice-prompt-${item.id}`;

        return (
          <div
            key={item.id}
            className={styles.practiceCard}
            data-testid={`practice-${item.id}`}
          >
            <p id={promptId} className={styles.practicePrompt}>
              {item.prompt}
            </p>
            <div
              className={styles.practiceOptions}
              role="group"
              aria-labelledby={promptId}
            >
              {item.options.map((option, index) => {
                const isSelected = chosenIndex === index;
                return (
                  <button
                    key={option.label}
                    type="button"
                    className={styles.practiceOptionBtn}
                    aria-pressed={isSelected}
                    aria-describedby={feedbackId}
                    onClick={() =>
                      setSelections((prev) => ({ ...prev, [item.id]: index }))
                    }
                  >
                    <span className={styles.practiceOptionTitle}>
                      {option.label}
                    </span>
                    <span className={styles.practiceOptionDetail}>
                      {option.detail}
                    </span>
                  </button>
                );
              })}
            </div>
            <div
              id={feedbackId}
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={`${styles.practiceFeedback} ${
                chosenOption
                  ? chosenOption.correct
                    ? styles.practiceFeedbackCorrect
                    : styles.practiceFeedbackRetry
                  : "visually-hidden"
              }`}
            >
              {chosenOption ? chosenOption.feedback : ""}
            </div>
          </div>
        );
      })}
    </div>
  );
}
