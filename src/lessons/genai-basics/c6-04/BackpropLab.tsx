"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

// Fixed toy values. One input, no activation functions, squared loss L = e^2.
const X = 2;
const LEARNING_RATE = 0.01;
const START = { w1: "1", w2: "1", t: "5" };

type Text = typeof START;

function parse(text: string): number {
  return text.trim() === "" ? NaN : Number(text);
}

// Display only; state keeps full precision. Values from 0.1 up show up to 4
// decimal places with trailing zeros removed. Smaller non-zero values use
// 4 significant digits in scientific notation (for example 1.000e-2).
function show(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  if (Math.abs(value) < 0.1 || Math.abs(value) >= 1e6)
    return value.toExponential(3);
  return String(Number(value.toFixed(4)));
}

const TOO_LARGE = "Values became too large. Reset to continue.";
const MISSING_VALUE_WARNING = "Enter a number in each box to see the values.";

function compute(w1: number, w2: number, t: number) {
  const h = w1 * X;
  const y = w2 * h;
  const e = y - t;
  const loss = e * e;
  const dLdy = 2 * e;
  const dLdw2 = dLdy * h;
  const dLdh = dLdy * w2;
  const dLdw1 = dLdh * X;
  return { h, y, e, loss, dLdy, dLdw2, dLdh, dLdw1 };
}

type Computed = ReturnType<typeof compute>;
type GradientKey = "dLdy" | "dLdw2" | "dLdh" | "dLdw1";

export function BackpropLab() {
  const [text, setText] = useState<Text>(START);
  const [previousLoss, setPreviousLoss] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  // Gradients show at the starting values. Editing a box hides them until the
  // learner presses "Show gradients", so they can predict first.
  const [revealed, setRevealed] = useState(true);
  // Gradients used by the last update, kept visible next to the new weights.
  const [used, setUsed] = useState<Computed | null>(null);

  const w1 = parse(text.w1);
  const w2 = parse(text.w2);
  const t = parse(text.t);
  const w1Valid = Number.isFinite(w1);
  const w2Valid = Number.isFinite(w2);
  const tValid = Number.isFinite(t);
  const valid = w1Valid && w2Valid && tValid;
  const warningId = "backprop-missing-warning";
  const r = compute(w1, w2, t);
  const shownGrads = used ?? (revealed ? r : null);
  const gradientText = (key: GradientKey) =>
    shownGrads ? show(shownGrads[key]) : "hidden";

  function edit(field: keyof Text, value: string) {
    const nextText = { ...text, [field]: value };
    const nextValid = [
      parse(nextText.w1),
      parse(nextText.w2),
      parse(nextText.t),
    ].every(Number.isFinite);
    setText(nextText);
    setPreviousLoss(null);
    setUsed(null);
    setRevealed(false);
    // Clear any earlier gradient message, or announce the missing-value warning.
    setAnnouncement(nextValid ? "" : MISSING_VALUE_WARNING);
  }

  function applyUpdate() {
    if (!valid) return;
    // Full precision is kept in state; show() only rounds for display.
    const new1 = w1 - LEARNING_RATE * r.dLdw1;
    const new2 = w2 - LEARNING_RATE * r.dLdw2;
    const next = compute(new1, new2, t);
    const newLoss = next.loss;
    // Refuse the update if any value would overflow, so the state stays finite.
    const finite = [...Object.values(r), ...Object.values(next), new1, new2];
    if (!finite.every(Number.isFinite)) {
      setAnnouncement(TOO_LARGE);
      return;
    }
    setText({ w1: String(new1), w2: String(new2), t: text.t });
    setUsed(r);
    setPreviousLoss(r.loss);
    setAnnouncement(
      `Update applied: w1 = ${show(new1)}, w2 = ${show(new2)}, loss = ${show(newLoss)}.`,
    );
  }

  function reset() {
    setText(START);
    setPreviousLoss(null);
    setUsed(null);
    setRevealed(true);
    setAnnouncement("Reset to the starting values: w1 = 1, w2 = 1, target 5.");
  }

  function reveal() {
    if (!valid) return;
    if (![r.dLdy, r.dLdw2, r.dLdh, r.dLdw1].every(Number.isFinite)) {
      setAnnouncement(TOO_LARGE);
      return;
    }
    setRevealed(true);
    setAnnouncement(
      `Gradients shown: dL/dw1 = ${show(r.dLdw1)}, dL/dw2 = ${show(r.dLdw2)}.`,
    );
  }

  return (
    <div className="lab" data-testid="backprop-lab">
      <div className="lab-head">
        <strong>01 / Trace the gradients</strong>
        <span className="pill">TOY SIMULATION</span>
      </div>
      <div className={`lab-body ${styles.labBody}`}>
        <p className={styles.labIntro}>
          This simulation uses a fixed toy rule: input <var>x</var> = 2, a
          squared loss <var>L</var> = <var>e</var>², and no activation
          functions. Change the three boxes. The forward values and gradients
          are recalculated from the same state.
        </p>

        <fieldset
          className={styles.fields}
          aria-describedby={!valid ? warningId : undefined}
        >
          <legend>Values you can change</legend>
          <div className={styles.field}>
            <label htmlFor="backprop-w1">w1 (first weight)</label>
            <input
              id="backprop-w1"
              type="number"
              inputMode="decimal"
              step="0.01"
              value={text.w1}
              aria-invalid={!w1Valid}
              aria-describedby={!w1Valid ? warningId : undefined}
              onChange={(event) => edit("w1", event.currentTarget.value)}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="backprop-w2">w2 (second weight)</label>
            <input
              id="backprop-w2"
              type="number"
              inputMode="decimal"
              step="0.01"
              value={text.w2}
              aria-invalid={!w2Valid}
              aria-describedby={!w2Valid ? warningId : undefined}
              onChange={(event) => edit("w2", event.currentTarget.value)}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="backprop-t">t (target)</label>
            <input
              id="backprop-t"
              type="number"
              inputMode="decimal"
              step="0.01"
              value={text.t}
              aria-invalid={!tValid}
              aria-describedby={!tValid ? warningId : undefined}
              onChange={(event) => edit("t", event.currentTarget.value)}
            />
          </div>
          <p className={`micro ${styles.fieldNote}`}>
            The input x is fixed at 2. Learning rate for the update button:
            0.01.
          </p>
        </fieldset>

        {!valid && (
          <p id={warningId} className={styles.warning}>
            {MISSING_VALUE_WARNING}
          </p>
        )}

        <div className={styles.readout}>
          <h3>Forward pass</h3>
          <dl className={styles.values}>
            <div>
              <dt id="backprop-h-label">h = w1 × x</dt>
              <dd>
                <output aria-live="off" aria-labelledby="backprop-h-label">
                  {show(r.h)}
                </output>
              </dd>
            </div>
            <div>
              <dt id="backprop-y-label">y = w2 × h</dt>
              <dd>
                <output aria-live="off" aria-labelledby="backprop-y-label">
                  {show(r.y)}
                </output>
              </dd>
            </div>
            <div>
              <dt id="backprop-e-label">e = y − t</dt>
              <dd>
                <output aria-live="off" aria-labelledby="backprop-e-label">
                  {show(r.e)}
                </output>
              </dd>
            </div>
            <div>
              <dt id="backprop-loss-label">L = e²</dt>
              <dd>
                <output
                  aria-live="off"
                  aria-labelledby="backprop-loss-label"
                  data-testid="loss"
                >
                  {show(r.loss)}
                </output>
                {previousLoss !== null && (
                  <span className="micro">
                    {" "}
                    (before this update: {show(previousLoss)})
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className={styles.readout}>
          <h3>
            {used
              ? "Gradients used for this update"
              : "Gradients at these values"}
          </h3>
          {used && (
            <p className="micro">
              These are the slopes at the values before the update. Edit a box
              to see slopes at new values.
            </p>
          )}
          <dl className={styles.values}>
            <div>
              <dt id="backprop-dLdy-label">dL/dy</dt>
              <dd>
                <output aria-live="off" aria-labelledby="backprop-dLdy-label">
                  {gradientText("dLdy")}
                </output>{" "}
                <span className="micro">slope of the loss as y changes</span>
              </dd>
            </div>
            <div>
              <dt id="backprop-dLdw2-label">dL/dw2</dt>
              <dd>
                <output aria-live="off" aria-labelledby="backprop-dLdw2-label">
                  {gradientText("dLdw2")}
                </output>{" "}
                <span className="micro">
                  slope of the loss as w2 changes (through y: dL/dy × h)
                </span>
              </dd>
            </div>
            <div>
              <dt id="backprop-dLdh-label">dL/dh</dt>
              <dd>
                <output aria-live="off" aria-labelledby="backprop-dLdh-label">
                  {gradientText("dLdh")}
                </output>{" "}
                <span className="micro">
                  slope of the loss as h changes, with w2 fixed (dL/dy × w2)
                </span>
              </dd>
            </div>
            <div>
              <dt id="backprop-dLdw1-label">dL/dw1</dt>
              <dd>
                <output aria-live="off" aria-labelledby="backprop-dLdw1-label">
                  {gradientText("dLdw1")}
                </output>{" "}
                <span className="micro">
                  slope of the loss as w1 changes (through h: dL/dh × x)
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <div className={styles.controls}>
          <button className="button" onClick={applyUpdate} disabled={!valid}>
            Apply one update (learning rate 0.01)
          </button>
          <button onClick={reveal} disabled={used !== null || !valid}>
            Show gradients
          </button>
          <button onClick={reset}>Reset</button>
        </div>

        <p
          className={styles.announce}
          aria-live="polite"
          aria-atomic="true"
          data-testid="backprop-announce"
        >
          {announcement}
        </p>

        <p className="micro lab-disclosure">
          Simulation with a fixed toy rule, not a trained network. The update
          uses new weight = old weight − 0.01 × gradient, with gradients taken
          at the values shown before the click. Lesson 6.3 used ½e²; this lab
          uses e², so its slope at the start is 2e.
        </p>
      </div>
    </div>
  );
}
