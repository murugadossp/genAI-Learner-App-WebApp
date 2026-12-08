import Image from "next/image";
import tradeoff_triangle_img from "./images/tradeoff-triangle.webp";
import streaming_vs_total_img from "./images/streaming-vs-total.webp";
import cost_per_success_img from "./images/cost-per-success.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { TradeoffLab } from "./TradeoffLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="11.1"
      chapter={{ label: "Operating AI Systems", href: "/course/chapter-11" }}
      title="Cost, latency and quality trade-offs"
      lead="Choosing an AI setup for a live product is not about picking the lowest per-request price or the largest model. You compare end-to-end quality, early-text versus full-response wait time, and cost per successful task against what each job actually needs."
    >
      <section id="three-way-tradeoff">
        <h2 tabIndex={-1}>
          Balance cost, latency, and end-to-end quality for the job.
        </h2>
        <p>
          In this lesson you will compare three operational metrics:{" "}
          <strong>end-to-end quality</strong> (whether the whole task produces a
          usable right outcome), <strong>latency</strong> (wait time—both early
          text when a reply streams in chunks and <strong>total latency</strong>{" "}
          until the full response finishes), and{" "}
          <strong>cost per successful task</strong> (total in-scope spend
          divided by the distinct tasks that succeed).
        </p>
        <p>
          Our running example is an online bookstore&apos;s{" "}
          <strong>order-issue assistant</strong>. The bookstore uses it in three
          jobs: live order-status chat with shoppers, a background refund-ticket
          extractor for billing software, and a simple{" "}
          <strong>FAQ tagger</strong> (a tool that sorts frequently asked
          questions into topic labels).
        </p>
        <p>
          On a given workload, one model setup can sometimes beat another on all
          three metrics at once. When no single setup leads on every metric, you
          check which options meet the job&apos;s targets and weigh the
          trade-offs among them.
        </p>
        <figure className={styles.figure}>
          <Image
            src={tradeoff_triangle_img}
            alt="Balancing AI trade-offs: Task targets govern three connected pillars—End-to-end quality (Usable right output), Latency (Wait time), and Cost per success (Spend per win)—illustrated with a fragile mug shipping analogy and takeaways to check all three metrics against task targets."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Judge every AI setup against the task&apos;s targets across quality,
            latency, and cost per successful task.
          </figcaption>
        </figure>
        <p>
          Everyday analogy: suppose you compare three hypothetical shipping
          services for a fragile ceramic mug on three separate measures—intact
          arrival (quality), delivery time (latency), and shipping spend (cost).
          A bare-bones option might cost less per parcel yet leave too many mugs
          broken, express airmail might arrive quickly and intact at a steep
          price, and a standard tracked service might fit routine orders.
        </p>
        <div className={styles.callout}>
          <h3>In the running example: what counts as end-to-end quality</h3>
          <ul>
            <li>
              <strong>Live order-status chat:</strong> returns the right status
              for the right order on the same 100-message test set.
            </li>
            <li>
              <strong>Refund ticket extraction:</strong> outputs a complete
              record that <strong>passes validation</strong> (matches every
              required field and format check) and has the exact refund amount
              on the same 100-email test set.
            </li>
            <li>
              <strong>Simple FAQ tagger:</strong> assigns the right category
              label out of three routine topics on the same 100-question test
              set.
            </li>
          </ul>
        </div>
      </section>

      <section id="streaming-vs-total">
        <h2 tabIndex={-1}>
          Streaming shows text early while total completion waits for the end.
        </h2>
        <p>
          <strong>Streaming</strong> is a delivery method that sends text chunks
          as the model generates them instead of holding the reply until the
          end. Client-observed <strong>time to first token (TTFT)</strong> is
          the wait from sending a request until the client receives the first
          nonempty output text (ignoring empty setup or metadata events).
        </p>
        <p>
          For a person reading a chat screen, what matters is{" "}
          <strong>time to first visible text</strong>—TTFT plus whatever time
          the app takes to render it. <strong>Total latency</strong> is the wait
          from sending the request until the model finishes returning the full
          response (whether that response later passes or fails validation).
        </p>
        <p>
          In our illustrative examples, we assume the app displays each chunk
          immediately and that turning streaming on or off keeps total latency
          the same. Compare the same illustrative <strong>Balanced-Mid</strong>{" "}
          chat reply both ways: with streaming on, the shopper sees the first
          words at <strong>0.6s</strong> and the full reply arrives at{" "}
          <strong>2.5s</strong>; with streaming off, the screen stays blank
          until the full reply arrives at <strong>2.5s</strong>.
        </p>
        <figure className={styles.figure}>
          <Image
            src={streaming_vs_total_img}
            alt="Streaming vs total latency for the same reply: Streaming ON shows First text at 0.6s and Full reply at 2.5s; Streaming OFF shows Waits for end and Full reply at 2.5s, aligned at the same finish time, with a simmering pot analogy and takeaways."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            For the same reply in this example, streaming lets a reader start at
            0.6s while total completion still ends at 2.5s.
          </figcaption>
        </figure>
        <p>
          Now switch to the bookstore&apos;s background refund job. The billing
          software needs the full response before it can validate or post a
          refund, so under this example&apos;s assumptions it waits{" "}
          <strong>2.5s</strong> for the full response whether streaming is on or
          off.
        </p>
        <p>
          Everyday analogy: watching steam rise from a pot of pasta lets you see
          progress early, but you still cannot serve dinner until the whole pot
          finishes cooking.
        </p>
      </section>

      <section id="cost-per-success">
        <h2 tabIndex={-1}>
          Measure cost per successful task, not price per call.
        </h2>
        <p>
          A low price per <strong>API call</strong> (a single request sent
          through an API) can hide a high real bill when many outputs fail.
          Before calculating, state the cost boundary clearly: the illustrative
          examples below assume{" "}
          <strong>one paid API call per original task</strong> and count{" "}
          <strong>only API spend</strong> (including failed calls, before any
          retries or staff review).
        </p>
        <p>
          Within a chosen cost boundary,{" "}
          <strong>cost per successful task</strong> equals total in-scope spend
          divided by the number of distinct original tasks that succeed. In real
          systems, API-only measurements also include paid API retries, while a
          broader workflow-cost boundary adds staff rework—and either way, each
          recovered original task is counted once.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Setup</th>
                <th scope="col">Per call</th>
                <th scope="col">Success / 100</th>
                <th scope="col">Cost / win</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Budget-Small</strong>
                </td>
                <td>2¢ ($2)</td>
                <td>20</td>
                <td>
                  <strong>10¢</strong>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Balanced-Mid</strong>
                </td>
                <td>4¢ ($4)</td>
                <td>80</td>
                <td>
                  <strong>5¢</strong>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Frontier-Large</strong>
                </td>
                <td>9¢ ($9)</td>
                <td>90</td>
                <td>
                  <strong>10¢</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="micro">
          Invented illustrative figures for 100 refund emails (100-call spend in
          parentheses), not real provider pricing or live model benchmarks.
        </p>
        <figure className={styles.figure}>
          <Image
            src={cost_per_success_img}
            alt="Price per call vs cost per success: Budget-Small at 2 cents per call gets 20 of 100 succeed for 10 cents per success, while Balanced-Mid at 4 cents per call gets 80 of 100 succeed for 5 cents per success, with a paint-coats analogy and takeaways."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Budget-Small costs half as much per call as Balanced-Mid, yet twice
            as much per successful refund record.
          </figcaption>
        </figure>
        <p>
          Everyday analogy: buying cheap wall paint that needs four coats to
          cover a room can cost more in paint than one solid coat of mid-priced
          paint—even before counting the extra hours of repainting.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Match a setup to the workload.</h2>
        <p>
          Test how quality, latency, and cost per successful task interact
          across the bookstore&apos;s three workloads. Follow these steps in
          order:
        </p>
        <ol>
          <li>
            Start on <strong>Live order-status chat</strong> with{" "}
            <strong>Budget-Small</strong>, then switch to{" "}
            <strong>Balanced-Mid</strong> and toggle{" "}
            <strong>Streaming ON</strong> to see how early visible text makes it
            pass.
          </li>
          <li>
            Switch to <strong>Refund ticket extraction</strong>, toggle
            streaming on and off to see full-response wait stay unchanged, and
            find which setup meets the 85% accuracy bar.
          </li>
          <li>
            Switch to <strong>Simple FAQ tagger</strong> to see why{" "}
            <strong>Budget-Small</strong> is the only setup that meets all three
            targets on a simpler task.
          </li>
        </ol>
        <TradeoffLab />
      </section>

      <section id="quick-questions">
        <h2 tabIndex={-1}>Quick questions.</h2>
        <ul className={styles.qaList}>
          <li className={styles.qaItem}>
            <p className={styles.qaQ}>
              Does turning on streaming let a background job start sooner when
              it needs the full response?
            </p>
            <p className={styles.qaA}>
              In the scenario where total completion time stays unchanged,
              no—streaming sends chunks early, but software that needs the full
              response still waits until the final token arrives before
              validating or acting.
            </p>
          </li>
          <li className={styles.qaItem}>
            <p className={styles.qaQ}>
              Is the lowest price per API call always the cheapest option?
            </p>
            <p className={styles.qaA}>
              No—if a cheaper setup fails most tasks, wasted calls and rework
              can push its cost per successful task higher than a pricier setup
              that succeeds more often.
            </p>
          </li>
          <li className={styles.qaItem}>
            <p className={styles.qaQ}>
              Should every feature default to the largest, highest-accuracy
              model?
            </p>
            <p className={styles.qaA}>
              No—on simpler workloads like routine FAQ tagging, a smaller setup
              can already hit the quality target while cutting wait time and
              cost per successful task.
            </p>
          </li>
        </ul>
      </section>

      <Check
        id="check"
        question="A bookstore runs a background job making one paid API call per email to extract order numbers from 100 emails before billing software can validate and process them (API spend only; streaming is on, and total response time is unchanged). Setup X: 3¢ per call, 0.4s first text, 1.5s full response, 25 valid records of 100. Setup Y: 6¢ per call, 0.8s first text, 3.0s full response, 75 valid records of 100. Which statement is right?"
        options={[
          "Setup X costs less per successful record (3¢ vs 6¢), and streaming lets billing start at 0.4s.",
          "Setup X costs less per successful record (3¢ vs 6¢), and billing must wait until the full response finishes.",
          "Setup Y costs less per successful record (8¢ vs 12¢), and billing must wait until the full response finishes.",
          "Setup Y costs less per successful record (8¢ vs 12¢), and streaming lets billing start at 0.8s.",
        ]}
        correct={2}
        explanation="In this scenario, Setup Y spends $6 for 75 valid records ($6 ÷ 75 = 8¢ per success) versus Setup X's $3 for 25 valid records ($3 ÷ 25 = 12¢ per success). Because billing software must wait for the full response before validating, streaming does not let it start at 0.8s."
        wrongFeedback={[
          "Both parts are off: 3¢ and 6¢ are per-call prices, not cost per successful record ($3 ÷ 25 = 12¢ for Setup X vs $6 ÷ 75 = 8¢ for Setup Y), and billing cannot validate a record until the full response finishes.",
          "You got the waiting rule right, but 3¢ and 6¢ are per-call prices. Dividing 100-call spend by valid records gives 12¢ per success for Setup X ($3 ÷ 25) versus 8¢ for Setup Y ($6 ÷ 75).",
          "",
          "You calculated cost per successful record right (8¢ vs 12¢), but streaming only delivers early chunks—billing software still waits until the full 3.0s response finishes before validating.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayBox}>
          <p>
            <strong>Three rules for operating AI trade-offs:</strong>
          </p>
          <ul>
            <li>
              <strong>Define end-to-end quality first:</strong> score every
              candidate setup on the same test set using a clear usable-outcome
              rule.
            </li>
            <li>
              <strong>Match latency to the consumer:</strong> streaming can
              lower time to first visible text when an app displays chunks as
              they arrive, while software needing the full response waits for
              total latency.
            </li>
            <li>
              <strong>Compare cost per successful task:</strong> divide total
              in-scope spend by distinct tasks that succeed so failed calls are
              never hidden by a low per-call price.
            </li>
          </ul>
        </div>
      </section>
    </LessonFrame>
  );
}
