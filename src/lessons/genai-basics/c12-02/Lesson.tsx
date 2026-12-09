import Image from "next/image";
import data_path_overview_img from "./images/data-path-overview.webp";
import minimize_before_send_img from "./images/minimize-before-send.webp";
import storage_and_exposure_img from "./images/storage-and-exposure.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { PrivacyAuditLab } from "./PrivacyAuditLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="12.2"
      chapter={{
        label: "Responsible AI, Safety and Security",
        href: "/course/chapter-12",
      }}
      title="Privacy and sensitive data"
      lead="Typing into an AI chat box feels like jotting notes in a private scratchpad, but a prompt can cross networks, land in logs, or surface to another reader. Tracing four event types—Collect, Send, Store, and Expose—shows where personal information is at risk and where to stop it."
    >
      <section id="prompts-not-private">
        <h2 tabIndex={-1}>A prompt is not a private scratchpad.</h2>
        <p>
          In this lesson you will trace <strong>personal data</strong> (details
          that identify a person directly or in combination, such as a name,
          email, phone number, or account ID) and broader{" "}
          <strong>sensitive data</strong> (higher-risk personal details such as
          health or billing notes, plus confidential secrets such as passwords
          or API keys).
        </p>
        <p>
          We classify each privacy risk using one criterion—which of four{" "}
          <strong>event types</strong> creates that risk:
        </p>
        <ul>
          <li>
            <strong>Collect:</strong> sensitive details enter the AI workflow
            (pasted into a prompt, pulled from a form, or attached as a file).
          </li>
          <li>
            <strong>Send:</strong> those details cross a system boundary to an
            external model provider&apos;s <strong>API</strong> (Application
            Programming Interface, a software connection for sending requests to
            a service), a plugin, or another third-party service.
          </li>
          <li>
            <strong>Store:</strong> a copy is saved in chat history, application
            logs, provider safety logs, a search index, or a dataset.
          </li>
          <li>
            <strong>Expose:</strong> personal or sensitive details are made
            accessible to an unauthorized recipient—for example, through a live
            reply, a shared search lookup, an unredacted log, or memorized
            training output.
          </li>
        </ul>
        <p>
          These four labels are event types, not a rigid sequence. A backend can
          log a prompt locally before sending it, and a live reply can expose a
          record without saving a new copy first.
        </p>
        <div className={styles.callout}>
          <div className={styles.calloutTitle}>
            Running example: ClinicDesk (fictional)
          </div>
          <p>
            <strong>ClinicDesk</strong> is a fictional dental clinic&apos;s
            front-desk assistant for drafting appointment reminders and
            summarizing intake forms. Our fictional patient record is{" "}
            <strong>Maya Lin</strong>, Tuesday 10:00,{" "}
            <code>maya.lin@example.test</code>, phone <code>555-0142</code>,
            with intake note:{" "}
            <em>&ldquo;Penicillin allergy; billing card ending 4242.&rdquo;</em>
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={data_path_overview_img}
            alt="Where personal data travels in one ClinicDesk example across four event types: 1. Collect (Full intake note) flows to 2. Send (External AI API), then conditionally via If saved to 3. Store (Logs or datasets), and conditionally via If leaked to 4. Expose (Unauthorized reader). Analogy compares a prompt to a postcard rather than a locked local diary."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            One ClinicDesk example path. Dashed arrows show that storage and
            exposure depend on how the system is configured—they are conditional
            risks, not guaranteed on every prompt.
          </figcaption>
        </figure>
        <p>
          Everyday example: pasting a customer&apos;s home address and refund
          reason into a free server-side web grammar checker still sends that
          text to the site&apos;s servers, even if you close the browser tab
          right after copying the edited paragraph.
        </p>
      </section>

      <section id="collect-and-send">
        <h2 tabIndex={-1}>
          Minimize what you collect and check where it is sent.
        </h2>
        <p>
          The easiest sensitive detail to protect is one that never enters the
          prompt. Before calling an AI model, ask what minimum information the
          task genuinely needs—and what system boundary the request is about to
          cross.
        </p>
        <div className={styles.compareGrid}>
          <div className={styles.compareCard}>
            <h3>Collect: strip unnecessary fields</h3>
            <p>
              To draft a Tuesday 10:00 reminder for Maya Lin, ClinicDesk does
              not need her email, phone number, penicillin allergy, or billing
              card note. Replacing her name with a placeholder such as{" "}
              <code>[PATIENT]</code> lets the clinic merge her real name back
              locally after the model returns the template.
            </p>
          </div>
          <div className={styles.compareCard}>
            <h3>Send: verify the destination and terms</h3>
            <p>
              Consumer chat apps and commercial API or enterprise plans often
              have different default rules for <strong>retention</strong> (how
              long a service keeps stored copies) and model training, and those
              terms vary by provider and change over time. Route sensitive work
              only to an approved destination whose current terms and privacy
              settings your team has verified.
            </p>
          </div>
        </div>
        <figure className={styles.figure}>
          <Image
            src={minimize_before_send_img}
            alt="Minimize before you send: top track sends a Raw prompt containing Maya Lin, allergy, and card 4242 to External AI, triggering Extra sensitive data sent. Bottom track sends a Minimized prompt ([PATIENT], Tue 10:00) to External AI, which returns a Template to Local merge where Local name: Maya Lin is added locally to produce Ready email."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Keep identifying and medical fields local. Only the minimal task
            details cross the boundary to the external model.
          </figcaption>
        </figure>
        <p>
          Everyday example: if you ask a travel planner for flight ideas, you
          share your dates and destination city—you do not hand over a photo of
          your passport just to check schedules.
        </p>
      </section>

      <section id="store-and-expose">
        <h2 tabIndex={-1}>
          Trace where copies are stored—and who they can expose.
        </h2>
        <p>
          Even when a prompt is sent to an approved API, copies can accumulate
          in several places. Common <strong>Store</strong> locations include
          your own application debugging logs, a provider&apos;s temporary
          safety or abuse-monitoring logs (unless a{" "}
          <strong>zero-data-retention</strong> agreement—where the provider does
          not retain covered requests after processing—applies), and saved
          datasets for future <strong>fine-tuning</strong> (further training a
          model on a custom dataset).
        </p>
        <p>
          Where a copy is stored also affects how hard it is to remove later. A
          stored copy in a database or search index may be removable, though
          other copies or backups can still remain. By contrast, deleting a
          source record does not undo training already performed on a model
          (even though training on a dataset does not guarantee any specific
          record was memorized).
        </p>
        <p>
          Storage alone is not exposure, but missing access controls can turn
          stored copies into <strong>Expose</strong> events whenever an
          unauthorized recipient can reach them. Two common failure paths in AI
          apps are:
        </p>
        <ul>
          <li>
            <strong>Unredacted logs without access limits:</strong> ClinicDesk
            saves full raw prompts in troubleshooting logs so engineers or
            outside contractors can read patient notes they are not authorized
            to view.
          </li>
          <li>
            <strong>
              Shared retrieval without role checks (<strong>RAG</strong> —
              Retrieval-Augmented Generation, generating a response using
              information fetched from a stored collection):
            </strong>{" "}
            ClinicDesk indexes clinic records in one shared search store. When a
            temporary receptionist who may view only appointment times asks for
            Maya&apos;s Tuesday slot, the lookup pulls Maya&apos;s private
            billing dispute note into the reply.
          </li>
        </ul>
        <figure className={styles.figure}>
          <Image
            src={storage_and_exposure_img}
            alt="How stored copies become exposure when access controls are missing: top path shows Prompt copy entering Unredacted app logs and passing through No access limit to an Unauthorized reader. Bottom path shows Clinic records entering Shared search index and passing through No role check to a Wrong user. Analogy compares this to photocopies left in a shared office printer tray."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Storage becomes unauthorized exposure when missing access controls
            let an unauthorized recipient reach the stored copy—such as open
            debugging logs or a shared search index without role checks.
          </figcaption>
        </figure>
        <p>
          Everyday example: printing confidential HR letters is safe only while
          the pages stay restricted; leaving those photocopies in a shared
          office printer tray exposes them to anyone walking by.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Audit ClinicDesk: mark each privacy risk.</h2>
        <p>
          A real workflow can create risks at several points, so each audit card
          below isolates one specific ClinicDesk event. Try the lab in this
          order:
        </p>
        <ol>
          <li>
            Read the event on card 1 and notice which specific action creates
            the risk.
          </li>
          <li>
            Pick the event type (<strong>Collect</strong>, <strong>Send</strong>
            , <strong>Store</strong>, or <strong>Expose</strong>) in Step 1,
            then test a wrong choice once to see how the feedback narrows it
            down.
          </li>
          <li>
            Pick the primary safeguard in Step 2 until the card switches to{" "}
            <strong>Audited</strong>, then repeat through card 5.
          </li>
        </ol>
        <PrivacyAuditLab />
      </section>

      <section id="quick-questions">
        <h2 tabIndex={-1}>Quick questions.</h2>
        <ul className={styles.qaList}>
          <li className={styles.qaItem}>
            <p className={styles.qaQuestion}>
              If I delete a chat from my screen, is the data gone everywhere?
            </p>
            <p className={styles.qaAnswer}>
              Not necessarily. Depending on the service&apos;s settings and
              terms, deleting a chat from your sidebar may not immediately
              remove separately retained copies in server backups or temporary
              safety logs, and deleting a source record does not undo training
              already performed on earlier data.
            </p>
          </li>
          <li className={styles.qaItem}>
            <p className={styles.qaQuestion}>
              If an API provider does not train on my prompts, can I send any
              sensitive data safely?
            </p>
            <p className={styles.qaAnswer}>
              No. Excluding prompts from model training limits how the provider
              may reuse them, but separately retained copies still depend on the
              service&apos;s retention settings and your own app logs—and it
              does not prevent over-collection or unauthorized retrieval
              exposure.
            </p>
          </li>
          <li className={styles.qaItem}>
            <p className={styles.qaQuestion}>
              Can an output filter on the AI&apos;s reply replace redacting the
              prompt?
            </p>
            <p className={styles.qaAnswer}>
              No. Output filters are a helpful backstop, but by the time a reply
              is scanned, the sensitive input has already been collected, sent
              across the boundary, and potentially written to logs.
            </p>
          </li>
        </ul>
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="A clinic builds an AI helper to draft simple appointment reminder emails using a commercial API operated by an external provider whose verified terms exclude API inputs from model training. Staff still paste full patient intake forms into prompts, and the clinic's app saves every raw prompt in unredacted troubleshooting logs for 12 months. Which statement best describes the privacy risk?"
        options={[
          "There is no privacy risk because the API provider does not train its model on those prompts.",
          "The only privacy risk is that the AI might repeat the patient's name in the reply shown to that same authorized staff member.",
          "Adding an output filter on the AI's reply removes the need to redact the prompt or the troubleshooting logs.",
          "Sensitive data is still over-collected, sent externally, and stored in unredacted logs—so the team should minimize prompts before sending, scrub sensitive fields before logging, and shorten log retention.",
        ]}
        correct={3}
        explanation="Excluding prompts from model training limits how the provider may reuse them, but it does not address the rest of the workflow. Unnecessary intake fields are still collected for a simple reminder, sent to an external provider, and stored in 12-month unredacted logs—so the team must minimize inputs upstream, scrub sensitive fields before logging, and keep logs only as long as needed."
        wrongFeedback={[
          "Excluding prompts from provider training only limits that reuse. Over-collection of unnecessary intake fields, external transmission, and 12-month unredacted app logs are all still in play.",
          "Repeating the patient's name to the same authorized staff member does not establish unauthorized exposure in this scenario. The real gaps are over-collecting extra fields for a reminder, sending them externally, and keeping raw prompts in 12-month logs.",
          "A reply filter acts only on outputs after the model responds. It cannot redact sensitive details that were already collected in the prompt, sent to the external API, or written into troubleshooting logs.",
          "",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <p>
            <strong>Never treat a prompt box as a private scratchpad.</strong>{" "}
            Before sensitive data enters an AI workflow, trace all four event
            types—<strong>Collect</strong>, <strong>Send</strong>,{" "}
            <strong>Store</strong>, and <strong>Expose</strong>.
          </p>
          <p>
            Keep unnecessary personal details out of the prompt, verify the
            destination&apos;s current terms and settings, scrub and expire logs
            and saved datasets, and enforce user permissions before retrieval so
            lookups return only records the caller is authorized to see.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
