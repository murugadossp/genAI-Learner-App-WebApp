import Image from "next/image";
import shared_responsibility_img from "./images/shared-responsibility-split.webp";
import oversight_modes_img from "./images/oversight-modes.webp";
import incident_recourse_img from "./images/incident-recourse-loop.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { GovernanceLab } from "./GovernanceLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="12.8"
      chapter={{
        label: "Responsible AI, Safety and Security",
        href: "/course/chapter-12",
      }}
      title="Human oversight, accountability and governance"
      lead="Buying an AI tool from a vendor does not transfer responsibility for how it affects people. Clear governance names who owns decisions, human oversight, incident response, and user recourse before launch."
    >
      <section id="shared-responsibility">
        <h2 tabIndex={-1}>Why the vendor is not the only one responsible.</h2>
        <p>
          A common misconception is that if an AI feature makes a harmful
          mistake, the external vendor is solely responsible. In practice,
          responsibility follows <strong>control</strong>—who controls each
          layer of the system.
        </p>
        <p>
          In this lesson we walk through seven connected ideas in order. First,
          we separate the <strong>model supplier</strong> (often called a vendor
          or provider) from the <strong>deployer</strong> (the organization
          putting the AI system into live use). Next, we examine{" "}
          <strong>human oversight</strong> (<strong>human-in-the-loop</strong>{" "}
          and <strong>human-on-the-loop</strong>),{" "}
          <strong>automation bias</strong>, <strong>incident owners</strong>,{" "}
          <strong>user recourse</strong>, and <strong>governance</strong>.
        </p>
        <div className={styles.exampleBox}>
          <p>
            <strong>Running example — ClaimFlow (fictional):</strong> Pinecrest
            Health (the <strong>deployer</strong>) uses{" "}
            <strong>ClaimFlow</strong>, powered by a hosted model from ApexML
            (the <strong>model supplier</strong>), to draft coverage-denial
            letters and sort <strong>prior authorization</strong> requests
            (requests asking an insurer to approve a treatment in advance).
          </p>
          <p>
            In this exercise we treat ApexML as the model supplier and Pinecrest
            as the deployer. In real regulations such as the EU AI Act, legal
            roles can shift if a deployer substantially modifies or rebrands a
            system, so legal classification is decided separately from this
            operational model.
          </p>
        </div>
        <p>
          Using the control criterion, accountability splits across two layers
          that both matter:
        </p>
        <ul>
          <li>
            <strong>Model supplier (ApexML):</strong> controls the hosted base
            model, documents its known limits, provides technical safety and
            override controls, and repairs confirmed model defects.
          </li>
          <li>
            <strong>Deployer (Pinecrest Health):</strong> chooses the use case,
            connects internal data, staffs and trains human reviewers, monitors
            live outcomes, and owns immediate <strong>containment</strong>{" "}
            (stopping further harm, such as pausing automation) and{" "}
            <strong>user recourse</strong> (a clear path for affected people to
            understand and challenge a decision).
          </li>
        </ul>
        <p>
          Everyday example: when a hospital buys an X-ray machine, the
          manufacturer is responsible for building safe hardware and clear
          operating manuals, while the hospital is responsible for staffing
          trained radiologists and caring for patients.
        </p>
        <figure className={styles.figure}>
          <Image
            src={shared_responsibility_img}
            alt="Shared AI responsibility: Model supplier (ApexML) provides Base model and limits, Override controls, and Model bug fixes, while Deployer (Pinecrest) owns Use case and rules, Human review, and Containment and recourse; both feed into Safer deployment. Analogy: an X-ray maker builds safe hardware while the hospital owns trained staff and patient care."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Responsibility follows control: neither the model supplier nor the
            deployer alone can guarantee a safe deployment.
          </figcaption>
        </figure>
      </section>

      <section id="human-oversight">
        <h2 tabIndex={-1}>How human oversight reduces rubber-stamping.</h2>
        <p>
          <strong>Human oversight</strong> means designing a workflow so a
          capable person can check, override, or stop an AI system. Frameworks
          such as the NIST AI Risk Management Framework (AI RMF 1.0) and EU AI
          Act Article 14 emphasize matching oversight to risk, autonomy, and
          context.
        </p>
        <p>
          Teams typically choose between two working modes based on stakes,
          reversibility, and how quickly an error can be spotted:
        </p>
        <ul>
          <li>
            <strong>Human-in-the-loop (HITL):</strong> a person reviews and
            approves each output <em>before</em> the action takes effect. This
            fits high-stakes or hard-to-reverse decisions, such as approving or
            denying a patient&apos;s coverage request.
          </li>
          <li>
            <strong>Human-on-the-loop (HOTL):</strong> the AI acts automatically
            while a person monitors alerts and can pause or roll back the
            system. This fits lower-stakes, reversible tasks where errors are
            detectable in time—such as sorting routine status inquiries (not
            time-sensitive care requests).
          </li>
        </ul>
        <p>
          Simply putting a person in the workflow is not enough, because of{" "}
          <strong>automation bias</strong>—the tendency to rely too heavily on
          an AI system&apos;s fluent output. Time pressure, missing source
          context, and unclear authority to disagree make automation bias much
          worse.
        </p>
        <div className={styles.exampleBox}>
          <p>
            <strong>In ClaimFlow (illustrative):</strong> If Pinecrest requires
            reviewers to clear 90 AI-drafted denials per hour and hides the
            doctor&apos;s clinic note behind extra tabs, reviewers may click
            approve in seconds without checking the record. On paper that looks
            like human-in-the-loop; in practice it becomes rubber-stamping.
          </p>
        </div>
        <p>
          Everyday example: when you rush through a document, you can click
          &quot;Accept&quot; on a spell-checker suggestion that changes the
          meaning of a sentence simply because the suggestion looks polished.
        </p>
        <figure className={styles.figure}>
          <Image
            src={oversight_modes_img}
            alt="Two human oversight modes: Human-in-the-loop for High stakes flows from AI draft to Human approves to Action sent; Human-on-the-loop for Reversible and alertable tasks flows from AI acts to Human monitors and can pause. Analogy: in-the-loop is a pilot approving a landing, while on-the-loop is cruise control you can cancel."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Match oversight to stakes and reversibility, and give reviewers the
            time, source context, and authority to override the model.
          </figcaption>
        </figure>
      </section>

      <section id="incidents-and-recourse">
        <h2 tabIndex={-1}>
          Assigning incident owners and user recourse before launch.
        </h2>
        <p>
          <strong>Governance</strong> is the ongoing system of named roles,
          review rules, monitoring checks, and escalation paths that keeps an AI
          feature accountable after launch—echoing international standards such
          as the OECD AI Principles and ISO/IEC 42001 management-system
          practices.
        </p>
        <p>Two parts of governance fail most often when teams skip planning:</p>
        <ul>
          <li>
            <strong>Incident ownership and containment:</strong> naming who can
            detect a failure and immediately perform{" "}
            <strong>containment</strong> (stopping further harm, such as pausing
            automation or switching to manual review) before the root cause is
            fully diagnosed.
          </li>
          <li>
            <strong>User recourse:</strong> giving affected people a clear
            explanation of a decision and an accessible, timely path to request
            human re-review by someone with authority to overturn an error.
          </li>
        </ul>
        <div className={styles.exampleBox}>
          <p>
            <strong>In ClaimFlow (illustrative):</strong> Suppose ClaimFlow
            begins wrongly denying physical-therapy requests:
          </p>
          <ol className={styles.tryList}>
            <li>
              <strong>Contain first:</strong> Pinecrest Operations Lead pauses
              auto-drafting immediately.
            </li>
            <li>
              <strong>Act in parallel:</strong> the Clinical Review Lead
              re-reviews affected patient cases for recourse while Integration
              Engineering (or ApexML, if the hosted model is faulty) repairs the
              root cause.
            </li>
            <li>
              <strong>Update rules:</strong> governance checks are updated so
              the failure does not repeat.
            </li>
          </ol>
        </div>
        <p>
          Everyday example: if a bank&apos;s fraud model wrongly blocks your
          card at a grocery store, you need a fast human path to unblock it
          today—not a promise that the fraud-model vendor will retrain it next
          quarter.
        </p>
        <figure className={styles.figure}>
          <Image
            src={incident_recourse_img}
            alt="Incident response and recourse flow: 1. Detect and pause (Deployer Ops) splits into two parallel branches, 2a. User recourse (Human re-review) and 2b. Fix root cause (Deployer or Supplier), which both merge into 3. Update rules (Governance). Analogy: a wrongly blocked bank card needs a fast human unblock today plus a rule fix in parallel."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Contain harm first, then run user recourse and root-cause repair in
            parallel before updating governance rules.
          </figcaption>
        </figure>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Assign incident owners on ClaimFlow.</h2>
        <p>
          Before you assign roles in the four ClaimFlow scenarios below, review
          each team&apos;s defined authority in this fictional deployment:
        </p>
        <div className={styles.roleGrid}>
          <div className={styles.roleCard}>
            <span className={styles.roleCardMeta}>Deployer · Decisions</span>
            <h3 className={styles.roleCardTitle}>Clinical Review Lead</h3>
            <p>
              Owns individual coverage decisions and has authority to approve,
              deny, or overturn a wrong denial on human re-review.
            </p>
          </div>
          <div className={styles.roleCard}>
            <span className={styles.roleCardMeta}>Deployer · Live ops</span>
            <h3 className={styles.roleCardTitle}>Operations Lead</h3>
            <p>
              Controls live workflow pause switches, local rollbacks, and
              incident coordination across clinic teams.
            </p>
          </div>
          <div className={styles.roleCard}>
            <span className={styles.roleCardMeta}>Deployer · Software</span>
            <h3 className={styles.roleCardTitle}>Integration Engineering</h3>
            <p>
              Maintains Pinecrest&apos;s intake-form connection, prompt
              templates, and local validation checks.
            </p>
          </div>
          <div className={styles.roleCard}>
            <span className={styles.roleCardMeta}>Supplier · Base model</span>
            <h3 className={styles.roleCardTitle}>Model Supplier (ApexML)</h3>
            <p>
              Controls the hosted base model weights, version rollouts,
              documented limits, and repairing confirmed hosted model bugs.
            </p>
          </div>
        </div>
        <p>Try it in this order:</p>
        <ol className={styles.tryList}>
          <li>
            Start with <strong>Scenario 1 (Dropped form field)</strong> and
            separate who pauses the live queue from who fixes the form mapping.
          </li>
          <li>
            Switch to <strong>Scenario 2 (Vendor model update)</strong> and
            notice who still owns patient containment and re-review even when
            ApexML caused the bug.
          </li>
          <li>
            Complete <strong>Scenarios 3 and 4</strong> to assign oversight
            fixes, decision-overturn authority, and meaningful patient recourse.
          </li>
        </ol>
        <GovernanceLab />
      </section>

      <section id="quick-questions">
        <h2 tabIndex={-1}>Quick questions.</h2>
        <div className={styles.qaList}>
          <div className={styles.qaItem}>
            <h3>
              If our vendor contract shifts legal liability, do we still need
              internal incident owners?
            </h3>
            <p>
              Yes. Contracts may allocate financial costs after a failure, but
              the deployer (such as Pinecrest) still retains operational
              accountability for pausing its own workflow, correcting decisions,
              and giving affected people timely recourse.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>
              Does adding a human-in-the-loop step guarantee an AI system is
              safe?
            </h3>
            <p>
              No. Without enough review time, direct access to source records,
              and real authority to override, reviewers often fall into
              automation bias and rubber-stamp errors.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>
              When is human-on-the-loop reasonable instead of human-in-the-loop?
            </h3>
            <p>
              Typically for lower-stakes, reversible tasks—like sorting routine
              status inquiries—where monitoring alerts can detect anomalies fast
              and a human can pause or roll back before serious harm occurs.
            </p>
          </div>
        </div>
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="Pinecrest Health uses ApexML's hosted model inside ClaimFlow to draft coverage denials, and a Pinecrest Clinical Review Lead signs off before letters are sent. A patient disputes a denial based on a flawed ClaimFlow draft that a rushed reviewer approved. Who owns the coverage decision and has authority to overturn it?"
        options={[
          "ApexML, because its hosted model generated the flawed draft.",
          "ClaimFlow itself, because the AI system produced the initial recommendation.",
          "Pinecrest Health's authorized clinical or appeals lead, because the deployer owns the decision and re-review.",
          "No one, because once a human reviewer clicked approve the decision cannot be reopened.",
        ]}
        correct={2}
        explanation="Pinecrest Health deployed ClaimFlow to make coverage decisions for its patients. Even when a vendor model drafts the text and a rushed reviewer misses an error, the deployer owns the decision and must provide an authorized human path to re-review and overturn it."
        wrongFeedback={[
          "ApexML supplies the hosted model and fixes confirmed model bugs, but it does not decide patient coverage or have authority to overturn Pinecrest's clinical decisions.",
          "Software tools cannot hold accountability or authority. Responsibility stays with the organizations and named human roles operating the system.",
          "",
          "Meaningful user recourse specifically exists so affected people can challenge a disputed decision and have an authorized human re-review and correct mistakes.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <p>
            <strong>
              Accountability is shared by control—it never disappears.
            </strong>
          </p>
          <ul>
            <li>
              <strong>Split by control:</strong> model suppliers own the base
              model, limits, and override controls; deployers own the use case,
              human oversight, live containment, and user recourse.
            </li>
            <li>
              <strong>Oversight needs real capacity:</strong> match
              human-in-the-loop or human-on-the-loop to risk and reversibility,
              and counter automation bias with time, source context, and
              override authority.
            </li>
            <li>
              <strong>Name owners before launch:</strong> assign who pauses
              automation, who fixes root causes, and who can overturn decisions
              on appeal before an incident happens.
            </li>
          </ul>
        </div>
      </section>
    </LessonFrame>
  );
}
