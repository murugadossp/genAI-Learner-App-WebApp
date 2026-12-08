import Image from "next/image";
import timeoutsCutWaitsImg from "./images/timeouts-cut-waits.webp";
import boundedRetriesImg from "./images/bounded-retries.webp";
import fallbackLadderImg from "./images/fallback-ladder.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { ReliabilityLab } from "./ReliabilityLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="11.5"
      chapter={{ label: "Operating AI Systems", href: "/course/chapter-11" }}
      title="Reliability, rate limits and graceful fallbacks"
      lead="AI APIs (application programming interfaces) slow down, hit traffic caps, and sometimes fail. Reliable apps do not just retry forever—they combine wait budgets, per-attempt timeouts, bounded retries with backoff and jitter, fallback models, and non-AI recovery paths."
    >
      <section id="why-calls-fail">
        <h2 tabIndex={-1}>Plan for slowdowns, limits, and outages.</h2>
        <p>
          In this lesson you will design a four-part reliability plan:{" "}
          <strong>total wait budgets</strong> and{" "}
          <strong>per-attempt timeouts</strong>,{" "}
          <strong>rate-limit and error classification</strong> (
          <strong>transient</strong> vs. <strong>non-retryable</strong> errors),{" "}
          <strong>bounded retries</strong> with{" "}
          <strong>exponential backoff</strong> and <strong>jitter</strong>, and
          a recovery ladder from a <strong>fallback model</strong> to a{" "}
          <strong>non-AI fallback</strong>.
        </p>
        <p>
          Our running example is a city library&apos;s read-only book-lookup
          assistant. Patrons type natural-language questions such as &ldquo;Find
          mystery novels set in snowy towns available at Main Branch,&rdquo; and
          the app pairs live availability from the library&apos;s catalog
          database with a primary AI model that writes an annotated reading
          list.
        </p>
        <p>
          During a busy Saturday morning, that AI call can hit a{" "}
          <strong>rate limit</strong> (a cap on how many requests per minute or
          tokens—pieces of text—per minute a provider allows), stall on a slow
          server, or fail with an overload error. A common mistake is thinking
          &ldquo;just keep waiting or retrying until the model replies.&rdquo;
        </p>
        <p>
          Start by setting two separate time limits. A{" "}
          <strong>total wait budget</strong> is the longest a patron should wait
          for one request (building on the latency trade-offs in Lesson 11.1),
          and a <strong>per-attempt timeout</strong> is the cutoff for a single
          model call.
        </p>
        <div className={styles.callout}>
          <h3>In our library example (illustrative timings)</h3>
          <p>
            Suppose the library sets a <strong>10-second</strong> total wait
            budget and a <strong>3-second</strong> per-attempt timeout. If the
            primary model hangs, the app stops waiting at 3 seconds—and when the
            client cancels the timed-out request, it avoids piling up open
            connections while leaving 7 seconds in the budget to recover.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={timeoutsCutWaitsImg}
            alt="Timeouts cut stuck waits: top track labeled No timeout flows from Patron query to Hung AI model to Stuck spinner to Connections pile up. Bottom track labeled 3s attempt timeout flows from Patron query to 3s timeout hit to Stop waiting to Room left in 10s budget."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            A per-attempt timeout shorter than the total wait budget stops stuck
            waits early—and, with client request cancellation, helps keep open
            connections from piling up while leaving room for recovery.
          </figcaption>
        </figure>
        <p>
          Everyday example: if a phone line goes silent for 30 seconds, you hang
          up and call a backup number instead of holding the line all afternoon.
          In production, teams typically choose timeout values from measured
          latency distributions rather than guessing a fixed number.
        </p>
      </section>

      <section id="bounded-retries">
        <h2 tabIndex={-1}>
          Retry only temporary errors, with backoff and jitter.
        </h2>
        <p>
          When an AI call fails over <strong>HTTP</strong> (Hypertext Transfer
          Protocol, the web request protocol), first separate{" "}
          <strong>transient</strong> errors from <strong>non-retryable</strong>{" "}
          blocks:
        </p>
        <ul>
          <li>
            <strong>Transient error:</strong> A temporary condition that may
            clear on its own in seconds—such as a brief rate-limit burst (HTTP{" "}
            <code>429</code>), temporary model or service overload (HTTP{" "}
            <code>503</code> or <code>529</code>), or a brief network timeout.
          </li>
          <li>
            <strong>
              Non-retryable error (for this request, often called permanent):
            </strong>{" "}
            A block that will not clear within this request&apos;s wait budget
            without someone changing the request, credentials, or account—such
            as a malformed request (HTTP <code>400</code>), an authentication
            failure (HTTP <code>401</code>), or an exhausted monthly spend cap
            (which resets on a billing cycle, not in seconds).
          </li>
        </ul>
        <p>
          Even when an error is transient, retry only if{" "}
          <strong>all three checks pass</strong>: (1) the error is transient,
          (2) the call is safe to repeat without duplicate side effects, and (3)
          the wait plus the next attempt&apos;s full timeout fits inside the
          remaining total wait budget.
        </p>
        <p>
          Watch two subtle traps. First, HTTP <code>429</code> can mean{" "}
          <em>either</em> a short rate-limit burst (transient) or a spend cap
          such as <code>insufficient_quota</code> (non-retryable for this
          request), so apps inspect the error details instead of retrying every{" "}
          <code>429</code> blindly.
        </p>
        <p>
          Second, a client timeout does not tell you whether the server finished
          the action. Book lookup is read-only and safe to replay, whereas
          submitting a book hold changes account state and can create a
          duplicate hold if replayed without extra protection.
        </p>
        <figure className={styles.figure}>
          <Image
            src={boundedRetriesImg}
            alt="Retry only transient errors: Failed read-only call branches right into Transient error (429 burst, 503, timeout) flowing to Backoff + jitter and Retry within cap, and below into Non-retryable error (400, 401, spend cap) flowing to Stop retrying and Fallback or fail fast."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Inspect the error before retrying: pace transient failures within a
            cap, and stop immediately on non-retryable blocks.
          </figcaption>
        </figure>
        <p>
          For transient errors on safe-to-repeat calls, use{" "}
          <strong>bounded retries</strong>: cap the number of retries (for
          example, at most two retries) and never start a retry unless the wait
          plus the full per-attempt timeout fits inside the remaining total
          budget.
        </p>
        <ul>
          <li>
            <strong>
              Respect <code>Retry-After</code>:
            </strong>{" "}
            Many providers include a <code>Retry-After</code> HTTP response
            header giving either a whole number of seconds (such as{" "}
            <code>Retry-After: 1</code>) or an HTTP date. If a server asks for
            an 8-second wait inside our 10-second budget, 8 seconds plus a
            3-second attempt timeout (11 seconds) exceeds the budget—so skip the
            retry and move straight to fallback.
          </li>
          <li>
            <strong>Exponential backoff:</strong> When no{" "}
            <code>Retry-After</code> hint is present, wait longer after each
            failure (for example, 1 second, then 2 seconds) so a busy provider
            has time to recover.
          </li>
          <li>
            <strong>Jitter:</strong> Add a small random offset to each wait. If
            hundreds of patrons hit a limit at once and all wait the exact same
            1.0 second, they slam the provider together in a{" "}
            <strong>retry storm</strong> (also called a thundering herd).
          </li>
        </ul>
        <p>
          Everyday example: when a concert box office phone line is busy,
          redialing every second—or having every caller redial on the exact same
          minute mark—keeps the line jammed. Waiting a bit longer each try with
          a small random pause spreads the calls out.
        </p>
      </section>

      <section id="layered-fallbacks">
        <h2 tabIndex={-1}>Step down from a fallback model to a non-AI path.</h2>
        <p>
          Bounded retries handle short blips, not sustained overload or billing
          blocks. When the primary model cannot answer within the wait budget,
          step down a <strong>fallback ladder</strong> chosen by one rule:{" "}
          <em>
            what is the highest-value path that can still help the patron inside
            the remaining time?
          </em>
        </p>
        <ol>
          <li>
            <strong>Primary AI model:</strong> Full annotated book
            recommendations grounded in live catalog availability.
          </li>
          <li>
            <strong>Fallback model:</strong> A smaller, faster model—or a backup
            model on a separate provider—that returns a simpler list when the
            primary model is overloaded. (If the fallback shares the same capped
            billing account, a spend-cap block will stop it too.)
          </li>
          <li>
            <strong>Non-AI fallback:</strong> A deterministic recovery path that
            needs no AI model at all. In our library app, it opens the live
            catalog search with the patron&apos;s original query preserved in an
            editable keyword box and the <code>Main Branch</code> availability
            filter pre-applied—plus a plain hold form if they want to reserve a
            title manually.
          </li>
        </ol>
        <figure className={styles.figure}>
          <Image
            src={fallbackLadderImg}
            alt="Step down the fallback ladder: three stepped cards left to right—1. Primary AI model (Full recommendations), arrow If unavailable to 2. Fallback model (Simpler, faster reply), arrow If unavailable to 3. Non-AI fallback (Catalog search + filter)."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            A layered fallback ladder trades away extra polish before giving up
            on the user&apos;s goal.
          </figcaption>
        </figure>
        <p>
          Be clear about what a fallback gives up. Our non-AI catalog search
          still shows accurate live availability at Main Branch, but it drops
          natural-language theme matching (&ldquo;set in snowy towns&rdquo;) in
          favor of editable keywords and genre filters.
        </p>
        <p>
          Use your quality and user-impact rules from Lesson 10.6 to decide
          whether a fallback is acceptable. A library search can safely step
          down to keyword filters, whereas a high-impact clinical or financial
          task should hand off to a human or a verified workflow rather than
          serving a weaker guess. (Some teams also use &ldquo;degraded
          mode&rdquo; to describe dropping optional AI steps, like long
          summaries, before switching models.)
        </p>
        <p>
          Everyday example: when a shop&apos;s main card terminal goes offline,
          the cashier switches to a backup terminal, and if the whole network is
          down, takes cash or writes a hold slip so the customer still leaves
          with their item.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Trace a request through your reliability plan.</h2>
        <p>
          Test how timeouts, retry rules, and fallbacks interact across four
          library-assistant incidents. The simulator below uses simplified rules
          and fixed sample jitter offsets so every trace is repeatable.
        </p>
        <div className={styles.callout}>
          <h3>Try it in this order</h3>
          <ol>
            <li>
              Start on <strong>1. Brief 429 burst</strong> with the default
              settings to see how immediate unlimited retries trigger a retry
              storm, then switch Retry rule to{" "}
              <strong>Bounded + backoff &amp; jitter</strong>.
            </li>
            <li>
              Switch to <strong>2. Hung primary model</strong>. Notice that with
              Timeout set to <strong>None</strong>, no retry or fallback ever
              runs—then turn on <strong>Bounded timeout</strong> and add a
              fallback model.
            </li>
            <li>
              Try <strong>3. Primary overloaded (503/529)</strong> with{" "}
              <strong>Error screen only</strong> vs.{" "}
              <strong>Fallback model</strong>.
            </li>
            <li>
              Finish on <strong>4. Shared spend cap (429)</strong> and compare{" "}
              <strong>Fallback model only</strong> against{" "}
              <strong>Fallback model → Non-AI catalog search</strong>.
            </li>
          </ol>
        </div>
        <ReliabilityLab />
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>Why not just set a 1-second timeout on every AI call?</dt>
          <dd>
            A timeout shorter than normal response times cancels healthy calls
            that were about to finish, creating extra retries and worse latency.
          </dd>
          <dt>
            What if my provider&apos;s SDK (software development kit) already
            retries automatically?
          </dt>
          <dd>
            Check its default retry setting before adding your own loop—wrapping
            an auto-retrying SDK inside another retry loop multiplies traffic
            and can hide how long a request actually waits.
          </dd>
          <dt>Can a streaming AI reply fail after it already started?</dt>
          <dd>
            Yes. A streaming connection can open with HTTP <code>200 OK</code>{" "}
            and still hit an overload or network drop mid-stream, so apps need
            stream-level error handling and a clean fallback message instead of
            freezing half-way through a sentence.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="During a busy Saturday, the library's book-lookup assistant gets HTTP 429 errors whose error body says the account's monthly spend cap has been reached. Both the primary and fallback models use that same provider account. What should the app do?"
        options={[
          "Keep retrying every second until the AI provider starts answering again.",
          "Retry up to five times with exponential backoff and jitter, then show an error screen.",
          "Stop retrying the non-retryable error immediately and open the non-AI live catalog search with the patron's query.",
          "Remove the request timeout so each call can wait until the spend cap resets.",
        ]}
        correct={2}
        explanation="Because the 429 error body reports a monthly spend cap on a shared account, neither retries nor the same-account fallback model can succeed during this request. Stopping retries immediately and routing to the non-AI catalog search keeps the patron moving."
        wrongFeedback={[
          "Retrying every second cannot clear a monthly spend cap and only wastes app resources while keeping the patron stuck.",
          "Exponential backoff with jitter helps short rate-limit bursts, not a billing spend cap—and ending on an error screen leaves the patron at a dead end when a catalog search is available.",
          "",
          "Removing the timeout does not make a rejected 429 call wait for a billing reset, and leaving calls unbounded risks hanging connections on future slowdowns.",
        ]}
      />

      <section id="takeaway" className={styles.takeaway}>
        <h2 tabIndex={-1}>Take this with you.</h2>
        <ul>
          <li>
            <strong>Bound every wait:</strong> Pair a total user wait budget
            with a shorter per-attempt timeout so stuck calls leave time to
            recover.
          </li>
          <li>
            <strong>Retry selectively and with jitter:</strong> Only auto-retry
            safe-to-repeat transient errors within a cap and remaining budget,
            respecting <code>Retry-After</code> and adding random jitter.
          </li>
          <li>
            <strong>Inspect 429s before retrying:</strong> A brief rate-limit
            burst is transient, while an exhausted spend cap is non-retryable
            for the current request.
          </li>
          <li>
            <strong>Build a fallback ladder:</strong> Step down from a primary
            model to a fallback model and then to a non-AI path that preserves
            the user&apos;s work and fits your quality bar.
          </li>
        </ul>
      </section>
    </LessonFrame>
  );
}
