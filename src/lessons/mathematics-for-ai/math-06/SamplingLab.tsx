"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

type SamplingMethod = "random" | "biased";
type SampleSize = 10 | 40 | 100;

interface SampleResult {
  id: number;
  quickCount: number;
  complexCount: number;
  mean: number;
}

const QUICK_MINUTES = 2;
const COMPLEX_MINUTES = 7;
const TRUE_POPULATION_MEAN = 4.0;
const WIDGET_CENTER = 2.5;
const SCALE_MIN = 2.0;
const SCALE_MAX = 7.0;
const BIN_COUNT = 20;
const BIN_WIDTH = (SCALE_MAX - SCALE_MIN) / BIN_COUNT;

function seedFor(method: SamplingMethod, size: SampleSize): number {
  const base = method === "random" ? 10631 : 20977;
  return base + size * 97;
}

function nextRandom(state: number): [number, number] {
  let t = (state + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [value, (state + 0x6d2b79f5) | 0];
}

function drawSamples(
  count: number,
  method: SamplingMethod,
  size: SampleSize,
  startSeed: number,
  startId: number,
): { drawn: SampleResult[]; nextSeed: number } {
  const pQuick = method === "random" ? 0.6 : 0.9;
  let rng = startSeed;
  const drawn: SampleResult[] = [];

  for (let s = 0; s < count; s += 1) {
    let quickCount = 0;
    for (let i = 0; i < size; i += 1) {
      let u: number;
      [u, rng] = nextRandom(rng);
      if (u < pQuick) quickCount += 1;
    }
    const complexCount = size - quickCount;
    const mean =
      (quickCount * QUICK_MINUTES + complexCount * COMPLEX_MINUTES) / size;
    drawn.push({
      id: startId + s + 1,
      quickCount,
      complexCount,
      mean,
    });
  }

  return { drawn, nextSeed: rng };
}

function toPercent(minutes: number): number {
  const clamped = Math.min(SCALE_MAX, Math.max(SCALE_MIN, minutes));
  return ((clamped - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
}

export function SamplingLab() {
  const [method, setMethod] = useState<SamplingMethod>("random");
  const [sampleSize, setSampleSize] = useState<SampleSize>(10);
  const [samples, setSamples] = useState<SampleResult[]>([]);
  const [rngSeed, setRngSeed] = useState<number>(() => seedFor("random", 10));
  const [statusMessage, setStatusMessage] = useState<string>(
    "Ready: Fair random sample with 10 draws per sample. Draw 1 or 20 samples to begin.",
  );

  function selectMethod(nextMethod: SamplingMethod) {
    if (nextMethod === method) return;
    setMethod(nextMethod);
    setSamples([]);
    setRngSeed(seedFor(nextMethod, sampleSize));
    const label =
      nextMethod === "random"
        ? "Fair random sample (60% quick, 40% complex)"
        : "Biased draw (quick-help widget: 90% quick, 10% complex)";
    setStatusMessage(
      `Switched to ${label} with ${sampleSize} draws per sample. Previous samples cleared so settings are not mixed.`,
    );
  }

  function selectSize(nextSize: SampleSize) {
    if (nextSize === sampleSize) return;
    setSampleSize(nextSize);
    setSamples([]);
    setRngSeed(seedFor(method, nextSize));
    const methodLabel =
      method === "random" ? "Fair random sample" : "Biased draw";
    setStatusMessage(
      `Switched to ${nextSize} draws per sample (${methodLabel}). Previous samples cleared so settings are not mixed.`,
    );
  }

  function handleDraw(count: number) {
    const { drawn, nextSeed } = drawSamples(
      count,
      method,
      sampleSize,
      rngSeed,
      samples.length,
    );
    const updated = [...samples, ...drawn];
    const latest = drawn[drawn.length - 1];
    const avg =
      updated.reduce((sum, item) => sum + item.mean, 0) / updated.length;
    setSamples(updated);
    setRngSeed(nextSeed);
    const gap = latest.mean - TRUE_POPULATION_MEAN;
    const gapSign = gap >= 0 ? "+" : "";
    setStatusMessage(
      `Drew ${count === 1 ? "1 sample" : `${count} samples`} of ${sampleSize} draws. Latest sample mean: ${latest.mean.toFixed(2)} min (${gapSign}${gap.toFixed(2)} min vs true 4.00 min). Average across ${updated.length} samples: ${avg.toFixed(2)} min.`,
    );
  }

  function handleReset() {
    setMethod("random");
    setSampleSize(10);
    setSamples([]);
    setRngSeed(seedFor("random", 10));
    setStatusMessage(
      "Lab reset to Fair random sample with 10 draws per sample.",
    );
  }

  const latest = samples.length > 0 ? samples[samples.length - 1] : null;
  const averageMean =
    samples.length > 0
      ? samples.reduce((sum, item) => sum + item.mean, 0) / samples.length
      : null;
  const minMean =
    samples.length > 0 ? Math.min(...samples.map((s) => s.mean)) : null;
  const maxMean =
    samples.length > 0 ? Math.max(...samples.map((s) => s.mean)) : null;

  const bins = Array.from({ length: BIN_COUNT }, (_, i) => ({
    index: i,
    start: SCALE_MIN + i * BIN_WIDTH,
    end: SCALE_MIN + (i + 1) * BIN_WIDTH,
    count: 0,
    hasLatest: false,
  }));
  samples.forEach((sample, idx) => {
    const raw = Math.floor((sample.mean - SCALE_MIN) / BIN_WIDTH);
    const binIdx = Math.min(BIN_COUNT - 1, Math.max(0, raw));
    bins[binIdx].count += 1;
    if (idx === samples.length - 1) {
      bins[binIdx].hasLatest = true;
    }
  });
  const maxBinCount = Math.max(1, ...bins.map((b) => b.count));

  return (
    <div className={styles.labCard} role="region" aria-label="Sampling Lab">
      <div className={styles.controlRow}>
        <div className={styles.controlGroup}>
          <span className={styles.controlLabel}>Sampling method</span>
          <div className={styles.buttonGroup}>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={method === "random"}
              onClick={() => selectMethod("random")}
            >
              Fair random sample
            </button>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={method === "biased"}
              onClick={() => selectMethod("biased")}
            >
              Biased draw (quick-help widget)
            </button>
          </div>
        </div>

        <div className={styles.controlGroup}>
          <span className={styles.controlLabel}>Draws per sample</span>
          <div className={styles.buttonGroup}>
            {([10, 40, 100] as const).map((size) => (
              <button
                key={size}
                type="button"
                className={styles.toggleBtn}
                aria-pressed={sampleSize === size}
                onClick={() => selectSize(size)}
              >
                {size} draws
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.actionRow}>
        <button
          type="button"
          className="button small"
          onClick={() => handleDraw(1)}
        >
          Draw 1 sample
        </button>
        <button
          type="button"
          className="button small"
          onClick={() => handleDraw(20)}
        >
          Draw 20 samples
        </button>
        <button type="button" onClick={handleReset}>
          Reset
        </button>
      </div>

      <div className={styles.plotCard}>
        <div className={styles.plotHeader}>
          <span>
            {samples.length === 0
              ? `Histogram of sample means in 0.25 min bins (${sampleSize} independent draws with replacement)`
              : `Histogram in 0.25 min bins (tallest bin: ${maxBinCount} ${maxBinCount === 1 ? "sample" : "samples"}, ${sampleSize} draws each)`}
          </span>
          <span>
            {method === "random"
              ? "Expected center: 4.0 min"
              : "Widget center: 2.5 min (true mean: 4.0 min)"}
          </span>
        </div>

        <div
          className={styles.plotTrack}
          role="img"
          aria-label={
            samples.length === 0
              ? "Empty number line from 2.0 to 7.0 minutes with a marker at the true population mean of 4.0 minutes."
              : `Number line from 2.0 to 7.0 minutes showing ${samples.length} sample means ranging from ${minMean?.toFixed(2)} to ${maxMean?.toFixed(2)} minutes, averaging ${averageMean?.toFixed(2)} minutes against the true population mean of 4.0 minutes.`
          }
        >
          <div
            className={styles.markerLine}
            style={{ left: `${toPercent(TRUE_POPULATION_MEAN)}%` }}
          >
            <span className={styles.markerLabel}>True mean: 4.0 min</span>
          </div>

          {method === "biased" && (
            <div
              className={styles.biasedMarkerLine}
              style={{ left: `${toPercent(WIDGET_CENTER)}%` }}
            >
              <span className={styles.biasedMarkerLabel}>Widget: 2.5</span>
            </div>
          )}

          <div className={styles.barLayer}>
            {bins.map((bin) => {
              if (bin.count === 0) return null;
              const heightPct = (bin.count / maxBinCount) * 100;
              return (
                <span
                  key={bin.index}
                  className={
                    bin.hasLatest
                      ? `${styles.freqBar} ${styles.freqBarLatest}`
                      : styles.freqBar
                  }
                  style={{
                    left: `calc(${bin.index * (100 / BIN_COUNT)}% + 1px)`,
                    width: `calc(${100 / BIN_COUNT}% - 2px)`,
                    height: `${heightPct}%`,
                  }}
                  title={`${bin.start.toFixed(2)}–${bin.end.toFixed(2)} min: ${bin.count} ${bin.count === 1 ? "sample" : "samples"}`}
                />
              );
            })}
          </div>
        </div>

        <div className={styles.axisLabels} aria-hidden="true">
          <span>2.0 min</span>
          <span>4.5 min</span>
          <span>7.0 min</span>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statTile}>
          <span className={styles.statName}>Samples drawn</span>
          <span className={styles.statValue}>{samples.length}</span>
        </div>
        <div className={styles.statTile}>
          <span className={styles.statName}>Average of sample means</span>
          <span className={styles.statValue}>
            {averageMean !== null ? `${averageMean.toFixed(2)} min` : "—"}
          </span>
        </div>
        <div className={styles.statTile}>
          <span className={styles.statName}>Spread (min to max)</span>
          <span className={styles.statValue}>
            {minMean !== null && maxMean !== null
              ? `${minMean.toFixed(2)}–${maxMean.toFixed(2)} min`
              : "—"}
          </span>
        </div>
        <div className={styles.statTile}>
          <span className={styles.statName}>Latest sample</span>
          <span className={styles.statValue}>
            {latest ? `${latest.mean.toFixed(2)} min` : "—"}
          </span>
          {latest && (
            <span className={styles.statSub}>
              {latest.quickCount} quick, {latest.complexCount} complex
            </span>
          )}
        </div>
      </div>

      <div
        className={styles.liveNote}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {statusMessage}
      </div>

      <p className={styles.disclosure}>
        Simulation note: these 1,000 weekly tickets (60% quick at 2 min, 40%
        complex at 7 min) and the quick-help widget mix (90% quick, 10% complex)
        are invented illustrative values using independent draws with
        replacement, not measurements from a real support desk. Each setting
        uses a fixed starting seed, so resetting or returning to a setting
        replays the same sequence.
      </p>
    </div>
  );
}
