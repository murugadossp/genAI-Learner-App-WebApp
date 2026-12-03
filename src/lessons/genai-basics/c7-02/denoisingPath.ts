// Toy data for the denoising lab. The picture and the noise are fixed grids,
// so every slider position always shows the same values. This is not a model.

export const SIZE = 6;
export const MAX_STEP = 10;

// Clean picture: a glowing ball. Cells inside radius sqrt(5) are bright (9).
export const PICTURE: number[][] = Array.from({ length: SIZE }, (_, row) =>
  Array.from({ length: SIZE }, (_, col) => {
    const dr = row - 2.5;
    const dc = col - 2.5;
    return dr * dr + dc * dc <= 5 ? 9 : 0;
  }),
);

// Fixed static (values 0 to 9). Cell (2, 2) is 2.
export const NOISE: number[][] = [
  [3, 7, 1, 8, 0, 5],
  [6, 2, 9, 4, 7, 1],
  [0, 8, 2, 5, 3, 9],
  [4, 1, 7, 6, 8, 2],
  [9, 3, 0, 7, 4, 6],
  [5, 8, 2, 1, 9, 3],
];

// Toy path: at step k the signal share is k / MAX_STEP. This is a straight-line
// blend computed from the known picture. A trained denoiser does not know the
// picture; it predicts the noise.
export function shownValue(row: number, col: number, step: number): number {
  const signal = step / MAX_STEP;
  return signal * PICTURE[row][col] + (1 - signal) * NOISE[row][col];
}

export function formatValue(value: number): string {
  return value.toFixed(1);
}

// Pick black or white text, whichever gives the higher contrast on the cell.
export function textColorFor(value: number): string {
  const gray = Math.round((value / 9) * 255);
  const c = gray / 255;
  const linear = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const blackRatio = (linear + 0.05) / 0.05;
  const whiteRatio = 1.05 / (linear + 0.05);
  return blackRatio >= whiteRatio ? "#000000" : "#ffffff";
}

export function cellBackground(value: number): string {
  const gray = Math.round((value / 9) * 255);
  return `rgb(${gray}, ${gray}, ${gray})`;
}
