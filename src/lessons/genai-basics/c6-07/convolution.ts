export const IMAGE_GRID: readonly (readonly number[])[] = [
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
  [0, 0, 9, 9, 9],
  [0, 0, 9, 9, 9],
  [0, 0, 9, 9, 9],
];

export const GRID_SIZE = 5;
export const FILTER_SIZE = 3;
export const MAP_SIZE = GRID_SIZE - FILTER_SIZE + 1;

export type FilterId = "vertical" | "horizontal" | "average";

export interface FilterSpec {
  id: FilterId;
  label: string;
  summary: string;
  weights: readonly (readonly number[])[];
  weightLabels: readonly (readonly string[])[];
  signedScores: boolean;
}

export const FILTERS: readonly FilterSpec[] = [
  {
    id: "vertical",
    label: "Vertical step",
    summary:
      "Subtracts the left-column sum from the right-column sum inside a 3×3 patch (positive means brighter on the right; 0 means equal column sums).",
    weights: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
    weightLabels: [
      ["−1", "0", "1"],
      ["−1", "0", "1"],
      ["−1", "0", "1"],
    ],
    signedScores: true,
  },
  {
    id: "horizontal",
    label: "Horizontal step",
    summary:
      "Subtracts the top-row sum from the bottom-row sum inside a 3×3 patch (positive means brighter below; 0 means equal top and bottom sums).",
    weights: [
      [-1, -1, -1],
      [0, 0, 0],
      [1, 1, 1],
    ],
    weightLabels: [
      ["−1", "−1", "−1"],
      ["0", "0", "0"],
      ["1", "1", "1"],
    ],
    signedScores: true,
  },
  {
    id: "average",
    label: "Average brightness",
    summary:
      "Multiplies every pixel in the 3×3 patch by 1/9 to report its mean brightness from 0 to 9 rather than directional contrast.",
    weights: [
      [1 / 9, 1 / 9, 1 / 9],
      [1 / 9, 1 / 9, 1 / 9],
      [1 / 9, 1 / 9, 1 / 9],
    ],
    weightLabels: [
      ["1/9", "1/9", "1/9"],
      ["1/9", "1/9", "1/9"],
      ["1/9", "1/9", "1/9"],
    ],
    signedScores: false,
  },
];

export const DEFAULT_FILTER: FilterId = "vertical";
export const DEFAULT_PATCH = { row: 2, col: 1 } as const;

export function getFilter(id: FilterId): FilterSpec {
  const found = FILTERS.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Unknown filter: ${id}`);
  }
  return found;
}

export function patchAt(row: number, col: number): number[][] {
  return Array.from({ length: FILTER_SIZE }, (_, dr) =>
    Array.from(
      { length: FILTER_SIZE },
      (_, dc) => IMAGE_GRID[row + dr][col + dc],
    ),
  );
}

export function scorePatch(
  filterId: FilterId,
  row: number,
  col: number,
): number {
  const filter = getFilter(filterId);
  let total = 0;
  for (let dr = 0; dr < FILTER_SIZE; dr++) {
    for (let dc = 0; dc < FILTER_SIZE; dc++) {
      const pixel = IMAGE_GRID[row + dr][col + dc];
      if (filterId === "average") {
        total += pixel;
      } else {
        total += pixel * filter.weights[dr][dc];
      }
    }
  }
  if (filterId === "average") {
    return total / 9;
  }
  return total;
}

export function featureMapFor(filterId: FilterId): number[][] {
  return Array.from({ length: MAP_SIZE }, (_, row) =>
    Array.from({ length: MAP_SIZE }, (_, col) =>
      scorePatch(filterId, row, col),
    ),
  );
}

export function formatScore(score: number, signed: boolean): string {
  const rounded =
    Math.abs(score - Math.round(score)) < 1e-9
      ? Math.round(score)
      : Number(score.toFixed(2));
  if (rounded < 0) {
    return `−${Math.abs(rounded)}`;
  }
  if (signed && rounded > 0) {
    return `+${rounded}`;
  }
  return String(rounded);
}

export interface RowBreakdown {
  imageRow: number;
  terms: string;
  rowScoreText: string;
}

export function patchBreakdown(
  filterId: FilterId,
  row: number,
  col: number,
): { rows: RowBreakdown[]; sumText: string; totalText: string } {
  const filter = getFilter(filterId);
  const rows: RowBreakdown[] = [];
  const rowTotals: number[] = [];

  for (let dr = 0; dr < FILTER_SIZE; dr++) {
    const imageRow = row + dr;
    const pixels = Array.from(
      { length: FILTER_SIZE },
      (_, dc) => IMAGE_GRID[imageRow][col + dc],
    );

    if (filterId === "average") {
      const rowPixelSum = pixels.reduce((acc, value) => acc + value, 0);
      const rowContribution = rowPixelSum / 9;
      rowTotals.push(rowContribution);
      rows.push({
        imageRow,
        terms: pixels.map((pixel) => `${pixel} × (1/9)`).join(" + "),
        rowScoreText: `${rowPixelSum}/9 = ${formatScore(rowContribution, false)}`,
      });
    } else {
      const wLabels = filter.weightLabels[dr];
      const wNums = filter.weights[dr];
      let rowSum = 0;
      const termParts: string[] = [];
      for (let dc = 0; dc < FILTER_SIZE; dc++) {
        rowSum += pixels[dc] * wNums[dc];
        const weightDisplay = wNums[dc] < 0 ? `(${wLabels[dc]})` : wLabels[dc];
        termParts.push(`${pixels[dc]} × ${weightDisplay}`);
      }
      rowTotals.push(rowSum);
      rows.push({
        imageRow,
        terms: termParts.join(" + "),
        rowScoreText: formatScore(rowSum, false),
      });
    }
  }

  const total = rowTotals.reduce((acc, value) => acc + value, 0);
  const sumText = rowTotals
    .map((value) => formatScore(value, false))
    .join(" + ");
  const totalText = formatScore(total, filter.signedScores);

  return { rows, sumText, totalText };
}
