"use client";

import { useState } from "react";
import {
  DEFAULT_FILTER,
  DEFAULT_PATCH,
  FILTERS,
  FILTER_SIZE,
  IMAGE_GRID,
  MAP_SIZE,
  featureMapFor,
  formatScore,
  getFilter,
  patchBreakdown,
  scorePatch,
  type FilterId,
} from "./convolution";
import styles from "./lesson.module.css";

export function ConvolutionLab() {
  const [filterId, setFilterId] = useState<FilterId>(DEFAULT_FILTER);
  const [patch, setPatch] = useState<{ row: number; col: number }>(
    DEFAULT_PATCH,
  );

  const filter = getFilter(filterId);
  const featureMap = featureMapFor(filterId);
  const activeScore = scorePatch(filterId, patch.row, patch.col);
  const activeScoreText = formatScore(activeScore, filter.signedScores);
  const breakdown = patchBreakdown(filterId, patch.row, patch.col);

  const linearIndex = patch.row * MAP_SIZE + patch.col;
  const maxIndex = MAP_SIZE * MAP_SIZE - 1;
  const isDefault =
    filterId === DEFAULT_FILTER &&
    patch.row === DEFAULT_PATCH.row &&
    patch.col === DEFAULT_PATCH.col;

  const moveBy = (delta: number) => {
    const next = Math.max(0, Math.min(maxIndex, linearIndex + delta));
    setPatch({
      row: Math.floor(next / MAP_SIZE),
      col: next % MAP_SIZE,
    });
  };

  const resetLab = () => {
    setFilterId(DEFAULT_FILTER);
    setPatch(DEFAULT_PATCH);
  };

  return (
    <div className={styles.lab} data-testid="convolution-lab">
      <div className={styles.labSection}>
        <span className={styles.labLabel}>
          1. Choose a hand-picked 3×3 filter
        </span>
        <div
          className={styles.filterGroup}
          role="group"
          aria-label="Choose a 3×3 filter"
        >
          {FILTERS.map((item) => {
            const pressed = item.id === filterId;
            return (
              <button
                key={item.id}
                type="button"
                className={styles.filterBtn}
                aria-pressed={pressed}
                onClick={() => setFilterId(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <p className={styles.filterSummary}>{filter.summary}</p>
      </div>

      <div className={styles.workspaceGrid}>
        <div className={styles.panelBox}>
          <h3 className={styles.panelTitle}>5×5 pixel grid</h3>
          <p className={styles.panelHint}>
            Dark = 0, bright = 9. Highlighted border marks patch ({patch.row},{" "}
            {patch.col}).
          </p>
          <div
            className={styles.pixelGrid}
            role="img"
            aria-label={`5 by 5 grayscale pixel grid with a 3 by 3 bright block at bottom right; active patch starts at row ${patch.row}, column ${patch.col}.`}
          >
            {IMAGE_GRID.map((rowValues, r) =>
              rowValues.map((value, c) => {
                const inPatch =
                  r >= patch.row &&
                  r < patch.row + FILTER_SIZE &&
                  c >= patch.col &&
                  c < patch.col + FILTER_SIZE;
                const isTop = inPatch && r === patch.row;
                const isBottom = inPatch && r === patch.row + FILTER_SIZE - 1;
                const isLeft = inPatch && c === patch.col;
                const isRight = inPatch && c === patch.col + FILTER_SIZE - 1;
                const cellClasses = [
                  styles.pixelCell,
                  value === 9 ? styles.pixelBright : styles.pixelDark,
                  inPatch ? styles.patchCell : "",
                  isTop ? styles.patchTop : "",
                  isBottom ? styles.patchBottom : "",
                  isLeft ? styles.patchLeft : "",
                  isRight ? styles.patchRight : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <div key={`${r}-${c}`} className={cellClasses}>
                    {value}
                  </div>
                );
              }),
            )}
          </div>
        </div>

        <div className={styles.panelBox}>
          <h3 className={styles.panelTitle}>3×3 filter weights</h3>
          <p className={styles.panelHint}>{filter.label} weights</p>
          <div
            className={styles.weightsGrid}
            role="img"
            aria-label={`${filter.label} 3 by 3 weights: ${filter.weightLabels.flat().join(", ")}.`}
          >
            {filter.weightLabels.map((rowLabels, dr) =>
              rowLabels.map((label, dc) => (
                <div key={`${dr}-${dc}`} className={styles.weightCell}>
                  {label}
                </div>
              )),
            )}
          </div>
        </div>

        <div className={styles.panelBox}>
          <h3 className={styles.panelTitle}>3×3 output feature map</h3>
          <p className={styles.panelHint}>
            Select any cell (row, col) to move the patch.
          </p>
          <div
            className={styles.mapGrid}
            role="group"
            aria-label="3×3 output feature map cells"
          >
            {featureMap.map((rowScores, r) =>
              rowScores.map((score, c) => {
                const selected = r === patch.row && c === patch.col;
                const scoreText = formatScore(score, filter.signedScores);
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className={styles.mapCellBtn}
                    aria-pressed={selected}
                    aria-label={`Patch (${r}, ${c}), score ${scoreText}`}
                    data-testid={`map-cell-${r}-${c}`}
                    onClick={() => setPatch({ row: r, col: c })}
                  >
                    <span className={styles.cellCoord}>
                      ({r}, {c})
                    </span>
                    <span className={styles.cellScore}>{scoreText}</span>
                  </button>
                );
              }),
            )}
          </div>
        </div>
      </div>

      <div className={styles.breakdownBox} data-testid="patch-breakdown">
        <div className={styles.breakdownHeader}>
          <strong>
            Active patch ({patch.row}, {patch.col}) calculation
          </strong>
          <span className={styles.scoreBadge} data-testid="active-score">
            Score: {activeScoreText}
          </span>
        </div>
        <ul className={styles.breakdownList}>
          {breakdown.rows.map((item) => (
            <li key={item.imageRow}>
              <span className={styles.rowTag}>Row {item.imageRow}:</span>{" "}
              <span>
                {item.terms} = <strong>{item.rowScoreText}</strong>
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.breakdownTotal}>
          Total = {breakdown.sumText} = <strong>{breakdown.totalText}</strong>
        </p>
      </div>

      <div className={styles.labControls}>
        <button
          type="button"
          onClick={() => moveBy(-1)}
          disabled={linearIndex === 0}
        >
          Previous patch
        </button>
        <button
          type="button"
          onClick={() => moveBy(1)}
          disabled={linearIndex === maxIndex}
        >
          Next patch
        </button>
        <button type="button" onClick={resetLab} disabled={isDefault}>
          Reset
        </button>
        <span className="micro" data-testid="patch-position">
          Patch ({patch.row}, {patch.col}) · {linearIndex + 1} of {maxIndex + 1}
        </span>
      </div>

      <p role="status" aria-live="polite" className={styles.labStatus}>
        {filter.label} at patch ({patch.row}, {patch.col}) gives score{" "}
        {activeScoreText}.
      </p>

      <p className="micro">
        Toy note: this 5×5 grayscale grid (0 = dark, 9 = bright) uses
        hand-picked 3×3 weights, stride 1, no padding, and no bias or
        activation. Real CNN layers often run many learned filters over
        multi-channel inputs and can include biases and activations.
      </p>
    </div>
  );
}
