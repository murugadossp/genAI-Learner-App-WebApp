"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type Task = "understanding" | "generation" | "transcription";

const TASKS: readonly { id: Task; label: string; detail: string }[] = [
  {
    id: "understanding",
    label: "Understanding",
    detail: "answer a question about the input, or describe it",
  },
  {
    id: "generation",
    label: "Generation",
    detail: "create a new image, audio or clip",
  },
  {
    id: "transcription",
    label: "Transcription",
    detail: "write down the spoken words as text",
  },
];

interface RequestCard {
  id: string;
  name: string;
  input: string;
  request: string;
  correct: Task;
  expected: string;
  feedback: Record<Task, string>;
}

const CARDS: readonly RequestCard[] = [
  {
    id: "photo",
    name: "photo of a red apple",
    input: "Photo of a red apple on a table",
    request: "What fruit is this?",
    correct: "understanding",
    expected: "a text answer, such as “An apple.”",
    feedback: {
      understanding:
        "Match. The request asks a question about the photo, so the output is a text answer.",
      generation:
        "Not this one. Generation makes new media. Nothing in this request asks for a new picture.",
      transcription:
        "Not this one. Transcription writes down spoken words, and this photo has no speech.",
    },
  },
  {
    id: "voice",
    name: "voice recording",
    input: "Voice recording saying “I like red apples.”",
    request: "Write down what I said.",
    correct: "transcription",
    expected: "the spoken words as text: “I like red apples.”",
    feedback: {
      understanding:
        "Not this one. Understanding answers a question about an input. This request asks for the spoken words to be written down.",
      generation:
        "Not this one. Generation makes new media, such as a picture or a clip. Nothing here asks for new media.",
      transcription:
        "Match. The request asks for the spoken words to be written down, so the output is text.",
    },
  },
  {
    id: "typed",
    name: "typed text",
    input: "Typed text: “a red apple on a table”",
    request: "Draw it.",
    correct: "generation",
    expected: "a new image of an apple on a table",
    feedback: {
      understanding:
        "Not this one. Understanding answers or describes an input; in this lesson its output is text. “Draw it” asks for a picture to be made.",
      generation:
        "Match. The typed text is a prompt, and “Draw it” asks for a new image, so the output is new media.",
      transcription:
        "Not this one. Transcription starts from speech. This input is typed text, so there are no spoken words to write down.",
    },
  },
  {
    id: "video",
    name: "silent video",
    input: "Silent video of a red apple rolling down a ramp (no speech)",
    request: "Describe what happens.",
    correct: "understanding",
    expected: "a text description, such as “A red apple rolls down a ramp.”",
    feedback: {
      understanding:
        "Match. The request asks about the clip, so the output is a text description of it.",
      generation:
        "Not this one. Generation makes new media. “Describe what happens” asks for words about the clip, not a new clip.",
      transcription:
        "Not this one. Transcription writes down speech. This clip has no speech, so there are no spoken words to write down.",
    },
  },
];

function RequestRow({
  card,
  choice,
  onChoose,
}: {
  card: RequestCard;
  choice: Task | "";
  onChoose: (value: Task | "") => void;
}) {
  const selectId = useId();
  const feedbackId = `${selectId}-feedback`;
  const requestId = `${selectId}-request`;
  const isCorrect = choice === card.correct;

  return (
    <div className={styles.card} data-testid={`request-${card.id}`}>
      <p className={styles.cardRequest} id={requestId}>
        <strong>Input:</strong> {card.input}.<br />
        <strong>Request:</strong> “{card.request}”
      </p>
      <label className={styles.cardLabel} htmlFor={selectId}>
        {`Task for ${card.name}: “${card.request}”`}
      </label>
      <select
        id={selectId}
        className={styles.select}
        value={choice}
        aria-describedby={choice ? `${requestId} ${feedbackId}` : requestId}
        onChange={(event) => onChoose(event.target.value as Task | "")}
      >
        <option value="">Choose a task</option>
        {TASKS.map((task) => (
          <option key={task.id} value={task.id}>
            {task.label}
          </option>
        ))}
      </select>
      <div
        id={feedbackId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={
          choice
            ? `${styles.feedback} ${isCorrect ? "" : styles.feedbackRetry}`
            : "visually-hidden"
        }
        data-testid={`feedback-${card.id}`}
      >
        {choice && (
          <>
            <span>{card.feedback[choice]}</span>{" "}
            <span>
              Expected output: {card.expected}.
              {isCorrect ? null : " Choose another task to try again."}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export function MultimodalMatchLab() {
  const [choices, setChoices] = useState<Record<string, Task | "">>({});
  const matched = CARDS.filter(
    (card) => choices[card.id] === card.correct,
  ).length;

  return (
    <div className={styles.lab} data-testid="multimodal-match-lab">
      <div className={styles.labToolbar}>
        <p
          className="micro"
          data-testid="lab-status"
          role="status"
          aria-live="polite"
        >
          {matched} of {CARDS.length} matched
        </p>
        <button type="button" className="button" onClick={() => setChoices({})}>
          Reset
        </button>
      </div>
      <p className="micro">
        This is a simplified exercise with written requests. No model runs and
        no media is generated.
      </p>
      <div className={styles.cards}>
        {CARDS.map((card) => (
          <RequestRow
            key={card.id}
            card={card}
            choice={choices[card.id] ?? ""}
            onChoose={(value) =>
              setChoices((prev) => ({ ...prev, [card.id]: value }))
            }
          />
        ))}
      </div>
      <ul className={styles.taskKey}>
        {TASKS.map((task) => (
          <li key={task.id}>
            <strong>{task.label}:</strong> {task.detail}.
          </li>
        ))}
      </ul>
    </div>
  );
}
