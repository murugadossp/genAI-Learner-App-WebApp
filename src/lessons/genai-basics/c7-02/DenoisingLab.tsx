"use client";
import { useId, useState } from "react";
import styles from "./lesson.module.css";
import {
  MAX_STEP,
  SIZE,
  cellBackground,
  formatValue,
  shownValue,
  textColorFor,
} from "./denoisingPath";

const WORKED_ROW = 2;
const WORKED_COL = 2;

export function DenoisingLab() {
  const [step, setStep] = useState(0);
  const sliderId = useId();
  const worked = shownValue(WORKED_ROW, WORKED_COL, step);
  const signalPercent = Math.round((step / MAX_STEP) * 100);

  return (
    <div className={styles.lab} data-testid="denoising-lab">
      <p className={styles.labNote}>
        <strong>Toy path, not a model run.</strong> The lab starts from fixed
        static and steps toward a glowing ball with a straight-line blend of the
        known picture. A trained denoiser does not know the picture; it predicts
        the noise. Read this as the direction of change only.
      </p>
      <div className={styles.labRow}>
        <div
          className={styles.grid}
          role="presentation"
          data-testid="denoising-grid"
        >
          {Array.from({ length: SIZE }, (_, row) =>
            Array.from({ length: SIZE }, (_, col) => {
              const value = shownValue(row, col, step);
              return (
                <span
                  key={`${row}-${col}`}
                  className={
                    row === WORKED_ROW && col === WORKED_COL
                      ? `${styles.cell} ${styles.cellWorked}`
                      : styles.cell
                  }
                  style={{
                    background: cellBackground(value),
                    color: textColorFor(value),
                  }}
                  data-testid={`cell-${row}-${col}`}
                >
                  {formatValue(value)}
                </span>
              );
            }),
          )}
        </div>
        <div className={styles.labControls}>
          <label htmlFor={sliderId} className={styles.sliderLabel}>
            Denoising step
          </label>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={MAX_STEP}
            step={1}
            value={step}
            onChange={(event) => setStep(Number(event.target.value))}
            aria-valuetext={`Step ${step} of ${MAX_STEP}: ${signalPercent}% picture, ${100 - signalPercent}% static`}
            className={styles.slider}
          />
          <p className="micro" data-testid="step-readout">
            Step {step} of {MAX_STEP}: {signalPercent}% picture,{" "}
            {100 - signalPercent}% static.
          </p>
          <p className="micro" data-testid="worked-readout">
            Cell (row {WORKED_ROW}, column {WORKED_COL}) shows{" "}
            {formatValue(worked)}. It is picture 9 and noise 2 blended at this
            step.
          </p>
          <button type="button" onClick={() => setStep(0)}>
            Back to static
          </button>
        </div>
      </div>
    </div>
  );
}
