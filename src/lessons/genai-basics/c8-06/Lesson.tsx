import Image from "next/image";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { FailureTriageLab } from "./FailureTriageLab";
import diagnosisGridImage from "./images/diagnosis-grid.webp";
import evidenceCheckImage from "./images/evidence-check.webp";
import supportCheckImage from "./images/support-check.webp";
import styles from "./lesson.module.css";

const EVIDENCE_ALT =
  "Check 1: Evidence relevance. Do the passages hold enough applicable facts? User question (Renew museum pass?) and Retrieved passage (Print book renewals) both point right to Evidence check: Fail (Museum pass fact missing). Analogy: Asking for the pet clause and getting parking rules. Key takeaways: Compare question and passage; Keyword overlap can still miss; Inspect search or docs first.";

const SUPPORT_ALT =
  "Check 2: Answer support. Does the evidence support each claim? Retrieved passage (2 hours max; no extensions) and Generated answer (2 hours + 1-hour extension) both point right to Support check: Fail (Extra claim contradicts text). Analogy: An open-book answer that contradicts the open page. Key takeaways: Compare answer against evidence; Unsupported claims fail support; Honest refusal passes support.";

const DIAGNOSIS_ALT =
  "Two checks, four diagnoses. Combine both checks to guide your next step. A 2 by 2 matrix with columns Support: Yes and Support: No and rows Evidence: Yes and Evidence: No shows four outcomes: Passes both checks; Generation failure only (Inspect prompt or model); Retrieval failure only (Inspect search or docs); and Both failed (Inspect retrieval + prompt). Analogy: Checking both the recipe card and the finished dish. Key takeaways: Fluency alone can't verify retrieval; Evidence Yes + Support No = generation only; Evidence No + Support Yes = retrieval only.";

export default function Lesson() {
  return (
    <LessonFrame
      number="06"
      chapter={{
        label: "Retrieval and RAG Fundamentals",
        href: "/course/chapter-8",
      }}
      title="Evaluating evidence and generated answers"
      lead="A smooth, confident reply can still rest on the wrong source text. Check whether the system found enough applicable facts and whether the answer stayed backed by them, so you know where to investigate first."
    >
      <section id="roadmap">
        <h2>Separate the two checks before you fix anything.</h2>
        <p>
          In Retrieval-Augmented Generation (RAG), a fluent answer is a common
          trap. Clear phrasing makes a response look reliable, yet fluency alone
          cannot prove that retrieval found the right passage.
        </p>
        <p>
          To debug a RAG run without guessing, evaluate two independent
          yes-or-no checks in order: <strong>evidence relevance</strong> for
          retrieval, and <strong>answer support</strong> (also called{" "}
          <strong>groundedness</strong>) for generation.
        </p>

        <div className={styles.roadmapGrid}>
          <div className={styles.roadmapCard}>
            <span className={styles.roadmapTag}>Check 1 · Retrieval</span>
            <h3>Evidence relevance</h3>
            <p>
              Do the retrieved passages together contain enough applicable facts
              to answer the question?
            </p>
          </div>
          <div className={styles.roadmapCard}>
            <span className={styles.roadmapTag}>Check 2 · Generation</span>
            <h3>Answer support (groundedness)</h3>
            <p>
              Does every factual claim in the answer stay backed by those
              retrieved passages?
            </p>
          </div>
        </div>

        <p>
          We will trace both checks using an illustrative running example:{" "}
          <strong>Northwind Library Helpdesk</strong>, a small library assistant
          answering patron questions from policy passages.
        </p>
      </section>

      <section id="evidence-check">
        <h2>Check 1: Does the retrieved evidence contain the needed facts?</h2>
        <p>
          <strong>Evidence relevance</strong> asks whether the retrieved
          passages together contain enough applicable facts to answer the
          question. If required facts are missing, off-topic, or about a
          different policy, that is a <strong>retrieval failure</strong>.
        </p>
        <p>
          A passage can share keywords with the question and still fail this
          check. Compare the question directly against the retrieved text before
          reading the generated answer.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Northwind Library · Worked example
          </div>
          <p>
            <strong>Question:</strong> &ldquo;Can I renew a museum pass
            online?&rdquo;
          </p>
          <p>
            <strong>Retrieved passage:</strong> &ldquo;Standard print books may
            be renewed twice online unless another patron has placed a
            hold.&rdquo;
          </p>
          <p>
            <strong>Check 1 verdict:</strong> <strong>Evidence: No</strong>{" "}
            (retrieval failure). Both mention &ldquo;renew,&rdquo; yet the
            passage covers print books and omits the museum-pass rule.
          </p>
        </div>

        <div className={styles.analogyBox}>
          <p>
            <strong>Everyday analogy:</strong> Asking a colleague for the pet
            clause in a lease and receiving the parking addendum instead. You
            cannot blame a writer for missing a clause that was never handed to
            them.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={evidenceCheckImage}
            alt={EVIDENCE_ALT}
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Check 1 compares the user question and the retrieved passage to see
            whether enough applicable facts arrived.
          </figcaption>
        </figure>
      </section>

      <section id="support-check">
        <h2>Check 2: Does the answer stay supported by that evidence?</h2>
        <p>
          <strong>Answer support</strong> (often called{" "}
          <strong>groundedness</strong>) asks whether every factual claim in the
          generated answer is backed by the retrieved passages. If the answer
          adds an unsupported claim or contradicts the retrieved text, that is a{" "}
          <strong>generation failure</strong>.
        </p>
        <p>
          Grade only what the retrieved passages visibly support, regardless of
          whether an extra claim sounds confident, tentative, or plausible in
          real life.
        </p>
        <p>
          <strong>How refusals are scored:</strong> When evidence is missing, an
          honest refusal (&ldquo;The provided passages do not cover this&rdquo;)
          or a supported partial answer that accurately flags the gap{" "}
          <strong>passes</strong> Check 2 because it adds no unsupported claims.
          Conversely, if the passages <em>do</em> contain the answer, a false
          refusal claiming they lack it fails Check 2.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Northwind Library · Worked example
          </div>
          <p>
            <strong>Question:</strong> &ldquo;How long can I book a quiet study
            room?&rdquo;
          </p>
          <p>
            <strong>Retrieved passage:</strong> &ldquo;Quiet study rooms may be
            reserved for up to 2 hours per patron per day. Extensions are not
            permitted.&rdquo;
          </p>
          <p>
            <strong>Generated answer:</strong> &ldquo;You can book a quiet study
            room for up to 2 hours per day, and staff can add a 1-hour extension
            if the room is empty.&rdquo;
          </p>
          <p>
            <strong>Check 2 verdict:</strong> <strong>Support: No</strong>{" "}
            (generation failure). Retrieval brought the exact rule, yet the
            answer contradicted &ldquo;Extensions are not permitted.&rdquo;
          </p>
        </div>

        <div className={styles.analogyBox}>
          <p>
            <strong>Everyday analogy:</strong> An open-book quiz where the right
            textbook page is open in front of the student, yet the student
            writes an extra detail that contradicts the page.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={supportCheckImage}
            alt={SUPPORT_ALT}
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Check 2 compares the retrieved passage and the generated answer to
            verify that every claim stays supported.
          </figcaption>
        </figure>
      </section>

      <section id="diagnosis-grid">
        <h2>Combine both checks to spot the fluent-answer trap.</h2>
        <p>
          Putting both yes-or-no scores together creates four mutually exclusive
          diagnoses. Each cell points to where to investigate first.
        </p>

        <div className={styles.matrixGrid} data-testid="diagnosis-matrix">
          <div className={styles.matrixCell}>
            <div className={styles.matrixScores}>
              <span className={styles.scoreBadgePass}>Evidence: Yes</span>
              <span className={styles.scoreBadgePass}>Support: Yes</span>
            </div>
            <h3>Passes both checks</h3>
            <p>
              Retrieval supplied enough applicable facts, and every claim in the
              answer stays backed by them.
            </p>
            <div className={styles.matrixFix}>
              <strong>Next step:</strong> No retrieval or support fix needed for
              this run.
            </div>
          </div>

          <div className={styles.matrixCell}>
            <div className={styles.matrixScores}>
              <span className={styles.scoreBadgePass}>Evidence: Yes</span>
              <span className={styles.scoreBadgeFail}>Support: No</span>
            </div>
            <h3>Generation failure only</h3>
            <p>
              The needed facts were retrieved, yet the answer contradicted them
              or added an unsupported claim.
            </p>
            <div className={styles.matrixFix}>
              <strong>Investigate first:</strong> Prompt grounding rules or
              model behavior (also check whether distracting extra passages
              crowded the context).
            </div>
          </div>

          <div className={styles.matrixCell}>
            <div className={styles.matrixScores}>
              <span className={styles.scoreBadgeFail}>Evidence: No</span>
              <span className={styles.scoreBadgePass}>Support: Yes</span>
            </div>
            <h3>Retrieval failure only</h3>
            <p>
              Required facts were missing, yet the answer stayed supported (for
              example, an honest refusal reporting the gap).
            </p>
            <div className={styles.matrixFix}>
              <strong>Investigate first:</strong> Search, how documents are
              split into passages (chunking), or source coverage.
            </div>
          </div>

          <div className={styles.matrixCell}>
            <div className={styles.matrixScores}>
              <span className={styles.scoreBadgeFail}>Evidence: No</span>
              <span className={styles.scoreBadgeFail}>Support: No</span>
            </div>
            <h3>Both failed</h3>
            <p>
              Required facts were missing, and the answer still added an
              unsupported claim—often a smooth, confident guess.
            </p>
            <div className={styles.matrixFix}>
              <strong>Investigate first:</strong> Retrieval so the right passage
              arrives, plus generation instructions to refuse when evidence is
              missing.
            </div>
          </div>
        </div>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            The fluent-guess trap · Northwind Library
          </div>
          <p>
            <strong>Question:</strong> &ldquo;What time does Northwind Main
            Branch close on Sundays?&rdquo;
          </p>
          <p>
            <strong>Retrieved passage:</strong> &ldquo;Northwind Library
            branches are closed on New Year&apos;s Day, Independence Day, and
            Thanksgiving Day.&rdquo;
          </p>
          <p>
            <strong>Generated answer:</strong> &ldquo;Northwind Main Branch
            closes at 5:00 PM on Sundays, with book drops open 24 hours.&rdquo;
          </p>
          <p>
            <strong>Diagnosis:</strong> <strong>Both failed</strong> (Evidence:
            No, Support: No). The reply reads smoothly, yet the holiday passage
            lacks Sunday hours and neither claim in the answer is supported by
            the text.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={diagnosisGridImage}
            alt={DIAGNOSIS_ALT}
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Combining Evidence relevance and Answer support guides whether to
            investigate retrieval, generation, both, or neither.
          </figcaption>
        </figure>

        <div className={styles.scopeNote}>
          <p>
            <strong>Beyond these two checks:</strong> Production evaluation
            frameworks such as TruLens&apos;s RAG Triad also check{" "}
            <strong>answer relevance</strong> (whether the reply addresses what
            the user asked), and tools like RAGAS split retrieval into{" "}
            <strong>context precision</strong> (ranking relevant chunks higher)
            and <strong>context recall</strong> (coverage of needed
            information). Mastering the two-check split first lets you separate
            retrieval issues from generation issues immediately.
          </p>
        </div>
      </section>

      <section id="explore">
        <h2>Label retrieval and generation failures.</h2>
        <p>
          Inspect four illustrative Northwind Library transcripts and score both
          checks independently before revealing the diagnosis.
        </p>

        <p>
          <strong>Try it in this order:</strong>
        </p>
        <ol className={styles.tryList}>
          <li>
            Start with <strong>1. Museum pass</strong> and compare the question
            to the retrieved passage before reading the answer.
          </li>
          <li>
            Move to <strong>2. Study room</strong> to spot a contradiction even
            when the retrieved passage is right.
          </li>
          <li>
            Test <strong>3. Sunday hours</strong> to catch a smooth answer with
            missing evidence.
          </li>
          <li>
            Finish with <strong>4. Child&apos;s card</strong> to confirm what a
            run that passes both checks looks like.
          </li>
        </ol>

        <FailureTriageLab />
      </section>

      <section id="quick-questions">
        <h2>Quick questions</h2>
        <dl className={styles.quickList}>
          <div className={styles.quickItem}>
            <dt>
              If the model guesses a fact that happens to be true in real life,
              even though retrieval returned an unrelated passage, is the RAG
              pipeline healthy?
            </dt>
            <dd>
              No. Both checks still fail: retrieval missed the needed evidence,
              and the answer added an unsupported claim. When that policy
              changes later, the pipeline can silently repeat an outdated
              answer.
            </dd>
          </div>
          <div className={styles.quickItem}>
            <dt>
              Does a clickable citation link prove the answer is supported?
            </dt>
            <dd>
              Not by itself. A model can attach a real link to a passage that
              does not mention—or even contradicts—the claim in the answer, so
              you still check the passage text against the claim.
            </dd>
          </div>
          <div className={styles.quickItem}>
            <dt>
              If a run passes both checks, does that guarantee the answer
              directly addressed what the user asked?
            </dt>
            <dd>
              Not always. An answer can stay supported by the retrieved passage
              while still being incomplete or off-topic, which is why production
              evaluations often add a third check called{" "}
              <em>answer relevance</em>.
            </dd>
          </div>
        </dl>
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question='A library assistant is asked: "What is the daily late fee for DVDs?" The retrieved passage reads: "E-books return automatically after 14 days and do not incur late fees." The assistant answers: "DVD late fees are $1 per day." Which evaluation matches both checks?'
        options={[
          "Evidence: Yes, Support: Yes — the assistant retrieved a policy passage and gave a clear answer.",
          "Evidence: Yes, Support: No — the passage covers the question, but the answer misstates the fee.",
          "Evidence: No, Support: No — the passage lacks DVD late-fee facts, and the $1-per-day claim is unsupported.",
          "Evidence: No, Support: Yes — the passage lacks DVD late-fee facts, and the answer stays supported by giving a helpful estimate.",
        ]}
        correct={2}
        explanation="The retrieved passage only covers e-books, so Evidence relevance fails. The $1-per-day DVD fee is not in the passage, so Answer support also fails—even though the answer sounds clear and realistic."
        wrongFeedback={[
          "A smooth answer and a policy passage on a different format do not pass either check. Check whether the passage mentions DVDs and whether it backs up $1 per day.",
          "Look closely at the retrieved passage: it only discusses e-books, not DVDs, so Evidence relevance is No rather than Yes.",
          "",
          "The retrieved e-book passage gives no basis for a $1-per-day DVD fee, so that estimate is an unsupported claim and fails Answer support.",
        ]}
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">Key idea</span>
          <h2>Take this with you.</h2>
          <p>
            Fluency alone cannot tell you whether a RAG system worked. Check{" "}
            <strong>evidence relevance</strong> and{" "}
            <strong>answer support</strong> independently so you know whether to
            investigate retrieval, generation, both, or neither.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
