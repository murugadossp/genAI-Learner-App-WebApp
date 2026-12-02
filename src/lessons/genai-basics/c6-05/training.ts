export const ORDERS = [12, 24, 16, 20, 28, 18, 24, 18, 14, 26, 22, 18] as const;

export const START_W = 8;
export const TARGET_MEAN = 20;
export const MIN_AVG_LOSS = 11;

export type BatchSizeOption = 1 | 4 | 12;
export type EpochOption = 1 | 3 | 6;
export type LearningRateOption = 0.05 | 0.3 | 2.1;

export const BATCH_SIZE_OPTIONS: readonly BatchSizeOption[] = [1, 4, 12];
export const EPOCH_OPTIONS: readonly EpochOption[] = [1, 3, 6];
export const LEARNING_RATE_OPTIONS: readonly LearningRateOption[] = [
  0.05, 0.3, 2.1,
];

export type TrajectoryPoint = {
  step: number;
  epoch: number;
  batchIndex: number;
  w: number;
  fullSetAvgLoss: number;
};

export type EpochSummary = {
  epoch: number;
  updates: number;
  endW: number;
  endAvgLoss: number;
  minW: number;
  maxW: number;
  span: number;
};

export type TrainingRunResult = {
  batchSize: BatchSizeOption;
  epochs: EpochOption;
  learningRate: LearningRateOption;
  updatesPerEpoch: number;
  totalUpdates: number;
  trajectory: TrajectoryPoint[];
  epochSummaries: EpochSummary[];
  finalW: number;
  finalAvgLoss: number;
  lastEpochMinW: number;
  lastEpochMaxW: number;
  lastEpochSpan: number;
  minW: number;
  maxW: number;
};

export function exampleLoss(w: number, target: number): number {
  const diff = w - target;
  return 0.5 * diff * diff;
}

export function fullSetAvgLoss(w: number): number {
  let sum = 0;
  for (const y of ORDERS) {
    sum += exampleLoss(w, y);
  }
  return sum / ORDERS.length;
}

export function simulateTrainingRun(
  batchSize: BatchSizeOption,
  epochs: EpochOption,
  learningRate: LearningRateOption,
): TrainingRunResult {
  let w = START_W;
  let step = 0;
  const updatesPerEpoch = ORDERS.length / batchSize;

  const trajectory: TrajectoryPoint[] = [
    {
      step: 0,
      epoch: 0,
      batchIndex: 0,
      w,
      fullSetAvgLoss: fullSetAvgLoss(w),
    },
  ];
  const epochSummaries: EpochSummary[] = [];

  let minW = w;
  let maxW = w;

  for (let epoch = 1; epoch <= epochs; epoch++) {
    const epochWs: number[] = [w];
    let batchIndex = 0;

    for (let i = 0; i < ORDERS.length; i += batchSize) {
      batchIndex += 1;
      let batchSum = 0;
      for (let j = i; j < i + batchSize; j++) {
        batchSum += ORDERS[j];
      }
      const batchMean = batchSum / batchSize;
      const batchAvgGradient = w - batchMean;
      w = w - learningRate * batchAvgGradient;
      step += 1;

      epochWs.push(w);
      if (w < minW) minW = w;
      if (w > maxW) maxW = w;

      trajectory.push({
        step,
        epoch,
        batchIndex,
        w,
        fullSetAvgLoss: fullSetAvgLoss(w),
      });
    }

    const epochMinW = Math.min(...epochWs);
    const epochMaxW = Math.max(...epochWs);
    epochSummaries.push({
      epoch,
      updates: batchIndex,
      endW: w,
      endAvgLoss: fullSetAvgLoss(w),
      minW: epochMinW,
      maxW: epochMaxW,
      span: epochMaxW - epochMinW,
    });
  }

  const lastEpoch = epochSummaries[epochSummaries.length - 1];

  return {
    batchSize,
    epochs,
    learningRate,
    updatesPerEpoch,
    totalUpdates: step,
    trajectory,
    epochSummaries,
    finalW: w,
    finalAvgLoss: fullSetAvgLoss(w),
    lastEpochMinW: lastEpoch.minW,
    lastEpochMaxW: lastEpoch.maxW,
    lastEpochSpan: lastEpoch.span,
    minW,
    maxW,
  };
}

export function formatValue(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2) : "not finite";
}
