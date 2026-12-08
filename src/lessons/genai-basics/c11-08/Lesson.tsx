import Image from "next/image";
import offline_vs_live_gates_img from "./images/offline-vs-live-gates.webp";
import shadow_run_flow_img from "./images/shadow-run-flow.webp";
import canary_rollback_triggers_img from "./images/canary-rollback-triggers.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { ReleaseGateLab } from "./ReleaseGateLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="11.8"
      chapter={{ label: "Operating AI Systems", href: "/course/chapter-11" }}
      title="Experiments, staged releases and rollback"
      lead="Passing an offline test set shows an AI update can handle saved examples, not that it is ready for every live user. Safe releases move through controlled exposure stages and keep a fast path back to the stable version when live signals breach pre-agreed limits."
    >
      <section id="release-gap">
        <h2 tabIndex={-1}>Offline checks are a starting gate, not a launch.</h2>
        <p>
          In this lesson you will move an AI update through four exposure stages
          defined by what traffic the new version runs on and who sees its
          output: <strong>offline replay</strong> (saved past inputs),{" "}
          <strong>shadow run</strong> (live traffic copied silently),{" "}
          <strong>canary rollout</strong> (a small live slice), and{" "}
          <strong>full release</strong> (all live traffic). Once live users see
          the update, <strong>rollback triggers</strong> (pre-agreed stop rules)
          and a <strong>routing switch</strong> (a traffic-control toggle that
          moves new requests back to the stable version) give you a fast way to
          recover.
        </p>
        <p>
          Our running example is <strong>OrderBot</strong>, a fictional
          bookstore&apos;s order-help assistant that answers shipping status,
          30-day return window, and damaged-book questions using an order-lookup
          tool. The team wants to move from <strong>v1</strong> (the current
          stable prompt and model) to <strong>v2</strong> (a bundled update with
          a shorter prompt and a newer model aimed at faster, cheaper replies).
          Because v2 changes both prompt and model together, every gate checks
          that whole bundle.
        </p>
        <p>
          Traditional software bugs often cause loud crashes or error codes,
          whereas an AI update can return polite, fluent text while quietly
          dropping a return policy or passing broken{" "}
          <strong>tool-call arguments</strong> (the inputs sent to a helper
          tool). Launching straight from offline checks to 100% of users gives a
          surprise failure a huge <strong>blast radius</strong> (the share of
          users exposed before you notice and recover).
        </p>
        <figure className={styles.figure}>
          <Image
            src={offline_vs_live_gates_img}
            alt="Staged release versus direct launch: top track Direct launch goes straight from Offline replay to 100% live, where All users hit if v2 fails. Bottom track Staged release steps via Pass arrows through Offline replay, Shadow run, Canary rollout, and Full release, with a red Fast rollback path from Canary rollout and Full release back to v1 stable."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Direct launch exposes every user if v2 fails; staged gates advance
            only on a pass and keep fast rollback ready once v2 goes live.
          </figcaption>
        </figure>
        <p>
          Everyday example: tasting a new soup recipe in the test kitchen is a
          good first check, but a restaurant still tries it on a few dinner
          tables before replacing the recipe for the entire dining room.
        </p>
      </section>

      <section id="offline-and-shadow">
        <h2 tabIndex={-1}>
          Test with offline replay, then shadow live traffic.
        </h2>
        <p>
          Before any live customer sees v2, teams typically run two
          zero-exposure stages:
        </p>
        <ul>
          <li>
            <strong>Offline replay:</strong> run v1 and v2 side by side on
            saved, anonymized past messages using recorded or simulated tool
            responses, so no live user sees the output. OrderBot reuses its
            existing evaluation checks—return-policy accuracy, valid{" "}
            <strong>JSON</strong> (structured key-value data) for order-lookup
            calls, and response time—on 200 saved messages. In this fictional
            example, the pre-agreed bar to advance is at least v1&apos;s 95%
            policy accuracy, 0% format errors, and a faster median reply than
            v1&apos;s 1.4s. When v2 scores 96% policy accuracy, 0% format
            errors, and 0.9s median latency, it meets every bar and earns a
            shadow run.
          </li>
          <li>
            <strong>Shadow run</strong> (also called a dark launch): copy live
            incoming messages to v2 in the background while v1 still sends every
            reply to customers. Offline datasets cannot predict every new
            seasonal phrase or peak-hour pattern, so shadowing tests v2 on real
            traffic without showing v2 replies to users (though teams still
            isolate capacity so mirrored load does not slow down shared
            production servers).
          </li>
        </ul>
        <p>
          One rule is critical in shadow mode:{" "}
          <strong>disable live tool execution on v2</strong>. Instead of running
          write actions like issuing a refund or emailing a customer, v2 uses
          read-only or simulated lookup responses and logs its proposed tool
          calls for scoring. That way shadow policy scores and timings reflect
          the prompt and model steps without causing duplicate side effects. If
          a shadow check misses its bar, you simply stop copying traffic to
          v2—no user rollback is needed because v1 already serves 100% of
          customers.
        </p>
        <figure className={styles.figure}>
          <Image
            src={shadow_run_flow_img}
            alt="Shadow run flow: Live message splits into two parallel paths. The top path runs v1 (stable) to produce the Customer reply. The bottom dashed path copies the message to v2 (shadow) with Live tools disabled, sending outputs to Log and score only."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            In a shadow run, v1 answers the customer while v2 runs in the
            background with live tools disabled.
          </figcaption>
        </figure>
        <p>
          Everyday example: a trainee receptionist listens in on real phone
          calls and writes down how they would respond, while the experienced
          receptionist actually speaks to every caller.
        </p>
      </section>

      <section id="canary-and-rollback">
        <h2 tabIndex={-1}>
          Roll out in stages and wire fast rollback triggers.
        </h2>
        <p>
          Once shadow checks pass, a <strong>canary rollout</strong> routes a
          small share of live traffic to v2—for example 5%, then 25%—before
          advancing to <strong>full release</strong> at 100%. Each step uses a{" "}
          <strong>soak window</strong> (enough time and requests to see varied
          traffic) and <strong>sticky routing</strong> (keeping one customer or
          conversation pinned to the same version so tone and answers do not
          flip mid-chat).
        </p>
        <p>
          A live traffic split can serve two different goals. A{" "}
          <strong>canary rollout</strong> asks whether there is enough safety
          and stability evidence to widen exposure. A{" "}
          <strong>controlled A/B experiment</strong> randomly assigns users to
          v1 or v2 to compare a predefined outcome, such as how many OrderBot
          chats resolve without a follow-up support ticket.
        </p>
        <p>
          Canary monitoring for AI goes beyond server crashes. Before opening
          live traffic, the team sets explicit{" "}
          <strong>rollback triggers</strong>—limits checked over a qualifying
          window—for AI-specific signals:
        </p>
        <ul>
          <li>
            <strong>Format errors:</strong> invalid JSON or tool-call arguments
            that break downstream lookups.
          </li>
          <li>
            <strong>Guardrail trips:</strong> how often safety or policy filters
            flag or block a generated reply.
          </li>
          <li>
            <strong>Slow responses (p95 latency):</strong> the time within which
            about 95% of requests finish, which exposes the slowest requests
            under real load.
          </li>
        </ul>
        <p>
          Fast rollback is a recovery action available whenever v2 serves live
          users (during canary or full release). Rather than editing code and
          waiting for a rebuild, OrderBot keeps v1 <strong>warm</strong> (still
          running and ready to serve immediately) and controls traffic weights
          with a dynamic <strong>routing switch</strong>. Flipping the switch
          overrides sticky routing and redirects new requests back to v1 as soon
          as the configuration takes effect. Note the limits: in-flight v2
          requests still finish or time out, and replies or tool actions already
          delivered stay in place. Retained logs keep each{" "}
          <strong>request trace</strong> (the saved record of a request&apos;s
          inputs, tool calls, and output) so engineers can replay and diagnose
          failures offline.
        </p>
        <figure className={styles.figure}>
          <Image
            src={canary_rollback_triggers_img}
            alt="Canary rollout and rollback triggers: Canary stages step from 5% to 25% before the next exposure stage, Full release, while monitored by Trigger breached? watching Format errors, Guardrail trips, and Slow responses. On a confirmed breach, a red arrow Switch new traffic to v1 routes to 100% v1 (warm)."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            When a pre-agreed trigger breaches during a live stage, a routing
            switch moves new traffic back to a warm v1.
          </figcaption>
        </figure>
        <p>
          Everyday example: a theatre lighting booth keeps a single master
          switch ready to restore safe house lights if a new cue malfunctions
          mid-show.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>
          Guide a staged release—and decide when to roll back.
        </h2>
        <p>
          Before you try the controller, see how a release policy guides each
          gate. Plain analogy: a pilot checks instruments against clear red-line
          limits before climbing, holds altitude if readings are incomplete, and
          turns back if a red line is crossed. In OrderBot&apos;s offline replay
          above, v2 met all three bars (96% accuracy, 0% format errors, 0.9s
          median), so the policy called for advancing to shadow mode.
        </p>
        <div className={styles.callout}>
          <h3>OrderBot&apos;s release policy (illustrative example)</h3>
          <ul>
            <li>
              <strong>Advance</strong> when the observation window is complete
              (200 saved cases offline; 1,000 copies in shadow; 30 minutes and
              200 requests for a canary soak) and every check meets its bar.
            </li>
            <li>
              <strong>Pause &amp; inspect</strong> when no rollback limit has
              breached, but the observation window is incomplete or evidence is
              still provisional.
            </li>
            <li>
              <strong>Stop or roll back</strong> when a completed offline or
              shadow check misses its bar (halt or stop mirroring), or when a
              live canary breaches a rollback limit over a qualifying window (at
              least 15 minutes and 100 requests).
            </li>
          </ul>
        </div>
        <p>Try the five decision snapshots in this order:</p>
        <ol>
          <li>
            Start at <strong>1. Offline replay</strong> and{" "}
            <strong>2. Shadow run</strong> to check whether all bars pass before
            exposing live customers.
          </li>
          <li>
            Compare <strong>3. 5% Canary (early)</strong> with{" "}
            <strong>4. 5% Canary (soak done)</strong> to see how soak-window
            progress changes the right call.
          </li>
          <li>
            Inspect <strong>5. 25% Canary (peak rush)</strong> and decide which
            policy action fits the live telemetry.
          </li>
        </ol>
        <ReleaseGateLab />
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>
            In a hypothetical release where offline replay passes 98% of saved
            cases, can a team skip shadow and canary stages?
          </dt>
          <dd>
            Usually no. Saved cases reflect past traffic; shadow and canary
            stages catch new phrasing, peak load, and real user reactions while
            limiting blast radius.
          </dd>
          <dt>
            During a shadow run, can the candidate version send customer emails
            or issue refunds?
          </dt>
          <dd>
            No. Live write tools should be disabled on the shadow path so
            proposed actions are logged and scored without causing duplicate
            side effects.
          </dd>
          <dt>
            Why use a routing switch instead of editing code and redeploying to
            roll back?
          </dt>
          <dd>
            A code redeploy can take minutes or introduce new mistakes under
            pressure; flipping a routing switch redirects new traffic to a warm
            v1 as soon as the configuration propagates.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="In a hypothetical release for a travel-booking assistant, v2 passed offline replay and a shadow run. The team's live canary policy sets a 2% ceiling on tool-call format errors over any 15-minute window of at least 100 requests. During a 10% canary rollout, v2 hits 5.5% format errors across 400 requests in 15 minutes—even though the server has zero crashes and replies sound polite. What should the team do first?"
        options={[
          "Keep v2 at 10% for another day to collect more user feedback before deciding",
          "Flip the routing switch so new requests return to the warm v1 version",
          "Edit the v2 prompt in production and start a full code redeploy to push a fix",
          "Leave the rollout running because the server has zero crashes and replies sound polite",
        ]}
        correct={1}
        explanation="Format errors (5.5%) breached the 2% ceiling over a qualifying 15-minute, 400-request window. Flipping the routing switch first redirects new requests back to the warm v1 version; once live traffic is back on v1, engineers can replay the retained failing traces offline to diagnose and fix the issue."
        wrongFeedback={[
          "The 2% format-error limit has already breached over a qualifying 15-minute, 400-request window; keeping v2 at 10% continues routing live users to broken tool calls.",
          "",
          "Patching live under pressure is slow and untested; redirecting new traffic back to the warm v1 first protects upcoming requests while you fix and re-test offline.",
          "AI regressions often return polite text with zero server crashes while breaking tool calls; format-error limits require rollback just like uptime alerts.",
        ]}
      />

      <section id="takeaway" className={styles.takeaway}>
        <h2 tabIndex={-1}>Take this with you.</h2>
        <ul>
          <li>
            Offline replay is a necessary starting gate, not proof that an AI
            update is safe for 100% of live traffic.
          </li>
          <li>
            Shadow runs test the candidate on real traffic without showing
            outputs to users—as long as live write tools stay disabled and
            shared capacity is protected.
          </li>
          <li>
            Canary rollouts widen live exposure in sticky stages with soak
            windows, while controlled A/B experiments compare user outcomes
            between versions.
          </li>
          <li>
            Pre-agreed rollback triggers (format errors, guardrail trips, p95
            latency) paired with a warm v1 and a routing switch let teams
            redirect new requests back to v1 fast and replay failing traces
            offline.
          </li>
        </ul>
      </section>
    </LessonFrame>
  );
}
