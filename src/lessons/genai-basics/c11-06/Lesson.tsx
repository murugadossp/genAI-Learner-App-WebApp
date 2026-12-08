import Image from "next/image";
import monitoring_tracing_drift_img from "./images/monitoring-tracing-drift.webp";
import request_trace_spans_img from "./images/request-trace-spans.webp";
import three_drift_types_img from "./images/three-drift-types.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { AnomalyInvestigatorLab } from "./AnomalyInvestigatorLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="11.6"
      chapter={{ label: "Operating AI Systems", href: "/course/chapter-11" }}
      title="Tracing, monitoring and drift"
      lead="An AI system can return a successful web response (HTTP 200 OK) in under two seconds and still give customers wrong answers. Learn to combine live monitoring signals, request traces, and baseline comparisons to diagnose what changed."
    >
      <section id="why-uptime-misses">
        <h2 tabIndex={-1}>200 OK does not mean the answer is right.</h2>
        <p>
          In this lesson you will combine three practices to investigate live AI
          problems: <strong>monitoring</strong> (tracking aggregated signals
          across many requests), <strong>tracing</strong> (inspecting the
          step-by-step path of a single request), and checking for{" "}
          <strong>drift</strong> (a sustained or sudden shift between an earlier
          reference period, the <strong>baseline</strong>, and the current
          period under investigation, the <strong>live window</strong>).
        </p>
        <p>
          Our running example is <strong>BrightLeaf</strong>, an online
          plant-shop assistant that answers customer questions in three steps:
          search store docs, draft a reply with a language model, and run a
          short format check.
        </p>
        <p>
          Suppose BrightLeaf&apos;s server stays up with{" "}
          <strong>HTTP 200 OK</strong> (a successful web response) and{" "}
          <strong>p95 latency</strong> (the end-to-end time at or below which
          95% of all measured requests finish in that week) holds steady at 1.8
          seconds. Yet customers suddenly receive replies quoting an old 30-day
          return window instead of the store&apos;s current 14-day policy.
        </p>
        <figure className={styles.figure}>
          <Image
            src={monitoring_tracing_drift_img}
            alt="Investigating live AI anomalies: three left-to-right cards connect 1. Monitoring (Spot an aggregate shift) to 2. Tracing (Inspect affected traces) to 3. Baseline check (Compare what changed), paired with a restaurant-kitchen analogy."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Monitoring spots a shift across traffic, traces locate the step
            inside affected requests, and baseline checks test what changed.
          </figcaption>
        </figure>
        <p>
          A single trace cannot prove a system-wide cause by itself, and not
          every incident is drift — sometimes a slow database or search index
          creates a latency bottleneck while inputs and outputs stay unchanged.
          Everyday example: a restaurant kitchen can send every plate out on
          time while accidentally using salt instead of sugar.
        </p>
      </section>

      <section id="request-traces">
        <h2 tabIndex={-1}>Traces show what happened inside one request.</h2>
        <p>
          A <strong>trace</strong> records the instrumented steps of one
          customer request (real traces can be partial when an untracked step
          runs or fails). Each recorded step is a <strong>span</strong> showing
          when it ran, how long it took, its execution status, and whatever
          metadata that step logs — such as a retrieved document or{" "}
          <strong>model snapshot</strong> (specific dated model version, like{" "}
          <code>v04-01</code>).
        </p>
        <p>
          In BrightLeaf, one top-level parent span (<code>Handle request</code>)
          wraps three sequential child spans: <code>Search store docs</code>,{" "}
          <code>Draft reply</code>, and <code>Format &amp; check</code>. If a
          step times out or fails, BrightLeaf triggers a{" "}
          <strong>fallback</strong> (a safe handoff to store support).
        </p>
        <div className={styles.callout}>
          <h3>In our running example: one bad return-policy trace</h3>
          <p>
            A customer asks, &ldquo;Can I return a plant after 20 days?&rdquo;
            The full trace finishes in 1.6 s with HTTP 200 OK. Inside it,{" "}
            <code>Search store docs</code> ran in 0.3 s with status{" "}
            <code>OK</code>, but returned <code>returns-2024.pdf</code> (stale),
            so <code>Draft reply</code> on snapshot <code>v04-01</code>{" "}
            faithfully quoted the old 30-day rule.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={request_trace_spans_img}
            alt="Inside one request trace: a parent span Handle request (1.6 s) sits above three sequential child span bars — Search store docs (0.3 s, OK, stale doc), Draft reply (1.1 s, OK, v04-01), and Format & check (0.2 s, OK) — with a parcel-tracking analogy."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Execution status (OK) and data freshness (stale doc) are separate
            clues on the same trace timeline.
          </figcaption>
        </figure>
        <p>
          Notice what the trace shows and what it does not: this trace locates
          the stale file at retrieval, while comparing pass rates and retrieval
          counts across a batch of baseline and live traces tests whether that
          pattern explains the wider drop. Everyday example: a parcel tracking
          timeline shows whether a late delivery stalled at the warehouse, in
          transit, or at the local depot.
        </p>
        <p>
          In production, teams scrub personal details (names, emails, order
          addresses) before storing trace payloads and inspect targeted and
          random samples rather than reading every single request.
        </p>
      </section>

      <section id="live-monitoring-and-drift">
        <h2 tabIndex={-1}>
          Monitoring spots shifts; baseline checks show what changed.
        </h2>
        <p>
          While a trace zooms into one request, <strong>monitoring</strong>{" "}
          tracks aggregated signals across many requests over a time window. To
          compare weeks fairly, each metric needs a clear population:
        </p>
        <ul>
          <li>
            <strong>p95 latency (all measured requests):</strong> the time at or
            below which 95% of requests (including timeouts and handoffs)
            finish. Teams prefer p95 over averages because a fast majority can
            hide a slow tail of frustrated users.
          </li>
          <li>
            <strong>Fallback rate (all requests):</strong> the share of incoming
            requests handed off to store support because a step failed or timed
            out (2% in BrightLeaf&apos;s baseline week).
          </li>
          <li>
            <strong>
              Sampled quality pass rate (scored non-fallback replies):
            </strong>{" "}
            the share of sampled ordinary replies passing BrightLeaf&apos;s
            rubric for policy accuracy and its 80-word conciseness rule (94% at
            baseline). If a draft exceeds 80 words,{" "}
            <code>Format &amp; check</code> logs <code>length_warning</code> and
            still sends the reply rather than handing off.
          </li>
        </ul>
        <p>
          Comparing the same measure across a <strong>baseline window</strong>{" "}
          and a <strong>live window</strong> helps separate three common sources
          of <strong>drift</strong>:
        </p>
        <ul>
          <li>
            <strong>Input drift (customer request mix):</strong> what users ask
            changes over time. In BrightLeaf, outdoor frost questions jump from
            4% of messages at baseline to 28% during a sudden spring freeze — a
            topic missing from winter care sheets.
          </li>
          <li>
            <strong>Data drift (retrieved content):</strong> the documents
            behind retrieval go stale or change. In BrightLeaf, outdated{" "}
            <code>returns-2024.pdf</code> rises from 2% of return-policy lookups
            at baseline to 42% live after an old folder is re-indexed.
          </li>
          <li>
            <strong>Behavior drift (response behavior):</strong> an upstream
            model or prompt changes how the system answers. When an{" "}
            <strong>unpinned model alias</strong> (a model name that
            automatically points to newer versions) switches from snapshot{" "}
            <code>v04-01</code> to <code>v06-15</code> with the same prompt and
            80-word rule, replies triggering <code>length_warning</code> rise
            from 3% to 24%.
          </li>
        </ul>
        <figure className={styles.figure}>
          <Image
            src={three_drift_types_img}
            alt="Three ways live traffic drifts: a Baseline versus Live comparison table shows Input drift (4% to 28% frost topics), Data drift (2% to 42% stale doc), and Behavior drift (3% to 24% over 80 words), with an autumn heating-plan analogy."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Compare the same denominator across baseline and live windows to see
            whether inputs, retrieved content, or model behavior shifted.
          </figcaption>
        </figure>
        <p>
          Everyday example: a heating schedule tuned for mild autumn misses the
          mark when winter frost arrives (input shift) or when a thermostat
          sensor slips out of calibration (behavior shift). In real operations,
          monitoring dashboards spot these shifts over days, and sampled traces
          help locate which pipeline step changed.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Investigate three live anomalies.</h2>
        <div className={styles.callout}>
          <h3>Worked example before you start (input drift)</h3>
          <p>
            Analogy: a shoe shop stocked for summer sandals suddenly faces a
            week of rain-boot shoppers. In BrightLeaf, suppose sampled quality
            drops from 94% to 80% while p95 stays at 1.8 s and model snapshot
            and store docs are unchanged. Baseline and live topic counts reveal
            frost-care questions jumped from 4% to 28% of traffic, and sampled
            frost-question traces show <code>Search store docs</code> found no
            relevant guide — pointing to <strong>input drift</strong>.
          </p>
        </div>
        <p>Try the lab in this order:</p>
        <ol>
          <li>
            Compare each incident&apos;s live metrics against its baseline
            values, paying attention to which population each metric measures.
          </li>
          <li>
            Read the aggregate trace summary and click{" "}
            <strong>Inspect sampled request trace</strong> to see which span
            flagged or timed out.
          </li>
          <li>
            Pick the best-supported diagnosis for each incident — feel free to
            check another option&apos;s feedback before settling on your final
            choice.
          </li>
        </ol>
        <AnomalyInvestigatorLab />
      </section>

      <section id="quick-questions">
        <h2 tabIndex={-1}>Quick questions.</h2>
        <div className={styles.qaList}>
          <div className={styles.qaItem}>
            <h3>Why track p95 latency instead of only average latency?</h3>
            <p>
              Averages hide slow tails: if 94% of replies finish in 1.2 s and 6%
              stall at 9 s, the average stays around 1.67 s while p95 jumps to 9
              s — exposing the slow experience that the average masked.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>Do teams inspect every production trace by hand?</h3>
            <p>
              No. Teams monitor aggregate signals continuously and inspect
              sampled traces — combining targeted slices (errors, warnings, slow
              requests) with periodic random samples to catch silent issues.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>Does live monitoring replace offline evaluation tests?</h3>
            <p>
              No. Offline tests check known cases before a release, while live
              monitoring and tracing catch new user topics, stale data, and
              upstream changes after release.
            </p>
          </div>
        </div>
      </section>

      <Check
        id="check"
        question="Over two weeks, BrightLeaf's server stays at HTTP 200 OK and p95 latency stays near 1.8 s, but sampled quality pass rate on scored non-fallback replies drops from 94% to 74%. What is the most direct next step to investigate why?"
        options={[
          "Inspect only the failed live replies without comparing them to baseline traffic.",
          "Compare slow-request latency traces from this week against last month's p95.",
          "Compare sampled failing and passing traces across baseline and live windows.",
          "Score a fresh random sample of live replies next week to see if quality rebounds.",
        ]}
        correct={2}
        explanation="Comparing sampled failing and passing traces across baseline and live windows lets you see which step shifted — such as new customer topics, stale retrieved docs, or a newer model snapshot."
        wrongFeedback={[
          "Looking only at failed live replies shows symptoms, not what shifted compared with the baseline week.",
          "Comparing slow requests against last month's p95 does not compare quality outcomes across baseline and live windows, and a steady overall p95 alone cannot rule out a subgroup latency issue.",
          "",
          "Re-scoring next week only checks whether the drop persists; it does not locate which pipeline step changed.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <p>
            <strong>Monitoring</strong> alerts you <em>that</em> an aggregate
            signal (p95 latency, fallback rate, or sampled quality) moved away
            from baseline. <strong>Tracing</strong> shows <em>what happened</em>{" "}
            inside affected requests — where time went, which doc was retrieved,
            or which model snapshot ran. Comparing live traffic against your
            baseline shows whether <strong>drift</strong> (inputs, retrieved
            data, or model behavior) or a pipeline bottleneck best explains the
            anomaly.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
