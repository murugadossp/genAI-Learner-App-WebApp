"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

const TOKENS = ["mat", "bed", "roof", "moon"] as const;

type TruePresetId = "skewed" | "uniform" | "onehot";
type ModelMode = "match" | "flat" | "moon" | "custom";

interface TruePreset {
  id: TruePresetId;
  label: string;
  shortLabel: string;
  symbol: string;
  probs: readonly [number, number, number, number];
  matchWeights: readonly [number, number, number, number];
}

const TRUE_PRESETS: readonly TruePreset[] = [
  {
    id: "skewed",
    label: "Skewed P (1.75 bits)",
    shortLabel: "Skewed P",
    symbol: "P",
    probs: [0.5, 0.25, 0.125, 0.125],
    matchWeights: [98, 48, 23, 23],
  },
  {
    id: "uniform",
    label: "Uniform P (2.00 bits)",
    shortLabel: "Uniform P",
    symbol: "P",
    probs: [0.25, 0.25, 0.25, 0.25],
    matchWeights: [25, 25, 25, 25],
  },
  {
    id: "onehot",
    label: 'One-hot target y: "mat" (0.00 bits)',
    shortLabel: 'One-hot target y ("mat")',
    symbol: "y",
    probs: [1, 0, 0, 0],
    matchWeights: [100, 0, 0, 0],
  },
] as const;

const FLAT_PROBS: readonly [number, number, number, number] = [
  0.25, 0.25, 0.25, 0.25,
];
const FLAT_WEIGHTS: readonly [number, number, number, number] = [
  25, 25, 25, 25,
];

const MOON_PROBS: readonly [number, number, number, number] = [
  0.125, 0.125, 0.25, 0.5,
];
const MOON_WEIGHTS: readonly [number, number, number, number] = [
  23, 23, 48, 98,
];

function normalizeWeights(weights: readonly [number, number, number, number]): {
  probs: [number, number, number, number];
  usedZeroFallback: boolean;
} {
  const total = weights[0] + weights[1] + weights[2] + weights[3];
  if (total <= 0) {
    return { probs: [0.25, 0.25, 0.25, 0.25], usedZeroFallback: true };
  }
  return {
    probs: [
      0.01 + 0.96 * (weights[0] / total),
      0.01 + 0.96 * (weights[1] / total),
      0.01 + 0.96 * (weights[2] / total),
      0.01 + 0.96 * (weights[3] / total),
    ],
    usedZeroFallback: false,
  };
}

function computeEntropy(probs: readonly number[]): number {
  let sum = 0;
  for (const p of probs) {
    if (p <= 0) continue;
    sum += -p * Math.log2(p);
  }
  return sum;
}

function computeCrossEntropy(
  pProbs: readonly number[],
  qProbs: readonly number[],
): number {
  let sum = 0;
  for (let i = 0; i < pProbs.length; i++) {
    const p = pProbs[i];
    if (p <= 0) continue; // Skip zero-weight terms before multiplying (avoids 0 * Infinity -> NaN)
    const q = qProbs[i];
    if (q <= 0) return Number.POSITIVE_INFINITY;
    sum += -p * Math.log2(q);
  }
  return sum;
}

function formatBits(value: number): string {
  if (!Number.isFinite(value)) return "∞";
  const cleaned = Math.abs(value) < 1e-12 ? 0 : value;
  const rounded3 = Number(cleaned.toFixed(3));
  if (Math.abs(rounded3 * 100 - Math.round(rounded3 * 100)) < 1e-6) {
    return cleaned.toFixed(2);
  }
  return cleaned.toFixed(3);
}

function formatBitsWithUnit(value: number): string {
  const num = formatBits(value);
  return num === "1.00" ? `${num} bit` : `${num} bits`;
}

function formatPct(p: number): string {
  const pct = p * 100;
  return Number.isInteger(Number(pct.toFixed(1)))
    ? `${pct.toFixed(0)}%`
    : `${pct.toFixed(1)}%`;
}

export function EntropyLab() {
  const [trueId, setTrueId] = useState<TruePresetId>("skewed");
  const [modelMode, setModelMode] = useState<ModelMode>("flat");
  const [weights, setWeights] = useState<[number, number, number, number]>([
    ...FLAT_WEIGHTS,
  ]);
  const [announcement, setAnnouncement] = useState("");

  const activeTrue =
    TRUE_PRESETS.find((preset) => preset.id === trueId) ?? TRUE_PRESETS[0];

  const customNormalized = normalizeWeights(weights);
  const nonzeroWeights = weights.filter((w) => w > 0).length;
  const qProbs: readonly [number, number, number, number] =
    modelMode === "match"
      ? activeTrue.probs
      : modelMode === "flat"
        ? FLAT_PROBS
        : modelMode === "moon"
          ? MOON_PROBS
          : customNormalized.probs;

  const entropy = computeEntropy(activeTrue.probs);
  const crossEntropy = computeCrossEntropy(activeTrue.probs, qProbs);
  const extraBits = Number.isFinite(crossEntropy)
    ? Math.max(0, crossEntropy - entropy)
    : Number.POSITIVE_INFINITY;

  const barMax = Math.max(crossEntropy, 2.625, 0.01);
  const entropyBarPct = Number.isFinite(crossEntropy)
    ? Math.min(100, (entropy / barMax) * 100)
    : 50;
  const extraBarPct = Number.isFinite(extraBits)
    ? Math.min(100 - entropyBarPct, (extraBits / barMax) * 100)
    : 50;

  function buildSummary(
    preset: TruePreset,
    nextQ: readonly [number, number, number, number],
  ): string {
    const h = computeEntropy(preset.probs);
    const ce = computeCrossEntropy(preset.probs, nextQ);
    const ex = Number.isFinite(ce)
      ? Math.max(0, ce - h)
      : Number.POSITIVE_INFINITY;
    return `${preset.shortLabel}: True entropy ${formatBitsWithUnit(h)}, cross-entropy ${formatBitsWithUnit(ce)}, extra mismatch ${formatBitsWithUnit(ex)}.`;
  }

  function selectTrue(id: TruePresetId) {
    const next = TRUE_PRESETS.find((preset) => preset.id === id);
    if (!next) return;
    setTrueId(id);
    const nextQ = modelMode === "match" ? next.probs : qProbs;
    if (modelMode === "match") {
      setWeights([...next.matchWeights]);
    }
    setAnnouncement(buildSummary(next, nextQ));
  }

  function selectModelPreset(mode: Exclude<ModelMode, "custom">) {
    setModelMode(mode);
    let nextQ: readonly [number, number, number, number];
    if (mode === "match") {
      setWeights([...activeTrue.matchWeights]);
      nextQ = activeTrue.probs;
    } else if (mode === "flat") {
      setWeights([...FLAT_WEIGHTS]);
      nextQ = FLAT_PROBS;
    } else {
      setWeights([...MOON_WEIGHTS]);
      nextQ = MOON_PROBS;
    }
    setAnnouncement(buildSummary(activeTrue, nextQ));
  }

  function updateWeight(index: number, rawValue: number) {
    const next: [number, number, number, number] = [...weights];
    next[index] = rawValue;
    setWeights(next);
    setModelMode("custom");
  }

  function commitSliderAnnouncement() {
    if (modelMode !== "custom") return;
    setAnnouncement(buildSummary(activeTrue, customNormalized.probs));
  }

  function resetLab() {
    setTrueId("skewed");
    setModelMode("flat");
    setWeights([...FLAT_WEIGHTS]);
    setAnnouncement(buildSummary(TRUE_PRESETS[0], FLAT_PROBS));
  }

  const targetSym = activeTrue.symbol;

  return (
    <div
      className={styles.labCard}
      role="region"
      aria-label="Surprise and Cross-Entropy Lab"
    >
      <div className={styles.labHeader}>
        <h3 className={styles.labTitle}>
          Prompt: &ldquo;The cat sat on the ___&rdquo;
        </h3>
        <button type="button" onClick={resetLab}>
          Reset
        </button>
      </div>

      <div className={styles.controlGroup}>
        <span className={styles.controlLabel}>
          1. Choose reality ({targetSym})
        </span>
        <div className={styles.btnRow}>
          {TRUE_PRESETS.map((preset) => {
            const active = trueId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                className={`${styles.presetBtn} ${active ? styles.presetBtnActive : ""}`}
                onClick={() => selectTrue(preset.id)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.controlGroup}>
        <span className={styles.controlLabel}>
          2. Choose a model prediction (Q) preset or drag the sliders
        </span>
        <div className={styles.btnRow}>
          <button
            type="button"
            aria-pressed={modelMode === "match"}
            className={`${styles.presetBtn} ${modelMode === "match" ? styles.presetBtnActive : ""}`}
            onClick={() => selectModelPreset("match")}
          >
            Match {targetSym}
          </button>
          <button
            type="button"
            aria-pressed={modelMode === "flat"}
            className={`${styles.presetBtn} ${modelMode === "flat" ? styles.presetBtnActive : ""}`}
            onClick={() => selectModelPreset("flat")}
          >
            Flat guess (25% each)
          </button>
          <button
            type="button"
            aria-pressed={modelMode === "moon"}
            className={`${styles.presetBtn} ${modelMode === "moon" ? styles.presetBtnActive : ""}`}
            onClick={() => selectModelPreset("moon")}
          >
            Favors moon
          </button>
        </div>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.metricCard}>
          <span className={styles.metricLabel}>
            True entropy H({targetSym})
          </span>
          <span className={styles.metricValue} data-testid="entropy-value">
            {formatBitsWithUnit(entropy)}
          </span>
          <span className={styles.metricSub}>
            Intrinsic uncertainty of {targetSym}
          </span>
        </div>
        <div className={styles.metricCard}>
          <span className={styles.metricLabel}>
            Cross-entropy H({targetSym}, Q)
          </span>
          <span
            className={styles.metricValue}
            data-testid="cross-entropy-value"
          >
            {formatBitsWithUnit(crossEntropy)}
          </span>
          <span className={styles.metricSub}>
            Total average surprise under Q
          </span>
        </div>
        <div className={styles.metricCard}>
          <span className={styles.metricLabel}>Extra mismatch bits</span>
          <span className={styles.metricValue} data-testid="extra-bits-value">
            {formatBitsWithUnit(extraBits)}
          </span>
          <span className={styles.metricSub}>
            H({targetSym}, Q) − H({targetSym})
          </span>
        </div>
      </div>

      <div className={styles.stackWrap} aria-hidden="true">
        <div className={styles.stackBar}>
          <div
            className={styles.stackEntropy}
            style={{ width: `${entropyBarPct}%` }}
          />
          <div
            className={styles.stackExtra}
            style={{ width: `${extraBarPct}%` }}
          />
        </div>
        <div className={styles.stackLegend}>
          <span className={styles.legendItem}>
            <span className={styles.swatchEntropy} />
            True entropy H({targetSym}): {formatBitsWithUnit(entropy)}
          </span>
          <span className={styles.legendItem}>
            <span className={styles.swatchExtra} />
            Extra mismatch: +{formatBitsWithUnit(extraBits)}
          </span>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="visually-hidden"
      >
        {announcement}
      </div>

      {modelMode === "custom" && customNormalized.usedZeroFallback && (
        <p className={styles.inlineNotice}>
          All four weights are 0, so the model defaults to a flat 25% split
          across all four words.
        </p>
      )}

      {modelMode === "custom" &&
        !customNormalized.usedZeroFallback &&
        nonzeroWeights === 1 && (
          <p className={styles.inlineNotice}>
            Only one word has a nonzero weight, so it keeps the 97% maximum
            under the 1% floor until you raise another word&apos;s weight (or
            lower this weight to 0).
          </p>
        )}

      {modelMode === "custom" && trueId === "onehot" && (
        <p className={styles.inlineNotice}>
          Custom slider mode keeps every word at least 1% (so the highest
          reachable probability is 97%). Click{" "}
          <strong>Match {targetSym}</strong> for an exact 100% / 0% match.
        </p>
      )}

      <div className={styles.sliderGrid}>
        {TOKENS.map((token, i) => (
          <div className={styles.sliderItem} key={token}>
            <div className={styles.sliderHeader}>
              <label htmlFor={`weight-${token}`}>
                Model weight for <strong>&ldquo;{token}&rdquo;</strong>
              </label>
              <span className={styles.numCell}>
                w = {weights[i]} · Q = {formatPct(qProbs[i])}
              </span>
            </div>
            <input
              id={`weight-${token}`}
              type="range"
              min={0}
              max={100}
              step={1}
              value={weights[i]}
              aria-valuetext={`weight ${weights[i]}, Q = ${formatPct(qProbs[i])}`}
              onChange={(e) => updateWeight(i, Number(e.target.value))}
              onPointerUp={commitSliderAnnouncement}
              onKeyUp={commitSliderAnnouncement}
              onBlur={commitSliderAnnouncement}
            />
          </div>
        ))}
      </div>

      <div className={styles.stackLegend} aria-hidden="true">
        <span className={styles.legendItem}>
          <span className={styles.swatchEntropy} />
          Top bar: {targetSym}(x)
        </span>
        <span className={styles.legendItem}>
          <span className={styles.swatchExtra} />
          Bottom bar: Q(x)
        </span>
      </div>

      <div className={styles.tableWrap}>
        <table
          className={styles.dataTable}
          aria-label="Per-token surprise and cross-entropy breakdown"
        >
          <thead>
            <tr>
              <th scope="col">Word</th>
              <th scope="col">{targetSym}(x)</th>
              <th scope="col">Q(x)</th>
              <th scope="col">−log₂ Q(x)</th>
              <th scope="col">Contribution</th>
            </tr>
          </thead>
          <tbody>
            {TOKENS.map((token, i) => {
              const p = activeTrue.probs[i];
              const q = qProbs[i];
              const surpriseText =
                q > 0 ? formatBitsWithUnit(-Math.log2(q)) : "∞ bits";
              const contrib =
                p <= 0
                  ? 0
                  : q <= 0
                    ? Number.POSITIVE_INFINITY
                    : -p * Math.log2(q);
              return (
                <tr key={token}>
                  <td>
                    <strong>{token}</strong>
                    <div className={styles.barTrack} aria-hidden="true">
                      <div className={styles.barRow}>
                        <span
                          className={styles.barFillP}
                          style={{ width: `${Math.max(2, p * 100)}%` }}
                        />
                      </div>
                      <div className={styles.barRow}>
                        <span
                          className={styles.barFillQ}
                          style={{ width: `${Math.max(2, q * 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className={styles.numCell}>{formatPct(p)}</td>
                  <td className={styles.numCell}>{formatPct(q)}</td>
                  <td className={styles.numCell}>{surpriseText}</td>
                  <td className={styles.numCell}>
                    {formatBitsWithUnit(contrib)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className={styles.disclosure}>
        Simulation note: Uses an illustrative 4-word toy vocabulary and base-2
        logarithms (bits). Exact presets (including Match {targetSym}) allow 0%
        probabilities; custom sliders normalize weights with a 1% floor per word
        (max 97%) so probabilities always sum to 100% and loss stays finite.
        Totals are computed from unrounded values, so displayed rounded numbers
        may differ slightly in the last decimal place.
      </p>
    </div>
  );
}
