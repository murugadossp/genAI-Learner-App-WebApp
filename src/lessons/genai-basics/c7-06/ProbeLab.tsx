"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

// Invented toy values. The rule is written by us so the lab can be checked.
// It is not a model, and it does not show how any real model works.
const messages = [
  { id: "m1", text: "Rain all afternoon.", rain: true, s1: 0.9, s2: 0.8 },
  { id: "m2", text: "Sunny with light wind.", rain: false, s1: 0.1, s2: 0.2 },
  { id: "m3", text: "Rain likely by noon.", rain: true, s1: 0.8, s2: 0.7 },
  {
    id: "m4",
    text: "Bring sunscreen to the beach.",
    rain: false,
    s1: 0.2,
    s2: 0.1,
  },
];

export function ProbeLab() {
  const [messageId, setMessageId] = useState("m1");
  const [offS1, setOffS1] = useState(false);
  const [offS2, setOffS2] = useState(false);
  const groupId = useId();
  const current = messages.find((m) => m.id === messageId) ?? messages[0];

  // The toy answer reads only S2. S1 is not part of the answer rule.
  const answerYes = !offS2 && current.s2 > 0.5;
  const probeSaysRain = current.s1 > 0.5;
  const probeMatches = probeSaysRain === current.rain;
  const explanation = current.rain
    ? "Yes: the message mentions rain."
    : "No: the message does not mention rain.";

  return (
    <div
      className={styles.probeLab}
      role="region"
      aria-labelledby={groupId + "-title"}
    >
      <h3 id={groupId + "-title"}>Toy probe lab</h3>
      <p className="micro">
        Step 1: choose a rainy message first. Step 2: read the probe and the
        written explanation. Step 3: note the normal-run answer. Steps 4 and 5:
        switch off one signal at a time.
      </p>

      <div
        role="group"
        aria-label="Choose a message"
        className={styles.probeLabRow}
      >
        {messages.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={messageId === m.id}
            className={
              messageId === m.id
                ? styles.probeBtn + " " + styles.probeBtnActive
                : styles.probeBtn
            }
            onClick={() => setMessageId(m.id)}
          >
            <span aria-hidden="true">{messageId === m.id ? "● " : "○ "}</span>
            {m.text}
          </button>
        ))}
      </div>

      <dl className={styles.probeReadout}>
        <div>
          <dt>Probe on signal S1 (normal run)</dt>
          <dd>
            {probeSaysRain ? "Says: rain" : "Says: no rain"}
            {probeMatches ? " (matches the message)" : " (does not match)"}
          </dd>
        </div>
        <div>
          <dt>
            Written explanation (normal run; follows whether the message really
            mentions rain)
          </dt>
          <dd>{explanation}</dd>
        </div>
        <div>
          <dt>Model answer with the current switches: bring an umbrella?</dt>
          <dd data-testid="toy-answer">
            {answerYes
              ? "YES: bring an umbrella"
              : "NO: leave the umbrella at home"}
          </dd>
        </div>
      </dl>

      <div
        role="group"
        aria-label="Switch off one signal"
        className={styles.probeLabRow}
      >
        <button
          type="button"
          aria-pressed={offS1}
          className={
            offS1
              ? styles.probeBtn + " " + styles.probeBtnActive
              : styles.probeBtn
          }
          onClick={() => setOffS1(!offS1)}
        >
          <span aria-hidden="true">{offS1 ? "● " : "○ "}</span>Switch off S1
        </button>
        <button
          type="button"
          aria-pressed={offS2}
          className={
            offS2
              ? styles.probeBtn + " " + styles.probeBtnActive
              : styles.probeBtn
          }
          onClick={() => setOffS2(!offS2)}
        >
          <span aria-hidden="true">{offS2 ? "● " : "○ "}</span>Switch off S2
        </button>
      </div>
      <p className="micro" role="status" data-testid="lab-status">
        Normal run: probe on S1 {probeSaysRain ? "says rain" : "says no rain"}
        {probeMatches ? " (matches the message)" : " (does not match)"}; written
        explanation: {explanation} With the current switches (S1{" "}
        {offS1 ? "off" : "on"}, S2 {offS2 ? "off" : "on"}), answer:{" "}
        {answerYes
          ? "YES: bring an umbrella"
          : "NO: leave the umbrella at home"}
        . Message: {current.text}
      </p>
      <p className="micro">
        Switching a signal off sets it to 0 for the toy's answer. The switch is
        a test: it shows whether the answer changes when that signal is removed.
        The probe and the written explanation always show the normal run.
      </p>
      <p className="micro">
        In this toy the explanation follows whether the message really mentions
        rain, not the probe. The four messages happen to agree with the probe,
        so the lab does not show a mismatch.
      </p>

      <details className={styles.probeReveal}>
        <summary>
          How the toy is built (spoils how the toy decides; open after step 5)
        </summary>
        <p>
          The toy answer is YES when S2 is above 0.5, and only S2 changes it. S1
          is high for rain messages, but the answer never reads it. The probe
          says rain when S1 is above 0.5.
        </p>
        <table tabIndex={0}>
          <caption>Invented toy values for the four messages</caption>
          <thead>
            <tr>
              <th scope="col">Message</th>
              <th scope="col">Rain?</th>
              <th scope="col">S1</th>
              <th scope="col">S2</th>
              <th scope="col">Normal-run answer</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((m) => (
              <tr key={m.id}>
                <th scope="row">{m.text}</th>
                <td>{m.rain ? "Yes" : "No"}</td>
                <td>{m.s1.toFixed(1)}</td>
                <td>{m.s2.toFixed(1)}</td>
                <td>{m.s2 > 0.5 ? "YES" : "NO"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
