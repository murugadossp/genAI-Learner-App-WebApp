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
  const noteId = useId();
  const [announcement, setAnnouncement] = useState("");
  const captionId = useId();
  const worked = shownValue(WORKED_ROW, WORKED_COL, step);
  const signalPercent = Math.round((step / MAX_STEP) * 100);

  return (
    <div className={styles.lab} data-testid="denoising-lab">
      <p className={styles.labNote} id={noteId}>
        <strong>Toy path, not a model run.</strong> The lab starts from fixed
        static and steps toward a glowing ball with a straight-line blend of the
        known picture. A trained denoiser does not know the picture; in the
        setup described here, it predicts the noise. Read this as the direction
        of change only.
      </p>
      <div className={styles.labRow}>
        <table
          className={styles.grid}
          aria-labelledby={captionId}
          data-testid="denoising-grid"
        >
          <caption id={captionId} className={styles.gridCaption}>
            Shown values at step {step}. Rows and columns count from 0.
          </caption>
          <thead>
            <tr>
              <td className={styles.corner} aria-hidden="true" />
              {Array.from({ length: SIZE }, (_, col) => (
                <th key={col} scope="col" className={styles.axis}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: SIZE }, (_, row) => (
              <tr key={row}>
                <th scope="row" className={styles.axis}>
                  {row}
                </th>
                {Array.from({ length: SIZE }, (_, col) => {
                  const value = shownValue(row, col, step);
                  return (
                    <td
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
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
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
            onChange={(event) => {
              setStep(Number(event.target.value));
              setAnnouncement("");
            }}
            aria-describedby={noteId}
            aria-valuetext={`Step ${step} of ${MAX_STEP}: ${signalPercent}% picture, ${100 - signalPercent}% static. Cell row ${WORKED_ROW}, column ${WORKED_COL} shows ${formatValue(worked)}.`}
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
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setAnnouncement(
                "Reset to static: step 0 of 10. The grid shows static.",
              );
            }}
          >
            Back to static
          </button>
          <p role="status" aria-live="polite" className="visually-hidden">
            {announcement}
          </p>
        </div>
      </div>
    </div>
  );
}
