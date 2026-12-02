export type MapId = "temp-sweet" | "menu-caffeine";

export type ItemId =
  | "iced-coffee"
  | "lemonade"
  | "ice-cream"
  | "hot-coffee"
  | "green-tea"
  | "apple-pie";

export interface EmbeddingPoint {
  id: ItemId;
  label: string;
  x: number;
  y: number;
  labelPlacement: {
    dx: number;
    dy: number;
    anchor: "start" | "middle" | "end";
  };
}

export interface ToyEmbeddingMap {
  id: MapId;
  buttonLabel: string;
  title: string;
  xAxisLabel: string;
  yAxisLabel: string;
  xLow: string;
  xHigh: string;
  yLow: string;
  yHigh: string;
  ruleDisclosure: string;
  points: readonly EmbeddingPoint[];
}

export interface RankedNeighbor {
  point: EmbeddingPoint;
  distance: number;
  formattedDistance: string;
  rank: number;
  isTied: boolean;
  rankLabel: string;
}

export const MAP_MIN = 0;
export const MAP_MAX = 10;
export const TIE_EPSILON = 1e-9;

export const TOY_MAPS: Record<MapId, ToyEmbeddingMap> = {
  "temp-sweet": {
    id: "temp-sweet",
    buttonLabel: "Map A: Temp & sweetness",
    title: "Map A: Serving temperature & sweetness",
    xAxisLabel: "Colder → Hotter",
    yAxisLabel: "Less sweet → Sweeter",
    xLow: "Colder (0)",
    xHigh: "Hotter (10)",
    yLow: "Less sweet (0)",
    yHigh: "Sweeter (10)",
    ruleDisclosure:
      "Hand-drawn 2D toy map with invented 0–10 scores for serving temperature (x) and sweetness (y), weighted equally across both axes.",
    points: [
      {
        id: "iced-coffee",
        label: "Iced coffee",
        x: 2,
        y: 3,
        labelPlacement: { dx: 18, dy: 4, anchor: "start" },
      },
      {
        id: "lemonade",
        label: "Lemonade",
        x: 2,
        y: 7,
        labelPlacement: { dx: 18, dy: 4, anchor: "start" },
      },
      {
        id: "ice-cream",
        label: "Ice cream",
        x: 1,
        y: 9,
        labelPlacement: { dx: 18, dy: 4, anchor: "start" },
      },
      {
        id: "hot-coffee",
        label: "Hot coffee",
        x: 9,
        y: 2,
        labelPlacement: { dx: -18, dy: 4, anchor: "end" },
      },
      {
        id: "green-tea",
        label: "Green tea",
        x: 8,
        y: 3,
        labelPlacement: { dx: -18, dy: -11, anchor: "end" },
      },
      {
        id: "apple-pie",
        label: "Apple pie",
        x: 7,
        y: 8,
        labelPlacement: { dx: -18, dy: 4, anchor: "end" },
      },
    ],
  },
  "menu-caffeine": {
    id: "menu-caffeine",
    buttonLabel: "Map B: Menu & caffeine",
    title: "Map B: Menu category & caffeine",
    xAxisLabel: "Drink-like → Dessert-like",
    yAxisLabel: "Lower caffeine → Higher caffeine",
    xLow: "Drink-like (0)",
    xHigh: "Dessert-like (10)",
    yLow: "Lower caffeine (0)",
    yHigh: "Higher caffeine (10)",
    ruleDisclosure:
      "Hand-drawn 2D toy map with invented 0–10 scores for a made-up menu-category scale (drink-like to dessert-like, x) and caffeine (y), weighted equally across both axes.",
    points: [
      {
        id: "iced-coffee",
        label: "Iced coffee",
        x: 2,
        y: 9,
        labelPlacement: { dx: 18, dy: 2, anchor: "start" },
      },
      {
        id: "hot-coffee",
        label: "Hot coffee",
        x: 2,
        y: 8,
        labelPlacement: { dx: 18, dy: 8, anchor: "start" },
      },
      {
        id: "green-tea",
        label: "Green tea",
        x: 3,
        y: 6,
        labelPlacement: { dx: 18, dy: 4, anchor: "start" },
      },
      {
        id: "lemonade",
        label: "Lemonade",
        x: 2,
        y: 1,
        labelPlacement: { dx: 18, dy: 4, anchor: "start" },
      },
      {
        id: "ice-cream",
        label: "Ice cream",
        x: 9,
        y: 1,
        labelPlacement: { dx: 0, dy: -18, anchor: "middle" },
      },
      {
        id: "apple-pie",
        label: "Apple pie",
        x: 8,
        y: 1,
        labelPlacement: { dx: -18, dy: 4, anchor: "end" },
      },
    ],
  },
};

export function clampCoord(value: number): number {
  return Math.max(MAP_MIN, Math.min(MAP_MAX, value));
}

export function formatCoord(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function findPoint(map: ToyEmbeddingMap, id: ItemId): EmbeddingPoint {
  const found = map.points.find((point) => point.id === id);
  if (!found) {
    throw new Error(`Point ${id} not found in map ${map.id}`);
  }
  return found;
}

export function rankNeighbors(
  map: ToyEmbeddingMap,
  pin: { x: number; y: number },
  excludeId: ItemId | null,
): RankedNeighbor[] {
  const candidates = map.points
    .filter((point) => point.id !== excludeId)
    .map((point) => ({
      point,
      distance: Math.hypot(point.x - pin.x, point.y - pin.y),
    }))
    .sort((a, b) => a.distance - b.distance);

  return candidates.map((entry, index) => {
    let groupStart = index;
    while (
      groupStart > 0 &&
      Math.abs(candidates[groupStart - 1].distance - entry.distance) <
        TIE_EPSILON
    ) {
      groupStart -= 1;
    }

    const matchesPrev =
      index > 0 &&
      Math.abs(candidates[index - 1].distance - entry.distance) < TIE_EPSILON;
    const matchesNext =
      index + 1 < candidates.length &&
      Math.abs(candidates[index + 1].distance - entry.distance) < TIE_EPSILON;
    const isTied = matchesPrev || matchesNext;
    const rank = groupStart + 1;

    return {
      point: entry.point,
      distance: entry.distance,
      formattedDistance: entry.distance.toFixed(2),
      rank,
      isTied,
      rankLabel: isTied ? `Tie #${rank}` : `#${rank}`,
    };
  });
}
