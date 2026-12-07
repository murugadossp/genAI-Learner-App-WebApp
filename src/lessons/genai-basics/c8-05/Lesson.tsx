import Image from "next/image";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { RerankLab } from "./RerankLab";
import recallCeilingImg from "./images/recall-ceiling.webp";
import rerankingPromotionImg from "./images/reranking-promotion.webp";
import twoStagePipelineImg from "./images/two-stage-pipeline.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      chapter={{
        label: "Retrieval and RAG Fundamentals",
        href: "/course/chapter-8",
      }}
      number="05"
      title="Candidate retrieval and reranking"
      lead="Fast search first builds a shortlist of candidate chunks, and a second step reorders that shortlist — but reordering can only work with the chunks that first search actually retrieved."
    >
      <section id="roadmap">
        <div className="eyebrow">00 / Roadmap</div>
        <h2>Two stages turn a huge store into focused evidence.</h2>
        <p>
          In retrieval-augmented generation (RAG), searching thousands of chunks
          with a slow, detailed scorer on every question is usually too slow.
          Most systems split retrieval into two stages: a fast shortlist first,
          then careful reordering second.
        </p>
        <p>
          Six terms appear throughout this lesson, its diagrams, and the lab
          below:
        </p>
        <ul className={styles.termList}>
          <li className={styles.termItem}>
            <strong>Query:</strong> the user&rsquo;s search question sent into
            the retrieval pipeline.
          </li>
          <li className={styles.termItem}>
            <strong>Candidate set:</strong> the initial shortlist of chunks
            pulled from the full store in Stage 1.
          </li>
          <li className={styles.termItem}>
            <strong>Top-k:</strong> the cutoff count of highest-ranked chunks
            kept at a step (for example, keeping the top 6 candidates from Stage
            1, or keeping the top 2 chunks after reranking).
          </li>
          <li className={styles.termItem}>
            <strong>Reranker:</strong> a second-stage scorer that scores and
            reorders a supplied candidate set by estimated relevance, aiming to
            move more useful chunks higher.
          </li>
          <li className={styles.termItem}>
            <strong>Prompt:</strong> the input sent to the answering model (in
            this example, the user&rsquo;s question plus the selected chunks).
          </li>
          <li className={styles.termItem}>
            <strong>Recall ceiling:</strong> the hard limit set by Stage 1 for
            reranking — if a needed chunk is missing from the candidate set,
            reranking and selection over that shortlist cannot recover it.
          </li>
        </ul>
        <div className={styles.exampleBox}>
          <span className={styles.exampleLabel}>Running example</span>
          <p>
            Imagine a company travel handbook split into 10,000 indexed chunks
            (illustrative scale). An employee asks:{" "}
            <strong>
              &ldquo;Can I claim a taxi to the airport for a 5 a.m.
              flight?&rdquo;
            </strong>
          </p>
          <p>
            One chunk — <strong>Chunk E</strong> — states that taxis to the
            airport for flights before 6 a.m. are reimbursable up to $75 with a
            receipt.
          </p>
        </div>
      </section>

      <section id="stage-one-candidates">
        <div className="eyebrow">01 / Stage 1: Candidate retrieval</div>
        <h2>Stage 1 builds a fast shortlist called the candidate set.</h2>
        <p>
          Think of skimming a library index to pull six promising folders onto a
          table before reading any page closely. You are not trying to pick the
          single best paragraph yet — you want to make sure the right folder
          makes it onto the table.
        </p>
        <p>
          In a common Stage 1 vector search setup, the query and each document
          chunk are encoded separately into vectors, and an index compares those
          vectors quickly to return a <strong>top-k</strong> candidate set
          (often 20 to 100 chunks in production). Because the query and chunk
          are encoded separately, Stage 1 is fast at scale, yet look-alike
          chunks that share topic words can still outrank the exact rule.
        </p>
        <div className={styles.exampleBox}>
          <span className={styles.exampleLabel}>In the running example</span>
          <p>
            With Stage 1 set to <strong>top-6</strong>, the retriever returns{" "}
            <strong>[B, A, C, D, E, F]</strong> using preset illustrative scores
            from 0.86 down to 0.66.
          </p>
          <p>
            <strong>Chunk B</strong> (downtown office taxis, #1) and{" "}
            <strong>Chunk A</strong> (daytime airport rail, #2) look closely
            related to the question and rank higher under these preset
            similarity scores, leaving the true answer <strong>Chunk E</strong>{" "}
            at <strong>#5</strong>.
          </p>
        </div>
        <p>
          <strong>Everyday example:</strong> A recruiter uses a quick keyword
          filter on 1,000 résumés to pull a shortlist of 30 candidates to read
          carefully. The shortlist is fast to build, even if the strongest
          candidate sits near the bottom of those 30.
        </p>
        <figure className={styles.figure}>
          <Image
            src={twoStagePipelineImg}
            alt="Two-stage retrieval: Build a shortlist first, then reorder it. Full store with 10,000 chunks flows left to right via Stage 1: Fast fetch to Candidate set with 6 chunks, then via Stage 2: Rerank to Reordered 6 chunks with a separate pill Then: Keep top 2 for prompt. Analogy: Pull 6 library folders first, then sort them closely. Key takeaways: Stage 1 builds a fast shortlist; Stage 2 reorders all 6 candidates; Then keep top 2 for the prompt."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            Stage 1 narrows 10,000 chunks into a fast candidate set. Stage 2
            reorders those candidates, and a final selection step keeps the top
            chunks for the prompt.
          </figcaption>
        </figure>
      </section>

      <section id="stage-two-reranking">
        <div className="eyebrow">02 / Stage 2: Reranking</div>
        <h2>Stage 2 reorders the shortlist by estimated relevance.</h2>
        <p>
          Once those six folders are on the table, you can lay each page next to
          your exact question and check which rule truly applies. Reading six
          short snippets carefully takes far less time than reading the entire
          filing room.
        </p>
        <p>
          A Stage 2 <strong>reranker</strong> takes the supplied candidate set
          and assigns each chunk an estimated relevance score, aiming to move
          more useful chunks higher (though a reranker can still rank a weaker
          chunk first). A common example is a <strong>cross-encoder</strong>,
          which reads the query and one candidate chunk together as a pair,
          helping it spot conditions like &ldquo;before 6 a.m.&rdquo; or scope
          limits like &ldquo;downtown offices,&rdquo; though it is typically
          slower per chunk than Stage 1.
        </p>
        <div className={styles.exampleBox}>
          <span className={styles.exampleLabel}>
            In the running example (Case A)
          </span>
          <p>
            Because Stage 1 kept <strong>top-6</strong>,{" "}
            <strong>Chunk E</strong> is inside the candidate set at #5. The
            example cross-encoder reads each query–chunk pair together and gives
            it a preset score.
          </p>
          <p>
            In this preset Case A result, <strong>Chunk E</strong> moves from{" "}
            <strong>#5</strong> to <strong>#1</strong> (0.95), followed by{" "}
            <strong>Chunk A</strong> at #2 (0.42) and <strong>Chunk C</strong>{" "}
            at #3 (0.28). Prompt selection then keeps the top 2 chunks (
            <strong>E</strong> and <strong>A</strong>).
          </p>
        </div>
        <p>
          <strong>Everyday example:</strong> After a fast screening panel flags
          several possible matches, a doctor reviews each shortlisted test
          result directly against the patient&rsquo;s exact symptoms to put the
          most likely explanation first.
        </p>
        <figure className={styles.figure}>
          <Image
            src={rerankingPromotionImg}
            alt="Case A: Reranking moves the answer up. Joint scoring lifts rank #5 to #1 before keeping top 2. Stage 1 shortlist (6) with #1 Local taxi, #2 Daytime rail, #5 Early taxi rule, and + 3 more chunks flows left to right to Reranker labeled Scores query + chunk, then to Reordered 6 chunks showing #1 Early taxi rule, #2 Daytime rail, #3–#6 lower ranked, and a separate pill Then: Keep top 2. Analogy: Reading each shortlist page beside the exact question. Key takeaways: Early taxi rule moves #5 to #1; Highest-scored chunks sit first; Works because Stage 1 included it."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            In Case A, Stage 1 includes Chunk E at rank #5, so Stage 2 can move
            it to rank #1 before the prompt keeps the top 2 chunks.
          </figcaption>
        </figure>
      </section>

      <section id="recall-ceiling">
        <div className="eyebrow">03 / The recall ceiling</div>
        <h2>A reranker cannot recover evidence Stage 1 left out.</h2>
        <p>
          Sorting the three folders on your desk more carefully cannot make a
          fourth folder still locked in a storage cabinet appear on your desk.
          Better sorting only helps with items already in front of you.
        </p>
        <p>
          In a standard two-stage pipeline, the reranker reads only the Stage 1
          candidate set and does not query the full store again. That means
          Stage 1 sets a hard <strong>recall ceiling</strong>: if the answering
          chunk is left out — whether because Stage 1&rsquo;s{" "}
          <strong>top-k</strong> cutoff was too small, the search missed the
          phrasing (Lesson 8.3), or poor chunk boundaries split the rule apart
          (Lesson 8.4) — no reranker can put it into the prompt.
        </p>
        <div className={styles.exampleBox}>
          <span className={styles.exampleLabel}>
            In the running example (Case B)
          </span>
          <p>
            Suppose Stage 1 uses a narrow <strong>top-3</strong> cutoff,
            returning only <strong>[B, A, C]</strong>. <strong>Chunk E</strong>{" "}
            (#5) stays behind in the store.
          </p>
          <p>
            The reranker still reorders <strong>[B, A, C]</strong> into{" "}
            <strong>[A, C, B]</strong>, and prompt selection keeps the top 2 (
            <strong>A</strong> and <strong>C</strong>). Without another
            retrieval pass, the early-morning airport taxi rule stays missing.
          </p>
        </div>
        <p>
          <strong>Everyday example:</strong> Ranking the three restaurants you
          bookmarked for dinner can help you pick the best of those three, but
          it cannot surface a better restaurant across town that was not on your
          list.
        </p>
        <figure className={styles.figure}>
          <Image
            src={recallCeilingImg}
            alt="Case B: The recall ceiling. Reranking cannot recover a missed chunk. Full store with a separated chip Early taxi rule (left behind) flows via Stage 1: Top-3 cutoff to Shortlist (3 chunks) in order B, A, C labeled Airport taxi rule missing, then via Stage 2: Rerank to Reordered 3 chunks in order A, C, B with pill Keep top 2: still missing for the selected pair A and C. No arrow connects the left-behind chip or goes back from Stage 2 to Full store. Analogy: Sorting 3 folders never brings a 4th from storage. Key takeaways: Reranker only sees Stage 1 output; Missed chunks stay missing; Fix missing evidence in Stage 1."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            In Case B, a top-3 Stage 1 cutoff leaves Chunk E in the store. The
            reranker only reorders the 3 chunks it received, so the answer stays
            missing.
          </figcaption>
        </figure>
      </section>

      <section id="explore">
        <div className="eyebrow">04 / Interactive lab</div>
        <h2>Step through candidate retrieval and reranking.</h2>
        <p>
          Compare Case A and Case B step by step on the same 5 a.m. airport taxi
          question. Try it in this order:
        </p>
        <ol className={styles.tryList}>
          <li>
            Start in <strong>Case A (top-6)</strong> at Step 1 and find where{" "}
            <strong>Chunk E</strong> lands in the Stage 1 shortlist.
          </li>
          <li>
            Click <strong>2. Stage 2 rerank</strong>, then{" "}
            <strong>3. Keep top 2 for prompt</strong>, and watch{" "}
            <strong>Chunk E</strong> move from #5 to #1 and enter the prompt.
          </li>
          <li>
            Switch to <strong>Case B (top-3 cutoff)</strong> and step through
            Steps 1 to 3. Notice that the reranker reorders the shortlist to [A,
            C, B], while <strong>Chunk E</strong> stays left behind in the
            store.
          </li>
        </ol>
        <RerankLab />
      </section>

      <section id="quick-questions">
        <div className="eyebrow">05 / Quick questions</div>
        <h2>Quick questions.</h2>
        <ul className={styles.qaList}>
          <li className={styles.qaItem}>
            <div className={styles.qaQuestion}>
              Why not run the reranker directly across all 10,000 chunks?
            </div>
            <p className={styles.qaAnswer}>
              A joint reranker typically evaluates each query-and-chunk pair at
              query time, which becomes slow and costly across thousands of
              chunks. Stage 1 narrows the store to a small shortlist first.
            </p>
          </li>
          <li className={styles.qaItem}>
            <div className={styles.qaQuestion}>
              If Stage 1 missed the right document, will a stronger reranker fix
              it?
            </div>
            <p className={styles.qaAnswer}>
              No. Reranking and prompt selection only operate on the fixed
              candidate set Stage 1 handed over. Without a separate retrieval
              pass, recovering missing evidence requires improving Stage 1 (for
              example, tuning top-k, search signals, or chunk boundaries).
            </p>
          </li>
          <li className={styles.qaItem}>
            <div className={styles.qaQuestion}>
              Should Stage 1 top-k be set as large as possible, like 1,000?
            </div>
            <p className={styles.qaAnswer}>
              A larger candidate set raises the chance of including the answer,
              but also adds reranking latency and compute cost, so teams balance
              coverage against speed.
            </p>
          </li>
        </ul>
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="A support assistant retrieves 20 chunks in Stage 1, reranks those 20 chunks in Stage 2, and then keeps the top 3 for the prompt. The warranty policy chunk is stored in the database, but Stage 1 leaves it out of the 20 candidates. What happens when the reranker runs?"
        options={[
          "The reranker scans the full database again and moves the warranty policy chunk into the top 3.",
          "The reranker writes the missing warranty rule by combining facts from the 20 look-alike chunks.",
          "The reranker reorders only the 20 candidates it received, so the warranty policy chunk stays missing from the top 3.",
          "The reranker automatically raises Stage 1 top-k until the warranty policy chunk appears.",
        ]}
        correct={2}
        explanation="A reranker only scores and reorders the candidate set supplied by Stage 1. Because the warranty policy chunk was left out of those 20 candidates, it stays absent from the top 3."
        wrongFeedback={[
          "A standard reranker does not search the full database again — it only scores the 20 candidates Stage 1 handed it.",
          "A reranker scores and orders existing candidate chunks; it does not generate or fill in missing policy text.",
          "",
          "Standard reranking operates on the fixed candidate set from Stage 1 rather than re-running retrieval with a wider top-k.",
        ]}
      />

      <section id="takeaway">
        <div className="eyebrow">06 / Summary</div>
        <h2>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <p>
            Two-stage retrieval separates <strong>finding candidates</strong>{" "}
            from <strong>ordering them</strong>:
          </p>
          <ul className={styles.takeawayList}>
            <li>
              <strong>Stage 1 sets the recall ceiling for reranking:</strong>{" "}
              without a separate retrieval pass, reranking and prompt selection
              cannot recover a chunk left out of the candidate set.
            </li>
            <li>
              <strong>Stage 2 aims to sharpen the order:</strong> reranking
              orders candidates by estimated relevance so the top chunks kept
              for the prompt are often more useful, though a reranker can still
              rank a weaker chunk first.
            </li>
            <li>
              <strong>Diagnose the right stage:</strong> fix ordering problems
              with reranking, and fix missing candidates in Stage 1 (querying,
              indexing, chunking, or top-k). Next, Lesson 8.6 separates
              retrieval failures from answer-generation failures.
            </li>
          </ul>
        </div>
      </section>
    </LessonFrame>
  );
}
