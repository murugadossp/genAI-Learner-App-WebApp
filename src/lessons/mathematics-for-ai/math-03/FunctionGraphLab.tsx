"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type Mode = "linear" | "relu" | "square";

const X_MIN = -4;
const X_MAX = 4;
const Y_MIN = -4;
const Y_MAX = 8;

const SVG_W = 360;
const SVG_H = 300;
const PAD_L = 38;
const PAD_R = 16;
const PAD_T = 16;
const PAD_B = 34;

const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;

function toSvgX(x: number): number {
  return PAD_L + ((x - X_MIN) / (X_MAX - X_MIN)) * PLOT_W;
}

function toSvgY(y: number): number {
  return PAD_T + ((Y_MAX - y) / (Y_MAX - Y_MIN)) * PLOT_H;
}

function evaluate(mode: Mode, x: number, w: number, b: number): number {
  if (mode === "linear") return w * x + b;
  if (mode === "relu") return Math.max(0, w * x + b);
  return x * x + b;
}

function formatSigned(n: number): string {
  if (n > 0) return `+ ${n}`;
  if (n < 0) return `- ${Math.abs(n)}`;
  return "";
}

function formatFormula(mode: Mode, w: number, b: number): string {
  const bPart = b === 0 ? "" : ` ${formatSigned(b)}`;
  if (mode === "linear") {
    return `f(x) = ${w}x${bPart}`;
  }
  if (mode === "relu") {
    return `f(x) = max(0, ${w}x${bPart})`;
  }
  return `f(x) = x²${bPart}`;
}

function formatCalculation(
  mode: Mode,
  x: number,
  w: number,
  b: number,
  y: number,
): string {
  const xText = x < 0 ? `(${x})` : `${x}`;
  const bPart = b === 0 ? "" : ` ${formatSigned(b)}`;
  if (mode === "linear") {
    return `f(${x}) = ${w} × ${xText}${bPart} = ${y}`;
  }
  if (mode === "relu") {
    const inner = w * x + b;
    return `f(${x}) = max(0, ${inner}) = ${y}`;
  }
  return `f(${x}) = ${xText}²${bPart} = ${y}`;
}

function buildCurvePath(mode: Mode, w: number, b: number): string {
  const steps = 80;
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = X_MIN + (i / steps) * (X_MAX - X_MIN);
    const y = evaluate(mode, x, w, b);
    const sx = toSvgX(x).toFixed(2);
    const sy = toSvgY(y).toFixed(2);
    points.push(`${i === 0 ? "M" : "L"} ${sx} ${sy}`);
  }
  return points.join(" ");
}

const SAMPLE_XS = [-1, 0, 1, 2];

export function FunctionGraphLab() {
  const [mode, setMode] = useState<Mode>("linear");
  const [w, setW] = useState<number>(2);
  const [b, setB] = useState<number>(1);
  const [x, setX] = useState<number>(2);

  const clipId = useId();
  const xSliderId = useId();
  const wSliderId = useId();
  const bSliderId = useId();

  const y = evaluate(mode, x, w, b);
  const yIntercept = evaluate(mode, 0, w, b);
  const formula = formatFormula(mode, w, b);
  const calculation = formatCalculation(mode, x, w, b, y);
  const curvePath = buildCurvePath(mode, w, b);

  const xTicks = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  const yTicks = [-4, -2, 0, 2, 4, 6, 8];

  const probeInBounds = y >= Y_MIN && y <= Y_MAX;
  const interceptInBounds = yIntercept >= Y_MIN && yIntercept <= Y_MAX;

  function selectMode(nextMode: Mode) {
    setMode(nextMode);
    if (nextMode === "relu") {
      // Start at max(0, x) to match the worked example before adjusting w and b
      setW(1);
      setB(0);
    } else if (nextMode === "linear") {
      setW(2);
      setB(1);
    } else {
      setB(0);
    }
  }

  function handleReset() {
    setMode("linear");
    setW(2);
    setB(1);
    setX(2);
  }

  const shapeSummary =
    mode === "linear"
      ? w === 0
        ? "Flat horizontal straight line (slope 0)."
        : "Single straight line with constant slope."
      : mode === "relu"
        ? w === 0
          ? `Constant output at y = ${Math.max(0, b)} (flat straight line).`
          : w > 0
            ? "Nonlinear bend: flat at 0 on the left, rising on the right."
            : "Nonlinear bend: falling toward 0 on the left, flat at 0 on the right."
        : "Nonlinear smooth U-shaped curve (slope changes at every x).";

  const wLabel = mode === "relu" ? "Inner weight w" : "Slope / weight w";
  const bLabel =
    mode === "relu"
      ? "Inner bias b"
      : mode === "square"
        ? "Vertical shift / bias b"
        : "Intercept / bias b";

  const svgAriaLabel = `Coordinate graph of ${formula}. ${
    probeInBounds
      ? `Highlighted point at (${x}, ${y})`
      : `Point (${x}, ${y}) is outside the visible grid`
  } and ${
    interceptInBounds
      ? `y-intercept at (0, ${yIntercept}).`
      : `y-intercept (0, ${yIntercept}) is outside the visible grid.`
  }`;

  return (
    <div
      className={styles.labBox}
      role="region"
      aria-label="Function Grapher Lab"
    >
      <div className={styles.labTop}>
        <h3 className={styles.labTitle}>Function Grapher Lab</h3>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          Reset
        </button>
      </div>

      <div className={styles.modeGroup} role="group" aria-label="Function type">
        <button
          type="button"
          className={styles.modeBtn}
          aria-pressed={mode === "linear"}
          onClick={() => selectMode("linear")}
        >
          Linear: w·x + b
        </button>
        <button
          type="button"
          className={styles.modeBtn}
          aria-pressed={mode === "relu"}
          onClick={() => selectMode("relu")}
        >
          ReLU: max(0, w·x + b)
        </button>
        <button
          type="button"
          className={styles.modeBtn}
          aria-pressed={mode === "square"}
          onClick={() => selectMode("square")}
        >
          Square: x² + b
        </button>
      </div>

      <div className={styles.labGrid}>
        <div className={styles.graphWrap}>
          <svg
            className={styles.graphSvg}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            role="img"
            aria-label={svgAriaLabel}
          >
            <defs>
              <clipPath id={clipId}>
                <rect x={PAD_L} y={PAD_T} width={PLOT_W} height={PLOT_H} />
              </clipPath>
            </defs>

            {/* Grid lines and high-contrast zero axes */}
            {xTicks.map((tx) => (
              <line
                key={`gx-${tx}`}
                x1={toSvgX(tx)}
                y1={PAD_T}
                x2={toSvgX(tx)}
                y2={PAD_T + PLOT_H}
                stroke={tx === 0 ? "var(--muted)" : "var(--line)"}
                strokeWidth={tx === 0 ? 1.8 : 0.8}
              />
            ))}
            {yTicks.map((ty) => (
              <line
                key={`gy-${ty}`}
                x1={PAD_L}
                y1={toSvgY(ty)}
                x2={PAD_L + PLOT_W}
                y2={toSvgY(ty)}
                stroke={ty === 0 ? "var(--muted)" : "var(--line)"}
                strokeWidth={ty === 0 ? 1.8 : 0.8}
              />
            ))}

            {/* Axes labels */}
            <text
              x={PAD_L + PLOT_W - 6}
              y={toSvgY(0) - 6}
              textAnchor="end"
              fontSize="11"
              fontWeight="700"
              fill="var(--ink)"
            >
              x
            </text>
            <text
              x={toSvgX(0) + 8}
              y={PAD_T + 12}
              textAnchor="start"
              fontSize="11"
              fontWeight="700"
              fill="var(--ink)"
            >
              y
            </text>

            {/* Tick numbers */}
            {xTicks
              .filter((tx) => tx !== 0)
              .map((tx) => (
                <text
                  key={`tx-${tx}`}
                  x={toSvgX(tx)}
                  y={PAD_T + PLOT_H + 16}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--muted)"
                >
                  {tx}
                </text>
              ))}
            {yTicks
              .filter((ty) => ty !== 0)
              .map((ty) => (
                <text
                  key={`ty-${ty}`}
                  x={PAD_L - 8}
                  y={toSvgY(ty) + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--muted)"
                >
                  {ty}
                </text>
              ))}

            {/* Plotted curve */}
            <path
              d={curvePath}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              clipPath={`url(#${clipId})`}
            />

            {/* Dashed guides for probe point */}
            {probeInBounds && (
              <g clipPath={`url(#${clipId})`}>
                <line
                  x1={toSvgX(x)}
                  y1={toSvgY(0)}
                  x2={toSvgX(x)}
                  y2={toSvgY(y)}
                  stroke="var(--muted)"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
                <line
                  x1={toSvgX(0)}
                  y1={toSvgY(y)}
                  x2={toSvgX(x)}
                  y2={toSvgY(y)}
                  stroke="var(--muted)"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
              </g>
            )}

            {/* y-intercept marker at (0, f(0)) */}
            {interceptInBounds && (
              <circle
                data-testid="intercept-marker"
                cx={toSvgX(0)}
                cy={toSvgY(yIntercept)}
                r="5.5"
                fill="var(--orange)"
                stroke="var(--ink)"
                strokeWidth="1.5"
              />
            )}

            {/* Probe point (x, f(x)) */}
            {probeInBounds && (
              <circle
                data-testid="probe-marker"
                cx={toSvgX(x)}
                cy={toSvgY(y)}
                r="6.5"
                fill="var(--accent)"
                stroke="var(--paper)"
                strokeWidth="2"
              />
            )}
          </svg>

          <div className={styles.legend}>
            <span className={styles.legendItem}>
              <span className={styles.dotProbe} aria-hidden="true" />
              Point ({x}, {y}){!probeInBounds ? " (off grid)" : ""}
            </span>
            <span className={styles.legendItem}>
              <span className={styles.dotIntercept} aria-hidden="true" />
              y-intercept (0, {yIntercept})
              {!interceptInBounds ? " (off grid)" : ""}
            </span>
          </div>
        </div>

        <div className={styles.controlsCol}>
          <div
            className={styles.readoutCard}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <p className={styles.readoutFormula}>{formula}</p>
            <p className={styles.readoutCalc}>{calculation}</p>
            <p className={styles.readoutMeta}>
              Point: ({x}, {y}){!probeInBounds ? " (off grid)" : ""} ·
              y-intercept: (0, {yIntercept})
              {!interceptInBounds ? " (off grid)" : ""}
            </p>
            <p className={styles.readoutMeta}>{shapeSummary}</p>
          </div>

          <div className={styles.sliderRow}>
            <div className={styles.sliderHeader}>
              <label htmlFor={xSliderId}>Input x</label>
              <span className={styles.sliderValue}>{x}</span>
            </div>
            <input
              id={xSliderId}
              className={styles.sliderInput}
              type="range"
              min={-3}
              max={3}
              step={1}
              value={x}
              onChange={(e) => setX(Number(e.target.value))}
            />
          </div>

          {mode !== "square" ? (
            <div className={styles.sliderRow}>
              <div className={styles.sliderHeader}>
                <label htmlFor={wSliderId}>{wLabel}</label>
                <span className={styles.sliderValue}>{w}</span>
              </div>
              <input
                id={wSliderId}
                className={styles.sliderInput}
                type="range"
                min={-2}
                max={3}
                step={1}
                value={w}
                onChange={(e) => setW(Number(e.target.value))}
              />
            </div>
          ) : (
            <p className={styles.sliderNote}>
              Weight w applies to Linear and ReLU. Square mode plots{" "}
              <code>x² + b</code> so you can focus on the smooth U-shaped bend.
            </p>
          )}

          <div className={styles.sliderRow}>
            <div className={styles.sliderHeader}>
              <label htmlFor={bSliderId}>{bLabel}</label>
              <span className={styles.sliderValue}>{b}</span>
            </div>
            <input
              id={bSliderId}
              className={styles.sliderInput}
              type="range"
              min={-2}
              max={4}
              step={1}
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
            />
          </div>

          {mode === "relu" && (
            <p className={styles.sliderNote}>
              In ReLU mode, <code>w</code> and <code>b</code> adjust the inner
              rule <code>w·x + b</code> before <code>max(0, …)</code> clips
              negative values to <code>0</code>.
            </p>
          )}

          <div className={styles.tableWrap}>
            <table
              className={styles.dataTable}
              aria-label="Sample input-output table for current function"
            >
              <thead>
                <tr>
                  <th scope="col">Input x</th>
                  <th scope="col">Output f(x)</th>
                  <th scope="col">Point (x, y)</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_XS.map((sx) => {
                  const sy = evaluate(mode, sx, w, b);
                  return (
                    <tr key={sx}>
                      <td>{sx}</td>
                      <td>{sy}</td>
                      <td>
                        ({sx}, {sy})
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <p className={styles.disclosure}>
        Illustrative math sandbox: uses small integer sliders and a bounded grid
        (x from −4 to 4, y from −4 to 8) so you can inspect one input and one
        output directly. Real AI models combine many weighted inputs and
        nonlinear activations across layers (see Lesson 6.1).
      </p>
    </div>
  );
}
