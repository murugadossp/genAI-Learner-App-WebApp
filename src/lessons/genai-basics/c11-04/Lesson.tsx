import Image from "next/image";
import caching_comparison_img from "./images/caching-comparison.webp";
import offline_batching_img from "./images/offline-batching.webp";
import model_routing_img from "./images/model-routing.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { WorkloadMatcherLab } from "./WorkloadMatcherLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="11.4"
      chapter={{ label: "Operating AI Systems", href: "/course/chapter-11" }}
      title="Caching, batching and model routing"
      lead="Shrinking a model is not the only way to cut operating cost or wait time. Caching, batching, and model routing each save work in a different place—and each breaks in a different way when applied to the wrong workload."
    >
      <section id="four-levers">
        <h2 tabIndex={-1}>
          Four ways to cut cost without shrinking the model.
        </h2>
        <p>
          In the previous lesson you saw how compression shrinks a model itself.
          Here you will match four operational levers to the workload they fit:{" "}
          <strong>prompt caching</strong>, <strong>semantic caching</strong>,{" "}
          <strong>offline batching</strong>, and <strong>model routing</strong>.
        </p>
        <p>
          Our running example is <strong>Harbor Books</strong>, an online
          bookstore running live customer chats, a public FAQ bar, weekly review
          tagging, and a mixed support inbox. Turning on any single optimization
          everywhere can leak private customer data, miss live reply targets,
          quietly lower answer quality, or simply fail to get cache hits.
        </p>
        <p>
          Use one organizing question throughout this lesson:{" "}
          <strong>Where can this workload safely avoid cost or waiting?</strong>
        </p>
        <div className={styles.criterionGrid}>
          <div className={styles.criterionCard}>
            <h3>Shared prompt computation</h3>
            <p>
              <strong>Prompt caching</strong> reuses internal model work on an
              exact, unchanged beginning of the prompt.
            </p>
          </div>
          <div className={styles.criterionCard}>
            <h3>A reusable final answer</h3>
            <p>
              <strong>Semantic caching</strong> reuses a saved finished reply
              when everyone in that cache scope may see it, the same policy
              conditions apply, and it stays current.
            </p>
          </div>
          <div className={styles.criterionCard}>
            <h3>Flexible turnaround</h3>
            <p>
              <strong>Offline batching</strong> submits non-urgent jobs now and
              collects results later for a lower per-request rate.
            </p>
          </div>
          <div className={styles.criterionCard}>
            <h3>Model choice</h3>
            <p>
              <strong>Model routing</strong> sends verified simple tasks to a
              smaller model and escalates hard or uncertain ones.
            </p>
          </div>
        </div>
        <p>
          Real production teams often combine these levers—for example, using
          prompt caching inside an offline batch job, or on both the small and
          strong models behind a router. Even when combined, each lever still
          follows its own safety rules.
        </p>
      </section>

      <section id="caching">
        <h2 tabIndex={-1}>
          Prompt caching vs. semantic caching: exact prefix vs. similar meaning.
        </h2>
        <p>
          Both forms of caching avoid repeating work, but they reuse completely
          different things. Mixing them up is one of the fastest ways to cause a
          privacy leak or a wrong answer.
        </p>
        <p>
          <strong>Prompt caching</strong> reuses the model&apos;s internal
          computation for an exact, identical <strong>prefix</strong> (the
          beginning of the input, which can include instructions, tools, or
          other structured context). A hit happens only when the prefix meets
          the provider&apos;s eligibility rules (such as minimum length and an
          explicit cache boundary if required), is already stored and still
          available in cache, and matches the model&apos;s actual input prefix.
        </p>
        <div className={styles.callout}>
          <h3>In Harbor Books: the live handbook assistant</h3>
          <p>
            Every live chat starts with the same 4,000-token public store
            handbook and ends with one shopper&apos;s unique question. Placing
            the static handbook first and the shopper&apos;s question last
            preserves the shared prefix so the model can reuse its handbook
            computation and still generate a fresh, live reply.
          </p>
        </div>
        <p>
          Everyday example: keeping a thick reference manual open and tabbed on
          your desk lets you work out each new question faster without
          re-reading the manual from page one. Note that putting private details
          at the end preserves the shared prefix, but layout alone does not
          control provider retention—you still need access checks and fresh data
          lookups for private records.
        </p>
        <p>
          <strong>Semantic caching</strong> works at the application layer: it
          compares the meaning of a new question against earlier questions and
          returns a <strong>saved final answer</strong>, skipping a new
          generation call (finding the match can still use an embedding step).
          For a <em>shared</em> answer cache, check three things: everyone in
          that cache scope is allowed to see the answer (public FAQs are a
          common case), the exact same policy conditions apply, and freshness
          controls—such as an expiry window (<strong>TTL</strong>, how long a
          saved answer may be reused) or invalidation when source facts
          change—keep the answer current.
        </p>
        <div className={styles.callout}>
          <h3>In Harbor Books: the public FAQ bar</h3>
          <p>
            Shoppers often ask &ldquo;What is your standard return window for
            physical books?&rdquo; and &ldquo;How many days do I have to return
            a physical book?&rdquo;—both governed by the exact same public
            policy, so a shared semantic cache can reuse the approved reply. A
            similar-looking question like &ldquo;Can I return a downloaded
            e-book after reading it?&rdquo; follows a different policy and must
            miss the cache.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={caching_comparison_img}
            alt="Prompt Caching vs. Semantic Caching: top row flows Shared handbook plus New question through Exact prefix hit to Fresh answer; bottom row flows Similar question through Meaning match to Reused answer tagged Scope, policy and fresh, with Analogy and Key takeaways cards below."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Prompt caching reuses exact prefix work to generate a fresh reply;
            semantic caching reuses a finished answer only when authorized
            scope, matching policy conditions, and freshness all hold.
          </figcaption>
        </figure>
        <p>
          Everyday example: handing out a printed store-hours card works for a
          public question, but you would never hand Customer A&apos;s printed
          receipt to Customer B just because both asked &ldquo;Where is my
          order?&rdquo; Similarity scores and expiry timers cannot replace
          checking who is allowed to see an answer—including separating{" "}
          <strong>tenants</strong> (distinct customer organizations or
          workspaces) and private user accounts.
        </p>
      </section>

      <section id="batching">
        <h2 tabIndex={-1}>
          Batching trades instant speed for lower cost on background work.
        </h2>
        <p>
          <strong>Offline batching</strong> groups many non-urgent requests into
          an <strong>asynchronous</strong> job—you submit the work now and
          collect results later. Providers can schedule these jobs during
          quieter compute periods and typically offer a lower per-request rate
          in return (exact savings and throughput gains depend on the service).
        </p>
        <p>
          The trade-off is a flexible turnaround window: batch jobs cannot
          reliably meet a live reply target, and a stated processing window
          (such as 24 hours) is not a guarantee that every item finishes on the
          first pass. Always leave buffer time before your deadline to check
          results and retry any unfinished items.
        </p>
        <div className={styles.callout}>
          <h3>In Harbor Books: weekly review tagging</h3>
          <p>
            Every Friday evening, Harbor Books submits 20,000 new book reviews
            to tag genre and sentiment for Monday morning&apos;s internal
            report. No shopper is waiting live, and the weekend leaves plenty of
            buffer beyond a 24-hour processing window to inspect outputs and
            retry any stragglers.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={offline_batching_img}
            alt="Offline Batching: Review jobs flow left to right into Async batch queue tagged Hours, not seconds, and out to Tagged results, with a bulk-mail Analogy card and Key takeaways card below."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Offline batching lowers per-request cost by trading away live
            turnaround.
          </figcaption>
        </figure>
        <p>
          Everyday example: dropping a stack of flyers into bulk mail costs far
          less than booking a separate bike courier for each envelope, as long
          as nobody needs the flyer in the next five minutes.
        </p>
        <p>
          One naming distinction to keep clear: real-time inference servers also
          use <strong>continuous batching</strong> behind the scenes—admitting
          new requests and retiring finished ones as generation progresses while
          callers still receive live responses. That server-side technique is
          separate from choosing an offline batch API for background jobs.
        </p>
      </section>

      <section id="routing">
        <h2 tabIndex={-1}>
          Model routing sends simple work to smaller models and hard work to
          stronger ones.
        </h2>
        <p>
          Not every request needs your largest, most expensive model.{" "}
          <strong>Model routing</strong> directs each request to a smaller or
          stronger model based on task difficulty—but only after you evaluate
          the smaller model on representative examples and confirm it meets your
          quality target on the simpler tasks.
        </p>
        <p>
          Teams commonly implement routing in two ways: an{" "}
          <strong>upfront router</strong> inspects the request before generation
          starts and picks one model immediately, whereas a{" "}
          <strong>cascade</strong> tries the smaller model first, checks its
          output, and escalates to the stronger model when confidence or checks
          fail—adding an extra model call and check compared with sending that
          request directly to the stronger model.
        </p>
        <div className={styles.callout}>
          <h3>In Harbor Books: the mixed support inbox</h3>
          <p>
            Harbor Books tested a smaller model on sample support tickets and
            verified it hit their accuracy bar for extracting order IDs and
            topic labels (80% of live messages), while failing on multi-item
            damaged-shipment disputes (20%). An upfront router sends routine
            extractions to the smaller model and escalates complex or uncertain
            disputes to the stronger model.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={model_routing_img}
            alt="Model Routing: Incoming request flows into Fast router and splits right to Small model for Routine tasks or Strong model for Hard or unsure requests, with a clinic-triage Analogy card and Key takeaways card below."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Upfront routing can lower average live cost when routine tasks are
            verified on a smaller model, hard or uncertain cases escalate
            safely, and total cost—including the router—stays below sending
            every request to the stronger model.
          </figcaption>
        </figure>
        <p>
          Everyday example: a clinic triage desk sends routine blood-pressure
          checks to a nurse and escalates chest pain to a specialist. The main
          risk is quiet misrouting: if a tricky dispute is mislabeled as easy
          and sent to the smaller model without escalation, the customer gets a
          fast but wrong decision.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Match each workload to a safe lever.</h2>
        <p>
          Try five fresh Harbor Books workloads below. For each one, ask the
          same organizing question—
          <em>Where can this workload safely avoid cost or waiting?</em>—and
          test both safe and unsafe choices to see what breaks.
        </p>
        <ol>
          <li>
            Read the scenario goal and constraints before picking a lever.
          </li>
          <li>
            Try an unsafe lever on at least one scenario (such as semantic
            caching on Scenario 5) to inspect the failure mode.
          </li>
          <li>
            Find a safe match for all five scenarios, then use{" "}
            <strong>Reset lab</strong> if you want to replay from scratch.
          </li>
        </ol>
        <WorkloadMatcherLab />
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>Can a system combine caching, batching, and routing?</dt>
          <dd>
            Yes. For example, a team can run an offline batch job that also uses
            prompt caching on a shared instruction prefix, or pair prompt
            caching with a model router. Each lever still needs its own safety
            checks.
          </dd>
          <dt>
            What happens to prompt caching if I put a live timestamp at line 1?
          </dt>
          <dd>
            Changing text near the start prevents prefix reuse from that changed
            point onward, because every request now differs there. (An eligible
            static prefix placed <em>before</em> the changing text can still
            hit, which is why static instructions belong at the very top.)
          </dd>
          <dt>
            Does being logged in automatically make semantic caching unsafe?
          </dt>
          <dd>
            Login status alone is not the whole test—the real boundary for a{" "}
            <em>shared</em> answer cache is whether the saved answer is allowed
            for every requester in that cache scope, applies to the exact same
            policy, and stays fresh. A logged-in shopper asking for public store
            hours could share a public FAQ cache, whereas asking for their own
            order status must never be shared.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="A clinic's live shift-coverage assistant helps managers find who can cover an open shift right now. Every request begins with the clinic's long staffing-policy manual and ends with that minute's roster availability. The team wants to keep its current model, keep live replies, and avoid serving outdated availability. Which approach fits best?"
        options={[
          "Reuse saved final answers across similar coverage questions through a shared semantic cache.",
          "Queue managers' coverage questions into an asynchronous batch job for a lower per-request rate.",
          "Reuse prefix computation on the shared staffing-policy manual through prompt caching while fetching roster availability fresh.",
          "Route routine shift questions to a smaller model and escalate complex staffing questions to a stronger model.",
        ]}
        correct={2}
        explanation="Prompt caching reuses computation on the long shared staffing-policy manual on a cache hit while keeping the current model, live replies, and freshly fetched roster availability."
        wrongFeedback={[
          "Roster availability changes minute by minute as staff accept or swap shifts, so a shared semantic cache on final answers risks returning outdated coverage answers.",
          "Managers checking live shift coverage need an immediate reply, not an asynchronous batch job with a flexible background turnaround window.",
          "",
          "The team explicitly wants to keep its current model, and routing does not avoid re-processing the long shared staffing-policy manual on every request.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeaway}>
          <p>
            Caching, batching, and model routing are not interchangeable speed
            switches. Start with one question:{" "}
            <strong>
              Where can this workload safely avoid cost or waiting?
            </strong>{" "}
            Use <strong>prompt caching</strong> for exact shared prefixes,{" "}
            <strong>semantic caching</strong> only when scope, matching policy
            conditions, and freshness all allow reusing a saved answer,{" "}
            <strong>offline batching</strong> when a flexible deadline fits
            asynchronous turnaround, and <strong>model routing</strong> when a
            smaller model is verified on routine tasks and hard or uncertain
            cases escalate safely.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
