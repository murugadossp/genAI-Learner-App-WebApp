"use client";

import { useId, useMemo, useState } from "react";
import styles from "./lesson.module.css";

export type ExecutionMode = "post" | "pre" | "single-stage";
export type RegionFilter = "any" | "EU" | "US";
export type YearFilter = "any" | "2025+" | "2026";
export type DepartmentFilter = "any" | "HR" | "Finance" | "Engineering";
export type AccessFilter = "any" | "public";
export type StatusFilter = "any" | "active";

interface PolicyChunk {
  id: string;
  title: string;
  similarity: number;
  region: "EU" | "US";
  year: number;
  department: "HR" | "Finance" | "Engineering";
  access: "public" | "restricted";
  status: "active" | "archived";
  summary: string;
  isTargetAnswer?: boolean;
}

interface FilterState {
  region: RegionFilter;
  year: YearFilter;
  department: DepartmentFilter;
  access: AccessFilter;
  status: StatusFilter;
  topK: 3 | 5;
}

const CORPUS: PolicyChunk[] = [
  {
    id: "C01",
    title: "2022 Global Home-Office Equipment Stipend",
    similarity: 0.94,
    region: "US",
    year: 2022,
    department: "HR",
    access: "public",
    status: "archived",
    summary: "Superseded 2022 US stipend ($500).",
  },
  {
    id: "C02",
    title: "2025 US Executive Home-Office Allowance",
    similarity: 0.91,
    region: "US",
    year: 2025,
    department: "Finance",
    access: "restricted",
    status: "active",
    summary: "Restricted executive-tier allowance ($2,500).",
  },
  {
    id: "C03",
    title: "2023 EU Home-Office Desk & Monitor Policy",
    similarity: 0.88,
    region: "EU",
    year: 2023,
    department: "HR",
    access: "public",
    status: "archived",
    summary: "Archived 2023 EU stipend (€600).",
  },
  {
    id: "C04",
    title: "2025 US Standard Remote Equipment Budget",
    similarity: 0.86,
    region: "US",
    year: 2025,
    department: "HR",
    access: "public",
    status: "active",
    summary: "Current US standard stipend ($1,000).",
  },
  {
    id: "C05",
    title: "2026 Engineering Hardware Spec Sheet",
    similarity: 0.84,
    region: "EU",
    year: 2026,
    department: "Engineering",
    access: "public",
    status: "active",
    summary: "Approved laptop models, not stipend amounts.",
  },
  {
    id: "C06",
    title: "2025 EU Executive Relocation & Office Budget",
    similarity: 0.82,
    region: "EU",
    year: 2025,
    department: "Finance",
    access: "restricted",
    status: "active",
    summary: "Restricted Finance memo for EU executives.",
  },
  {
    id: "C07",
    title: "2026 EU Remote Work & Home-Office Budget",
    similarity: 0.79,
    region: "EU",
    year: 2026,
    department: "HR",
    access: "public",
    status: "active",
    summary: "Current EU home-office equipment budget (€1,200).",
    isTargetAnswer: true,
  },
  {
    id: "C08",
    title: "2024 US Office Supply Reimbursement FAQ",
    similarity: 0.77,
    region: "US",
    year: 2024,
    department: "Finance",
    access: "public",
    status: "active",
    summary: "US stationery and consumable claims.",
  },
  {
    id: "C09",
    title: "2025 EU Home-Office Ergonomics Addendum",
    similarity: 0.74,
    region: "EU",
    year: 2025,
    department: "HR",
    access: "public",
    status: "active",
    summary: "Current EU ergonomic chair top-up (€250).",
  },
  {
    id: "C10",
    title: "2026 EU Engineering Lab Equipment Requests",
    similarity: 0.71,
    region: "EU",
    year: 2026,
    department: "Engineering",
    access: "public",
    status: "active",
    summary: "Shared hardware lab procurement workflow.",
  },
  {
    id: "C11",
    title: "2022 Engineering Laptop Refresh Schedule",
    similarity: 0.67,
    region: "US",
    year: 2022,
    department: "Engineering",
    access: "public",
    status: "archived",
    summary: "Archived US laptop replacement timeline.",
  },
  {
    id: "C12",
    title: "2026 EU Finance Expense Approval Thresholds",
    similarity: 0.63,
    region: "EU",
    year: 2026,
    department: "Finance",
    access: "public",
    status: "active",
    summary: "Manager sign-off limits for EU expenses.",
  },
];

const INITIAL_MODE: ExecutionMode = "post";
const INITIAL_FILTERS: FilterState = {
  region: "EU",
  year: "2025+",
  department: "HR",
  access: "public",
  status: "active",
  topK: 3,
};

interface Preset {
  id: string;
  label: string;
  filters: FilterState;
}

const PRESETS: Preset[] = [
  {
    id: "strict-eu-hr",
    label: "Strict EU HR 2025+ (narrow)",
    filters: {
      region: "EU",
      year: "2025+",
      department: "HR",
      access: "public",
      status: "active",
      topK: 3,
    },
  },
  {
    id: "eu-active",
    label: "Public EU active (moderate)",
    filters: {
      region: "EU",
      year: "any",
      department: "any",
      access: "public",
      status: "active",
      topK: 3,
    },
  },
  {
    id: "broad-active",
    label: "Active only (broad)",
    filters: {
      region: "any",
      year: "any",
      department: "any",
      access: "any",
      status: "active",
      topK: 3,
    },
  },
  {
    id: "unfiltered",
    label: "Unfiltered baseline",
    filters: {
      region: "any",
      year: "any",
      department: "any",
      access: "any",
      status: "any",
      topK: 3,
    },
  },
  {
    id: "zero-trap",
    label: "Over-constrained (0 matches)",
    filters: {
      region: "US",
      year: "2026",
      department: "HR",
      access: "public",
      status: "active",
      topK: 3,
    },
  },
];

function chunkMatches(chunk: PolicyChunk, f: FilterState): boolean {
  if (f.region !== "any" && chunk.region !== f.region) return false;
  if (f.year === "2025+" && chunk.year < 2025) return false;
  if (f.year === "2026" && chunk.year !== 2026) return false;
  if (f.department !== "any" && chunk.department !== f.department) return false;
  if (f.access !== "any" && chunk.access !== f.access) return false;
  if (f.status !== "any" && chunk.status !== f.status) return false;
  return true;
}

function buildPredicateJson(f: FilterState): string {
  const clauses: Record<string, unknown>[] = [];
  if (f.region !== "any") clauses.push({ region: { $eq: f.region } });
  if (f.year === "2025+") clauses.push({ year: { $gte: 2025 } });
  if (f.year === "2026") clauses.push({ year: { $eq: 2026 } });
  if (f.department !== "any")
    clauses.push({ department: { $eq: f.department } });
  if (f.access !== "any") clauses.push({ access: { $eq: f.access } });
  if (f.status !== "any") clauses.push({ status: { $eq: f.status } });

  if (clauses.length === 0) return "{}  // No metadata filter applied";
  if (clauses.length === 1) return JSON.stringify(clauses[0]);
  return JSON.stringify({ $and: clauses }, null, 2);
}

function selectivityBand(
  matchCount: number,
  total: number,
): {
  label: string;
  scaleNote: string;
} {
  const pct = (matchCount / total) * 100;
  if (matchCount === 0) {
    return {
      label: "Empty (0%)",
      scaleNote:
        "Zero chunks satisfy all predicates. Relax non-security fields (never access or tenant filters) or inform the user.",
    };
  }
  if (pct <= 25) {
    return {
      label: `Narrow (${Math.round(pct)}%)`,
      scaleNote:
        "At 10M-chunk scale, post-filtering often returns 0 results; naive HNSW pre-filtering risks sparse graphs unless the DB switches to an exact scan on the allow-list or uses filter-aware traversal.",
    };
  }
  if (pct <= 60) {
    return {
      label: `Moderate (${Math.round(pct)}%)`,
      scaleNote:
        "Post-filtering frequently returns fewer than k chunks. Pre-filtering and filter-aware traversal both preserve full top-k recall.",
    };
  }
  return {
    label: `Broad (${Math.round(pct)}%)`,
    scaleNote:
      "Most of the index qualifies. Filter-aware traversal and pre-filtering add minimal overhead; post-filtering still risks dropping top slots when high-similarity noise is archived or restricted.",
  };
}

function filtersEqual(a: FilterState, b: FilterState): boolean {
  return (
    a.region === b.region &&
    a.year === b.year &&
    a.department === b.department &&
    a.access === b.access &&
    a.status === b.status &&
    a.topK === b.topK
  );
}

export function MetadataFilterLab() {
  const [mode, setMode] = useState<ExecutionMode>(INITIAL_MODE);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const statusId = useId();
  const regionId = useId();
  const yearId = useId();
  const deptId = useId();
  const accessId = useId();
  const statusSelectId = useId();

  const analysis = useMemo(() => {
    const eligible = CORPUS.filter((c) => chunkMatches(c, filters));
    const eligibleIds = new Set(eligible.map((c) => c.id));
    const unfilteredTopK = CORPUS.slice(0, filters.topK);

    let returned: PolicyChunk[];
    if (mode === "post") {
      returned = unfilteredTopK.filter((c) => eligibleIds.has(c.id));
    } else {
      returned = eligible.slice(0, filters.topK);
    }

    const returnedIds = new Set(returned.map((c) => c.id));
    const droppedFromTopK =
      mode === "post"
        ? unfilteredTopK.filter((c) => !eligibleIds.has(c.id)).length
        : 0;

    const missedEligible = eligible.filter((c) => !returnedIds.has(c.id));
    const band = selectivityBand(eligible.length, CORPUS.length);
    const hasRestrictedLeak = returned.some((c) => c.access === "restricted");
    const targetReturned = returned.some((c) => c.isTargetAnswer);

    return {
      eligible,
      eligibleIds,
      returned,
      returnedIds,
      droppedFromTopK,
      missedEligible,
      band,
      hasRestrictedLeak,
      targetReturned,
    };
  }, [filters, mode]);

  const predicateJson = useMemo(() => buildPredicateJson(filters), [filters]);

  const handleReset = () => {
    setMode(INITIAL_MODE);
    setFilters(INITIAL_FILTERS);
  };

  const bannerKind =
    analysis.eligible.length === 0 ||
    analysis.returned.length === 0 ||
    analysis.hasRestrictedLeak
      ? "warn"
      : analysis.targetReturned
        ? "good"
        : "neutral";

  const statusSummary = (() => {
    const modeLabel =
      mode === "post"
        ? "Post-filtering"
        : mode === "pre"
          ? "Pre-filtering"
          : "Filter-aware single-stage";
    if (analysis.eligible.length === 0) {
      return `${modeLabel} returned 0 of ${filters.topK} requested chunks because 0 of 12 indexed chunks match the current predicate (zero-results trap).`;
    }
    if (analysis.returned.length === 0) {
      return `${modeLabel} returned 0 of ${filters.topK} requested chunks: all top-${filters.topK} vector matches failed the filter, missing ${analysis.eligible.length} valid matching chunk${analysis.eligible.length === 1 ? "" : "s"} (${analysis.eligible.map((c) => c.id).join(", ")}).`;
    }
    if (analysis.hasRestrictedLeak) {
      return `${modeLabel} returned ${analysis.returned.length} chunks (${analysis.returned.map((c) => c.id).join(", ")}), including restricted chunk C02 because no access filter is active.`;
    }
    const underfilled =
      analysis.returned.length <
      Math.min(filters.topK, analysis.eligible.length)
        ? ` Under-filled: missed ${analysis.missedEligible.length} valid chunk(s).`
        : "";
    return `${modeLabel} returned ${analysis.returned.length} chunk${analysis.returned.length === 1 ? "" : "s"} (${analysis.returned.map((c) => c.id).join(", ")}) from ${analysis.eligible.length} matching chunk${analysis.eligible.length === 1 ? "" : "s"} (${Math.round((analysis.eligible.length / CORPUS.length) * 100)}% match rate).${underfilled}`;
  })();

  return (
    <div className="lab">
      <div className="lab-head">
        <span>INTERACTIVE SIMULATION · NORTHSTAR POLICY INDEX</span>
        <span>
          Query: &ldquo;What is the home-office equipment budget?&rdquo;
        </span>
      </div>
      <div className="lab-body">
        <div className={styles.disclosure}>
          <strong>Simulation note:</strong> The 12 chunks and similarity scores
          below are an illustrative teaching corpus, not a live vector database.
          Production vector stores hold millions of chunks and use approximate
          indexes (such as HNSW or IVF) plus inverted or bitmap metadata
          indexes.
        </div>

        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>1. Execution strategy</span>
          <div
            className={styles.buttonRow}
            role="group"
            aria-label="Choose execution strategy"
            aria-describedby={statusId}
          >
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={mode === "post"}
              onClick={() => setMode("post")}
            >
              Post-filtering (ANN → filter)
            </button>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={mode === "pre"}
              onClick={() => setMode("pre")}
            >
              Pre-filtering (filter → vector)
            </button>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={mode === "single-stage"}
              onClick={() => setMode("single-stage")}
            >
              Filter-aware (single-stage)
            </button>
          </div>
        </div>

        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>2. Quick filter presets</span>
          <div
            className={styles.buttonRow}
            role="group"
            aria-label="Choose filter preset"
            aria-describedby={statusId}
          >
            {PRESETS.map((preset) => {
              const isActive = filtersEqual(filters, preset.filters);
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={styles.presetBtn}
                  aria-pressed={isActive}
                  onClick={() => setFilters(preset.filters)}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>
            3. Structured metadata predicates (combined with AND)
          </span>
          <div className={styles.predicateGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor={regionId}>
                region
              </label>
              <select
                id={regionId}
                className={styles.selectInput}
                value={filters.region}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    region: e.target.value as RegionFilter,
                  }))
                }
              >
                <option value="any">Any region</option>
                <option value="EU">region = &quot;EU&quot;</option>
                <option value="US">region = &quot;US&quot;</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor={yearId}>
                year
              </label>
              <select
                id={yearId}
                className={styles.selectInput}
                value={filters.year}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    year: e.target.value as YearFilter,
                  }))
                }
              >
                <option value="any">Any year</option>
                <option value="2025+">year &gt;= 2025</option>
                <option value="2026">year = 2026</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor={deptId}>
                department
              </label>
              <select
                id={deptId}
                className={styles.selectInput}
                value={filters.department}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    department: e.target.value as DepartmentFilter,
                  }))
                }
              >
                <option value="any">Any department</option>
                <option value="HR">department = &quot;HR&quot;</option>
                <option value="Finance">
                  department = &quot;Finance&quot;
                </option>
                <option value="Engineering">
                  department = &quot;Engineering&quot;
                </option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor={accessId}>
                access
              </label>
              <select
                id={accessId}
                className={styles.selectInput}
                value={filters.access}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    access: e.target.value as AccessFilter,
                  }))
                }
              >
                <option value="any">Any access (unsafe)</option>
                <option value="public">access = &quot;public&quot;</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor={statusSelectId}>
                status
              </label>
              <select
                id={statusSelectId}
                className={styles.selectInput}
                value={filters.status}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    status: e.target.value as StatusFilter,
                  }))
                }
              >
                <option value="any">Any status</option>
                <option value="active">status = &quot;active&quot;</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <span className={styles.fieldLabel}>top-k requested</span>
              <div
                className={styles.buttonRow}
                role="group"
                aria-label="Choose top-k limit"
              >
                <button
                  type="button"
                  className={styles.toggleBtn}
                  aria-pressed={filters.topK === 3}
                  onClick={() => setFilters((prev) => ({ ...prev, topK: 3 }))}
                >
                  k = 3
                </button>
                <button
                  type="button"
                  className={styles.toggleBtn}
                  aria-pressed={filters.topK === 5}
                  onClick={() => setFilters((prev) => ({ ...prev, topK: 5 }))}
                >
                  k = 5
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>Compiled filter predicate</span>
          <pre className={styles.codePreview}>{predicateJson}</pre>
        </div>

        <div className={styles.summaryStrip}>
          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>Match rate (selectivity)</div>
            <div className={styles.metricValue}>
              {analysis.eligible.length} / {CORPUS.length}
            </div>
            <div className={styles.metricSub}>{analysis.band.label}</div>
          </div>
          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>Returned chunks</div>
            <div className={styles.metricValue}>
              {analysis.returned.length} / {filters.topK}
            </div>
            <div className={styles.metricSub}>
              {analysis.targetReturned
                ? "Target answer C07 retrieved"
                : "Target answer C07 not returned"}
            </div>
          </div>
          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>Execution behavior</div>
            <div className={styles.metricValue}>
              {mode === "post"
                ? `${analysis.droppedFromTopK} dropped`
                : mode === "pre"
                  ? "Allow-list scan"
                  : "Inline HNSW"}
            </div>
            <div className={styles.metricSub}>
              {mode === "post"
                ? `Checked top-${filters.topK} ANN candidates first`
                : mode === "pre"
                  ? `Scored inside ${analysis.eligible.length}-chunk allow-list`
                  : "Evaluated predicates during graph hops"}
            </div>
          </div>
        </div>

        <div className={styles.pipelineBox}>
          <div className={styles.diagramTitle}>Live execution trace</div>
          <div className={styles.flowSteps}>
            <span className={styles.flowNode}>12 indexed chunks</span>
            <span className={styles.flowArrow} aria-hidden="true">
              →
            </span>
            {mode === "post" ? (
              <>
                <span className={styles.flowNode}>
                  ANN top-{filters.topK} (unfiltered)
                </span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span
                  className={`${styles.flowNode} ${
                    analysis.droppedFromTopK > 0 ? styles.flowNodeWarn : ""
                  }`}
                >
                  Filter discards {analysis.droppedFromTopK}
                </span>
              </>
            ) : mode === "pre" ? (
              <>
                <span className={`${styles.flowNode} ${styles.flowNodeAccent}`}>
                  Inverted index allow-list: {analysis.eligible.length} chunks
                </span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span className={styles.flowNode}>
                  Vector rank inside allow-list
                </span>
              </>
            ) : (
              <>
                <span className={`${styles.flowNode} ${styles.flowNodeAccent}`}>
                  Filter-aware HNSW traversal (check predicate per hop)
                </span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span className={styles.flowNode}>
                  Keep top-{filters.topK} valid neighbors
                </span>
              </>
            )}
            <span className={styles.flowArrow} aria-hidden="true">
              →
            </span>
            <span
              className={`${styles.flowNode} ${
                analysis.returned.length === 0
                  ? styles.flowNodeWarn
                  : analysis.targetReturned
                    ? styles.flowNodeGood
                    : ""
              }`}
            >
              {analysis.returned.length} returned
            </span>
          </div>
          <p className="micro" style={{ marginTop: 10, marginBottom: 0 }}>
            <strong>At production scale:</strong> {analysis.band.scaleNote}
          </p>
        </div>

        <div
          id={statusId}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={`${styles.statusBanner} ${
            bannerKind === "warn"
              ? styles.statusBannerWarn
              : bannerKind === "good"
                ? styles.statusBannerGood
                : ""
          }`}
        >
          {statusSummary}
        </div>

        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>
            Indexed chunks (ordered by vector similarity)
          </span>
          <ul
            className={styles.chunkList}
            aria-label="Indexed policy chunks and retrieval outcomes"
          >
            {CORPUS.map((chunk, index) => {
              const matches = analysis.eligibleIds.has(chunk.id);
              const returnedRank = analysis.returned.findIndex(
                (r) => r.id === chunk.id,
              );
              const isReturned = returnedRank !== -1;
              const isMissedByPost =
                mode === "post" &&
                matches &&
                !isReturned &&
                index >= filters.topK;

              const regionMismatch =
                filters.region !== "any" && chunk.region !== filters.region;
              const yearMismatch =
                (filters.year === "2025+" && chunk.year < 2025) ||
                (filters.year === "2026" && chunk.year !== 2026);
              const deptMismatch =
                filters.department !== "any" &&
                chunk.department !== filters.department;
              const accessMismatch =
                filters.access !== "any" && chunk.access !== filters.access;
              const statusMismatch =
                filters.status !== "any" && chunk.status !== filters.status;

              return (
                <li
                  key={chunk.id}
                  className={`${styles.chunkItem} ${
                    isReturned
                      ? styles.chunkReturned
                      : !matches
                        ? styles.chunkFiltered
                        : ""
                  }`}
                >
                  <div className={styles.chunkHeader}>
                    <span className={styles.chunkTitle}>
                      {chunk.id} · {chunk.title}
                    </span>
                    <span className={styles.chunkScore}>
                      sim {chunk.similarity.toFixed(2)} (raw #{index + 1})
                    </span>
                  </div>
                  <div className={styles.badgeRow}>
                    <span
                      className={`${styles.metaBadge} ${
                        regionMismatch ? styles.metaBadgeMismatch : ""
                      }`}
                    >
                      region:{chunk.region}
                    </span>
                    <span
                      className={`${styles.metaBadge} ${
                        yearMismatch ? styles.metaBadgeMismatch : ""
                      }`}
                    >
                      year:{chunk.year}
                    </span>
                    <span
                      className={`${styles.metaBadge} ${
                        deptMismatch ? styles.metaBadgeMismatch : ""
                      }`}
                    >
                      dept:{chunk.department}
                    </span>
                    <span
                      className={`${styles.metaBadge} ${
                        accessMismatch ? styles.metaBadgeMismatch : ""
                      }`}
                    >
                      access:{chunk.access}
                    </span>
                    <span
                      className={`${styles.metaBadge} ${
                        statusMismatch ? styles.metaBadgeMismatch : ""
                      }`}
                    >
                      status:{chunk.status}
                    </span>

                    {isReturned ? (
                      <span
                        className={`${styles.stateTag} ${styles.stateReturned}`}
                      >
                        Returned #{returnedRank + 1}
                      </span>
                    ) : !matches ? (
                      <span
                        className={`${styles.stateTag} ${styles.stateDropped}`}
                      >
                        Filtered out
                      </span>
                    ) : isMissedByPost ? (
                      <span
                        className={`${styles.stateTag} ${styles.stateMissed}`}
                      >
                        Missed by post-filter
                      </span>
                    ) : (
                      <span
                        className={`${styles.stateTag} ${styles.stateEligible}`}
                      >
                        Eligible (beyond k)
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lab-actions">
          <button type="button" onClick={handleReset}>
            Reset
          </button>
          <span className="micro">
            Compare Post-filtering vs Pre-filtering on the same predicate.
          </span>
        </div>
      </div>
    </div>
  );
}
