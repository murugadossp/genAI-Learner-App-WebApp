import Image from "next/image";
import three_deployment_modes_img from "./images/three-deployment-modes.webp";
import data_and_control_img from "./images/data-and-control.webp";
import cost_and_ops_tradeoffs_img from "./images/cost-and-ops-tradeoffs.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { DeploymentLab } from "./DeploymentLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="11.2"
      chapter={{ label: "Operating AI Systems", href: "/course/chapter-11" }}
      title="Deployment choices: APIs, self-hosting and local"
      lead="Choosing a model is only half the decision. Where that model runs—and who runs the servers behind it—shapes your data boundary, your cost structure, and how much operations work your team carries."
    >
      <section id="three-modes">
        <h2 tabIndex={-1}>One model, three places it can run.</h2>
        <p>
          In this lesson you will compare three deployment choices:{" "}
          <strong>hosted APIs</strong>, <strong>self-managed serving</strong>{" "}
          (often called self-hosting), and <strong>local execution</strong>{" "}
          (running on-device). Before comparing them, four quick terms:
        </p>
        <ul>
          <li>
            <strong>Inference:</strong> running a trained model on an input to
            produce an output.
          </li>
          <li>
            <strong>Serving:</strong> running the software that receives
            inference requests and returns model outputs.
          </li>
          <li>
            <strong>API (application programming interface):</strong> a
            structured way for one piece of software to send requests to
            another.
          </li>
          <li>
            <strong>GPU (graphics processing unit):</strong> a specialized
            processor commonly used to run AI models quickly.
          </li>
        </ul>
        <p>To keep the three categories crisp, ask two questions in order:</p>
        <ol>
          <li>
            <strong>Does inference run on the user&apos;s own device?</strong>{" "}
            If yes, that is <strong>local execution</strong> (for example, on a
            laptop, phone, rugged tablet, or dedicated on-site device).
          </li>
          <li>
            <strong>
              If inference runs on a remote server, who operates the
              model-serving software?
            </strong>{" "}
            If a vendor operates it, that is a <strong>hosted API</strong>. If
            your team operates it—whether on rented cloud GPUs or your own
            data-center servers—that is <strong>self-managed serving</strong>.
          </li>
        </ol>
        <figure className={styles.figure}>
          <Image
            src={three_deployment_modes_img}
            alt="Three ways to deploy a model: Hosted API runs on remote vendor servers where the vendor operates serving and is quick to start; Self-managed serving runs in your cloud or data center where your team operates serving with private network control; Local execution runs on the user device, can run offline, and the device sets the size limit."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Classify a deployment by where inference runs first, then by who
            operates the model-serving software.
          </figcaption>
        </figure>
        <p>
          All three modes can expose an API—even a local program on a laptop or
          a self-managed server can answer web requests. The label &ldquo;hosted
          API&rdquo; is shorthand for a remote service whose serving software is
          operated by a vendor.
        </p>
        <div className={styles.callout}>
          <h3>In our running example: Northwind Repair</h3>
          <p>
            <strong>Northwind Repair</strong> is a regional field-service
            company adding AI helpers for three jobs: a public customer web
            portal, a 24/7 internal compliance-report archive, and a rugged
            tablet app for boiler technicians working in basements.
          </p>
        </div>
        <p>
          Everyday example: getting around town works the same way. You can hail
          a rideshare (hosted API), lease and maintain your own delivery van
          (self-managed serving), or ride your own bicycle (local execution).
        </p>
        <p>
          Real-world usage is looser than textbook labels. People sometimes call
          running a model on a laptop &ldquo;self-hosting,&rdquo; cloud
          providers offer managed hosting options that sit between a vendor API
          and fully self-managed servers, and production teams often combine
          modes in a hybrid setup.
        </p>
      </section>

      <section id="control-and-data">
        <h2 tabIndex={-1}>Where data travels—and what you can customize.</h2>
        <p>
          Deployment shapes your <strong>data boundary</strong>: the path an
          inference request takes from your app to the model. Compliance and
          customization also depend on configuration, written policy, and which
          models you can access, not just the network path alone.
        </p>
        <ul>
          <li>
            <strong>Hosted API:</strong> Your app sends inputs over the network
            to a provider-operated service. Many providers separate{" "}
            <strong>data retention</strong> (how long inputs, outputs, logs, or
            application state are stored) from <strong>model training</strong>{" "}
            (whether prompts improve future models), and some offer private
            network links—yet the provider still operates the serving service.
          </li>
          <li>
            <strong>Self-managed serving:</strong> Your app sends inputs to
            model servers your team operates inside your own{" "}
            <strong>virtual private cloud (VPC)</strong> or data center. You
            control outbound network rules, logging,{" "}
            <strong>open-weight</strong> models (models whose weights can be
            downloaded and run directly), and custom <strong>fine-tuned</strong>{" "}
            variants (models adapted on your own examples), while carrying
            responsibility for security patching and access control.
          </li>
          <li>
            <strong>Local execution:</strong> Both the app and the model run
            inside the user&apos;s device, avoiding an inference network round
            trip. Inference can run offline when its dependencies are on-device,
            though the surrounding app can still send data separately through
            sync or telemetry, and the device&apos;s memory, processor speed,
            and battery cap which models you can ship.
          </li>
        </ul>
        <figure className={styles.figure}>
          <Image
            src={data_and_control_img}
            alt="Where inference requests travel: Hosted API sends an inference request from App to a Vendor-operated service governed by contract and policy; Self-managed sends an inference request from App to a Team-operated server inside a private VPC; Local keeps both App and On-device model inside one User device boundary for inference on device."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Every arrow shows an inference request. In local execution, both the
            app and the model sit inside the same user device.
          </figcaption>
        </figure>
        <div className={styles.callout}>
          <h3>In Northwind Repair</h3>
          <p>
            Northwind&apos;s regulated safety reports must be processed on
            Northwind-operated servers inside its VPC, which points to
            self-managed serving. Meanwhile, basement technicians must clean up
            notes on site with no cell or Wi-Fi signal, so only a pre-installed
            local model on their tablets can run inference offline.
          </p>
        </div>
        <p>
          Everyday example: sending a document by public mail (hosted API),
          handing it to an internal company courier inside one building
          (self-managed serving), or writing notes in a notebook kept on your
          desk (local execution).
        </p>
      </section>

      <section id="cost-and-ops">
        <h2 tabIndex={-1}>Pay-per-use versus running capacity and ops work.</h2>
        <p>
          A common misconception is that self-hosting is automatically cheaper
          than a hosted API. Billing patterns are tendencies rather than rigid
          category rules—hosted APIs can also sell{" "}
          <strong>provisioned capacity</strong> (reserved throughput), and
          self-managed cloud servers can be rented on demand—but the underlying
          cost shape still differs sharply.
        </p>
        <ul>
          <li>
            <strong>Pay-per-use hosted APIs</strong> meter inference by usage
            (such as input and output tokens). When there is no billable usage
            overnight, usage-based inference charges fall to zero, and the
            vendor handles scaling, hardware failures, and serving updates.
          </li>
          <li>
            <strong>Self-managed serving</strong> typically bills you for the
            GPU capacity you keep running or reserved, even while it sits idle.
            Steady, high-volume demand can keep those GPUs busy and lower your
            unit cost, but you must also budget for{" "}
            <strong>ops engineering</strong>: provisioning, monitoring,
            upgrades, and on-call fixes.
          </li>
          <li>
            <strong>Local execution</strong> can avoid a remote inference bill
            and an inference network round trip, shifting the compute onto the
            user&apos;s device. Instead of running central servers, your team
            handles packaging, shipping model updates to devices, and testing
            across hardware limits.
          </li>
        </ul>
        <figure className={styles.figure}>
          <Image
            src={cost_and_ops_tradeoffs_img}
            alt="Cost shape and ops work: side-by-side comparison of Pay-per-use API (fits spiky or low traffic, avoids idle capacity bills, vendor runs serving ops) and Team-managed capacity (steady demand uses GPUs well, idle running capacity still costs, your team runs serving ops)."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Compare total cost—including idle running capacity and engineering
            ops—not just raw per-request or per-hour compute rates.
          </figcaption>
        </figure>
        <div className={styles.callout}>
          <h3>In Northwind Repair</h3>
          <p>
            Northwind&apos;s customer web portal is busy Monday mornings and
            nearly empty overnight, supported by a two-person web team with no
            server-ops capacity. Keeping dedicated GPU servers running
            overnight—and asking web developers to operate model servers—adds
            idle capacity charges and ops work that an approved pay-per-use
            hosted API avoids.
          </p>
        </div>
        <p>
          Everyday example: if you visit a city twice a month, paying per hotel
          night beats leasing a year-round apartment that sits empty—even if the
          apartment&apos;s nightly math looks cheaper when full.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Match the deployment to the workload.</h2>
        <div className={styles.callout}>
          <h3>Worked example before you try</h3>
          <p>
            <strong>Plain analogy:</strong> A pop-up food stall for one Saturday
            a month rents a commercial kitchen by the hour instead of buying a
            full restaurant lease.
          </p>
          <p>
            <strong>Technical translation:</strong> Check the stated constraints
            in order—connectivity and device capability first, then operator and
            data-boundary policy, then traffic shape and team ops capacity—to
            eliminate modes that break before picking the best fit.
          </p>
        </div>
        <p>Try the lab in this order:</p>
        <ol>
          <li>
            Start on <strong>1. Customer portal</strong> and test a mismatch
            (like Local execution or Self-managed serving) to see which
            constraint breaks.
          </li>
          <li>
            Pick the best-fit mode for <strong>1. Customer portal</strong>, then
            work through <strong>2. Compliance archive</strong>,{" "}
            <strong>3. Basement tablet</strong>, and{" "}
            <strong>4. Office pilot</strong>.
          </li>
          <li>
            Review your completed deployment plan at the bottom and use{" "}
            <strong>Reset choices</strong> if you want another pass.
          </li>
        </ol>
        <DeploymentLab />
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>Isn&apos;t self-hosting always cheaper than a hosted API?</dt>
          <dd>
            No. You pay for running or reserved GPU capacity even when traffic
            is quiet, plus the engineering time to operate and monitor model
            servers. For low or spiky workloads, pay-per-use APIs often cost
            less overall.
          </dd>
          <dt>Does a hosted API automatically keep or train on our data?</dt>
          <dd>
            Not automatically. Retention and training use are separate policy
            questions, and many providers offer no-training defaults or
            zero-retention terms for eligible enterprise plans and supported
            features—though inputs still go to a vendor-operated service.
          </dd>
          <dt>Do teams have to pick just one deployment mode?</dt>
          <dd>
            No. Many production systems use a hybrid approach—for example,
            running a compact local or self-managed model for routine private
            tasks while calling a hosted API for harder, lower-volume requests.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="A hospital records team needs an unattended nightly job that summarizes thousands of patient intake notes. Hospital policy requires all raw notes to stay on hospital-operated servers inside its private network, and the hospital's infrastructure team already manages suitable GPU servers there. Which deployment choice fits best, and why?"
        options={[
          "Hosted API over a private network link, because keeping traffic off the public internet means the vendor no longer operates the serving service.",
          "Local execution on doctors' laptops, because keeping inference on user devices removes the need for any central server.",
          "Self-managed serving, because the hospital's team operates the model servers inside its private network, matching the policy and existing GPU setup.",
          "Hosted API with a zero-retention and no-training contract, because strong contractual privacy terms replace the requirement for hospital-operated servers.",
        ]}
        correct={2}
        explanation="Self-managed serving keeps raw notes on hospital-operated servers inside the private network, and the infrastructure team already has suitable GPU servers to run the unattended nightly job."
        wrongFeedback={[
          "Private connectivity keeps traffic off the public internet, but inference requests still go to a vendor-operated serving service, which violates the policy requiring hospital-operated servers.",
          "The stated policy requires all raw notes to stay on hospital-operated servers inside its private network, not on individual doctors' laptops.",
          "",
          "Contractual retention and training terms reduce privacy risk on a hosted API, but they do not change who operates the serving servers—the policy specifically requires hospital-operated servers.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeaway}>
          <p>
            Distinguish deployment choices by{" "}
            <strong>where inference runs</strong> and{" "}
            <strong>who operates the model-serving software</strong>. Hosted
            APIs reduce team serving ops and often fit spiky or early workloads;
            self-managed serving keeps inference on team-operated servers when
            policy or steady demand calls for it and ops staff are available;
            local execution can run inference offline on the user&apos;s device
            within its hardware limits.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
