import Image from "next/image";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { ChunkBoundaryLab } from "./ChunkBoundaryLab";
import whyChunkImg from "./images/why-chunk.webp";
import chunkTradeoffImg from "./images/chunk-tradeoff.webp";
import boundariesOverlapImg from "./images/boundaries-overlap.webp";
import styles from "./lesson.module.css";

export default function Lesson({ embedded = false }: { embedded?: boolean }) {
  return (
    <LessonFrame
      number="04"
      title="Chunking documents for retrieval"
      lead="Long documents can exceed a model's input limits and mix unrelated topics into one passage. Splitting text into well-placed pieces helps search return connected facts without crowding the answer step."
      embedded={embedded}
      chapter={{
        label: "Retrieval and RAG Fundamentals",
        href: "/course/chapter-8",
      }}
    >
      <section id="roadmap">
        <h2>Split documents into focused, self-contained chunks.</h2>
        <p>
          Before searching a long handbook or manual, retrieval systems usually
          break the text into smaller pieces. Where you place those cuts can
          decide whether search returns a complete rule or a misleading
          fragment.
        </p>
        <p>
          Here are the terms we will use across this lesson, building on{" "}
          <strong>context windows</strong> (Lesson 2.6),{" "}
          <strong>embeddings</strong> (Lesson 6.6), and{" "}
          <strong>semantic search</strong> (Lesson 8.3):
        </p>

        <ul className={styles.termList}>
          <li>
            <strong>Token:</strong> a small word piece or text unit that
            language models and embedding models count toward their size limits.
          </li>
          <li>
            <strong>Embedding (vector):</strong> a fixed-length list of numbers
            produced by an embedding model to represent a passage&apos;s topic
            and meaning (an embedding model also has its own input token limit,
            separate from the fixed length of the vector it outputs).
          </li>
          <li>
            <strong>Retrieval &amp; semantic search:</strong> retrieval selects
            stored passages relevant to a user&apos;s question; semantic search
            is one retrieval method that compares embedding vectors to find
            close matches.
          </li>
          <li>
            <strong>Context window:</strong> the finite token budget a language
            model shares across its input and output during one turn.
          </li>
          <li>
            <strong>Chunk:</strong> a smaller passage cut from a longer document
            so it can be embedded, searched, and placed into a context window.
          </li>
          <li>
            <strong>Chunk boundary:</strong> the exact point where one chunk
            ends and the next chunk begins.
          </li>
          <li>
            <strong>Fixed cut:</strong> splitting text strictly every set number
            of words, characters, or tokens without checking headings or
            sentence endings.
          </li>
          <li>
            <strong>Overlap:</strong> repeating a short bridge of text from the
            end of one chunk at the start of the next chunk so ideas near a cut
            stay connected.
          </li>
        </ul>

        <div className={styles.policyCard}>
          <h3>Running example: Travel Expense Policy (50 words)</h3>
          <div className={styles.policySections}>
            <div className={styles.policySection}>
              <span className={styles.policyHeading}>1. Meal Allowance</span>
              Meals during work travel are covered up to $60 per day. Alcohol is
              not covered.
            </div>
            <div className={styles.policySection}>
              <span className={styles.policyHeading}>
                2. Receipts &amp; Transit
              </span>
              Receipts are required for all travel expenses over $25. However,
              airport transit passes under $50 are exempt from this requirement.
            </div>
            <div className={styles.policySection}>
              <span className={styles.policyHeading}>3. Filing Deadlines</span>
              Submit expense reports within 14 days of returning from travel.
              Late reports need manager approval.
            </div>
          </div>
          <p className="micro" style={{ marginTop: 12, marginBottom: 0 }}>
            <strong>Test question:</strong> &ldquo;Do I need a receipt for a $40
            airport transit pass?&rdquo; From the full policy, the answer is{" "}
            <strong>No</strong>: although $40 is over $25, the second sentence
            in Section 2 exempts airport transit passes under $50.
          </p>
        </div>
      </section>

      <section id="why-chunk">
        <h2>Whole documents can blur search and crowd the context window.</h2>
        <p>
          Retrieval systems split long documents for two separate reasons: size
          limits and search focus. First, embedding models and model context
          windows accept a finite number of tokens, so a full manual may be
          truncated or leave little room for other retrieved passages.
        </p>
        <p>
          Second, turning a whole multi-topic document into one embedding vector
          blends unrelated topics together. That broad vector can match a narrow
          question less closely than a focused passage on the exact topic.
        </p>

        <div className={styles.exampleBox}>
          <strong>In the running example:</strong> Embedding the entire travel
          policy as one block mixes meals, receipts, and filing deadlines into a
          single vector. Splitting it into three topic chunks gives each topic
          its own focused vector and sends fewer unrelated words into the
          context window.
        </div>

        <p>
          <strong>Everyday analogy:</strong> Keeping one recipe per index card
          makes it faster to pull out the soup recipe you need than photocopying
          an entire cookbook onto your counter.
        </p>

        <figure className={styles.figure}>
          <Image
            src={whyChunkImg}
            alt="Why chunk documents? Split mixed topics into focused vectors. Top row: Whole policy (3 topics) flows right to 1 mixed vector. Bottom row: Meals, Receipts, and Deadlines flow right to 3 focused vectors. Analogy: One recipe card beats a whole cookbook. Key takeaways: Focused chunks sharpen search; Shorter chunks fit token limits."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            In this example, splitting a multi-topic policy gives each topic its
            own focused vector and can help passages stay within token limits.
          </figcaption>
        </figure>
      </section>

      <section id="size-tradeoff">
        <h2>Smaller chunks are not always better.</h2>
        <p>
          A common misconception is that smaller chunks are always better
          because they are more specific. In practice, shrinking a chunk too far
          can cut a rule away from the exception or reference that explains it.
        </p>
        <p>
          Making chunks too broad creates the opposite problem: extra unrelated
          topics ride along in the same chunk, diluting search focus and using
          more context space. Good chunking balances focus with enough
          surrounding meaning for the passage to stand on its own.
        </p>

        <div className={styles.exampleBox}>
          <strong>In the running example:</strong> Splitting Section 2 into two
          single-sentence chunks breaks the answer either way:
          <ul className={styles.compactList}>
            <li>
              <strong>Rule only:</strong> &ldquo;Receipts are required for all
              travel expenses over $25.&rdquo; omits the exception and points to
              a wrong &ldquo;Yes.&rdquo;
            </li>
            <li>
              <strong>Exception only:</strong> &ldquo;However, airport transit
              passes under $50 are exempt from this requirement.&rdquo; hides
              which requirement they are exempt from.
            </li>
          </ul>
        </div>

        <p>
          <strong>Everyday analogy:</strong> Tearing a medicine label in half so
          the dosage sits on one scrap and the warning sits on another leaves
          both pieces dangerously incomplete.
        </p>

        <figure className={styles.figure}>
          <Image
            src={chunkTradeoffImg}
            alt="The chunk-size trade-off: Smaller chunks are not always better. Three comparison cards left to right: Too narrow shows Rule split from exception; Focused unit shows Rule + exception together; Too broad shows Extra topics included. Analogy: Keep medicine dosage with its warning. Key takeaways: Tiny cuts can break meaning; Huge chunks add extra noise."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            Chunk size is a trade-off: too narrow can sever connected rules,
            while too broad packs in extra topics.
          </figcaption>
        </figure>
      </section>

      <section id="boundaries-and-overlap">
        <h2>
          Use natural boundaries first, and add small overlap when needed.
        </h2>
        <p>
          <strong>Structure-aware splitting</strong> places chunk boundaries on
          natural document breaks such as headings, paragraphs, or complete
          rule-and-exception sections. Many practical pipelines use{" "}
          <strong>recursive splitting</strong>, which tries larger natural
          breaks first and falls back to sentences or words only when a section
          is still longer than the size limit.
        </p>
        <p>
          When long sections require a fixed cut, adding a small{" "}
          <strong>overlap</strong> copies a short strip from the end of one
          chunk into the start of the next. A common starting heuristic is
          roughly 10% to 20% of the chunk&apos;s length, though teams usually
          tune both chunk size and overlap by testing on real questions from
          their own documents.
        </p>

        <div className={styles.exampleBox}>
          <strong>In the running example:</strong> Splitting along the three
          natural headings keeps the $25 receipt rule and the $50 transit
          exception together in Chunk 2 with no repeated text. If a cut after
          word 24 splits them apart, a 1-sentence overlap copies the receipt
          rule into Chunk 2 so both sentences stay together.
        </div>

        <p>
          <strong>Everyday analogy:</strong> Printed road atlas pages repeat a
          narrow strip of the neighboring page&apos;s border so a highway near
          the edge is not lost between pages.
        </p>

        <figure className={styles.figure}>
          <Image
            src={boundariesOverlapImg}
            alt="Natural boundaries vs. overlap: Two ways to keep connected facts together. Row 1: Fixed cut splits into Rule only and Exception only. Row 2: Natural boundary leads to Rule + exception together with No repeated text. Row 3: Fixed cut + overlap leads to Rule copied then Rule + exception together. Analogy: Atlas pages repeat a narrow border strip. Key takeaways: Prefer natural breaks first; Small overlap protects fixed cuts."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            Focusing on Section 2 of this policy (omitting the Meals and
            Deadlines text), a natural boundary keeps the rule and exception
            together without repeating text, while overlap can bridge a fixed
            cut.
          </figcaption>
        </figure>
      </section>

      <section id="explore">
        <h2>Move chunk boundaries on the travel policy.</h2>
        <p>
          Test four boundary choices on the 50-word Travel Expense Policy and
          watch what the top retrieved chunk contains for the $40 airport
          transit pass question.
        </p>
        <ol className={styles.tryList}>
          <li>
            Start on <strong>Too small (1 sentence)</strong> with overlap off
            and notice why Chunk 4 is incomplete on its own.
          </li>
          <li>
            Switch to <strong>Cut after word 24</strong> and see how cutting by
            word count splits the rule from the exception and mixes in Filing
            Deadlines.
          </li>
          <li>
            Turn <strong>Overlap bridge (1 sentence)</strong> on to see how a
            short bridge rescues the missing rule, and check the extra words it
            adds.
          </li>
          <li>
            Compare <strong>Natural sections</strong> (with overlap off) against{" "}
            <strong>Whole document</strong> to see the balance between focus,
            completeness, and toy context budget.
          </li>
        </ol>

        <ChunkBoundaryLab />
      </section>

      <section id="quick-questions">
        <h2>Quick questions on chunking.</h2>
        <div className={styles.qaList}>
          <div className={styles.qaItem}>
            <h3>
              Is there one universal chunk size that works for every document?
            </h3>
            <p>
              No. Useful chunk size depends on document structure, embedding
              model limits, and whether users ask narrow fact questions or broad
              summary questions, so teams evaluate a few sizes on sample
              queries.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>Why not use a very large overlap on every chunk?</h3>
            <p>
              Heavy overlap repeats large stretches of text across many chunks,
              which increases storage and search-preparation cost and can return
              near-duplicate passages that crowd the context window.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>
              If chunking keeps the right facts together, does that guarantee a
              correct answer?
            </h3>
            <p>
              No. Chunking only shapes what passages are available to retrieve;
              search ranking, re-ordering candidate chunks by relevance (Lesson
              8.5), and how the model reads the retrieved context still affect
              the final answer.
            </p>
          </div>
        </div>
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="A 5,000-word library handbook includes a 19-word 'Renewals' section: 'Standard library books may be renewed twice online. However, course reserves and reference items are excluded from this option.' Your retriever returns one chunk (up to 60 words) to answer: 'Can I renew a course reserve book online?' Which chunking choice works best?"
        options={[
          "Split the section into single-sentence chunks.",
          "Keep the full 'Renewals' section as one chunk.",
          "Keep the entire 5,000-word handbook as one chunk.",
          "Use a fixed 8-word split with no overlap.",
        ]}
        correct={1}
        explanation="Keeping the 19-word Renewals section together fits well inside the 60-word limit, keeps 'this option' connected to online renewals, and avoids mixing in unrelated handbook chapters."
        wrongFeedback={[
          "Single-sentence chunks are narrower, but splitting these two sentences leaves the second chunk saying 'excluded from this option' without stating that the option is renewing books online.",
          "",
          "One chunk avoids boundary splits, but a 5,000-word handbook far exceeds the 60-word chunk limit and blends unrelated library policies into one broad passage.",
          "An 8-word fixed cut with no overlap produces chunks of 8, 8, and 3 words, placing 'However, course reserves and reference items are excluded' in Chunk 2 and splitting off 'from this option.' into Chunk 3, while separating both from the renewal rule in Chunk 1.",
        ]}
      />

      <section id="takeaway">
        <h2>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <p style={{ marginBottom: 4 }}>
            <strong>Three habits for better document chunking:</strong>
          </p>
          <ul>
            <li>
              Split long documents so each chunk stays focused for retrieval and
              fits within embedding and context limits.
            </li>
            <li>
              Remember that smaller chunks are not always better: cutting a rule
              away from its exception or reference breaks meaning.
            </li>
            <li>
              Prefer natural document boundaries first, and add a small overlap
              when fixed-size cuts are needed.
            </li>
          </ul>
        </div>
      </section>
    </LessonFrame>
  );
}
