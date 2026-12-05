"use client";
import { useId, useRef, useState } from "react";
import styles from "./lesson.module.css";

const STEPS = 5;
// Illustrative quality on a 0-1 scale. Each step closes part of the remaining gap,
// so every gain is smaller than the one before. These values are invented for teaching.
const quality = (step: number) => 1 - Math.exp(-0.55 * (step - 1));
const gainWords = ["large", "medium", "small", "very small"];
const computeWords = [
  "one sixteenth",
  "one eighth",
  "one quarter",
  "one half",
  "the full amount",
];

function gainSentence(step: number) {
  if (step === 1)
    return "This is the starting point, so there is no earlier step to compare with.";
  if (step === 2)
    return "Gain from this step: large. It is the first gain, so it sets the comparison.";
  const label = gainWords[Math.min(step - 2, gainWords.length - 1)];
  return `Gain from this step: ${label}, smaller than the gain from the step before.`;
}

export function ScaleLab() {
  const [step, setStep] = useState(1);
  const sliderId = useId();
  const sliderRef = useRef<HTMLInputElement>(null);
  const x = (s: number) => 24 + ((s - 1) / (STEPS - 1)) * 252;
  const y = (s: number) => 136 - quality(s) * 112;
  const curve = Array.from({ length: STEPS }, (_, i) => {
    const s = i + 1;
    return `${i ? "L" : "M"}${x(s).toFixed(1)} ${y(s).toFixed(1)}`;
  }).join(" ");
  const computePct = (2 ** (step - 1) / 2 ** (STEPS - 1)) * 100;

  return (
    <div className={styles.lab}>
      <div className={styles.labControls}>
        <label htmlFor={sliderId} className={styles.sliderLabel}>
          Scaling step: {step} of {STEPS}
        </label>
        <input
          id={sliderId}
          ref={sliderRef}
          className={styles.slider}
          type="range"
          min={1}
          max={STEPS}
          step={1}
          value={step}
          aria-valuetext={`Step ${step} of ${STEPS}`}
          onChange={(event) => setStep(Number(event.target.value))}
        />
        <button
          type="button"
          className={styles.resetButton}
          onClick={() => {
            setStep(1);
            sliderRef.current?.focus();
          }}
          disabled={step === 1}
        >
          Reset to step 1
        </button>
      </div>
      <div className={styles.labGrid}>
        <figure className={styles.plot}>
          <svg
            viewBox="0 0 300 160"
            aria-hidden="true"
            focusable="false"
            className={styles.curveSvg}
          >
            <line x1="24" y1="136" x2="284" y2="136" className={styles.axis} />
            <line x1="24" y1="136" x2="24" y2="16" className={styles.axis} />
            <path d={curve} className={styles.curve} />
            <circle cx={x(step)} cy={y(step)} r="6" className={styles.dot} />
          </svg>
          <figcaption className="micro">
            Illustrative curve. Across the horizontal axis, each step doubles
            training compute, and the points are evenly spaced. The vertical
            axis is illustrative quality. Quality rises with each step and the
            rise slows. The quality values are invented for teaching, and the
            step sizes are set by this simulation.
          </figcaption>
        </figure>
        <div className={styles.readout}>
          <p
            className={styles.gain}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {gainSentence(step)}
          </p>
          <p className="micro">
            The curve shows overall quality. The team tracks refund-date
            mistakes separately, and an overall score can hide them.
          </p>
          <p className="micro">
            Total training compute at this step, relative to step 5 (full bar)
          </p>
          <div
            className={styles.barTrack}
            role="meter"
            aria-label="Relative training compute, with step 5 as the full bar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(computePct)}
            aria-valuetext={
              step === STEPS
                ? `Step ${step} of ${STEPS}: the full amount, the step 5 amount`
                : `Step ${step} of ${STEPS}: ${computeWords[step - 1]} of the step 5 amount`
            }
          >
            <div
              className={styles.barFill}
              style={{ width: `${computePct}%` }}
            />
          </div>
          <p className="micro">
            {step === 1
              ? "Starting amount. Step 2 doubles it."
              : "Each step doubles the total, so this step uses twice the compute of the step before."}
          </p>
        </div>
      </div>
      <p className="micro">
        Invented for teaching: the curve, the compute doubling and the gain
        wording are simplified rules, not measurements of any real model.
      </p>
    </div>
  );
}
