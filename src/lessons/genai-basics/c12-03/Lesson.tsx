import Image from "next/image";
import bias_entry_points_img from "./images/bias-entry-points.webp";
import proxy_feature_path_img from "./images/proxy-feature-path.webp";
import fairness_metrics_tradeoff_img from "./images/fairness-metrics-tradeoff.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { FairnessLab } from "./FairnessLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="12.3"
      chapter={{
        label: "Responsible AI, Safety and Security",
        href: "/course/chapter-12",
      }}
      title="Fairness and discrimination"
      lead="Leaving out a group label does not make an AI system neutral. Unfair outcomes can enter through data, labels, or decision cutoffs—and competing fairness measures often force a human choice."
    >
      <section id="neutral-data-myth">
        <h2 tabIndex={-1}>
          Why &apos;neutral&apos; data still creates unfair outcomes.
        </h2>
        <p>
          A common myth is that if you strip out sensitive group columns and
          train on &quot;neutral&quot; records, an AI model will be fair. In
          practice, harmful bias often appears with zero discriminatory intent.
        </p>
        <p>
          In this lesson we trace disadvantage by the pipeline stage where it
          originates: <strong>data</strong> (missing coverage and{" "}
          <strong>proxy features</strong>, inputs that stand in for a removed{" "}
          <strong>group label</strong>, such as which neighborhood an applicant
          lives in), <strong>labels</strong> (<strong>label bias</strong> from
          skewed historical <strong>training labels</strong>—the past outcomes
          the model learns to predict), and <strong>decisions</strong> (the{" "}
          <strong>decision cutoff</strong> that turns a score into yes or no).
          In real systems these stages interact, and standards like the NIST AI
          Risk Management Framework also group bias by broader social and human
          origins, but separating the three stages makes it easier to inspect
          one risk at a time.
        </p>
        <p>Unfair AI systems typically cause two kinds of harm:</p>
        <ul>
          <li>
            <strong>Allocative harm:</strong> extending opportunities or
            resources—such as interviews, loans, or medical follow-ups—to one
            group at lower rates than another.
          </li>
          <li>
            <strong>Quality-of-service harm:</strong> working less accurately
            for one group than another, such as a voice assistant struggling
            with certain accents.
          </li>
        </ul>
        <div className={styles.exampleBox}>
          <p>
            <strong>Running example — GrantScreen (fictional):</strong> A city
            workforce program uses GrantScreen to score applicants for a paid
            coding apprenticeship as Strong, Borderline, or Low. We audit 200
            applicants—100 from <strong>Northside</strong> and 100 from{" "}
            <strong>Southside</strong>—where the team deleted the neighborhood
            column hoping to keep the tool neutral.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={bias_entry_points_img}
            alt="Where disadvantage enters: Data (gaps and proxies) and Labels (past ratings) both feed forward into the Model, which outputs Scores into Decisions (cutoff rules), leading to Unequal outcomes. Analogy: a crooked ruler makes every cut off-mark, even with careful hands."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Disadvantage can enter at data, labels, or decision cutoffs—so
            fairness requires auditing outcomes by group, not assuming neutral
            inputs.
          </figcaption>
        </figure>
      </section>

      <section id="data-and-proxies">
        <h2 tabIndex={-1}>
          How missing data and proxy features recreate group gaps.
        </h2>
        <p>
          Even before a model makes a single decision, its training data can
          tilt outcomes in two ways:
        </p>
        <ul>
          <li>
            <strong>Representation gaps:</strong> if past recruiting happened
            mostly at Northside career fairs, GrantScreen sees far fewer
            Southside resume formats and projects. The model can then make more
            mistakes on Southside applicants—a quality-of-service harm rooted in
            unrepresentative data.
          </li>
          <li>
            <strong>Proxy features:</strong> removing the neighborhood column
            (sometimes called &quot;fairness through unawareness&quot;) rarely
            erases group patterns. If GrantScreen still uses{" "}
            <strong>commute zone</strong> or high-school code, and those inputs
            closely track neighborhood, the model can reconstruct the removed
            group and reproduce the gap.
          </li>
        </ul>
        <p>
          Everyday example: removing a student&apos;s name from an essay does
          not hide which school they attend if the essay mentions their bus
          route or school mascot.
        </p>
        <figure className={styles.figure}>
          <Image
            src={proxy_feature_path_img}
            alt="How proxy features work: Neighborhood is marked Removed with no arrow into the Model, but a dashed Correlated line links it to Commute zone (Proxy feature), which feeds directly into the Model so a Group gap can remain. Analogy: hiding a student's name still leaves clues like their bus route."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Deleting a group column does not block group patterns when
            correlated proxy features stay in the model.
          </figcaption>
        </figure>
        <p>
          Notice the catch: deleting group labels also blinds your team during
          testing. Where privacy and law allow, teams often keep group
          attributes out of the model&apos;s inputs while holding them
          separately to audit whether outcomes differ across groups.
        </p>
      </section>

      <section id="labels-and-decisions">
        <h2 tabIndex={-1}>
          How historical labels and cutoffs shape who gets chosen.
        </h2>
        <p>
          Next comes <strong>label bias</strong>. Suppose GrantScreen was
          trained to predict &quot;received supervisor praise in year 1&quot;
          rather than actual coding readiness. If past supervisors mostly worked
          in Northside offices and praised familiar networks more often, a model
          that predicts that training label accurately can still under-score
          qualified Southside applicants.
        </p>
        <p>
          Everyday example: mapping which neighborhood has the worst potholes
          solely from resident phone complaints undercounts neighborhoods where
          residents rarely call city hall.
        </p>
        <p>
          Even with a cleaner training label, turning scores into yes-or-no
          shortlists requires a <strong>decision cutoff</strong>—and a choice of
          how to measure fairness. In our fictional GrantScreen audit, all 200
          applicants (including those screened out) completed an independent
          practical coding check separate from past supervisor praise. On that
          day-one readiness rubric, 60 of 100 Northside applicants (a 60%{" "}
          <strong>base rate</strong>—the share of the group meeting the rubric)
          and 40 of 100 Southside applicants (a 40% base rate) met the bar (for
          example, because fewer Southside schools offered introductory coding
          classes—showing how prior access still shapes measured readiness). We
          compare groups using the <strong>percentage-point gap</strong>: for
          instance, 46% minus 34% is a 12-point gap.
        </p>
        <p>Practitioners commonly compare three group fairness measures:</p>
        <ul>
          <li>
            <strong>Demographic parity:</strong> the same overall share of
            applicants is shortlisted from each group, regardless of baseline
            readiness rates.
          </li>
          <li>
            <strong>Equal opportunity:</strong> among <em>qualified</em>{" "}
            applicants, each group has the same chance of being shortlisted
            (equal true-positive rates).
          </li>
          <li>
            <strong>False-positive parity:</strong> among <em>unqualified</em>{" "}
            applicants, each group has the same chance of being shortlisted by
            mistake (equal false-positive rates). When a system satisfies both
            equal opportunity and false-positive parity, it meets{" "}
            <strong>equalized odds</strong>.
          </li>
        </ul>
        <p>
          Here is the core trade-off: when two groups have different
          qualification base rates (here, 60% vs 40%), meeting{" "}
          <strong>equalized odds</strong> forces different overall shortlist
          rates whenever the common qualified catch rate differs from the common
          false-positive rate. In GrantScreen, a strict cutoff matches both
          rates (70% vs 70% qualified shortlisted; 10% vs 10% false positives),
          but shortlists 46% of Northside versus 34% of Southside. For a useful
          screen that shortlists qualified applicants at a higher rate than
          unqualified ones, equal opportunity alone can coexist with demographic
          parity only if false-positive rates differ between groups.
        </p>
        <figure className={styles.figure}>
          <Image
            src={fairness_metrics_tradeoff_img}
            alt="Fairness measures trade-off comparing two GrantScreen cutoff policies: Policy A Strict cutoff shows Qualified 70% vs 70% and False positives 10% vs 10% (Equalized odds met) with Overall 46% vs 34% (Parity gap). Policy B Equal rate shows Overall 46% vs 46% (Demographic parity met) with Qualified 70% vs 85% and False positives 10% vs 20% (Rates differ). Analogy: splitting a pie by equal slices differs from splitting by need."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            When group base rates differ, equalized odds and demographic parity
            typically conflict whenever the common qualified catch rate and
            false-positive rate differ—so teams must weigh which harm matters
            most.
          </figcaption>
        </figure>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Compare fairness measures on GrantScreen.</h2>
        <div className={styles.exampleBox}>
          <p>
            <strong>Worked example first:</strong> Think of comparing two rules
            for awarding scholarship interviews—one sets a single test score
            bar, and another guarantees equal interview shares per school. Below
            is the same trade-off in GrantScreen&apos;s fictional 200-applicant
            audit.
          </p>
        </div>
        <p>Try it in this order:</p>
        <ol className={styles.tryList}>
          <li>
            Start on <strong>Policy A</strong> and confirm that equal
            opportunity (70% vs 70%) and false-positive parity (10% vs 10%) both
            show a 0-point gap, while overall shortlist rates differ.
          </li>
          <li>
            Switch to <strong>Policy B</strong> to see demographic parity hit a
            0-point gap (46% vs 46%)—and watch what happens to both rates and
            the legal caveat.
          </li>
          <li>
            Switch to <strong>Policy C</strong> to see how lowering the cutoff
            for everyone catches more qualified people but widens the overall
            gap, then answer the three audit checks.
          </li>
        </ol>
        <FairnessLab />
      </section>

      <section id="quick-questions">
        <h2 tabIndex={-1}>Quick questions.</h2>
        <div className={styles.qaList}>
          <div className={styles.qaCard}>
            <h3>
              If we delete race, gender, or neighborhood from the dataset, is
              the model fair?
            </h3>
            <p>
              Usually no. Proxy features like commute zone or school code can
              reconstruct the group, and removing group labels without keeping
              an audit copy makes it harder to detect disparities.
            </p>
          </div>
          <div className={styles.qaCard}>
            <h3>Does 95% overall accuracy mean a model is fair?</h3>
            <p>
              No. High overall accuracy can hide much higher error rates for a
              smaller subgroup—and if the training labels themselves are skewed,
              high accuracy on those recorded labels can preserve that skew and
              does not establish accuracy on the intended outcome.
            </p>
          </div>
          <div className={styles.qaCard}>
            <h3>Which fairness measure is the &quot;right&quot; one?</h3>
            <p>
              No single measure fits every context. Choosing depends on the
              stakes of a false rejection versus a false approval, legal rules,
              and whether upstream barriers (like training access) need to be
              addressed outside the model.
            </p>
          </div>
        </div>
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="A hospital team builds a triage tool to flag high-risk patients for follow-up calls. They delete the neighborhood column and train the model to predict 'past clinic visits,' reaching 92% accuracy at predicting past visits. Why can this tool still disadvantage patients from an underserved neighborhood?"
        options={[
          "Deleting the neighborhood column always drops a model's overall accuracy below 50%.",
          "An AI model can only disadvantage a group when developers intentionally code a biased rule.",
          "Remaining features can act as proxies for neighborhood, and 'past clinic visits' undercounts equally high-risk patients who had less access to care.",
          "Switching the cutoff rule to demographic parity automatically corrects biased training labels.",
        ]}
        correct={2}
        explanation="Remaining inputs (like transit distance or clinic branch) can act as proxies for the removed neighborhood column, and using past clinic visits as a label undercounts high-risk patients who faced barriers to visiting a clinic—even when the model predicts past visits accurately."
        wrongFeedback={[
          "Overall accuracy stayed high at 92% here; deleting a group column does not force accuracy below 50%, and high overall accuracy can still hide subgroup harm.",
          "Bias frequently enters without any discriminatory intent through missing data, proxy features, and historical labels.",
          "",
          "Changing a cutoff to match overall selection rates adjusts who gets flagged, but it does not repair a flawed label that mismeasures patient risk.",
        ]}
      />

      <section id="takeaway" className="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <ul>
          <li>
            <strong>Neutral inputs do not guarantee fair outcomes:</strong>{" "}
            disadvantage can enter without intent through data gaps, proxy
            features, historical labels, or decision cutoffs.
          </li>
          <li>
            <strong>Deleting group labels is not a fix:</strong> correlated
            proxies can reconstruct group patterns, and you need disaggregated
            group audits to spot hidden disparities.
          </li>
          <li>
            <strong>High accuracy on skewed labels can preserve skew:</strong>{" "}
            always ask what a historical training label actually measures and
            who it may undercount.
          </li>
          <li>
            <strong>Fairness measures trade off against each other:</strong>{" "}
            when group base rates differ, equalized odds and demographic parity
            generally conflict—so choosing a policy is a human, domain-specific
            decision.
          </li>
        </ul>
      </section>
    </LessonFrame>
  );
}
