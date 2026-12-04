import Image from "next/image";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { RagPipelineLab } from "./RagPipelineLab";
import ragOverviewImg from "./images/rag-pipeline-overview.webp";
import contextAssemblyImg from "./images/context-assembly.webp";
import storeUpdateImg from "./images/store-update-vs-weights.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="02"
      chapter={{
        label: "Retrieval and RAG Fundamentals",
        href: "/course/chapter-8",
      }}
      title="How retrieval-augmented generation works"
      lead="Retrieval-augmented generation (RAG) looks up relevant passages from an external document store and hands them to the model alongside your question, so it can answer with fresh evidence without being retrained."
    >
      <section id="overview">
        <h2 tabIndex={-1}>What retrieval-augmented generation does.</h2>
        <p>
          In the previous lesson, you saw why a language model needs outside
          information for private, recent, or specialized facts.{" "}
          <strong>Retrieval-augmented generation (RAG)</strong> is the workflow
          that fetches that evidence and hands it to the model right before it
          answers.
        </p>
        <p>
          Documents are organized for fast lookup (indexed) in an external
          collection ahead of time. Before tracing the three RAG stages, here
          are the key terms used throughout this lesson:
        </p>
        <ul className={styles.termList}>
          <li>
            <strong>Knowledge store:</strong> an external collection of
            documents (such as handbooks or help articles) kept outside the
            model.
          </li>
          <li>
            <strong>Prompt:</strong> the combined input text sent to the model
            for a single turn.
          </li>
          <li>
            <strong>Inference time and frozen model:</strong> the moment a
            trained model reads a prompt and produces an answer while its
            learned <strong>weights</strong> (the internal numbers set during
            training) stay fixed—meaning the model is <strong>frozen</strong>{" "}
            during use.
          </li>
          <li>
            <strong>System instruction:</strong> a short rule placed in the
            prompt telling the assistant how to behave—for example, to answer
            using only the provided passages.
          </li>
          <li>
            <strong>Retrieve:</strong> search the knowledge store using the
            user&apos;s question and pull back a few matching passages as
            evidence.
          </li>
          <li>
            <strong>Build context (augment):</strong> assemble the system
            instruction, retrieved passages, and user question into one prompt
            inside the model&apos;s <strong>context window</strong> (the text
            the model can read in one turn).
          </li>
          <li>
            <strong>Generate:</strong> have the frozen model read that assembled
            prompt and write an answer grounded in the evidence.
          </li>
        </ul>

        <p>
          Whenever someone asks a question, RAG runs those final three stages in
          order:
        </p>

        <div className={styles.roadmapGrid}>
          <div className={styles.roadmapCard}>
            <div className={styles.roadmapNum}>Stage 1</div>
            <div className={styles.roadmapTitle}>Retrieve</div>
            <p className={styles.roadmapDesc}>
              Search the external store and pull back the top matching passages.
            </p>
          </div>
          <div className={styles.roadmapCard}>
            <div className={styles.roadmapNum}>Stage 2</div>
            <div className={styles.roadmapTitle}>Build context</div>
            <p className={styles.roadmapDesc}>
              Combine instructions, retrieved passages, and the question into
              one prompt.
            </p>
          </div>
          <div className={styles.roadmapCard}>
            <div className={styles.roadmapNum}>Stage 3</div>
            <div className={styles.roadmapTitle}>Generate</div>
            <p className={styles.roadmapDesc}>
              The frozen model reads that prompt and writes an answer without
              updating its weights.
            </p>
          </div>
        </div>

        <figure className={styles.figure}>
          <Image
            src={ragOverviewImg}
            alt="Three-stage RAG diagram titled How RAG works at inference time: User question branches into 1. Retrieve (with Knowledge store producing Top passage) and 2. Build context (System rule + passage + question), which flows into 3. Generate (Frozen model with padlock) to produce Grounded answer. Bottom cards show an open-book exam analogy and takeaways that retrieval runs at inference time, passages enter the prompt context, and model weights stay unchanged."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            At inference time, RAG sends the question to the retriever and into
            the assembled prompt, while the model itself stays frozen.
          </figcaption>
        </figure>
      </section>

      <section id="retrieve-and-build-context">
        <h2 tabIndex={-1}>Retrieve evidence and build context.</h2>
        <p>
          Extend the open-book exam idea to a busy campus help desk: before
          answering a ticket, a helper pulls the one relevant handbook page and
          clips it directly to the customer&apos;s question.
        </p>
        <p>
          In a RAG system, <strong>Stage 1 (Retrieve)</strong> searches the
          knowledge store and picks the closest matching passages.{" "}
          <strong>Stage 2 (Build context)</strong> places those passages beside
          the system instruction and the user&apos;s question inside the context
          window.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Running example · Campus Store Help Desk
          </div>
          <p>
            <strong>Question:</strong> &ldquo;Can I return an opened headset
            after 20 days with my receipt?&rdquo;
          </p>
          <p>
            The store&apos;s knowledge store holds four short handbook snippets.
            Stage 1 retrieves only <strong>Snippet A</strong>, because it
            matches opened electronics returns, and leaves the other three
            behind:
          </p>
          <ul className={styles.snippetList}>
            <li className={`${styles.snippetItem} ${styles.snippetMatched}`}>
              <span className={styles.snippetTag}>Snippet A · Retrieved</span>
              <strong>Opened Electronics Returns:</strong> Opened electronics
              (headsets, mice, keyboards) can be returned within 14 days of
              purchase with a receipt.
            </li>
            <li className={styles.snippetItem}>
              <span className={styles.snippetTag}>
                Snippet B · Not selected
              </span>
              <strong>Unopened Items:</strong> Unopened items in original sealed
              packaging can be returned within 30 days of purchase.
            </li>
            <li className={styles.snippetItem}>
              <span className={styles.snippetTag}>
                Snippet C · Not selected
              </span>
              <strong>Campus Store Hours:</strong> The campus store is open
              Monday to Friday, 9 AM to 6 PM.
            </li>
            <li className={styles.snippetItem}>
              <span className={styles.snippetTag}>
                Snippet D · Not selected
              </span>
              <strong>Student Discount:</strong> Students with a valid ID
              receive 10% off notebooks and stationery.
            </li>
          </ul>
        </div>

        <p>
          Next, Stage 2 assembles one combined prompt inside the context window:
          a short system instruction (telling the assistant to answer only from
          the retrieved handbook passage), Snippet A (the 14-day opened
          electronics rule), and the user&apos;s question (opened headset, 20
          days, with receipt).
        </p>
        <p>
          Outside retail, a clinic reception assistant works the same way: when
          a patient asks about holiday hours, Stage 1 pulls today&apos;s holiday
          notice from the clinic&apos;s internal folder, and Stage 2 attaches
          that notice to the patient&apos;s question.
        </p>

        <figure className={styles.figure}>
          <Image
            src={contextAssemblyImg}
            alt="Diagram titled Building the RAG prompt context: three cards on the left — System instruction (Answer from handbook), Retrieved passage (14-day opened rule), and User question (20 days + receipt?) — converge with arrows into Assembled prompt (Inside context window), which points right to Ready for generation. Bottom cards show clipping a handbook page to a help-desk ticket and takeaways that only top passages fit in the window, the model reads the assembled prompt, and missing passages cannot guide the answer."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            Stage 2 combines the instruction, retrieved passage, and question
            into a single prompt inside the context window.
          </figcaption>
        </figure>
      </section>

      <section id="generate-without-updating">
        <h2 tabIndex={-1}>Generate without updating the model.</h2>
        <p>
          Think of updating a store&apos;s printed return sign instead of
          retraining every employee from scratch: the staff read the new sign on
          the wall and immediately give the updated answer.
        </p>
        <p>
          In <strong>Stage 3 (Generate)</strong>, the model reads the assembled
          prompt and writes an answer grounded in Snippet A. Because this
          happens at inference time, the model&apos;s learned weights do not
          change at all.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Why RAG does not update the model
          </div>
          <p>
            <strong>Today (14-day handbook):</strong> Snippet A states 14 days
            for opened electronics with a receipt. Since 20 days is past 14
            days, the model answers <strong>No</strong>.
          </p>
          <p>
            <strong>Tomorrow (21-day handbook):</strong> Staff edit Snippet A in
            the knowledge store to 21 days. On the next query, Stage 1 retrieves
            the 21-day passage, so the model immediately answers{" "}
            <strong>Yes</strong>—even though not a single weight inside the
            model changed.
          </p>
        </div>

        <p>
          This separates <em>external documents</em> (easy to edit or delete at
          any time) from <em>model weights</em> (fixed during inference). A
          common misconception is that RAG &ldquo;teaches&rdquo; or updates the
          model as it answers.
        </p>
        <p>
          In everyday office tools, updating an HR travel policy file in a
          shared folder—once the search index refreshes—lets a company assistant
          retrieve and quote the new meal limit on a later question (provided it
          follows the retrieved passage), without running any new training on
          the model.
        </p>

        <figure className={styles.figure}>
          <Image
            src={storeUpdateImg}
            alt="Diagram titled Updating the store vs model weights: top track flows left to right from Knowledge store updated (14 days -> 21 days) to Next query retrieves (New 21-day passage) to Answer updates (No -> Yes). A separate bottom track with a dashed divider and no incoming arrows shows Model weights with a padlock and badge Unchanged at inference. Bottom cards show updating a store sign analogy and takeaways that RAG does not retrain the model, edit the store to refresh answers, and update the index to drop removed docs."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            Once an edit to the external store is reflected in the search index,
            later queries can pull the updated passage and update the
            answer—with no arrow writing back into the model&apos;s weights.
          </figcaption>
        </figure>
      </section>

      <section id="pipeline-lab">
        <h2 tabIndex={-1}>Step through the RAG pipeline.</h2>
        <p>
          Use the stepper below to trace the Campus Store question through all
          three inference-time stages, then switch the handbook in the knowledge
          store to see the answer flip while model weights remain fixed.
        </p>
        <ol className={styles.tryOrder}>
          <li>
            Start at <strong>Start: Question</strong> and read the
            customer&apos;s question, then click <strong>1. Retrieve</strong> to
            see which snippet is selected.
          </li>
          <li>
            Click <strong>2. Build context</strong> to inspect how the system
            instruction, retrieved passage, and question are combined inside the
            context window.
          </li>
          <li>
            Click <strong>3. Generate</strong> to see the grounded answer under
            the 14-day handbook.
          </li>
          <li>
            Switch the store version to{" "}
            <strong>Updated handbook (21 days)</strong> to simulate a fresh
            query against the updated store: check <strong>1. Retrieve</strong>{" "}
            for the updated 21-day passage and <strong>3. Generate</strong> to
            see the answer flip to Yes while the <strong>Model weights</strong>{" "}
            badge stays unchanged.
          </li>
        </ol>

        <RagPipelineLab />
      </section>

      <section id="limits-and-questions">
        <h2 tabIndex={-1}>Limits and quick questions.</h2>
        <p>
          RAG typically reduces unsupported guesses when the right passage is
          retrieved, but it is not a guarantee. If retrieval misses the policy
          or pulls an outdated snippet, the model receives the wrong evidence.
        </p>
        <p>
          Even with good passages, a model can still misread or go beyond the
          provided text, and extra retrieval steps add wait time (latency) and
          take up space inside the context window. Upcoming lessons in this
          chapter look closely at search methods, chunking, reranking, and
          evaluating both retrieval and answers.
        </p>

        <ul className={styles.qaList}>
          <li className={styles.qaItem}>
            <p className={styles.qaQuestion}>
              If we delete a document from the knowledge store, does the model
              still remember it from yesterday&apos;s RAG query?
            </p>
            <p className={styles.qaAnswer}>
              No. Yesterday&apos;s RAG query did not write the document into the
              model&apos;s weights, and once the removal takes effect in the
              search index, future queries will not retrieve it from the store.
              The model could only still use that information if it already
              learned it during training or if earlier messages carrying that
              text are still included in the model&apos;s current prompt.
            </p>
          </li>
          <li className={styles.qaItem}>
            <p className={styles.qaQuestion}>
              Does RAG guarantee the model will never make things up?
            </p>
            <p className={styles.qaAnswer}>
              No. Retrieval supplies evidence, but bad search results can bring
              in irrelevant text, and a model can still overlook or stretch the
              passages it was given.
            </p>
          </li>
          <li className={styles.qaItem}>
            <p className={styles.qaQuestion}>
              How is RAG different from fine-tuning (updating a model&apos;s
              weights on new training examples)?
            </p>
            <p className={styles.qaAnswer}>
              RAG supplies external text in the prompt at inference time while
              leaving weights unchanged, whereas fine-tuning runs additional
              training that modifies the model&apos;s weights.
            </p>
          </li>
        </ul>
      </section>

      <Check
        id="check"
        question="A city library connects its help assistant to a policy handbook using RAG. Yesterday the handbook listed a 7-day loan limit for tablets. Today staff edit that file in the knowledge store to 14 days. When a patron asks about tablet loans today, why can the assistant quote 14 days?"
        options={[
          "Editing the handbook automatically adjusted the model's weights to learn the new 14-day rule.",
          "Yesterday's questions trained the model to monitor the handbook and update its weights.",
          "At inference time, retrieval pulls the updated 14-day passage into today's prompt while model weights stay unchanged.",
          "Connecting the store ran a background fine-tuning pass that replaced the model's stored 7-day rule.",
        ]}
        correct={2}
        explanation="RAG runs at inference time: the retriever fetches the newly edited 14-day passage from the external store and places it into today's prompt, so the frozen model generates the updated answer without changing its weights."
        wrongFeedback={[
          "Editing a file in an external knowledge store changes the documents that can be retrieved; it does not modify the model's weights.",
          "User questions during inference do not retrain a model or alter its weights. The updated answer comes from retrieving the new text.",
          "",
          "RAG does not run fine-tuning or overwrite weights. It supplies the updated document text inside the prompt at inference time.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <p>
            <strong>RAG works in three inference-time stages:</strong> retrieve
            relevant passages from an external knowledge store, build a combined
            prompt inside the context window, and generate an answer grounded in
            that evidence.
          </p>
          <p>
            <strong>RAG does not update the model.</strong> When information
            changes, you update the external store so future queries retrieve
            the new text—while the model&apos;s weights stay unchanged.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
