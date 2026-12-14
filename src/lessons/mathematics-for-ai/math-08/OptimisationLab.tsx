"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

interface Preset {
  id: string;
  label: string;
  eta: number;
  lambda: number;
}

const PRESETS: Preset[] = [
  {
    id: "balanced",
    label: "Balanced fit (λ = 1, η = 0.25)",
    eta: 0.25,
    lambda: 1,
  },
  {
    id: "early-stop",
    label: "Early stopping demo (λ = 0, η = 0.25)",
    eta: 0.25,
    lambda: 0,
  },
  {
    id: "slow",
    label: "Slow over 5 steps (λ = 0, η = 0.05)",
    eta: 0.05,
    lambda: 0,
  },
  {
    id: "diverges",
    label: "Diverges (λ = 0, η = 1.10)",
    eta: 1.1,
    lambda: 0,
  },
  {
    id: "underfit",
    label: "Underfit (λ = 7, η = 0.05)",
    eta: 0.05,
    lambda: 7,
  },
];

// Scooter running example:
// Training 1 km trips: 3 and 5 percentage points -> L_data(w) = (w - 4)^2 + 1
// Validation 1 km trips: 1.5 and 2.5 percentage points -> L_val(w) = (w - 2)^2 + 0.25
// L2 total loss: L_total(w) = (w - 4)^2 + 1 + lambda * w^2
// Gradient: g_total(w) = 2 * ((1 + lambda) * w - 4)
// Unique minimum: w* = 4 / (1 + lambda)
// Stability bound: 0 < eta < 1 / (1 + lambda)

function dataLoss(w: number): number {
  return (w - 4) * (w - 4) + 1;
}

function l2Penalty(w: number, lambda: number): number {
  return lambda * w * w;
}

function totalLoss(w: number, lambda: number): number {
  return dataLoss(w) + l2Penalty(w, lambda);
}

function valLoss(w: number): number {
  return (w - 2) * (w - 2) + 0.25;
}

function totalGradient(w: number, lambda: number): number {
  return 2 * ((1 + lambda) * w - 4);
}

function formatNum(value: number): string {
  if (!Number.isFinite(value)) return "Overflow";
  if (Math.abs(value) >= 1e6) return value.toExponential(2);
  return value.toFixed(2);
}

const X_MIN = -2;
const X_MAX = 10;
const Y_MIN = 0;
const Y_MAX = 40;
const SVG_W = 560;
const SVG_H = 260;
const PAD_L = 44;
const PAD_R = 20;
const PAD_T = 18;
const PAD_B = 34;

function toSvgX(w: number): number {
  return PAD_L + ((w - X_MIN) / (X_MAX - X_MIN)) * (SVG_W - PAD_L - PAD_R);
}

function toSvgY(loss: number): number {
  const clamped = Math.max(Y_MIN, Math.min(Y_MAX, loss));
  return (
    PAD_T + ((Y_MAX - clamped) / (Y_MAX - Y_MIN)) * (SVG_H - PAD_T - PAD_B)
  );
}

function buildCurvePath(fn: (w: number) => number): string {
  const points: string[] = [];
  const samples = 96;
  for (let i = 0; i <= samples; i++) {
    const w = X_MIN + (i / samples) * (X_MAX - X_MIN);
    const y = fn(w);
    if (y <= Y_MAX + 2) {
      points.push(
        `${points.length === 0 ? "M" : "L"} ${toSvgX(w).toFixed(1)} ${toSvgY(y).toFixed(1)}`,
      );
    }
  }
  return points.join(" ");
}

export function OptimisationLab() {
  const [activePresetId, setActivePresetId] = useState<string>("balanced");
  const [eta, setEta] = useState<number>(0.25);
  const [lambda, setLambda] = useState<number>(1);
  const [trail, setTrail] = useState<number[]>([0]);
  const [overflowed, setOverflowed] = useState<boolean>(false);

  const step = trail.length - 1;
  const currentW = trail[trail.length - 1];
  const wStar = 4 / (1 + lambda);
  const stabilityBound = 1 / (1 + lambda);
  const isAtBoundary = Math.abs(eta - stabilityBound) < 1e-9;
  const isDiverging = eta > stabilityBound + 1e-9;
  const isUnstable = isAtBoundary || isDiverging;

  const currentDataLoss = dataLoss(currentW);
  const currentPenalty = l2Penalty(currentW, lambda);
  const currentTotalLoss = totalLoss(currentW, lambda);
  const currentValLoss = valLoss(currentW);
  const currentGrad = totalGradient(currentW, lambda);
  const isOffChart =
    !Number.isFinite(currentW) ||
    currentW < X_MIN ||
    currentW > X_MAX ||
    !Number.isFinite(currentTotalLoss) ||
    currentTotalLoss > Y_MAX;

  function applyPreset(preset: Preset) {
    setActivePresetId(preset.id);
    setEta(preset.eta);
    setLambda(preset.lambda);
    setTrail([0]);
    setOverflowed(false);
  }

  function handleEtaChange(nextEta: number) {
    setActivePresetId("custom");
    setEta(nextEta);
    setTrail([0]);
    setOverflowed(false);
  }

  function handleLambdaChange(nextLambda: number) {
    setActivePresetId("custom");
    setLambda(nextLambda);
    setTrail([0]);
    setOverflowed(false);
  }

  function advanceSteps(count: number) {
    if (overflowed) return;
    const nextTrail = [...trail];
    let hitOverflow = false;

    for (let i = 0; i < count; i++) {
      const w = nextTrail[nextTrail.length - 1];
      const grad = totalGradient(w, lambda);
      const nextW = w - eta * grad;
      const nextLoss = totalLoss(nextW, lambda);
      if (
        !Number.isFinite(nextW) ||
        !Number.isFinite(nextLoss) ||
        Math.abs(nextW) > 1e100
      ) {
        hitOverflow = true;
        break;
      }
      nextTrail.push(nextW);
    }

    setTrail(nextTrail);
    if (hitOverflow) {
      setOverflowed(true);
    }
  }

  function handleReset() {
    setActivePresetId("balanced");
    setEta(0.25);
    setLambda(1);
    setTrail([0]);
    setOverflowed(false);
  }

  let statusMessage = "";
  if (overflowed) {
    statusMessage =
      "Numerical overflow: the weight diverged beyond finite floating-point range. Press Reset or lower η below the stability bound.";
  } else if (isAtBoundary && step > 0) {
    statusMessage = `Oscillating (not converging): η = ${eta.toFixed(2)} equals the stability bound (${stabilityBound.toFixed(3)}), so w bounces back and forth at constant loss without settling at w* = ${wStar.toFixed(2)}.`;
  } else if (isDiverging && step > 0) {
    statusMessage = `Diverging: η = ${eta.toFixed(2)} exceeds the stability bound (${stabilityBound.toFixed(3)}), so updates overshoot w* = ${wStar.toFixed(2)} and grow farther away.`;
  } else if (step === 0) {
    statusMessage = `Ready at starting weight w₀ = 0.00 (converged optimum w* = ${wStar.toFixed(2)}). Take 1 step or run 5 steps to watch the update.`;
  } else if (lambda === 0 && eta === 0.25 && step === 1) {
    statusMessage =
      "Early-stopping sweet spot: Step 1 landed on w = 2.00 (validation MSE 0.25). Taking more steps fits the noisy training pair and raises validation MSE.";
  } else if (Math.abs(currentW - wStar) < 0.2 && currentValLoss <= 0.5) {
    statusMessage = `Near balanced optimum (w = ${formatNum(currentW)}, validation MSE = ${formatNum(currentValLoss)}).`;
  } else if (lambda === 0 && currentW > 2.8) {
    statusMessage = `Overfitting the noisy training pair: training MSE dropped to ${formatNum(currentDataLoss)}, while validation MSE climbed to ${formatNum(currentValLoss)}.`;
  } else if (lambda >= 5 && Math.abs(currentW - wStar) < 0.2) {
    statusMessage = `Underfitting: heavy L2 penalty shrank w to ${formatNum(currentW)}, keeping both training MSE (${formatNum(currentDataLoss)}) and validation MSE (${formatNum(currentValLoss)}) high.`;
  } else {
    statusMessage = `Step ${step}: w moved to ${formatNum(currentW)} (gradient ${formatNum(currentGrad)}), heading toward w* = ${wStar.toFixed(2)}.`;
  }

  const dataPath = buildCurvePath(dataLoss);
  const totalPath = buildCurvePath((w) => totalLoss(w, lambda));
  const visibleTrail = trail.filter(
    (w) =>
      Number.isFinite(w) &&
      w >= X_MIN &&
      w <= X_MAX &&
      Number.isFinite(totalLoss(w, lambda)) &&
      totalLoss(w, lambda) <= Y_MAX,
  );

  return (
    <div
      className={styles.labCard}
      role="region"
      aria-label="Optimisation and Regularisation Lab"
    >
      <div className={styles.labHeader}>
        <span className={styles.labTitle}>
          Optimisation &amp; Regularisation Lab (Scooter Model)
        </span>
        <span className="micro">
          Changing a preset or slider resets to w₀ = 0
        </span>
      </div>

      <div className={styles.labBody}>
        <div
          className={styles.presetRow}
          role="group"
          aria-label="Scenario presets"
        >
          {PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                className={`${styles.presetBtn} ${active ? styles.presetBtnActive : ""}`}
                aria-pressed={active}
                onClick={() => applyPreset(preset)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className={styles.slidersGrid}>
          <div className={styles.sliderField}>
            <div className={styles.sliderHeader}>
              <label htmlFor="math08-eta">Learning rate (η)</label>
              <span className={styles.sliderValue}>{eta.toFixed(2)}</span>
            </div>
            <input
              id="math08-eta"
              type="range"
              min={0.05}
              max={1.15}
              step={0.05}
              value={eta}
              onChange={(e) => handleEtaChange(Number(e.target.value))}
            />
            <span className="micro">Range: 0.05 to 1.15</span>
          </div>

          <div className={styles.sliderField}>
            <div className={styles.sliderHeader}>
              <label htmlFor="math08-lambda">L2 strength (λ)</label>
              <span className={styles.sliderValue}>{lambda.toFixed(1)}</span>
            </div>
            <input
              id="math08-lambda"
              type="range"
              min={0}
              max={7}
              step={0.5}
              value={lambda}
              onChange={(e) => handleLambdaChange(Number(e.target.value))}
            />
            <span className="micro">Range: 0.0 to 7.0</span>
          </div>
        </div>

        <div
          className={`${styles.boundNote} ${isUnstable ? styles.boundWarn : ""}`}
        >
          <strong>Stability bound for λ = {lambda.toFixed(1)}:</strong>{" "}
          <code>η &lt; 1 / (1 + λ) = {stabilityBound.toFixed(3)}</code>.{" "}
          {isUnstable
            ? `Current η = ${eta.toFixed(2)} is at or above this bound — updates will oscillate or diverge.`
            : `Current η = ${eta.toFixed(2)} is inside the stable range and converges toward w* = ${wStar.toFixed(2)}.`}
        </div>

        <div className={styles.actionRow}>
          <button
            type="button"
            className="button small"
            disabled={overflowed}
            onClick={() => advanceSteps(1)}
          >
            Take 1 step
          </button>
          <button
            type="button"
            disabled={overflowed}
            onClick={() => advanceSteps(5)}
          >
            Run 5 steps
          </button>
          <button type="button" onClick={handleReset}>
            Reset
          </button>
          <span className="micro">
            Step {step} · Converged optimum w* = {wStar.toFixed(2)}
          </span>
        </div>

        <div className={styles.chartWrap}>
          <svg
            className={styles.chartSvg}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            role="img"
            aria-label={`Loss curves for learning rate ${eta.toFixed(2)} and L2 strength ${lambda.toFixed(1)}, currently at step ${step}, weight ${formatNum(currentW)}`}
          >
            {/* Horizontal grid lines */}
            {[0, 10, 20, 30, 40].map((val) => {
              const y = toSvgY(val);
              return (
                <g key={val}>
                  <line
                    x1={PAD_L}
                    y1={y}
                    x2={SVG_W - PAD_R}
                    y2={y}
                    stroke="var(--line)"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD_L - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="var(--muted)"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Vertical grid ticks */}
            {[-2, 0, 2, 4, 6, 8, 10].map((val) => {
              const x = toSvgX(val);
              return (
                <g key={val}>
                  <line
                    x1={x}
                    y1={PAD_T}
                    x2={x}
                    y2={SVG_H - PAD_B}
                    stroke="var(--line)"
                    strokeWidth="1"
                    opacity="0.5"
                  />
                  <text
                    x={x}
                    y={SVG_H - 12}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--muted)"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Reference marker for validation optimum w = 2 */}
            <line
              x1={toSvgX(2)}
              y1={PAD_T}
              x2={toSvgX(2)}
              y2={SVG_H - PAD_B}
              stroke="var(--muted)"
              strokeDasharray="3 3"
              strokeWidth="1.5"
            />
            <text
              x={toSvgX(2) + 4}
              y={PAD_T + 12}
              fontSize="10"
              fill="var(--muted)"
            >
              val best (w=2)
            </text>

            {/* Data loss curve (dashed) */}
            <path
              d={dataPath}
              fill="none"
              stroke="var(--muted)"
              strokeWidth="2"
              strokeDasharray="6 4"
            />

            {/* Total loss curve (solid) */}
            <path
              d={totalPath}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.5"
            />

            {/* Converged optimum w* marker on total loss curve */}
            <circle
              cx={toSvgX(wStar)}
              cy={toSvgY(totalLoss(wStar, lambda))}
              r="5"
              fill="var(--paper)"
              stroke="var(--accent)"
              strokeWidth="2"
              data-testid="optimum-marker"
            />

            {/* Visible step trail */}
            {visibleTrail.map((w, idx) => (
              <circle
                key={`${idx}-${w}`}
                cx={toSvgX(w)}
                cy={toSvgY(totalLoss(w, lambda))}
                r={idx === visibleTrail.length - 1 && !isOffChart ? 6 : 3.5}
                fill={
                  idx === visibleTrail.length - 1 && !isOffChart
                    ? "var(--accent)"
                    : "var(--ink)"
                }
                opacity={idx === visibleTrail.length - 1 ? 1 : 0.55}
              />
            ))}

            {/* Off-chart indicator when diverging */}
            {isOffChart && (
              <text
                x={SVG_W / 2}
                y={PAD_T + 30}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="var(--ink)"
                data-testid="off-chart-badge"
              >
                Off chart (diverging): w = {formatNum(currentW)}
              </text>
            )}
          </svg>

          <div className={styles.chartLegend}>
            <span className={styles.legendItem}>
              <span className={styles.legendLineData} aria-hidden="true" />
              Data loss L_data(w)
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendLineTotal} aria-hidden="true" />
              Total loss L_total(w)
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendDot} aria-hidden="true" />
              Current weight w
            </span>
          </div>
        </div>

        <div className={styles.metricsGrid}>
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Current weight (w)</span>
            <span className={styles.metricValue} data-testid="metric-w">
              {formatNum(currentW)}
            </span>
          </div>
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Converged optimum (w*)</span>
            <span className={styles.metricValue} data-testid="metric-wstar">
              {wStar.toFixed(2)}
            </span>
          </div>
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Training MSE</span>
            <span className={styles.metricValue} data-testid="metric-train">
              {formatNum(currentDataLoss)}
            </span>
          </div>
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>L2 penalty (λw²)</span>
            <span className={styles.metricValue} data-testid="metric-penalty">
              {formatNum(currentPenalty)}
            </span>
          </div>
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Total loss</span>
            <span className={styles.metricValue} data-testid="metric-total">
              {formatNum(currentTotalLoss)}
            </span>
          </div>
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Validation MSE</span>
            <span className={styles.metricValue} data-testid="metric-val">
              {formatNum(currentValLoss)}
            </span>
          </div>
        </div>

        <div
          className={styles.statusBox}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {statusMessage}
        </div>

        <p className={styles.disclosure}>
          <strong>Simulation scope:</strong> This lab uses a constructed
          1-weight quadratic bowl so you can inspect every step and loss term
          directly. Real AI models have millions of weights, non-convex loss
          landscapes, mini-batch noise, adaptive optimisers (such as AdamW), and
          a separate untouched test set for final evaluation.
        </p>
      </div>
    </div>
  );
}
