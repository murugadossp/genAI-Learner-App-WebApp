"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

interface Point {
  w: number;
  b: number;
}

const W_MIN = 0;
const W_MAX = 6;
const B_MIN = 0;
const B_MAX = 5;
const STEP_SIZE = 0.1;

const PRESETS: { id: string; label: string; point: Point }[] = [
  { id: "worked", label: "(1, 3) Worked example", point: { w: 1, b: 3 } },
  { id: "practice", label: "(4, 1) Practice point", point: { w: 4, b: 1 } },
  { id: "minimum", label: "(3, 2) Flat minimum", point: { w: 3, b: 2 } },
];

function computeError(w: number, b: number): number {
  return (w - 3) ** 2 + (b - 2) ** 2 + 1;
}

function computeGrad(w: number, b: number): { dw: number; db: number } {
  return {
    dw: 2 * (w - 3),
    db: 2 * (b - 2),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function fmtSigned(n: number): string {
  if (Math.abs(n) < 1e-9) return "0.00";
  const sign = n > 0 ? "+" : "";
  if (Math.abs(n) < 0.005) return `${sign}${n.toFixed(4)}`;
  return `${sign}${n.toFixed(2)}`;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

// SVG coordinate mapping for w in [0, 6] and b in [0, 5]
const SVG_W = 360;
const SVG_H = 300;
const PAD_L = 42;
const PAD_R = 18;
const PAD_T = 18;
const PAD_B = 38;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;

function toSvgX(w: number): number {
  return PAD_L + ((w - W_MIN) / (W_MAX - W_MIN)) * PLOT_W;
}

function toSvgY(b: number): number {
  return PAD_T + ((B_MAX - b) / (B_MAX - B_MIN)) * PLOT_H;
}

export function GradientLab() {
  const [point, setPoint] = useState<Point>({ w: 1, b: 3 });
  const [trail, setTrail] = useState<Point[]>([{ w: 1, b: 3 }]);
  const [status, setStatus] = useState<string>(
    "Start at (1.00, 3.00) with error E = 6.00. Try taking 1 downhill step.",
  );
  const wSliderId = useId();
  const bSliderId = useId();

  const err = computeError(point.w, point.b);
  const { dw, db } = computeGrad(point.w, point.b);
  const mag = Math.hypot(dw, db);
  const isFlat = Math.abs(dw) < 1e-12 && Math.abs(db) < 1e-12;

  const activePreset = PRESETS.find(
    (p) =>
      Math.abs(p.point.w - point.w) < 1e-9 &&
      Math.abs(p.point.b - point.b) < 1e-9,
  )?.id;

  const selectPreset = (preset: (typeof PRESETS)[number]) => {
    setPoint(preset.point);
    setTrail([preset.point]);
    const nextErr = computeError(preset.point.w, preset.point.b);
    setStatus(
      `Loaded ${preset.label}: (${preset.point.w.toFixed(2)}, ${preset.point.b.toFixed(2)}), error E = ${nextErr.toFixed(2)}.`,
    );
  };

  const handleSliderChange = (axis: "w" | "b", value: number) => {
    const nextPoint =
      axis === "w"
        ? { w: round2(value), b: point.b }
        : { w: point.w, b: round2(value) };
    setPoint(nextPoint);
    setTrail([nextPoint]);
    const nextErr = computeError(nextPoint.w, nextPoint.b);
    setStatus(
      `Moved to (${nextPoint.w.toFixed(2)}, ${nextPoint.b.toFixed(2)}), error E = ${nextErr.toFixed(2)}.`,
    );
  };

  const takeStep = (direction: "downhill" | "uphill") => {
    if (isFlat) {
      setStatus(
        "Gradient is [0.00, 0.00] at (3.00, 2.00), so a plain gradient step makes no change.",
      );
      return;
    }
    const sign = direction === "downhill" ? -1 : 1;
    const rawW = point.w + sign * STEP_SIZE * dw;
    const rawB = point.b + sign * STEP_SIZE * db;
    const clampedW = clamp(rawW, W_MIN, W_MAX);
    const clampedB = clamp(rawB, B_MIN, B_MAX);
    const wasClamped =
      Math.abs(clampedW - rawW) > 1e-6 || Math.abs(clampedB - rawB) > 1e-6;
    const stayedPut =
      Math.abs(clampedW - point.w) < 1e-6 &&
      Math.abs(clampedB - point.b) < 1e-6;

    const nextPoint = { w: clampedW, b: clampedB };
    const nextErr = computeError(nextPoint.w, nextPoint.b);
    setPoint(nextPoint);
    if (!stayedPut) {
      setTrail((prev) => [...prev.slice(-11), nextPoint]);
    }

    const label =
      direction === "downhill" ? "Downhill (-0.1 · ∇E)" : "Uphill (+0.1 · ∇E)";
    if (stayedPut && wasClamped) {
      setStatus(
        `${label}: reached the lab's display edge — position stayed at (${nextPoint.w.toFixed(2)}, ${nextPoint.b.toFixed(2)}) with error E = ${nextErr.toFixed(2)}.`,
      );
      return;
    }
    const clampNote = wasClamped
      ? " Reached the lab's display edge — coordinate clamped to [0, 6] × [0, 5]."
      : "";
    setStatus(
      `${label}: moved to (${nextPoint.w.toFixed(2)}, ${nextPoint.b.toFixed(2)}). Error changed from ${err.toFixed(2)} to ${nextErr.toFixed(2)}.${clampNote}`,
    );
  };

  const handleReset = () => {
    const start = { w: 1, b: 3 };
    setPoint(start);
    setTrail([start]);
    setStatus("Reset to (1.00, 3.00) with error E = 6.00.");
  };

  // Scaled arrows for +0.1*grad and -0.1*grad, clipped smoothly inside plot box for display
  const px = toSvgX(point.w);
  const py = toSvgY(point.b);
  const downTargetW = clamp(point.w - STEP_SIZE * dw, W_MIN, W_MAX);
  const downTargetB = clamp(point.b - STEP_SIZE * db, B_MIN, B_MAX);
  const upTargetW = clamp(point.w + STEP_SIZE * dw, W_MIN, W_MAX);
  const upTargetB = clamp(point.b + STEP_SIZE * db, B_MIN, B_MAX);

  // Contour radii in math units: E = 1 + r^2 -> r = 1 (E=2), r = 2 (E=5), r = 3 (E=10)
  const scaleX = PLOT_W / (W_MAX - W_MIN);
  const scaleY = PLOT_H / (B_MAX - B_MIN);
  const minX = toSvgX(3);
  const minY = toSvgY(2);

  return (
    <div
      className={styles.labCard}
      role="region"
      aria-label="Slope and Gradient Lab"
    >
      <div className={styles.labHeader}>
        <strong>Interactive contour map</strong>
        <span className={styles.labFormula}>
          E(w, b) = (w - 3)² + (b - 2)² + 1
        </span>
      </div>

      <div className={styles.presetRow} role="group" aria-label="Preset points">
        {PRESETS.map((preset) => {
          const isActive = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              className={`${styles.presetBtn} ${isActive ? styles.presetBtnActive : ""}`}
              aria-pressed={isActive}
              onClick={() => selectPreset(preset)}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className={styles.labGrid}>
        <div className={styles.plotWrap}>
          <svg
            className={styles.plotSvg}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            role="img"
            aria-label={`Contour map of E(w, b) with minimum at (3, 2) and current point at (${point.w.toFixed(2)}, ${point.b.toFixed(2)}), error ${err.toFixed(2)}`}
          >
            <defs>
              <clipPath id="math04-plot-clip">
                <rect x={PAD_L} y={PAD_T} width={PLOT_W} height={PLOT_H} />
              </clipPath>
              <marker
                id="math04-arrow-down"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
              </marker>
              <marker
                id="math04-arrow-up"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--uphill-arrow)" />
              </marker>
            </defs>

            {/* Plot border */}
            <rect
              x={PAD_L}
              y={PAD_T}
              width={PLOT_W}
              height={PLOT_H}
              fill="var(--paper)"
              stroke="var(--line)"
              strokeWidth="1"
            />

            {/* Gridlines & axis ticks */}
            {[0, 1, 2, 3, 4, 5, 6].map((wTick) => {
              const x = toSvgX(wTick);
              return (
                <g key={`w-${wTick}`}>
                  <line
                    x1={x}
                    y1={PAD_T}
                    x2={x}
                    y2={PAD_T + PLOT_H}
                    stroke="var(--line)"
                    strokeWidth="0.7"
                    strokeDasharray="2 3"
                  />
                  <text
                    x={x}
                    y={PAD_T + PLOT_H + 15}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--muted)"
                  >
                    {wTick}
                  </text>
                </g>
              );
            })}
            {[0, 1, 2, 3, 4, 5].map((bTick) => {
              const y = toSvgY(bTick);
              return (
                <g key={`b-${bTick}`}>
                  <line
                    x1={PAD_L}
                    y1={y}
                    x2={PAD_L + PLOT_W}
                    y2={y}
                    stroke="var(--line)"
                    strokeWidth="0.7"
                    strokeDasharray="2 3"
                  />
                  <text
                    x={PAD_L - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="var(--muted)"
                  >
                    {bTick}
                  </text>
                </g>
              );
            })}

            {/* Axis labels */}
            <text
              x={PAD_L + PLOT_W / 2}
              y={SVG_H - 4}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="var(--ink)"
            >
              weight w
            </text>
            <text
              x={13}
              y={PAD_T + PLOT_H / 2}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="var(--ink)"
              transform={`rotate(-90 13 ${PAD_T + PLOT_H / 2})`}
            >
              bias b
            </text>

            {/* Concentric contour rings around (3, 2), clipped to plot box */}
            <g clipPath="url(#math04-plot-clip)">
              {[1, 2, 3].map((r) => (
                <ellipse
                  key={`ring-${r}`}
                  cx={minX}
                  cy={minY}
                  rx={r * scaleX}
                  ry={r * scaleY}
                  fill="none"
                  stroke="var(--contour-ring)"
                  strokeWidth="1.4"
                />
              ))}

              {/* Step trail */}
              {trail.length > 1 && (
                <polyline
                  fill="none"
                  stroke="var(--muted)"
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                  points={trail
                    .map((pt) => `${toSvgX(pt.w)},${toSvgY(pt.b)}`)
                    .join(" ")}
                />
              )}
            </g>

            {/* Minimum marker */}
            <circle
              cx={minX}
              cy={minY}
              r="5"
              fill="var(--green)"
              stroke="var(--ink)"
              strokeWidth="1.2"
            />
            <text
              x={minX + 8}
              y={minY + 14}
              fontSize="10"
              fontWeight="600"
              fill="var(--ink)"
            >
              Min (3, 2)
            </text>

            {/* Uphill (+0.1 * grad) and Downhill (-0.1 * grad) arrows */}
            {!isFlat && (
              <>
                <line
                  x1={px}
                  y1={py}
                  x2={toSvgX(upTargetW)}
                  y2={toSvgY(upTargetB)}
                  stroke="var(--uphill-arrow)"
                  strokeWidth="2.6"
                  markerEnd="url(#math04-arrow-up)"
                />
                <line
                  x1={px}
                  y1={py}
                  x2={toSvgX(downTargetW)}
                  y2={toSvgY(downTargetB)}
                  stroke="var(--accent)"
                  strokeWidth="2.6"
                  markerEnd="url(#math04-arrow-down)"
                />
              </>
            )}

            {/* Current point */}
            <circle
              cx={px}
              cy={py}
              r="6"
              fill="var(--accent)"
              stroke="var(--paper)"
              strokeWidth="2"
            />
          </svg>

          <div className={styles.plotLegend}>
            <span className={styles.legendItem}>
              <span
                className={styles.legendSwatch}
                style={{ background: "var(--accent)" }}
              />
              Downhill step (−0.1 · ∇E)
            </span>
            <span className={styles.legendItem}>
              <span
                className={styles.legendSwatch}
                style={{ background: "var(--uphill-arrow)" }}
              />
              Uphill step (+0.1 · ∇E)
            </span>
          </div>
        </div>

        <div className={styles.controlsCol}>
          <div className={styles.sliderGroup}>
            <label className={styles.sliderLabel} htmlFor={wSliderId}>
              <span>Weight w</span>
              <code>{point.w.toFixed(2)}</code>
            </label>
            <input
              id={wSliderId}
              className={styles.sliderInput}
              type="range"
              min={W_MIN}
              max={W_MAX}
              step={0.01}
              value={point.w}
              onChange={(e) => handleSliderChange("w", Number(e.target.value))}
            />
          </div>

          <div className={styles.sliderGroup}>
            <label className={styles.sliderLabel} htmlFor={bSliderId}>
              <span>Bias b</span>
              <code>{point.b.toFixed(2)}</code>
            </label>
            <input
              id={bSliderId}
              className={styles.sliderInput}
              type="range"
              min={B_MIN}
              max={B_MAX}
              step={0.01}
              value={point.b}
              onChange={(e) => handleSliderChange("b", Number(e.target.value))}
            />
          </div>

          <div className={styles.actionRow}>
            <button
              type="button"
              className="button small"
              onClick={() => takeStep("downhill")}
            >
              Take 1 downhill step (−0.1 · ∇E)
            </button>
            <button type="button" onClick={() => takeStep("uphill")}>
              Take 1 uphill step (+0.1 · ∇E)
            </button>
            <button type="button" onClick={handleReset}>
              Reset
            </button>
          </div>

          <div className={styles.readoutGrid} aria-label="Current measurements">
            <div className={styles.readoutCell}>
              <span className={styles.readoutLabel}>Error E(w, b)</span>
              <span className={styles.readoutValue}>{err.toFixed(2)}</span>
            </div>
            <div className={styles.readoutCell}>
              <span className={styles.readoutLabel}>Steepness ||∇E||</span>
              <span className={styles.readoutValue}>{mag.toFixed(2)}</span>
            </div>
            <div className={styles.readoutCell}>
              <span className={styles.readoutLabel}>Partial ∂E/∂w</span>
              <span className={styles.readoutValue}>{fmtSigned(dw)}</span>
            </div>
            <div className={styles.readoutCell}>
              <span className={styles.readoutLabel}>Partial ∂E/∂b</span>
              <span className={styles.readoutValue}>{fmtSigned(db)}</span>
            </div>
          </div>

          <div className={styles.readoutCell}>
            <span className={styles.readoutLabel}>Gradient ∇E(w, b)</span>
            <span className={styles.readoutValue}>
              [{fmtSigned(dw)}, {fmtSigned(db)}]
            </span>
          </div>

          <div className={styles.statusBox} role="status" aria-live="polite">
            {status}
          </div>
        </div>
      </div>

      <p className={styles.disclosure}>
        <strong>Toy surface note:</strong> This lab uses an invented smooth bowl{" "}
        <span className={styles.mathExpr}>
          E(w, b) = (w - 3)² + (b - 2)² + 1
        </span>{" "}
        with one global minimum at{" "}
        <span className={styles.mathExpr}>(3, 2)</span>, a fixed step multiplier
        of <span className={styles.mathExpr}>0.1</span>, sliders stepped at{" "}
        <span className={styles.mathExpr}>0.01</span>, and full internal
        coordinate precision (readouts are rounded to two decimal places, with
        tiny nonzero partial derivatives shown to four decimal places). Large AI
        models can have millions or billions of parameters, non-convex error
        surfaces with saddle points and local valleys, and adaptive step sizes.
      </p>
    </div>
  );
}
