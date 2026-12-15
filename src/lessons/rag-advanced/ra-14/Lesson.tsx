import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import styles from "./lesson.module.css";
import { MetadataFilterLab } from "./MetadataFilterLab";

export default function Lesson() {
  return (
    <LessonFrame
      number="14"
      title="Metadata filtering"
      lead="Vector similarity finds passages on a related topic, not passages that satisfy hard business rules. Learn how structured metadata predicates, pre-filtering, post-filtering, and selectivity shape real RAG retrieval."
      chapter={{
        label: "RAG Advanced",
        href: "/course/chapter-r1",
      }}
    >
      <section id="roadmap">
        <div className="eyebrow">01 · Roadmap</div>
        <h2>What you will learn</h2>
        <p>
          In{" "}
          <Link className="text-link" href="/learn/genai-basics/c8-03">
            Semantic search and vector databases (Lesson 8.3)
          </Link>
          , you saw how embeddings place passages with similar meanings near
          each other. In production RAG, however, a passage can be semantically
          close to a user&apos;s question and still be expired, from the wrong
          region, or restricted to another role.
        </p>
        <p>
          <strong>Metadata filtering</strong> pairs vector search with exact
          rules on structured fields attached to each chunk. We will cover four
          connected ideas in order:
        </p>
        <ol className={styles.roadmapList}>
          <li>
            <strong>Structured metadata predicates:</strong> exact rules (such
            as <code>region = &quot;EU&quot;</code> or{" "}
            <code>year &gt;= 2025</code>) stored alongside each chunk&apos;s
            vector.
          </li>
          <li>
            <strong>Pre-filtering vs. post-filtering:</strong> why the order of
            filtering and vector search changes both recall and result count.
          </li>
          <li>
            <strong>Selectivity and hybrid retrieval:</strong> how the share of
            matching chunks affects index performance, and how modern vector
            databases combine metadata filters with graph or hybrid search.
          </li>
          <li>
            <strong>Interactive execution planner:</strong> test predicates and
            execution strategies on a 12-chunk company policy index.
          </li>
        </ol>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Running example · Northstar Operations policy index
          </div>
          <p>
            An employee in Berlin asks the company assistant:{" "}
            <em>&ldquo;What is the home-office equipment budget?&rdquo;</em> The
            index holds 12 policy chunks across regions (<code>EU</code>,{" "}
            <code>US</code>), years (<code>2022</code>–<code>2026</code>),
            departments (<code>HR</code>, <code>Finance</code>,{" "}
            <code>Engineering</code>), access tiers (<code>public</code>,{" "}
            <code>restricted</code>), and lifecycle states (<code>active</code>,{" "}
            <code>archived</code>).
          </p>
          <p>
            The right answer sits in chunk <code>C07</code> (2026 EU HR public
            active, €1,200)—but its vector similarity is <code>0.79</code>,
            behind six archived, US, or restricted chunks.
          </p>
        </div>
      </section>

      <section id="structured-predicates">
        <div className="eyebrow">02 · Structured predicates</div>
        <h2>Structured metadata predicates</h2>
        <p>
          <strong>Metadata</strong> is structured information stored alongside a
          chunk&apos;s text and embedding vector—typically flat key-value pairs
          using strings, numbers, booleans, or string lists. A{" "}
          <strong>metadata predicate</strong> is an exact logical rule over
          those fields using operators such as <code>=</code>,{" "}
          <code>&gt;=</code>, <code>IN</code>, <code>AND</code>, and{" "}
          <code>OR</code>.
        </p>
        <p>
          Embeddings capture soft topical similarity, not hard boundaries. Two
          policies that differ only by the year <code>2022</code> vs.{" "}
          <code>2026</code> or the label <code>US</code> vs. <code>EU</code>{" "}
          often sit almost on top of each other in vector space.
        </p>
        <p>
          Think of shopping on an online bookstore: browsing &ldquo;books like
          this one&rdquo; is semantic similarity, while checking{" "}
          <em>In stock = true</em> and <em>Price &lt;= $25</em> is a structured
          predicate. You would not rely on book descriptions alone to enforce
          whether a book is in stock.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            In the running example · Separating soft meaning from hard rules
          </div>
          <p>
            Unfiltered top-3 vector search for the Berlin employee returns{" "}
            <code>C01</code> (2022 US archived, 0.94), <code>C02</code> (2025 US
            restricted executive allowance, 0.91), and <code>C03</code> (2023 EU
            archived, 0.88).
          </p>
          <p>
            Adding the structured predicate{" "}
            <code>
              region = &quot;EU&quot; AND year &gt;= 2025 AND department =
              &quot;HR&quot; AND access = &quot;public&quot; AND status =
              &quot;active&quot;
            </code>{" "}
            rules out stale, wrong-region, and restricted chunks before the
            answer is generated.
          </p>
        </div>

        <div className="callout">
          <strong>Schema tip:</strong> Keep filterable metadata flat,
          consistently typed, and standardized at ingestion time (for example,
          store <code>year: 2026</code> as an integer and canonical lowercase or
          enum codes like <code>&quot;EU&quot;</code>). Inconsistent spelling
          such as <code>&quot;Europe&quot;</code> vs.{" "}
          <code>&quot;EU&quot;</code> silently breaks exact predicates.
        </div>
      </section>

      <section id="pre-vs-post">
        <div className="eyebrow">03 · Execution order</div>
        <h2>Pre-filtering vs. post-filtering</h2>
        <p>
          Once you have both a query vector and a metadata predicate, the
          retrieval engine must decide <em>when</em> to apply the filter. That
          order creates three distinct execution strategies.
        </p>

        <div className={styles.compareGrid}>
          <div className={styles.compareCard}>
            <h3>Post-filtering (search first, filter later)</h3>
            <p>
              The engine runs approximate nearest-neighbor (ANN) search across
              the whole index to fetch the top-<em>k</em> chunks, then discards
              any chunk that fails the metadata predicate.
            </p>
            <p>
              <strong>Risk:</strong> If the top-<em>k</em> unfiltered neighbors
              fail the predicate, you receive fewer than <em>k</em> chunks—or{" "}
              <strong>zero results</strong>, even when valid chunks exist lower
              down.
            </p>
          </div>
          <div className={styles.compareCard}>
            <h3>Pre-filtering (filter first, search inside)</h3>
            <p>
              The engine resolves the predicate first—usually with an inverted
              or bitmap metadata index—to build an <strong>allow-list</strong>{" "}
              of eligible chunk IDs, then ranks vectors only within that subset.
            </p>
            <p>
              <strong>Trade-off:</strong> Every returned chunk satisfies the
              filter, up to the available matches. On large graph indexes,
              however, a tiny allow-list can leave sparse, disconnected regions
              unless the engine adapts.
            </p>
          </div>
        </div>

        <div className={styles.diagramBox}>
          <div className={styles.diagramTitle}>
            Execution comparison on Northstar (k = 3, strict EU HR 2025+ filter)
          </div>
          <div className={styles.flowGrid}>
            <div className={styles.flowLane}>
              <div className={styles.flowLaneTitle}>
                <span>Post-filtering</span>
                <span>0 / 3 returned (empty-set trap)</span>
              </div>
              <div className={styles.flowSteps}>
                <span className={styles.flowNode}>12 chunks</span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span className={styles.flowNode}>
                  Top-3 ANN: C01, C02, C03
                </span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span className={`${styles.flowNode} ${styles.flowNodeWarn}`}>
                  Filter drops all 3
                </span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span className={`${styles.flowNode} ${styles.flowNodeWarn}`}>
                  0 returned (C07 missed)
                </span>
              </div>
            </div>

            <div className={styles.flowLane}>
              <div className={styles.flowLaneTitle}>
                <span>Pre-filtering</span>
                <span>2 / 2 valid chunks returned</span>
              </div>
              <div className={styles.flowSteps}>
                <span className={styles.flowNode}>12 chunks</span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span className={`${styles.flowNode} ${styles.flowNodeAccent}`}>
                  Allow-list: C07, C09
                </span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span className={styles.flowNode}>Rank vectors in subset</span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span className={`${styles.flowNode} ${styles.flowNodeGood}`}>
                  C07 (0.79), C09 (0.74)
                </span>
              </div>
            </div>

            <div className={styles.flowLane}>
              <div className={styles.flowLaneTitle}>
                <span>Filter-aware single-stage traversal</span>
                <span>2 / 2 valid chunks returned</span>
              </div>
              <div className={styles.flowSteps}>
                <span className={styles.flowNode}>12 chunks</span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span className={`${styles.flowNode} ${styles.flowNodeAccent}`}>
                  Check predicate during HNSW hops (or exact scan if tiny)
                </span>
                <span className={styles.flowArrow} aria-hidden="true">
                  →
                </span>
                <span className={`${styles.flowNode} ${styles.flowNodeGood}`}>
                  C07 (0.79), C09 (0.74)
                </span>
              </div>
            </div>
          </div>
        </div>

        <p>
          Modern vector databases typically go beyond naive pre- or
          post-filtering. Systems such as Qdrant, Weaviate, and Pinecone use{" "}
          <strong>filter-aware single-stage traversal</strong> (evaluating
          metadata predicates during graph hops, or using specialized routing
          such as ACORN) and automatically fall back to a fast exact vector scan
          when the allow-list is very small.
        </p>
      </section>

      <section id="selectivity-and-hybrid">
        <div className="eyebrow">04 · Selectivity &amp; hybrid retrieval</div>
        <h2>Selectivity and hybrid retrieval</h2>
        <p>
          In filtered vector search, practitioners use{" "}
          <strong>selectivity</strong> (here called <strong>match rate</strong>{" "}
          to avoid confusion, because SQL planners and vector-DB docs sometimes
          invert &ldquo;high&rdquo; and &ldquo;low&rdquo;) to describe the share
          of indexed chunks that satisfy a filter.
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Filter width</th>
                <th>Typical match rate</th>
                <th>Post-filtering risk</th>
                <th>How modern engines handle it</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Broad</strong> (e.g., <code>status = active</code>)
                </td>
                <td>60%–95% of chunks</td>
                <td>
                  Usually returns results, though noisy archived/restricted top
                  hits can still under-fill top-<em>k</em>.
                </td>
                <td>
                  Filter-aware graph traversal checks the predicate per hop with
                  little extra latency.
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Moderate</strong> (e.g.,{" "}
                  <code>region = EU AND status = active</code>)
                </td>
                <td>15%–60% of chunks</td>
                <td>
                  Frequently returns fewer than <em>k</em> chunks unless you
                  over-fetch aggressively.
                </td>
                <td>
                  Inverted-index allow-list paired with filter-aware ANN search
                  preserves full top-<em>k</em> recall.
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Narrow</strong> (e.g., single tenant or strict
                  multi-field filter)
                </td>
                <td>&lt; 5% (often 0.01% at scale)</td>
                <td>
                  High risk of returning 0 chunks even when valid answers exist.
                </td>
                <td>
                  Exact brute-force scan over the small allow-list (or tenant
                  partitioning) is often faster and exact.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          In production RAG, metadata filtering also works alongside{" "}
          <strong>hybrid retrieval</strong>—combining dense semantic vectors and
          sparse keyword search (such as BM25). Applying the same structured
          allow-list to both legs keeps keyword matches and semantic matches
          inside the exact same allowed scope before scores are fused.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Two production guardrails · Security and zero-result fallbacks
          </div>
          <ul>
            <li>
              <strong>
                Enforce access control in the retriever, not the prompt:
              </strong>{" "}
              Always apply tenant and permission predicates (such as{" "}
              <code>access = &quot;public&quot;</code> or user group IDs) during
              retrieval. Asking the LLM to &ldquo;ignore restricted
              chunks&rdquo; after retrieval still exposes private data to prompt
              injection and leakage.
            </li>
            <li>
              <strong>Guard against over-constrained self-querying:</strong>{" "}
              When an LLM translates a natural-language question into structured
              filters (often called <em>self-querying</em>), it can occasionally
              invent a too-strict filter that returns 0 chunks. Production
              pipelines handle this by relaxing optional predicates (like{" "}
              <code>year</code> or <code>department</code>) on retry—while{" "}
              <strong>never</strong> relaxing security or tenant filters.
            </li>
          </ul>
        </div>
      </section>

      <section id="explore">
        <div className="eyebrow">05 · Interactive lab</div>
        <h2>Try it: Metadata filter &amp; execution planner</h2>
        <p>
          Inspect how execution order and predicate strictness change what the
          Northstar Operations retriever returns for{" "}
          <em>&ldquo;What is the home-office equipment budget?&rdquo;</em>
        </p>
        <ol className={styles.stepsList}>
          <li>
            Start with the default <strong>Post-filtering</strong> strategy and{" "}
            <strong>Strict EU HR 2025+</strong> preset: notice that all top-3
            vector matches are dropped, returning <strong>0 chunks</strong> even
            though <code>C07</code> and <code>C09</code> exist.
          </li>
          <li>
            Switch execution strategy to <strong>Pre-filtering</strong> (or{" "}
            <strong>Filter-aware</strong>): both <code>C07</code> and{" "}
            <code>C09</code> appear immediately at ranks #1 and #2.
          </li>
          <li>
            Select <strong>Unfiltered baseline</strong> and observe how{" "}
            <code>C02</code> (a <code>restricted</code> Finance chunk) leaks
            into the top 3 when no <code>access</code> filter is enforced.
          </li>
          <li>
            Try <strong>Over-constrained (0 matches)</strong> to see the
            zero-results trap, then relax <code>year</code> or{" "}
            <code>region</code> while keeping <code>access = public</code>{" "}
            locked.
          </li>
        </ol>

        <MetadataFilterLab />
      </section>

      <section id="quick-questions">
        <div className="eyebrow">06 · Common misconceptions</div>
        <h2>Quick questions</h2>
        <div className={styles.qaList}>
          <div className={styles.qaItem}>
            <h3>
              Can I just add &ldquo;only 2026 EU public HR docs&rdquo; to the
              embedding query instead of using metadata?
            </h3>
            <p>
              No. Embeddings blend those words into a single continuous vector
              and cannot guarantee hard exclusions; an archived 2022 policy with
              matching vocabulary can still outscore the 2026 document.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>
              Does over-fetching (for example, fetching top-50 instead of top-3)
              solve post-filtering?
            </h3>
            <p>
              Over-fetching helps on moderate filters, but it cannot guarantee
              recall on narrow filters: in a 10-million-chunk index where only
              0.05% of chunks belong to a tenant, even top-500 unfiltered vector
              matches can contain zero matching chunks.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>
              If a strict filter returns zero chunks, should the system drop all
              filters and retry?
            </h3>
            <p>
              Only drop optional user-intent filters (like a guessed year or
              department). Never drop security, access-tier, or tenant-isolation
              predicates during a fallback retry.
            </p>
          </div>
        </div>
      </section>

      <Check
        id="check-execution"
        title="Check: Pre-filtering vs. post-filtering"
        question="In the Northstar index (k = 3), the top-3 unfiltered vector matches are C01 (2022 US archived), C02 (2025 US restricted), and C03 (2023 EU archived), while the target chunk C07 (2026 EU HR public active) sits at unfiltered rank #7. What happens when you run post-filtering vs. pre-filtering with the strict EU HR 2025+ public active predicate?"
        options={[
          "Both post-filtering and pre-filtering return C07 at rank #1, only with different latency.",
          "Post-filtering returns C07 at rank #1, while pre-filtering drops C07 because its similarity is below 0.80.",
          "Post-filtering returns 0 chunks because all top-3 unfiltered hits fail the predicate, while pre-filtering restricts search to matching chunks and returns C07 at rank #1.",
          "Pre-filtering returns restricted chunk C02 because its vector similarity (0.91) overrides the metadata predicate.",
        ]}
        correct={2}
        explanation="Post-filtering inspects only the top-3 unfiltered vector hits (C01, C02, C03) and discards all three, leaving 0 results. Pre-filtering resolves the allow-list (C07, C09) first and ranks vectors inside it, returning C07 at #1."
        wrongFeedback={[
          "Post-filtering only filters the top-3 unfiltered vector hits (C01, C02, C03); since none of them match, it cannot reach C07 at rank #7.",
          "Neither strategy enforces an arbitrary 0.80 similarity cutoff; pre-filtering ranks every chunk inside the matching allow-list, which includes C07 (0.79).",
          "",
          "Structured metadata predicates are hard constraints, not soft score bonuses—C02 fails access = public and region = EU, so pre-filtering excludes it before vector ranking.",
        ]}
      />

      <Check
        id="check-selectivity"
        title="Check: Selectivity and access control"
        question="A multi-tenant RAG assistant uses an LLM to extract optional metadata filters (such as year and department) from a user's question, alongside a mandatory tenant_id and access = public filter. When the combined filter returns 0 chunks, what is the safest recovery step?"
        options={[
          "Remove every predicate, including tenant_id and access, so the vector search always returns top-k results.",
          "Keep tenant_id and access = public locked, and relax or drop only the optional LLM-extracted predicates (such as year or department) before retrying.",
          "Switch to post-filtering without changing any predicates so that the vector index ignores the empty allow-list.",
          "Pass all restricted chunks to the LLM and instruct it in the system prompt not to quote private policies.",
        ]}
        correct={1}
        explanation="Security and tenant-isolation predicates must stay enforced on every query. Relaxing only optional user-intent predicates avoids the zero-results trap without risking cross-tenant or restricted data leaks."
        wrongFeedback={[
          "Dropping tenant_id and access exposes restricted or other-tenant documents to the model and user.",
          "",
          "If zero chunks satisfy the predicate, post-filtering will also discard every candidate and return 0 chunks.",
          "Prompt instructions cannot reliably prevent data leakage once restricted chunks enter the model's context window; access control belongs in retrieval filtering.",
        ]}
      />

      <section id="takeaway">
        <div className={styles.takeawayBox}>
          <div className="eyebrow" style={{ color: "var(--inverse-muted)" }}>
            Key takeaway
          </div>
          <h2>Pair vector similarity with exact metadata boundaries.</h2>
          <ul>
            <li>
              Use <strong>structured metadata predicates</strong> for hard rules
              (freshness, region, tenant, permissions) that vector similarity
              cannot guarantee.
            </li>
            <li>
              Avoid naive <strong>post-filtering</strong> on moderate or narrow
              filters—it under-fills top-<em>k</em> or returns zero results when
              non-matching chunks crowd the top of vector space.
            </li>
            <li>
              Prefer <strong>pre-filtering</strong> or{" "}
              <strong>filter-aware single-stage traversal</strong>, and let the
              engine switch to an exact scan when a narrow filter produces a
              small allow-list.
            </li>
            <li>
              Enforce <strong>access control in retrieval</strong>, and when
              handling zero-result fallbacks, relax only optional filters—never
              security or tenant predicates.
            </li>
          </ul>
          <p className={styles.takeawayNote}>
            Continue in{" "}
            <Link href="/course/chapter-r1">RAG Advanced chapter contents</Link>
            .
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
