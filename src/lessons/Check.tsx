"use client";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CHECK_CORRECT_EVENT } from "../studio/progress";
export function Check({
  question,
  options,
  correct,
  explanation,
  wrongFeedback,
  id,
  title = "Check your understanding.",
}: {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  wrongFeedback: string[];
  id?: string;
  title?: string;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const name = useId();
  const feedbackId = useId();
  const groupRef = useRef<HTMLFieldSetElement>(null);
  return (
    <section id={id} className="knowledge-check">
      <div className="quiz-heading">
        <span className="eyebrow">✎ Try it yourself</span>
        <span className="pill">Knowledge check · Practice only</span>
      </div>
      <h2 tabIndex={-1}>{title}</h2>
      <fieldset ref={groupRef} aria-describedby={feedbackId}>
        <legend>{question}</legend>
        {options.map((option, i) => (
          <label className="quiz-option" key={option}>
            <input
              type="radio"
              name={name}
              checked={choice === i}
              onChange={() => {
                setChoice(i);
                setChecked(false);
              }}
            />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
      <div className="quiz-actions">
        <button
          className="button"
          disabled={choice === null}
          onClick={() => {
            setChecked(true);
            if (choice === correct && typeof window !== "undefined") {
              window.dispatchEvent(
                new CustomEvent(CHECK_CORRECT_EVENT, {
                  detail: { id, title },
                }),
              );
            }
          }}
        >
          Check answer →
        </button>
        {checked && (
          <button
            onClick={() => {
              // Flush the reset first, so the old feedback and retry button are gone before focus moves.
              flushSync(() => {
                setChoice(null);
                setChecked(false);
              });
              groupRef.current
                ?.querySelector<HTMLInputElement>('input[type="radio"]')
                ?.focus();
            }}
          >
            Try again
          </button>
        )}
      </div>
      <div
        id={feedbackId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`feedback ${checked ? "" : "visually-hidden"}`}
        data-result={choice === correct ? "correct" : "retry"}
      >
        {checked && choice !== null
          ? choice === correct
            ? "✓ Correct. " + explanation
            : "↻ Not quite. " + wrongFeedback[choice]
          : ""}
      </div>
    </section>
  );
}
