"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  MAP_MAX,
  MAP_MIN,
  TOY_MAPS,
  clampCoord,
  findPoint,
  formatCoord,
  rankNeighbors,
  type ItemId,
  type MapId,
} from "./embeddings";
import styles from "./lesson.module.css";

const VIEWBOX_SIZE = 440;
const PAD_LEFT = 64;
const PAD_RIGHT = 28;
const PAD_TOP = 28;
const PAD_BOTTOM = 64;
const PLOT_SIZE = VIEWBOX_SIZE - PAD_LEFT - PAD_RIGHT;
// Verify equal unit scale: PAD_LEFT + PAD_RIGHT === PAD_TOP + PAD_BOTTOM -> 92 === 92, PLOT_SIZE = 348.

function toSvgX(x: number): number {
  return PAD_LEFT + ((x - MAP_MIN) / (MAP_MAX - MAP_MIN)) * PLOT_SIZE;
}

function toSvgY(y: number): number {
  return PAD_TOP + ((MAP_MAX - y) / (MAP_MAX - MAP_MIN)) * PLOT_SIZE;
}

const GRID_TICKS = [0, 2, 4, 6, 8, 10] as const;

export function EmbeddingMapLab() {
  const [mapId, setMapId] = useState<MapId>("temp-sweet");
  const [snappedId, setSnappedId] = useState<ItemId | null>("iced-coffee");
  const [freePin, setFreePin] = useState<{ x: number; y: number }>({
    x: 2,
    y: 3,
  });
  const [dragging, setDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const activePinRef = useRef<HTMLDivElement | null>(null);
  const shouldFocusPinRef = useRef(false);
  const titleId = useId();
  const descId = useId();
  const mapGroupLabelId = useId();

  const activeMap = TOY_MAPS[mapId];
  const snappedPoint = snappedId ? findPoint(activeMap, snappedId) : null;
  const activePin = snappedPoint
    ? { x: snappedPoint.x, y: snappedPoint.y }
    : freePin;

  const ranked = rankNeighbors(activeMap, activePin, snappedId);
  const topNeighbors = ranked.filter((item) => item.rank === 1);
  const topNames = topNeighbors
    .map((item) => `${item.point.label} (${item.formattedDistance})`)
    .join(" and ");

  function selectMap(nextMapId: MapId) {
    setMapId(nextMapId);
  }

  function snapToItem(itemId: ItemId, moveFocus = false) {
    const target = findPoint(activeMap, itemId);
    if (moveFocus) {
      shouldFocusPinRef.current = true;
    }
    setSnappedId(itemId);
    setFreePin({ x: target.x, y: target.y });
  }

  useEffect(() => {
    if (!shouldFocusPinRef.current) return;
    shouldFocusPinRef.current = false;
    activePinRef.current?.focus();
  }, [snappedId]);

  function moveFreePin(nextX: number, nextY: number) {
    const x = clampCoord(nextX);
    const y = clampCoord(nextY);
    setSnappedId(null);
    setFreePin({ x, y });
  }

  function handlePresetTie() {
    setMapId("temp-sweet");
    setSnappedId(null);
    setFreePin({ x: 2, y: 5 });
  }

  function handleReset() {
    setMapId("temp-sweet");
    setSnappedId("iced-coffee");
    setFreePin({ x: 2, y: 3 });
  }

  const updatePinFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const svgX = ((clientX - rect.left) / rect.width) * VIEWBOX_SIZE;
      const svgY = ((clientY - rect.top) / rect.height) * VIEWBOX_SIZE;

      const rawX =
        MAP_MIN + ((svgX - PAD_LEFT) / PLOT_SIZE) * (MAP_MAX - MAP_MIN);
      const rawY =
        MAP_MAX - ((svgY - PAD_TOP) / PLOT_SIZE) * (MAP_MAX - MAP_MIN);

      const snappedGridX = clampCoord(Math.round(rawX * 2) / 2);
      const snappedGridY = clampCoord(Math.round(rawY * 2) / 2);
      setSnappedId(null);
      setFreePin({ x: snappedGridX, y: snappedGridY });
    },
    [],
  );

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (event: PointerEvent) => {
      updatePinFromPointer(event.clientX, event.clientY);
    };
    const handleUp = () => setDragging(false);

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [dragging, updatePinFromPointer]);

  const modeSummary = snappedPoint
    ? `Snapped to ${snappedPoint.label} at (${formatCoord(activePin.x)}, ${formatCoord(activePin.y)}). ${snappedPoint.label} is excluded from its own neighbor list.`
    : `Free pin at (${formatCoord(activePin.x)}, ${formatCoord(activePin.y)}). Ranking all ${activeMap.points.length} items.`;

  const statusText = `${activeMap.title}. ${modeSummary} Nearest: ${topNames}.`;

  return (
    <div className={styles.lab} data-testid="embedding-map-lab">
      <p className={styles.labNote}>
        <strong>Toy model disclosure:</strong> {activeMap.ruleDisclosure} Real
        embeddings typically use many learned dimensions and are not read off
        two labeled traits.
      </p>

      <div className={styles.labToolbar}>
        <div
          className={styles.mapToggleGroup}
          role="group"
          aria-labelledby={mapGroupLabelId}
        >
          <span id={mapGroupLabelId} className={styles.controlLabel}>
            Choose a map
          </span>
          <div className={styles.mapToggleButtons}>
            {(["temp-sweet", "menu-caffeine"] as const).map((id) => {
              const map = TOY_MAPS[id];
              return (
                <button
                  key={id}
                  type="button"
                  className={styles.mapToggleBtn}
                  aria-pressed={mapId === id}
                  onClick={() => selectMap(id)}
                >
                  {map.buttonLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.actionButtons}>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => snapToItem("iced-coffee")}
          >
            Snap to Iced coffee
          </button>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={handlePresetTie}
          >
            Free pin (2, 5)
          </button>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </div>

      <div className={styles.labGrid}>
        <div className={styles.mapPanel}>
          <div
            ref={activePinRef}
            tabIndex={-1}
            className={styles.pinBanner}
            data-testid="pin-status"
          >
            <span>
              <strong>Active pin:</strong>{" "}
              {snappedPoint ? `Snapped to ${snappedPoint.label}` : "Free pin"}{" "}
              <span className={styles.coordsBadge}>
                ({formatCoord(activePin.x)}, {formatCoord(activePin.y)})
              </span>
            </span>
            <span className="micro">
              {snappedPoint
                ? "Drag pin or use arrows to switch to Free mode"
                : "Click an item marker or Snap button to snap"}
            </span>
          </div>

          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
            className={styles.mapSvg}
            role="img"
            aria-labelledby={titleId}
            aria-describedby={descId}
            data-testid="embedding-svg"
          >
            <title id={titleId}>{activeMap.title}</title>
            <desc id={descId}>
              Equal-scale 0 to 10 2D map. Horizontal axis:{" "}
              {activeMap.xAxisLabel}. Vertical axis: {activeMap.yAxisLabel}.{" "}
              {modeSummary} Nearest neighbor: {topNames}.
            </desc>

            <rect
              x={PAD_LEFT}
              y={PAD_TOP}
              width={PLOT_SIZE}
              height={PLOT_SIZE}
              className={styles.plotBg}
            />

            {GRID_TICKS.map((tick) => {
              const xPos = toSvgX(tick);
              const yPos = toSvgY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={xPos}
                    y1={PAD_TOP}
                    x2={xPos}
                    y2={PAD_TOP + PLOT_SIZE}
                    className={styles.gridLine}
                  />
                  <line
                    x1={PAD_LEFT}
                    y1={yPos}
                    x2={PAD_LEFT + PLOT_SIZE}
                    y2={yPos}
                    className={styles.gridLine}
                  />
                  <text
                    x={xPos}
                    y={PAD_TOP + PLOT_SIZE + 18}
                    textAnchor="middle"
                    className={styles.tickText}
                  >
                    {tick}
                  </text>
                  <text
                    x={PAD_LEFT - 10}
                    y={yPos + 4}
                    textAnchor="end"
                    className={styles.tickText}
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            <text
              x={PAD_LEFT + PLOT_SIZE / 2}
              y={VIEWBOX_SIZE - 14}
              textAnchor="middle"
              className={styles.axisTitle}
            >
              {activeMap.xAxisLabel}
            </text>
            <text
              x={18}
              y={PAD_TOP + PLOT_SIZE / 2}
              textAnchor="middle"
              transform={`rotate(-90 18 ${PAD_TOP + PLOT_SIZE / 2})`}
              className={styles.axisTitle}
            >
              {activeMap.yAxisLabel}
            </text>

            {topNeighbors.map((neighbor) => (
              <line
                key={neighbor.point.id}
                x1={toSvgX(activePin.x)}
                y1={toSvgY(activePin.y)}
                x2={toSvgX(neighbor.point.x)}
                y2={toSvgY(neighbor.point.y)}
                className={styles.nearestLine}
              />
            ))}

            {activeMap.points.map((point) => {
              const px = toSvgX(point.x);
              const py = toSvgY(point.y);
              const isSnappedHere = snappedId === point.id;
              const isNearest = topNeighbors.some(
                (item) => item.point.id === point.id,
              );

              return (
                <g
                  key={point.id}
                  className={styles.markerGroup}
                  data-testid={`marker-${point.id}`}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    snapToItem(point.id);
                  }}
                >
                  <circle cx={px} cy={py} r={16} fill="transparent" />
                  <circle
                    cx={px}
                    cy={py}
                    r={isSnappedHere ? 7 : isNearest ? 7 : 6}
                    className={
                      isSnappedHere
                        ? styles.markerSnapped
                        : isNearest
                          ? styles.markerNearest
                          : styles.markerDot
                    }
                  />
                  <text
                    x={px + point.labelPlacement.dx}
                    y={py + point.labelPlacement.dy}
                    textAnchor={point.labelPlacement.anchor}
                    className={
                      isNearest || isSnappedHere
                        ? styles.markerLabelStrong
                        : styles.markerLabel
                    }
                  >
                    {point.label}
                  </text>
                </g>
              );
            })}

            <g
              className={styles.pinHandle}
              data-testid="active-pin"
              onPointerDown={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
            >
              <circle
                cx={toSvgX(activePin.x)}
                cy={toSvgY(activePin.y)}
                r={15}
                className={styles.pinHalo}
              />
              <circle
                cx={toSvgX(activePin.x)}
                cy={toSvgY(activePin.y)}
                r={8}
                className={styles.pinCore}
              />
            </g>
          </svg>

          <div
            className={styles.nudgeControls}
            role="group"
            aria-label="Move pin on the map by 1 unit"
          >
            <span className={styles.nudgeLabel}>Move pin (step 1):</span>
            <div className={styles.nudgeButtons}>
              <button
                type="button"
                className={styles.nudgeBtn}
                disabled={activePin.x <= MAP_MIN}
                onClick={() => moveFreePin(activePin.x - 1, activePin.y)}
              >
                Left (x − 1)
              </button>
              <button
                type="button"
                className={styles.nudgeBtn}
                disabled={activePin.x >= MAP_MAX}
                onClick={() => moveFreePin(activePin.x + 1, activePin.y)}
              >
                Right (x + 1)
              </button>
              <button
                type="button"
                className={styles.nudgeBtn}
                disabled={activePin.y >= MAP_MAX}
                onClick={() => moveFreePin(activePin.x, activePin.y + 1)}
              >
                Up (y + 1)
              </button>
              <button
                type="button"
                className={styles.nudgeBtn}
                disabled={activePin.y <= MAP_MIN}
                onClick={() => moveFreePin(activePin.x, activePin.y - 1)}
              >
                Down (y − 1)
              </button>
            </div>
            <p className="micro">
              Dragging snaps to 0.5-unit steps (so a step-1 button moves 0.5
              when 0.5 from an edge). A free pin keeps its coordinates across
              map switches, and &ldquo;Free pin (2, 5)&rdquo; switches to Map A
              to show an exact 2.00 tie.
            </p>
          </div>
        </div>

        <div className={styles.rankingPanel}>
          <div className={styles.rankingHeader}>
            <h3>
              {snappedPoint
                ? `Nearest other items to ${snappedPoint.label}`
                : "Nearest items to free pin"}
            </h3>
            <p className="micro">
              Straight-line distance on this 0–10 map. Click any item to snap
              the pin there.
            </p>
          </div>

          <ol className={styles.neighborList} data-testid="neighbor-list">
            {ranked.map((entry) => (
              <li
                key={entry.point.id}
                className={`${styles.neighborRow} ${
                  entry.rank === 1 ? styles.neighborRowTop : ""
                }`}
                data-testid={`neighbor-${entry.point.id}`}
              >
                <span
                  className={`${styles.rankBadge} ${
                    entry.isTied ? styles.rankBadgeTie : ""
                  }`}
                >
                  {entry.rankLabel}
                </span>
                <button
                  type="button"
                  className={styles.snapRowBtn}
                  onClick={() => snapToItem(entry.point.id, true)}
                  aria-label={`Snap pin to ${entry.point.label} at (${entry.point.x}, ${entry.point.y})`}
                >
                  <span className={styles.neighborName}>
                    {entry.point.label}
                  </span>
                  <span className={styles.neighborCoords}>
                    ({entry.point.x}, {entry.point.y})
                  </span>
                </button>
                <span className={styles.neighborDist}>
                  {entry.formattedDistance}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <p
        className="visually-hidden"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-testid="lab-live-status"
      >
        {statusText}
      </p>
    </div>
  );
}
