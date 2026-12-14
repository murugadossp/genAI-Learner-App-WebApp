"use client";

import { useMemo, useState } from "react";
import styles from "./lesson.module.css";

type LabMode = "discrete" | "continuous";

const DESKS = ["Delivery", "Returns", "Billing", "Account"] as const;

interface DiscretePreset {
  id: string;
  label: string;
  /** Integer percentage points summing to 100. */
  shares: [number, number, number, number];
}

const DISCRETE_PRESETS: DiscretePreset[] = [
  {
    id: "clear",
    label: "Clear message",
    shares: [70, 15, 10, 5],
  },
  {
    id: "ambiguous",
    label: "Ambiguous message",
    shares: [35, 15, 40, 10],
  },
  {
    id: "even",
    label: "Even split",
    shares: [25, 25, 25, 25],
  },
];

interface ContinuousPreset {
  id: string;
  label: string;
  mean: number;
  sd: number;
}

const CONTINUOUS_PRESETS: ContinuousPreset[] = [
  { id: "express", label: "Express (mean 30, SD 3)", mean: 30, sd: 3 },
  { id: "standard", label: "Standard (mean 30, SD 10)", mean: 30, sd: 10 },
  { id: "peak", label: "Peak hour (mean 40, SD 6)", mean: 40, sd: 6 },
];

interface TimeRange {
  id: string;
  label: string;
  low: number;
  high: number;
}

const TIME_RANGES: TimeRange[] = [
  { id: "27-33", label: "27–33 min", low: 27, high: 33 },
  { id: "25-35", label: "25–35 min", low: 25, high: 35 },
  { id: "20-40", label: "20–40 min", low: 20, high: 40 },
  { id: "30-30", label: "30–30 min (exact point)", low: 30, high: 30 },
];

/** Abramowitz & Stegun 7.1.26 error function approximation (max error ~1.5e-7). */
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const poly =
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) *
      t +
      0.254829592) *
    t;
  return sign * (1 - poly * Math.exp(-a * a));
}

function normalPdf(x: number, mean: number, sd: number): number {
  const z = (x - mean) / sd;
  return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
}

function normalCdf(x: number, mean: number, sd: number): number {
  return 0.5 * (1 + erf((x - mean) / (sd * Math.sqrt(2))));
}

function formatProb(pct: number): string {
  return (pct / 100).toFixed(2);
}

/**
 * Shift up to 10 percentage points into `targetIdx`, taking proportionally
 * from all other desks using largest-remainder rounding so the 4 integers
 * stay in [0, 100] and always sum to 100.
 */
function boostDesk(
  current: [number, number, number, number],
  targetIdx: number,
): [number, number, number, number] {
  const otherTotal = 100 - current[targetIdx];
  const gain = Math.min(10, otherTotal);
  if (gain <= 0) return current;

  const exactDrops = current.map((val, idx) =>
    idx === targetIdx ? 0 : (gain * val) / otherTotal,
  );
  const floorDrops = exactDrops.map((d) => Math.floor(d));
  let remainder = gain - floorDrops.reduce((acc, v) => acc + v, 0);

  const order = current
    .map((_, idx) => idx)
    .filter((idx) => idx !== targetIdx && current[idx] > floorDrops[idx])
    .sort((a, b) => {
      const diff =
        exactDrops[b] - floorDrops[b] - (exactDrops[a] - floorDrops[a]);
      return diff !== 0 ? diff : current[b] - current[a];
    });

  for (const idx of order) {
    if (remainder <= 0) break;
    floorDrops[idx] += 1;
    remainder -= 1;
  }

  return current.map((val, idx) =>
    idx === targetIdx ? val + gain : val - floorDrops[idx],
  ) as [number, number, number, number];
}

export function DistributionLab() {
  const [mode, setMode] = useState<LabMode>("discrete");
  const [discretePresetId, setDiscretePresetId] = useState<string>("clear");
  const [shares, setShares] = useState<[number, number, number, number]>(
    DISCRETE_PRESETS[0].shares,
  );
  const [continuousPresetId, setContinuousPresetId] =
    useState<string>("express");
  const [rangeId, setRangeId] = useState<string>("25-35");

  const activeContinuous =
    CONTINUOUS_PRESETS.find((p) => p.id === continuousPresetId) ??
    CONTINUOUS_PRESETS[0];
  const activeRange =
    TIME_RANGES.find((r) => r.id === rangeId) ?? TIME_RANGES[1];

  const totalPct = shares.reduce((acc, v) => acc + v, 0);
  const maxPct = Math.max(...shares);
  const topDesks = DESKS.filter((_, i) => shares[i] === maxPct);
  const otherCombined = 100 - maxPct;

  const intervalProb = useMemo(() => {
    if (activeRange.low === activeRange.high) return 0;
    return Math.max(
      0,
      normalCdf(activeRange.high, activeContinuous.mean, activeContinuous.sd) -
        normalCdf(activeRange.low, activeContinuous.mean, activeContinuous.sd),
    );
  }, [
    activeContinuous.mean,
    activeContinuous.sd,
    activeRange.high,
    activeRange.low,
  ]);

  const peakDensity = normalPdf(
    activeContinuous.mean,
    activeContinuous.mean,
    activeContinuous.sd,
  );

  // SVG geometry for Normal curve over [0, 60] minutes
  const svgPaths = useMemo(() => {
    const width = 480;
    const height = 180;
    const padX = 24;
    const padTop = 18;
    const baseY = 148;
    const plotW = width - padX * 2;
    const plotH = baseY - padTop;
    const xMin = 0;
    const xMax = 60;
    // Fixed y scale calibrated to Express peak (~0.133) so SD 3 vs SD 10 heights compare directly
    const yMax = 0.145;

    const toX = (x: number) => padX + ((x - xMin) / (xMax - xMin)) * plotW;
    const toY = (y: number) => baseY - (y / yMax) * plotH;

    const steps = 120;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const y = normalPdf(x, activeContinuous.mean, activeContinuous.sd);
      pts.push(
        `${i === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`,
      );
    }
    const curvePath = pts.join(" ");

    let shadePath = "";
    if (activeRange.high > activeRange.low) {
      const shadePts: string[] = [
        `M${toX(activeRange.low).toFixed(1)},${baseY}`,
      ];
      const shadeSteps = 40;
      for (let i = 0; i <= shadeSteps; i++) {
        const x =
          activeRange.low +
          (i / shadeSteps) * (activeRange.high - activeRange.low);
        const y = normalPdf(x, activeContinuous.mean, activeContinuous.sd);
        shadePts.push(`L${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
      }
      shadePts.push(`L${toX(activeRange.high).toFixed(1)},${baseY} Z`);
      shadePath = shadePts.join(" ");
    }

    return {
      width,
      height,
      baseY,
      padTop,
      curvePath,
      shadePath,
      meanX: toX(activeContinuous.mean),
      pointX: toX(activeRange.low),
      ticks: [0, 15, 30, 45, 60].map((m) => ({ m, x: toX(m) })),
    };
  }, [
    activeContinuous.mean,
    activeContinuous.sd,
    activeRange.high,
    activeRange.low,
  ]);

  function handleReset() {
    setMode("discrete");
    setDiscretePresetId("clear");
    setShares(DISCRETE_PRESETS[0].shares);
    setContinuousPresetId("express");
    setRangeId("25-35");
  }

  return (
    <div className={styles.lab} data-testid="distribution-lab">
      <div className={styles.labHeader}>
        <div
          className={styles.modeTabs}
          role="group"
          aria-label="Distribution mode"
        >
          <button
            type="button"
            className={styles.tabBtn}
            aria-pressed={mode === "discrete"}
            onClick={() => setMode("discrete")}
          >
            1. Discrete: support desks
          </button>
          <button
            type="button"
            className={styles.tabBtn}
            aria-pressed={mode === "continuous"}
            onClick={() => setMode("continuous")}
          >
            2. Continuous: delivery time
          </button>
        </div>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          Reset lab
        </button>
      </div>

      {mode === "discrete" ? (
        <div data-testid="discrete-panel">
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Choose a message preset</span>
            <div className={styles.presetRow}>
              {DISCRETE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={styles.presetBtn}
                  aria-pressed={discretePresetId === preset.id}
                  onClick={() => {
                    setDiscretePresetId(preset.id);
                    setShares(preset.shares);
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={styles.barsPanel}
            aria-label="Discrete support desk probability bars"
          >
            {DESKS.map((desk, idx) => {
              const pct = shares[idx];
              return (
                <div key={desk} className={styles.barRow}>
                  <span className={styles.barName}>{desk}</span>
                  <div className={styles.barTrack} aria-hidden="true">
                    <div
                      className={styles.barFill}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className={styles.barValue}>{formatProb(pct)}</span>
                  <button
                    type="button"
                    className={styles.boostBtn}
                    disabled={pct >= 100}
                    aria-label={`Boost ${desk} by up to 0.10`}
                    onClick={() => {
                      setDiscretePresetId("custom");
                      setShares((prev) => boostDesk(prev, idx));
                    }}
                  >
                    +0.10
                  </button>
                </div>
              );
            })}
          </div>

          <div
            className={styles.metricsGrid}
            aria-live="polite"
            data-testid="discrete-summary"
          >
            <div className={styles.metricCard}>
              <span className={styles.metricLabel}>Sum of all 4 desks</span>
              <span className={styles.metricValue}>{formatProb(totalPct)}</span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricLabel}>Top-desk share</span>
              <span className={styles.metricValue}>
                {maxPct}% (
                {topDesks.length === 1
                  ? topDesks[0]
                  : `tied: ${topDesks.length} desks`}
                )
              </span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricLabel}>Other desks combined</span>
              <span className={styles.metricValue}>{otherCombined}%</span>
            </div>
          </div>

          <p className={styles.labNote}>
            Clicking <strong>+0.10</strong> moves up to 10 percentage points
            approximately proportionally from the other desks (rounded to whole
            percentage points so the total stays 1.00). Notice that top-desk
            share alone does not tell you how the remaining {otherCombined}% is
            divided among the other desks.
          </p>
        </div>
      ) : (
        <div data-testid="continuous-panel">
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Choose a courier curve</span>
            <div className={styles.presetRow}>
              {CONTINUOUS_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={styles.presetBtn}
                  aria-pressed={continuousPresetId === preset.id}
                  onClick={() => setContinuousPresetId(preset.id)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>
              Shade a delivery-time window
            </span>
            <div className={styles.presetRow}>
              {TIME_RANGES.map((range) => (
                <button
                  key={range.id}
                  type="button"
                  className={styles.presetBtn}
                  aria-pressed={rangeId === range.id}
                  onClick={() => setRangeId(range.id)}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.curveWrap}>
            <svg
              className={styles.curveSvg}
              viewBox={`0 0 ${svgPaths.width} ${svgPaths.height}`}
              role="img"
              aria-label={`Normal density curve for ${activeContinuous.label} with ${activeRange.label} shaded, giving ${(intervalProb * 100).toFixed(1)} percent probability`}
            >
              {/* Baseline */}
              <line
                x1="24"
                y1={svgPaths.baseY}
                x2={svgPaths.width - 24}
                y2={svgPaths.baseY}
                stroke="var(--line)"
                strokeWidth="1.5"
              />
              {/* Mean vertical dashed line */}
              <line
                x1={svgPaths.meanX}
                y1={svgPaths.padTop}
                x2={svgPaths.meanX}
                y2={svgPaths.baseY}
                stroke="var(--muted)"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              {/* Shaded area or exact-point hairline */}
              {svgPaths.shadePath ? (
                <path
                  d={svgPaths.shadePath}
                  fill="var(--accent)"
                  fillOpacity="0.28"
                />
              ) : (
                <line
                  x1={svgPaths.pointX}
                  y1={svgPaths.padTop}
                  x2={svgPaths.pointX}
                  y2={svgPaths.baseY}
                  stroke="var(--accent)"
                  strokeWidth="2"
                />
              )}
              {/* Density curve */}
              <path
                d={svgPaths.curvePath}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.5"
              />
              {/* Axis ticks */}
              {svgPaths.ticks.map((tick) => (
                <text
                  key={tick.m}
                  x={tick.x}
                  y={svgPaths.baseY + 20}
                  textAnchor="middle"
                  fontSize="12"
                  fill="var(--muted)"
                >
                  {tick.m} min
                </text>
              ))}
            </svg>
          </div>

          <div
            className={styles.metricsGrid}
            aria-live="polite"
            data-testid="continuous-summary"
          >
            <div className={styles.metricCard}>
              <span className={styles.metricLabel}>
                Shaded area ({activeRange.label})
              </span>
              <span className={styles.metricValue}>
                {(intervalProb * 100).toFixed(1)}%
              </span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricLabel}>Total area under curve</span>
              <span className={styles.metricValue}>1.00 (100%)</span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricLabel}>Peak density at mean</span>
              <span className={styles.metricValue}>
                {peakDensity.toFixed(3)} / min
              </span>
            </div>
          </div>

          <p className={styles.labNote}>
            The y-axis shows probability <strong>density</strong> (per minute),
            not probability itself. Probability comes from the shaded{" "}
            <strong>area</strong>—so a single exact point like 30–30 min has
            zero width and 0.0% area.
          </p>
        </div>
      )}
    </div>
  );
}
