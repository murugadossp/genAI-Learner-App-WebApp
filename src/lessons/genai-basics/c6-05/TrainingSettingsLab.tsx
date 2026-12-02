"use client";

import { useState } from "react";
import {
  BATCH_SIZE_OPTIONS,
  EPOCH_OPTIONS,
  LEARNING_RATE_OPTIONS,
  MIN_AVG_LOSS,
  ORDERS,
  START_W,
  TARGET_MEAN,
  formatValue,
  simulateTrainingRun,
  type BatchSizeOption,
  type EpochOption,
  type LearningRateOption,
} from "./training";
import styles from "./lesson.module.css";

const DEFAULT_BATCH_SIZE: BatchSizeOption = 4;
const DEFAULT_EPOCHS: EpochOption = 3;
const DEFAULT_LEARNING_RATE: LearningRateOption = 0.3;

const DEFAULT_Y_MIN = 0;
const DEFAULT_Y_MAX = 40;

function formatAxisLabel(value: number): string {
  if (Math.abs(value) >= 100) return value.toFixed(0);
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function TrainingSettingsLab() {
  const [batchSize, setBatchSize] =
    useState<BatchSizeOption>(DEFAULT_BATCH_SIZE);
  const [epochs, setEpochs] = useState<EpochOption>(DEFAULT_EPOCHS);
  const [learningRate, setLearningRate] = useState<LearningRateOption>(
    DEFAULT_LEARNING_RATE,
  );

  const run = simulateTrainingRun(batchSize, epochs, learningRate);
  const isRescaled = run.minW < DEFAULT_Y_MIN || run.maxW > DEFAULT_Y_MAX;
  const yMin = isRescaled ? Math.min(DEFAULT_Y_MIN, run.minW) : DEFAULT_Y_MIN;
  const yMax = isRescaled ? Math.max(DEFAULT_Y_MAX, run.maxW) : DEFAULT_Y_MAX;

  const left = 86;
  const right = 568;
  const top = 28;
  const bottom = 252;

  const x = (step: number) =>
    left + (step / Math.max(run.totalUpdates, 1)) * (right - left);
  const y = (w: number) =>
    bottom - ((w - yMin) / Math.max(yMax - yMin, 1e-9)) * (bottom - top);

  const polylinePoints = run.trajectory
    .map((point) => `${x(point.step)},${y(point.w)}`)
    .join(" ");

  const hasNegative = run.minW < 0;
  const targetY = y(TARGET_MEAN);
  const zeroY = y(0);
  const startPoint = run.trajectory[0];
  const endPoint = run.trajectory[run.trajectory.length - 1];

  function reset() {
    setBatchSize(DEFAULT_BATCH_SIZE);
    setEpochs(DEFAULT_EPOCHS);
    setLearningRate(DEFAULT_LEARNING_RATE);
  }

  const updatesPerEpochText =
    run.updatesPerEpoch === 1
      ? "1 update per epoch"
      : `${run.updatesPerEpoch} updates per epoch`;

  return (
    <div className="lab" data-testid="training-settings-lab">
      <div className="lab-head">
        <strong>01 / Tweak a small training run</strong>
        <span className="pill">TOY SIMULATION</span>
      </div>
      <div className={`lab-body ${styles.labBody}`}>
        <p className={styles.labIntro}>
          Twelve toy delivery times (average {TARGET_MEAN} minutes) start from
          prediction <var>w</var> = {START_W}. Change one setting at a time to
          see how update count and step size work together.
        </p>

        <div className={styles.controlGrid}>
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel} id="batch-size-label">
              Batch size (examples per update)
            </span>
            <div
              className={styles.buttonRow}
              role="group"
              aria-labelledby="batch-size-label"
            >
              {BATCH_SIZE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={styles.settingBtn}
                  aria-pressed={batchSize === option}
                  onClick={() => setBatchSize(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.controlGroup}>
            <span className={styles.controlLabel} id="epochs-label">
              Epochs (full passes)
            </span>
            <div
              className={styles.buttonRow}
              role="group"
              aria-labelledby="epochs-label"
            >
              {EPOCH_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={styles.settingBtn}
                  aria-pressed={epochs === option}
                  onClick={() => setEpochs(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.controlGroup}>
            <span className={styles.controlLabel} id="learning-rate-label">
              Learning rate (step multiplier)
            </span>
            <div
              className={styles.buttonRow}
              role="group"
              aria-labelledby="learning-rate-label"
            >
              {LEARNING_RATE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={styles.settingBtn}
                  aria-pressed={learningRate === option}
                  onClick={() => setLearningRate(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.resetWrap}>
            <button type="button" className={styles.resetBtn} onClick={reset}>
              Reset
            </button>
          </div>
        </div>

        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={styles.statusBanner}
          data-testid="lab-status"
        >
          Batch size {batchSize}, {epochs} {epochs === 1 ? "epoch" : "epochs"},
          learning rate {learningRate}: {run.totalUpdates} total updates, final{" "}
          <var>w</var> = {formatValue(run.finalW)}, full-set avg loss ={" "}
          {formatValue(run.finalAvgLoss)}.
        </p>

        <div className={styles.summaryGrid}>
          <div className={styles.summaryCard}>
            <span className={styles.summaryLabel}>Updates per epoch</span>
            <strong
              className={styles.summaryValue}
              data-testid="updates-per-epoch"
            >
              {updatesPerEpochText}
            </strong>
            <span className="micro">{ORDERS.length} orders / batch size</span>
          </div>
          <div className={styles.summaryCard}>
            <span className={styles.summaryLabel}>Total updates</span>
            <strong className={styles.summaryValue} data-testid="total-updates">
              {run.totalUpdates}
            </strong>
            <span className="micro">
              {run.updatesPerEpoch} × {epochs}
            </span>
          </div>
          <div className={styles.summaryCard}>
            <span className={styles.summaryLabel}>Final prediction (w)</span>
            <strong className={styles.summaryValue} data-testid="final-w">
              {formatValue(run.finalW)}
            </strong>
            <span className="micro">Target avg: {TARGET_MEAN}.00</span>
          </div>
          <div className={styles.summaryCard}>
            <span className={styles.summaryLabel}>Full-set avg loss</span>
            <strong className={styles.summaryValue} data-testid="final-loss">
              {formatValue(run.finalAvgLoss)}
            </strong>
            <span className="micro">Min possible: {MIN_AVG_LOSS}.00</span>
          </div>
          <div className={`${styles.summaryCard} ${styles.summaryCardWide}`}>
            <span className={styles.summaryLabel}>
              Prediction range (last epoch)
            </span>
            <strong
              className={styles.summaryValue}
              data-testid="last-epoch-range"
            >
              {formatValue(run.lastEpochMinW)}..{formatValue(run.lastEpochMaxW)}
            </strong>
            <span className="micro" data-testid="last-epoch-span">
              Span (highest − lowest): {formatValue(run.lastEpochSpan)}
            </span>
            <span className="micro">
              Includes <var>w</var> at the start of the last epoch and after
              each update in that epoch.
            </span>
          </div>
        </div>

        <figure className={styles.chart}>
          <svg
            viewBox="0 0 600 320"
            role="img"
            aria-labelledby="trajectory-plot-title"
            aria-describedby="trajectory-plot-desc"
            data-testid="trajectory-plot"
          >
            <title id="trajectory-plot-title">
              Prediction w across training updates
            </title>
            <desc id="trajectory-plot-desc">
              Line chart tracking prediction w from update 0 at w = 8 across{" "}
              {run.totalUpdates} updates, compared against the dashed Target avg
              = 20 line and the 0 baseline when negative predictions appear.
            </desc>

            <line
              className={styles.axis}
              x1={left}
              y1={bottom}
              x2={right}
              y2={bottom}
            />
            <line
              className={styles.axis}
              x1={left}
              y1={top}
              x2={left}
              y2={bottom}
            />

            {hasNegative && (
              <>
                <line
                  className={styles.zeroLine}
                  x1={left}
                  y1={zeroY}
                  x2={right}
                  y2={zeroY}
                  data-testid="zero-baseline"
                />
                <text
                  className={styles.axisTick}
                  x={left - 8}
                  y={zeroY + 5}
                  textAnchor="end"
                  data-testid="zero-tick"
                >
                  0
                </text>
              </>
            )}

            <line
              className={styles.targetLine}
              x1={left}
              y1={targetY}
              x2={right}
              y2={targetY}
            />
            <text
              className={styles.targetTag}
              x={right}
              y={Math.max(top + 14, targetY - 6)}
              textAnchor="end"
            >
              Target avg = {TARGET_MEAN}
            </text>

            <polyline
              className={styles.trajectoryLine}
              points={polylinePoints}
              data-testid="trajectory-polyline"
            />

            {run.totalUpdates <= 36 &&
              run.trajectory
                .slice(1, -1)
                .map((point) => (
                  <circle
                    key={point.step}
                    className={styles.stepDot}
                    cx={x(point.step)}
                    cy={y(point.w)}
                    r={run.totalUpdates <= 18 ? 3.5 : 2.5}
                  />
                ))}

            <circle
              className={styles.startDot}
              cx={x(startPoint.step)}
              cy={y(startPoint.w)}
              r="5.5"
              data-testid="start-dot"
            />
            <circle
              className={styles.endDot}
              cx={x(endPoint.step)}
              cy={y(endPoint.w)}
              r="6.5"
              data-testid="end-dot"
            />

            <text
              className={styles.axisTick}
              x={left - 8}
              y={top + 5}
              textAnchor="end"
            >
              {formatAxisLabel(yMax)}
            </text>
            <text
              className={styles.axisTick}
              x={left - 8}
              y={bottom + 5}
              textAnchor="end"
            >
              {formatAxisLabel(yMin)}
            </text>
            <text
              className={styles.axisTick}
              x={left}
              y={bottom + 22}
              textAnchor="start"
            >
              0
            </text>
            <text
              className={styles.axisTick}
              x={right}
              y={bottom + 22}
              textAnchor="end"
            >
              {run.totalUpdates} updates
            </text>
            <text
              className={styles.axisLabel}
              x={(left + right) / 2}
              y="306"
              textAnchor="middle"
            >
              Update number
            </text>
            <text
              className={styles.axisLabel}
              x="16"
              y={(top + bottom) / 2}
              textAnchor="middle"
              transform={`rotate(-90 16 ${(top + bottom) / 2})`}
            >
              Prediction w
            </text>
          </svg>
          {isRescaled && (
            <p className={styles.rescaleNotice} data-testid="rescale-notice">
              Y-axis rescaled to fit this run (min {formatValue(run.minW)}, max{" "}
              {formatValue(run.maxW)}). At large scales, the 0 baseline and
              Target avg = 20 line nearly overlap visually. This unconstrained
              toy equation can produce negative or extreme delivery times that
              are impossible in real life.
            </p>
          )}
          <figcaption className="micro">
            Start dot marks <var>w</var> = {START_W} before update 1. Dashed
            reference line marks Target avg = {TARGET_MEAN} minutes; dotted
            reference line marks 0 when negative values appear.
          </figcaption>
        </figure>

        <div
          className={styles.tableWrap}
          tabIndex={0}
          role="region"
          aria-label="Epoch summary table"
          data-testid="epoch-table-wrap"
        >
          <table className={styles.epochTable} data-testid="epoch-table">
            <thead>
              <tr>
                <th scope="col">Epoch</th>
                <th scope="col">Updates</th>
                <th scope="col">End w</th>
                <th scope="col">End full-set avg loss</th>
              </tr>
            </thead>
            <tbody>
              {run.epochSummaries.map((row) => (
                <tr key={row.epoch}>
                  <td>{row.epoch}</td>
                  <td>{row.updates}</td>
                  <td className={styles.numCell}>{formatValue(row.endW)}</td>
                  <td className={styles.numCell}>
                    {formatValue(row.endAvgLoss)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="micro lab-disclosure">
          Invented 12-order toy dataset in fixed order, with no per-epoch
          shuffling, no separate test or validation orders, and one constant
          prediction <var>w</var> for every order. It is a deterministic
          illustration, not a live model or real delivery system.
        </p>
      </div>
    </div>
  );
}
