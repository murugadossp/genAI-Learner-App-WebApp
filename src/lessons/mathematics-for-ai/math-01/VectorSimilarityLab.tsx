"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

interface Preset {
  id: string;
  label: string;
  x: number;
  y: number;
  summary: string;
}

const Q_RAW = { x: 3, y: 4 };
const Q_NORM = { x: 0.6, y: 0.8 };

const PRESETS: Preset[] = [
  {
    id: "a",
    label: "a (6, 8)",
    x: 6,
    y: 8,
    summary: "Same direction as q (0°), twice as long.",
  },
  {
    id: "b",
    label: "b (4, 3)",
    x: 4,
    y: 3,
    summary: "Slightly different direction, closest tip to q.",
  },
  {
    id: "e",
    label: "e (10, 0)",
    x: 10,
    y: 0,
    summary:
      "Wider angle than b, yet larger raw dot product because length is 10.",
  },
  {
    id: "c",
    label: "c (4, -3)",
    x: 4,
    y: -3,
    summary: "Perpendicular to q (90°): dot product and cosine are both 0.",
  },
  {
    id: "d",
    label: "d (-3, -4)",
    x: -3,
    y: -4,
    summary: "Exact opposite direction (180°): cosine is -1.00.",
  },
];

function fmt(n: number): string {
  const clean = Math.abs(n) < 1e-9 ? 0 : n;
  return clean.toFixed(2);
}

function formatUnitScore(n: number, isExactCollinear: boolean): string {
  const clean = Math.abs(n) < 1e-9 ? 0 : n;
  if (isExactCollinear) return clean.toFixed(2);
  if (Math.abs(clean) >= 0.9995) return clean.toFixed(4);
  if (Math.abs(clean) >= 0.995) return clean.toFixed(3);
  return clean.toFixed(2);
}

function formatUnitDistance(d: number, isExactCollinear: boolean): string {
  const clean = Math.abs(d) < 1e-9 ? 0 : d;
  if (isExactCollinear) return clean.toFixed(2);
  if (clean >= 1.995 || clean <= 0.005) return clean.toFixed(4);
  return clean.toFixed(2);
}

function vectorLength(x: number, y: number): number {
  return Math.hypot(x, y);
}

export function VectorSimilarityLab() {
  const [vx, setVx] = useState(6);
  const [vy, setVy] = useState(8);
  const [normalized, setNormalized] = useState(false);
  const [liveMessage, setLiveMessage] = useState(
    "Showing preset a (6, 8) in raw mode.",
  );

  const vLenRaw = vectorLength(vx, vy);
  const isZero = vLenRaw === 0;
  const crossRaw = Q_RAW.x * vy - Q_RAW.y * vx;
  const dotRaw = Q_RAW.x * vx + Q_RAW.y * vy;
  const isExactSameDir = !isZero && crossRaw === 0 && dotRaw > 0;
  const isExactOppositeDir = !isZero && crossRaw === 0 && dotRaw < 0;
  const isExactPerp = !isZero && dotRaw === 0;

  const activeQ = normalized ? Q_NORM : Q_RAW;
  const activeV =
    normalized && !isZero
      ? { x: vx / vLenRaw, y: vy / vLenRaw }
      : { x: vx, y: vy };

  const qLen = vectorLength(activeQ.x, activeQ.y);
  const vLen = vectorLength(activeV.x, activeV.y);
  const dot = activeQ.x * activeV.x + activeQ.y * activeV.y;
  const dist = Math.hypot(activeQ.x - activeV.x, activeQ.y - activeV.y);

  const cos = isZero ? null : Math.max(-1, Math.min(1, dot / (qLen * vLen)));
  const angleDeg = cos === null ? null : (Math.acos(cos) * 180) / Math.PI;

  const isExactCollinear = isExactSameDir || isExactOppositeDir;
  const cosDisplay =
    cos === null ? "Undefined" : formatUnitScore(cos, isExactCollinear);
  const dotDisplay =
    normalized && !isZero ? formatUnitScore(dot, isExactCollinear) : fmt(dot);
  const distDisplay =
    normalized && !isZero
      ? formatUnitDistance(dist, isExactCollinear)
      : fmt(dist);

  const activePreset = PRESETS.find((p) => p.x === vx && p.y === vy) ?? null;

  // SVG plot geometry: 300x300 viewBox, center at (150, 150)
  const extent = normalized ? 1.4 : 11;
  const scale = 125 / extent;
  const toSvgX = (x: number) => 150 + x * scale;
  const toSvgY = (y: number) => 150 - y * scale;

  const qSvg = { x: toSvgX(activeQ.x), y: toSvgY(activeQ.y) };
  const vSvg = { x: toSvgX(activeV.x), y: toSvgY(activeV.y) };

  // Build angle arc between q and v when v is non-zero and angle > 0.5 deg
  let arcPath: string | null = null;
  if (!isZero && angleDeg !== null && angleDeg > 0.5) {
    const r = normalized ? 34 : 26;
    const a1 = Math.atan2(-activeQ.y, activeQ.x);
    const a2 = Math.atan2(-activeV.y, activeV.x);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    const startX = 150 + r * Math.cos(a1);
    const startY = 150 + r * Math.sin(a1);
    const endX = 150 + r * Math.cos(a1 + diff);
    const endY = 150 + r * Math.sin(a1 + diff);
    const sweep = diff >= 0 ? 1 : 0;
    arcPath = `M ${startX.toFixed(1)} ${startY.toFixed(1)} A ${r} ${r} 0 0 ${sweep} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
  }

  let interpretation = "";
  if (isZero) {
    interpretation = normalized
      ? "Normalization is unavailable for (0, 0) because its length is 0. Cosine similarity and angle are undefined; q̂ sits at (0.60, 0.80) at distance 1.00 from the origin."
      : "The zero vector (0, 0) has length 0 and no direction, so cosine similarity and angle are undefined. Its dot product with q is 0 and its Euclidean distance from q is 5.00.";
  } else if (normalized) {
    const eqSign = isExactCollinear ? "=" : "≈";
    interpretation = `Both vectors now have length 1.00. Dot product (${dotDisplay}) equals cosine similarity (${cosDisplay}), and Euclidean distance is √(2 − 2 cos θ) ${eqSign} ${distDisplay}.`;
  } else if (activePreset) {
    interpretation = activePreset.summary;
  } else if (isExactSameDir) {
    interpretation = `Exact same direction as q (0°, cosine 1.00), with length ${fmt(vLen)} and tip-to-tip distance ${fmt(dist)}.`;
  } else if (isExactOppositeDir) {
    interpretation = `Exact opposite direction from q (180°, cosine -1.00): dot product is negative (${fmt(dot)}) and becomes more negative if you scale v up.`;
  } else if (isExactPerp) {
    interpretation = `Perpendicular to q (90°): dot product and cosine similarity are both 0.`;
  } else if (cos !== null && cos > 0.995) {
    interpretation = `Nearly the same direction as q (angle ${angleDeg?.toFixed(1)}°, cosine ${cosDisplay}), with length ${fmt(vLen)} and tip-to-tip distance ${fmt(dist)}.`;
  } else if (cos !== null && Math.abs(cos) < 0.01) {
    interpretation = `Nearly perpendicular to q (angle ${angleDeg?.toFixed(1)}°): dot product and cosine are close to 0.`;
  } else if (cos !== null && cos > 0) {
    interpretation = `Angle below 90° (${angleDeg?.toFixed(1)}°): dot product is positive (${fmt(dot)}) and grows if you scale v up along this direction.`;
  } else {
    interpretation = `Angle above 90° (${angleDeg?.toFixed(1)}°): dot product is negative (${fmt(dot)}) and becomes more negative if you scale v up along this direction.`;
  }

  const gridTicks = normalized ? [-1, 1] : [-10, -5, 5, 10];

  const handlePreset = (preset: Preset) => {
    setVx(preset.x);
    setVy(preset.y);
    setLiveMessage(
      `Selected preset ${preset.label}${normalized ? " (normalized mode)" : ""}.`,
    );
  };

  const handleToggleNormalize = () => {
    setNormalized((prev) => {
      const next = !prev;
      setLiveMessage(
        next
          ? isZero
            ? "Normalized mode on. Normalization unavailable for (0, 0)."
            : "Normalized mode on: both vectors scaled to unit length 1."
          : "Normalized mode off: showing raw coordinates.",
      );
      return next;
    });
  };

  const handleReset = () => {
    setVx(6);
    setVy(8);
    setNormalized(false);
    setLiveMessage("Lab reset to preset a (6, 8) in raw mode.");
  };

  const modeBadge = normalized
    ? isZero
      ? "Normalized mode (only ‖q̂‖ = 1)"
      : "Unit length (‖q̂‖ = ‖v̂‖ = 1)"
    : "Raw coordinates";

  return (
    <div className="lab" data-testid="vector-similarity-lab">
      <div className="lab-head">
        <span>Interactive lab · 2D Vector Similarity</span>
        <span className={styles.mono} data-testid="lab-mode-badge">
          {modeBadge}
        </span>
      </div>
      <div className="lab-body">
        <div className={styles.labGrid}>
          <div className={styles.plotCard}>
            <svg
              viewBox="0 0 300 300"
              className={styles.plotSvg}
              role="img"
              aria-label={`2D coordinate plot showing reference vector q at (${fmt(activeQ.x)}, ${fmt(activeQ.y)}) and comparison vector v at (${fmt(activeV.x)}, ${fmt(activeV.y)})`}
              data-testid="vector-plot-svg"
            >
              <defs>
                <marker
                  id="arrow-q"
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
                  id="arrow-v"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--vec-v, #0f766e)" />
                </marker>
              </defs>

              {/* Grid lines */}
              {gridTicks.map((t) => (
                <g key={t}>
                  <line
                    x1={toSvgX(t)}
                    y1={20}
                    x2={toSvgX(t)}
                    y2={280}
                    stroke="var(--line)"
                    strokeWidth="1"
                    opacity="0.6"
                  />
                  <line
                    x1={20}
                    y1={toSvgY(t)}
                    x2={280}
                    y2={toSvgY(t)}
                    stroke="var(--line)"
                    strokeWidth="1"
                    opacity="0.6"
                  />
                </g>
              ))}

              {/* Axes */}
              <line
                x1="20"
                y1="150"
                x2="280"
                y2="150"
                stroke="var(--muted)"
                strokeWidth="1.2"
              />
              <line
                x1="150"
                y1="20"
                x2="150"
                y2="280"
                stroke="var(--muted)"
                strokeWidth="1.2"
              />

              {/* Axis labels */}
              <text
                x="278"
                y="144"
                textAnchor="end"
                fontSize="10"
                fill="var(--muted)"
              >
                Sci-Fi ({normalized ? "+1" : "+10"})
              </text>
              <text
                x="156"
                y="28"
                textAnchor="start"
                fontSize="10"
                fill="var(--muted)"
              >
                Comedy ({normalized ? "+1" : "+10"})
              </text>

              {/* Unit circle when normalized */}
              {normalized && (
                <circle
                  cx="150"
                  cy="150"
                  r={1 * scale}
                  fill="none"
                  stroke="var(--muted)"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  opacity="0.7"
                  data-testid="unit-circle"
                />
              )}

              {/* Angle arc */}
              {arcPath && (
                <path
                  d={arcPath}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.5"
                  opacity="0.7"
                  data-testid="angle-arc"
                />
              )}

              {/* Vector v */}
              {!isZero ? (
                <line
                  x1="150"
                  y1="150"
                  x2={vSvg.x}
                  y2={vSvg.y}
                  stroke="var(--vec-v, #0f766e)"
                  strokeWidth="3"
                  markerEnd="url(#arrow-v)"
                />
              ) : (
                <circle cx="150" cy="150" r="5" fill="var(--vec-v, #0f766e)" />
              )}

              {/* Vector q */}
              <line
                x1="150"
                y1="150"
                x2={qSvg.x}
                y2={qSvg.y}
                stroke="var(--accent)"
                strokeWidth="3"
                markerEnd="url(#arrow-q)"
              />

              {/* Euclidean distance dashed segment drawn on top so it stays visible even when collinear or at (0, 0) */}
              {dist > 1e-6 && (
                <line
                  x1={qSvg.x}
                  y1={qSvg.y}
                  x2={vSvg.x}
                  y2={vSvg.y}
                  stroke="var(--ink)"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  data-testid="distance-segment"
                />
              )}

              {/* Tip labels */}
              <text
                x={qSvg.x - 6}
                y={qSvg.y - 10}
                fontSize="11"
                fontWeight="700"
                fill="var(--accent)"
              >
                {normalized ? "q̂" : "q"}
              </text>
              <text
                x={vSvg.x + 8}
                y={vSvg.y + 14}
                fontSize="11"
                fontWeight="700"
                fill="var(--vec-v, #0f766e)"
              >
                {normalized && !isZero ? "v̂" : "v"}
              </text>
            </svg>
            <div className={styles.plotLegend}>
              <span className={styles.legendItem}>
                <span className={styles.swatchQ} aria-hidden="true" />
                {normalized ? "q̂ = (0.60, 0.80)" : "q = (3, 4)"}
              </span>
              <span className={styles.legendItem}>
                <span className={styles.swatchV} aria-hidden="true" />
                {normalized && !isZero
                  ? `v̂ = (${fmt(activeV.x)}, ${fmt(activeV.y)})`
                  : `v = (${vx}, ${vy})`}
              </span>
              <span className={styles.legendItem}>
                <span className={styles.swatchDist} aria-hidden="true" />
                Distance {distDisplay}
              </span>
            </div>
          </div>

          <div className={styles.controlsCol}>
            <div>
              <span
                id="math01-preset-label"
                className={styles.controlGroupLabel}
              >
                1. Choose a preset for v
              </span>
              <div
                className={styles.presetRow}
                role="group"
                aria-labelledby="math01-preset-label"
              >
                {PRESETS.map((preset) => {
                  const isActive = preset.x === vx && preset.y === vy;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={styles.presetBtn}
                      aria-pressed={isActive}
                      onClick={() => handlePreset(preset)}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles.sliderGrid}>
              <span className={styles.controlGroupLabel}>
                2. Or adjust v coordinates (−10 to +10)
              </span>
              <div>
                <label className={styles.sliderLabel} htmlFor="math01-vx">
                  <span>Sci-Fi coordinate (vₓ)</span>
                  <strong className={styles.mono}>{vx}</strong>
                </label>
                <input
                  id="math01-vx"
                  type="range"
                  min={-10}
                  max={10}
                  step={1}
                  value={vx}
                  onChange={(e) => setVx(Number(e.target.value))}
                  className={styles.slider}
                />
              </div>
              <div>
                <label className={styles.sliderLabel} htmlFor="math01-vy">
                  <span>Comedy coordinate (vᵧ)</span>
                  <strong className={styles.mono}>{vy}</strong>
                </label>
                <input
                  id="math01-vy"
                  type="range"
                  min={-10}
                  max={10}
                  step={1}
                  value={vy}
                  onChange={(e) => setVy(Number(e.target.value))}
                  className={styles.slider}
                />
              </div>
            </div>

            <div className={styles.modeRow}>
              <button
                type="button"
                className={styles.toggleBtn}
                aria-pressed={normalized}
                onClick={handleToggleNormalize}
              >
                Normalize to unit length
              </button>
              <button type="button" onClick={handleReset}>
                Reset
              </button>
            </div>

            {isZero && normalized && (
              <div className={styles.zeroNotice} data-testid="zero-norm-notice">
                Normalization unavailable for (0, 0) because its length is 0.
                Showing q̂ = (0.60, 0.80) against unnormalized v = (0, 0).
              </div>
            )}
          </div>
        </div>

        <div className={styles.metricsGrid} data-testid="metrics-grid">
          <div className={styles.metricCard} data-testid="metric-dot">
            <div className={styles.metricName}>Dot product</div>
            <div className={styles.metricValue} data-testid="metric-dot-value">
              {dotDisplay}
            </div>
            <div className={styles.metricDetail}>
              {normalized && !isZero
                ? `${dotRaw} / (5 × √${vx * vx + vy * vy})`
                : `${fmt(activeQ.x)}×${fmt(activeV.x)} + ${fmt(activeQ.y)}×${fmt(activeV.y)}`}
            </div>
          </div>

          <div className={styles.metricCard} data-testid="metric-cosine">
            <div className={styles.metricName}>Cosine similarity</div>
            <div
              className={styles.metricValue}
              data-testid="metric-cosine-value"
            >
              {cosDisplay}
            </div>
            <div className={styles.metricDetail}>
              {cos === null
                ? "Length of (0, 0) is 0"
                : `Angle ≈ ${angleDeg?.toFixed(1)}° · ‖v‖ = ${fmt(vLen)}`}
            </div>
          </div>

          <div className={styles.metricCard} data-testid="metric-distance">
            <div className={styles.metricName}>Euclidean distance</div>
            <div
              className={styles.metricValue}
              data-testid="metric-distance-value"
            >
              {distDisplay}
            </div>
            <div className={styles.metricDetail}>
              Straight-line gap between tips
            </div>
          </div>
        </div>

        <div className={styles.interpretation} data-testid="lab-interpretation">
          {interpretation}
        </div>

        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="visually-hidden"
          data-testid="lab-live-status"
        >
          {liveMessage}
        </div>

        <p className={styles.disclosure}>
          Illustrative 2D teaching vectors on a −10 to +10 grid. Displayed
          decimals are rounded; exact unrounded values determine rankings. Real
          AI embeddings typically have hundreds or thousands of learned
          dimensions.
        </p>
      </div>
    </div>
  );
}
