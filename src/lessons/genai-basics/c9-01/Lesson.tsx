import Image from "next/image";
import Link from "next/link";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import toolCallingImg from "./images/tool-calling.webp";
import styles from "./lesson.module.css";
import TraceLab from "./TraceLab";

export default function Lesson() {
  return (
    <LessonFrame
      number="01"
      chapter={{
        label: "Tools and Agents Fundamentals",
        href: "/course/chapter-9",
      }}
      title="Tool calling and structured actions"
      lead="A model can propose an action by asking to use a tool, such as a piece of code that issues a refund. In this shop, the software checks the request before deciding whether the tool runs."
    >
      <section id="proposal">
        <h2 tabIndex={-1}>The model writes a request; the software decides.</h2>
        <p>
          This lesson uses these terms, in this order. Each one is defined
          before it is used again.
        </p>
        <ul>
          <li>
            <strong>Tool:</strong> a capability the model can request. In this
            lesson, it is a piece of code the shop&apos;s software runs for the
            model.
          </li>
          <li>
            <strong>Tool call:</strong> a structured request that names a tool
            and gives its arguments (the values supplied to it). The model
            proposes it, and the software reads it.
          </li>
          <li>
            <strong>Model output:</strong> what the model produces. That
            includes its replies and any tool calls. In the shop example,
            software checks a tool call and runs the named tool only after the
            checks pass. In this lesson, <code>issue_refund(...)</code> is
            shorthand for a tool name with its arguments. The shop&apos;s{" "}
            <code>issue_refund</code> tool issues a refund.
          </li>
          <li>
            <strong>Schema:</strong> the written rules for a tool&apos;s
            arguments, such as which values are required, what kind each one is
            (text or a number), allowed patterns and ranges.
          </li>
          <li>
            <strong>Validation:</strong> software checks that the tool name is
            one the shop offers, then checks the tool call against the schema.
            If the shop does not offer the named tool, validation stops the
            request before checking its arguments.
          </li>
          <li>
            <strong>Authorisation:</strong> in this shop, software checks that
            the signed-in customer may use this tool on this order. Permissions
            are the rules for what the signed-in customer may do. Some requests
            also need a human to approve them.
          </li>
          <li>
            <strong>Execution:</strong> running the tool. In this shop, the
            software runs it only after validation and authorisation pass.
          </li>
          <li>
            <strong>Result:</strong> the data a tool returns. In this shop
            example, the result goes back to the model as text. Some systems
            also accept images or files as results.
          </li>
        </ul>
        <p>
          Picture a shop support assistant. A customer asks for a refund, and
          the model proposes this tool call. In it, <code>order_id</code> is the
          code that identifies the order, and <code>amount_usd</code> is the
          refund in US dollars:
        </p>
        <p>
          <code>
            issue_refund(order_id=&quot;ORD-1042&quot;, amount_usd=80)
          </code>
        </p>
        <p>
          The model does not run the refund. It proposes the request. Nothing is
          refunded until software reads the request, checks it and decides
          whether the tool runs.
        </p>
        <div className="callout">
          <strong>Key idea:</strong> in this shop, the model proposes; software
          validates, authorises and executes.
        </div>
        <p>
          In this example, the model proposes the order ID and the amount, and
          either value can be wrong. Some systems enforce the schema while the
          model writes. Where that is not enforced, an invalid request can still
          reach the shop&apos;s software, which rejects it during validation.
        </p>
      </section>

      <section id="gates">
        <h2 tabIndex={-1}>Two checks come before the tool runs.</h2>
        <p>
          The tool call enters the shop&apos;s software at Validate. It moves on
          to the next stage only when the stage before allows it. The four
          stages, in order, are:
        </p>
        <figure className={styles.flowBox} aria-labelledby="flow-title">
          <figcaption id="flow-title" className={styles.flowCaption}>
            <strong>Tool call in, four stages in order.</strong>
          </figcaption>
          <ol
            className={styles.flow}
            role="list"
            aria-label="Four stages in order"
          >
            <li className={styles.step}>
              <strong>1. Validate</strong>
              <span>
                Checks that the tool name is one the shop offers, then the
                format and values. Can stop the request as &ldquo;fails
                validation&rdquo;.
              </span>
            </li>
            <li className={styles.step}>
              <strong>2. Authorise</strong>
              <span>
                Checks the customer and the order. Can stop the request as
                &ldquo;denied by permissions&rdquo;, or pause it as
                &ldquo;waiting for approval&rdquo;.
              </span>
            </li>
            <li className={styles.step}>
              <strong>3. Run tool</strong>
              <span>Starts only when Authorise passes.</span>
            </li>
            <li className={styles.step}>
              <strong>4. Result to model</strong>
              <span>
                Sends the tool&apos;s output back to the model as text.
              </span>
            </li>
          </ol>
        </figure>
        <figure className={styles.figure}>
          <Image
            src={toolCallingImg}
            alt="Diagram titled Tool call in, four stages in order: The model proposes. Software decides. A blue Model proposes card holds the tool call issue_refund(order_id=ORD-1042, amount_usd=80). Arrows lead left to right through four stage cards: 1. Validate, 2. Authorise, 3. Run tool, and 4. Result to model. Red Stops request arrows drop from Validate and Authorise. A green arrow returns the result to the model card. Bottom cards: Analogy, a clerk checks the form and the account before fetching the item, and Key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            The model&apos;s request moves through four stages in order. The
            result goes back to the model only after the tool runs.
          </figcaption>
        </figure>
        <p>
          Validation and authorisation both happen before the tool runs. If
          either one stops the request, the tool does not run. Passing both
          checks lets the software attempt the action, but the tool can still
          fail.
        </p>
        <div className="callout">
          <strong>Worked example:</strong> the shop offers{" "}
          <code>issue_refund</code>, its refund tool. The model proposes{" "}
          <code>
            issue_refund(order_id=&quot;ORD-1042&quot;, amount_usd=65)
          </code>
          . Validate passes: the tool is one the shop offers, the ID is
          &quot;ORD-&quot; followed by four digits, and 65 is a positive number.
          Authorise checks the order, which belongs to the signed-in customer.
          Refunds above 50 need a human to approve them, so Authorise pauses the
          request at &ldquo;waiting for approval&rdquo;. The refund has not run,
          and Run tool and Result to model stay &ldquo;not reached&rdquo; while
          approval is pending.
        </div>
        <div className="callout">
          <strong>Outside the shop:</strong> imagine a bank where a teller can
          approve withdrawals up to a set amount. The teller checks that the
          withdrawal slip is filled in correctly, that the account is yours, and
          that the amount is one they can approve alone. A larger amount waits
          for a manager.
        </div>
      </section>

      <section id="trace">
        <h2 tabIndex={-1}>Predict, then step through four proposals.</h2>
        <p>Try it in this order:</p>
        <ol>
          <li>Read the rules for this lab.</li>
          <li>Pick a proposal and predict its outcome.</li>
          <li>
            Use Next check to follow the proposal as far as it goes. If it waits
            for approval, the lab ends that proposal there. Compare the stages
            with your prediction.
          </li>
        </ol>
        <TraceLab />
      </section>

      <section id="limits">
        <h2 tabIndex={-1}>What the checks cannot do.</h2>
        <ul>
          <li>
            <strong>Validation checks the declared rules.</strong> For a refund,
            it checks that the shop offers the named tool, that the order ID is
            ORD- followed by exactly four digits, and that the amount is a
            positive number. A request can pass every rule and still be a
            mistake. If a customer mistypes an ID and the typed ID is valid and
            theirs, validation cannot tell what they meant.
          </li>
          <li>
            <strong>Permissions belong in the software.</strong> The ownership
            check and the $50 rule are written into the shop&apos;s software. A
            written instruction to the model can ask it to keep refunds at or
            below $50, but once the ID, amount and ownership checks pass, the
            shop&apos;s software holds refunds above $50 until a human approves
            them.
          </li>
          <li>
            <strong>Returned results are data.</strong> Text a tool returns can
            contain misleading or hostile wording, so treat it as data for the
            model to read, not as instructions to follow.
          </li>
        </ul>
        <p>
          Failure recovery and safe stopping are covered later in this chapter.
        </p>
      </section>

      <Check
        id="check"
        question={`The model proposes issue_refund(order_id="ORD-1042", amount_usd=20). The order belongs to the signed-in customer. Under the rules beside the lab, what does the software do with it?`}
        options={[
          "The tool runs at once, because the model wrote a request that looks valid.",
          "Software checks that the shop offers issue_refund, that the order ID has the right format and that 20 is a positive number. It then confirms that the order is the customer's. It applies the $50 rule and runs the tool, because 20 is at or below 50.",
          "The model re-reads its own request and runs the tool if it agrees.",
        ]}
        correct={1}
        explanation="Software first checks that the shop offers the refund tool, that the order ID has the right format, and that 20 is a positive number. It then confirms that the order belongs to the signed-in customer. Since 20 is at or below 50, it runs the tool without human approval."
        wrongFeedback={[
          "The model only proposes the request. Software reads it, checks it, and only then runs the tool.",
          "",
          "A model can review its own arguments, but in this shop the software still validates and authorises the request, and runs the tool only if the checks pass.",
        ]}
      />

      <section id="takeaway" className="takeaway-card">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <p>
          <strong>
            In this shop, the model proposes. Software validates, authorises and
            only then runs the tool.
          </strong>
        </p>
        <p>
          Next:{" "}
          <Link
            className={styles.takeawayLink}
            href="/learn/genai-basics/c9-02"
          >
            Workflows versus agents
          </Link>{" "}
          looks at who chooses the next step.
        </p>
      </section>
    </LessonFrame>
  );
}
