"use client";
import { useState } from "react";
import styles from "./lesson.module.css";

interface Matrix2x2 {
  a: number;
  b: number;
  c: number;
  d: number;
}

interface Preset {
  id: string;
  label: string;
  matrix: Matrix2x2;
  summary: string;
}

const PRESETS: Preset[] = [
  {
    id: "scale",
    label: "Scale (×2 on x)",
    matrix: { a: 2, b: 0, c: 0, d: 1 },
    summary: "Stretches every vector to twice its horizontal width.",
  },
  {
    id: "rotate",
    label: "Rotate 90°",
    matrix: { a: 0, b: -1, c: 1, d: 0 },
    summary: "Turns the whole grid 90° counterclockwise around (0, 0).",
  },
  {
    id: "shear",
    label: "Shear",
    matrix: { a: 1, b: 1, c: 0, d: 1 },
    summary: "Tilts points sideways in proportion to their y-value.",
  },
  {
    id: "squash",
    label: "Squash to x-axis",
    matrix: { a: 1, b: 0, c: 0, d: 0 },
    summary: "Flattens every point onto the horizontal x-axis (y becomes 0).",
  },
];

const INITIAL_MATRIX: Matrix2x2 = PRESETS[0].matrix;
const INITIAL_VECTOR = { x: 2, y: 1 };

const MIN_GRID = -6;
const MAX_GRID = 6;
const VIEW_SIZE = 320;
const PAD = 20;
const SCALE = (VIEW_SIZE - PAD * 2) / (MAX_GRID - MIN_GRID);

function toSvgX(x: number): number {
  return PAD + (x - MIN_GRID) * SCALE;
}

function toSvgY(y: number): number {
  return VIEW_SIZE - PAD - (y - MIN_GRID) * SCALE;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function fmtSigned(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

export function MatrixLab() {
  const [matrix, setMatrix] = useState<Matrix2x2>(INITIAL_MATRIX);
  const [vec, setVec] = useState(INITIAL_VECTOR);

  const outX = matrix.a * vec.x + matrix.b * vec.y;
  const outY = matrix.c * vec.x + matrix.d * vec.y;

  const activePreset = PRESETS.find(
    (p) =>
      p.matrix.a === matrix.a &&
      p.matrix.b === matrix.b &&
      p.matrix.c === matrix.c &&
      p.matrix.d === matrix.d,
  );

  const updateEntry = (key: keyof Matrix2x2, delta: number) => {
    setMatrix((prev) => ({
      ...prev,
      [key]: clamp(prev[key] + delta, -3, 3),
    }));
  };

  const updateVec = (axis: "x" | "y", delta: number) => {
    setVec((prev) => ({
      ...prev,
      [axis]: clamp(prev[axis] + delta, -2, 2),
    }));
  };

  const handleReset = () => {
    setMatrix(INITIAL_MATRIX);
    setVec(INITIAL_VECTOR);
  };

  const gridTicks = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];

  // Transformed unit square corners: (0,0), (a,c), (a+b,c+d), (b,d)
  // Because matrix entries are clamped to [-3, 3], all corners stay within [-6, 6].
  const polyPoints = [
    [0, 0],
    [matrix.a, matrix.c],
    [matrix.a + matrix.b, matrix.c + matrix.d],
    [matrix.b, matrix.d],
  ]
    .map(([px, py]) => `${toSvgX(px)},${toSvgY(py)}`)
    .join(" ");

  const det = matrix.a * matrix.d - matrix.b * matrix.c;
  const cornersText = `(0, 0), (${matrix.a}, ${matrix.c}), (${matrix.a + matrix.b}, ${matrix.c + matrix.d}), (${matrix.b}, ${matrix.d})`;
  const shapeSummary =
    matrix.a === 0 && matrix.b === 0 && matrix.c === 0 && matrix.d === 0
      ? "Unit square collapses to the single point (0, 0)."
      : det === 0
        ? `Unit square flattens onto a straight line through (0, 0) with corners ${cornersText}.`
        : `Unit square maps to a parallelogram with corners ${cornersText}.`;

  const maxAbs = Math.max(Math.abs(outX), Math.abs(outY));
  const rayScale = maxAbs > MAX_GRID ? MAX_GRID / maxAbs : 1;
  const drawnOutX = outX * rayScale;
  const drawnOutY = outY * rayScale;
  const clipped = maxAbs > MAX_GRID;

  return (
    <div
      className={styles.lab}
      role="region"
      aria-label="Matrix Transformation Studio"
    >
      <div className={styles.labHeader}>
        <div>
          <strong>Choose a preset or edit the numbers</strong>
        </div>
        <button type="button" onClick={handleReset}>
          Reset
        </button>
      </div>

      <div
        className={styles.presetRow}
        role="group"
        aria-label="Transformation presets"
      >
        {PRESETS.map((preset) => {
          const isActive = activePreset?.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              className={`${styles.presetBtn} ${isActive ? styles.presetBtnActive : ""}`}
              aria-pressed={isActive}
              onClick={() => setMatrix(preset.matrix)}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className={styles.labGrid}>
        <div className={styles.canvasCard}>
          <div className={styles.svgWrap}>
            <svg
              viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
              className={styles.svg}
              role="img"
              aria-label={`2D coordinate grid showing original vector [${vec.x}, ${vec.y}] and transformed output vector [${outX}, ${outY}] after applying matrix [[${matrix.a}, ${matrix.b}], [${matrix.c}, ${matrix.d}]]. ${shapeSummary}`}
            >
              <defs>
                <marker
                  id="math02-arrow-orig"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--muted)" />
                </marker>
                <marker
                  id="math02-arrow-out"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
                </marker>
              </defs>

              {/* Background grid */}
              {gridTicks.map((t) => (
                <g key={t}>
                  <line
                    x1={toSvgX(t)}
                    y1={toSvgY(MAX_GRID)}
                    x2={toSvgX(t)}
                    y2={toSvgY(MIN_GRID)}
                    stroke="var(--line)"
                    strokeWidth={t === 0 ? 1.8 : 1}
                  />
                  <line
                    x1={toSvgX(MIN_GRID)}
                    y1={toSvgY(t)}
                    x2={toSvgX(MAX_GRID)}
                    y2={toSvgY(t)}
                    stroke="var(--line)"
                    strokeWidth={t === 0 ? 1.8 : 1}
                  />
                </g>
              ))}

              {/* Original unit square */}
              <polygon
                points={`${toSvgX(0)},${toSvgY(0)} ${toSvgX(1)},${toSvgY(0)} ${toSvgX(1)},${toSvgY(1)} ${toSvgX(0)},${toSvgY(1)}`}
                fill="none"
                stroke="var(--muted)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />

              {/* Transformed unit square */}
              <polygon
                points={polyPoints}
                fill="var(--accent-soft)"
                fillOpacity="0.7"
                stroke="var(--accent)"
                strokeWidth="1.8"
              />

              {/* Original vector */}
              <line
                x1={toSvgX(0)}
                y1={toSvgY(0)}
                x2={toSvgX(vec.x)}
                y2={toSvgY(vec.y)}
                stroke="var(--muted)"
                strokeWidth="2.5"
                strokeDasharray="5 3"
                markerEnd="url(#math02-arrow-orig)"
              />

              {/* Transformed vector */}
              {outX === 0 && outY === 0 ? (
                <circle
                  cx={toSvgX(0)}
                  cy={toSvgY(0)}
                  r="6"
                  fill="var(--accent)"
                />
              ) : (
                <line
                  x1={toSvgX(0)}
                  y1={toSvgY(0)}
                  x2={toSvgX(drawnOutX)}
                  y2={toSvgY(drawnOutY)}
                  stroke="var(--accent)"
                  strokeWidth="3.2"
                  markerEnd="url(#math02-arrow-out)"
                />
              )}

              {/* Fixed origin dot */}
              <circle
                cx={toSvgX(0)}
                cy={toSvgY(0)}
                r="4"
                fill="var(--ink)"
                stroke="var(--paper)"
                strokeWidth="1.5"
              />

              {/* Axis labels */}
              <text
                x={toSvgX(5.6)}
                y={toSvgY(0) - 6}
                fontSize="11"
                fill="var(--muted)"
                textAnchor="end"
              >
                +x
              </text>
              <text
                x={toSvgX(0) + 6}
                y={toSvgY(5.4)}
                fontSize="11"
                fill="var(--muted)"
              >
                +y
              </text>
            </svg>
          </div>

          <div className={styles.legend}>
            <span className={styles.legendItem}>
              <span className={`${styles.swatch} ${styles.swatchOrig}`} />
              Input v = [{vec.x}, {vec.y}]
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.swatch} ${styles.swatchOut}`} />
              Output M×v = [{outX}, {outY}]
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.swatch} ${styles.swatchArea}`} />
              Transformed unit square
            </span>
          </div>
        </div>

        <div className={styles.controlsCol}>
          <div className={styles.controlGroup}>
            <div className={styles.groupLabel}>2 × 2 Matrix M</div>
            <div className={styles.matrixInputs}>
              {(
                [
                  ["a", "Row 1, Col 1"],
                  ["b", "Row 1, Col 2"],
                  ["c", "Row 2, Col 1"],
                  ["d", "Row 2, Col 2"],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className={styles.stepper}>
                  <span className={styles.stepperName}>{label}</span>
                  <div className={styles.stepperRow}>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      aria-label={`Decrease ${label}`}
                      disabled={matrix[key] <= -3}
                      onClick={() => updateEntry(key, -1)}
                    >
                      −
                    </button>
                    <span className={styles.stepVal}>{matrix[key]}</span>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      aria-label={`Increase ${label}`}
                      disabled={matrix[key] >= 3}
                      onClick={() => updateEntry(key, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.controlGroup}>
            <div className={styles.groupLabel}>Input vector v</div>
            <div className={styles.vectorInputs}>
              {(
                [
                  ["x", "x (horizontal)"],
                  ["y", "y (vertical)"],
                ] as const
              ).map(([axis, label]) => (
                <div key={axis} className={styles.stepper}>
                  <span className={styles.stepperName}>{label}</span>
                  <div className={styles.stepperRow}>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      aria-label={`Decrease input ${axis}`}
                      disabled={vec[axis] <= -2}
                      onClick={() => updateVec(axis, -1)}
                    >
                      −
                    </button>
                    <span className={styles.stepVal}>{vec[axis]}</span>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      aria-label={`Increase input ${axis}`}
                      disabled={vec[axis] >= 2}
                      onClick={() => updateVec(axis, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.calcBox} aria-live="polite" aria-atomic="true">
            <div>
              Row 1: {matrix.a} × {fmtSigned(vec.x)} + {fmtSigned(matrix.b)} ×{" "}
              {fmtSigned(vec.y)} = {outX}
            </div>
            <div>
              Row 2: {matrix.c} × {fmtSigned(vec.x)} + {fmtSigned(matrix.d)} ×{" "}
              {fmtSigned(vec.y)} = {outY}
            </div>
            <div className={styles.calcResult}>
              Output vector: [{outX}, {outY}]
            </div>
            <div className="micro">{shapeSummary}</div>
            {activePreset && (
              <div className="micro">{activePreset.summary}</div>
            )}
            {clipped && (
              <div className="micro">
                Note: The arrow tip extends past the ±6 preview grid, though the
                exact coordinates [{outX}, {outY}] are shown above.
              </div>
            )}
          </div>
        </div>
      </div>

      <p className={styles.note}>
        Illustrative 2D toy: entries are kept to small integers (−3 to 3) so you
        can check every row-by-vector calculation by hand, unlike production
        neural network layers whose matrix sizes and numeric precisions vary.
      </p>
    </div>
  );
}
