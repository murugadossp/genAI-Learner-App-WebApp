import Image from "next/image";
import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import keywordVsSemanticImg from "./images/keyword-vs-semantic.webp";
import similarVsRelevantImg from "./images/similar-vs-relevant.webp";
import vectorIndexFlowImg from "./images/vector-index-flow.webp";
import styles from "./lesson.module.css";
import { SearchExplorer } from "./SearchExplorer";

export default function Lesson() {
  return (
    <LessonFrame
      number="03"
      title="Semantic search and vector databases"
      lead="Compare word-based search with meaning-based search, see how databases narrow down huge libraries quickly, and learn why a close match still may not answer your question."
      chapter={{
        label: "Retrieval and RAG Fundamentals",
        href: "/course/chapter-8",
      }}
    >
      <section id="roadmap">
        <h2>What you will learn</h2>
        <p>
          When an AI assistant looks up external documents before answering, the
          quality of its answer depends on finding the right passages first.
          This lesson explains how search systems locate those passages—and
          where close matches can still mislead them.
        </p>
        <p>
          It builds on{" "}
          <Link className="text-link" href="/learn/genai-basics/c6-06">
            embeddings (Lesson 6.6)
          </Link>
          : an <strong>embedding</strong> is a <strong>vector</strong> (a list
          of numbers) that places texts with related meanings near each other.
        </p>
        <ol className={styles.roadmapList}>
          <li>
            <strong>Word search vs meaning search:</strong> compare exact-word
            lookup with embedding-based lookup, and see why systems often blend
            both.
          </li>
          <li>
            <strong>Fast vector lookup:</strong> see how specialized databases
            organize stored vectors to narrow down a short list of likely
            matches quickly.
          </li>
          <li>
            <strong>Close topic vs right answer:</strong> inspect why a passage
            that sits close to your query in embedding space can still give the
            wrong rule.
          </li>
          <li>
            <strong>Interactive explorer:</strong> toggle between word-based and
            meaning-based search on three contrasting help-center queries.
          </li>
        </ol>
      </section>

      <section id="keyword-vs-semantic">
        <h2>Keyword search vs semantic search</h2>
        <p>
          <strong>Keyword search</strong> (also called lexical search) finds
          passages that share the words or codes in your query. While production
          lexical engines can add word-form normalization or configured synonym
          lists, plain keyword matching looks for literal terms.
        </p>
        <p>
          <strong>Semantic search</strong> (embedding search) turns both the
          query and each stored passage into vectors and ranks passages by how
          close their vectors sit in embedding space. Because real users mix
          natural questions with exact codes, many systems use{" "}
          <strong>hybrid search</strong>—combining results (such as ranks or
          scores) from both keyword and semantic search.
        </p>
        <p>
          Think of plain keyword search like the word index at the back of a
          book: it finds exact terms reliably, but can miss synonyms. Semantic
          search is more like asking a librarian who recognizes
          paraphrases—though embeddings rely on mathematical patterns, not human
          comprehension.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            In the running example · CloudNote Help Center
          </div>
          <p>
            <strong>Paraphrase query:</strong> A user searches{" "}
            <em>&ldquo;how to pause my monthly plan&rdquo;</em> for the help
            passage titled{" "}
            <em>
              &ldquo;Temporarily freezing a recurring subscription.&rdquo;
            </em>
          </p>
          <p>
            Plain keyword search finds zero shared content words, whereas
            semantic search places both texts close together and can rank the
            subscription passage first.
          </p>
          <p>
            <strong>Exact-code query:</strong> Another user searches{" "}
            <em>&ldquo;Error code ERR-4092.&rdquo;</em> Scanning title and body
            case-insensitively, keyword search matches all three terms (
            <code>error</code>, <code>code</code>, <code>ERR-4092</code>) in{" "}
            <em>
              &ldquo;Error ERR-4092: card verification timeout — Code ERR-4092
              appears when the bank takes too long...&rdquo;
            </em>
          </p>
          <p>
            Pure semantic search can under-weight opaque codes and drift toward
            a generic checkout-error article instead.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={keywordVsSemanticImg}
            alt="Keyword vs Semantic Search: Exact word match vs meaning match. Query 'pause my monthly plan' branches to Keyword search (Plain keyword matching) returning 'Monthly plan billing' (Misses pause), and to Semantic search (Embedding closeness) returning 'Freeze a subscription' (Matches intent). Analogy: Word index vs helpful librarian; one checks exact words, one knows synonyms. Key takeaways: Often strong on exact codes, Semantic handles paraphrases, Hybrid search combines both."
            sizes="(max-width: 760px) 100vw, 760px"
          />
          <figcaption className="micro">
            Plain keyword search matches literal terms (often strongest on exact
            codes); semantic search matches nearby meaning in embedding space.
          </figcaption>
        </figure>

        <div className={styles.compareGrid}>
          <div className={styles.compareCard}>
            <h3>Where keyword search tends to shine</h3>
            <p>
              Exact identifiers such as error codes, product SKUs, proper nouns,
              and rare technical terms—like looking up replacement part{" "}
              <code>XR-770</code> in a hardware catalog.
            </p>
          </div>
          <div className={styles.compareCard}>
            <h3>Where semantic search tends to shine</h3>
            <p>
              Natural-language questions, paraphrases, and synonyms—like
              searching a recipe site for{" "}
              <em>&ldquo;quick dinner without an oven&rdquo;</em> and finding
              stovetop pasta recipes.
            </p>
          </div>
        </div>
      </section>

      <section id="vector-databases">
        <h2>Vector databases, indexing, and nearest candidates</h2>
        <p>
          A <strong>vector database</strong> is a database built to store
          embeddings alongside passage IDs and metadata, and to search them by
          vector closeness. Small collections can compare a query vector against
          every stored vector directly, while larger libraries use a{" "}
          <strong>vector index</strong> to keep lookup fast.
        </p>
        <p>
          Vector indexes organize stored vectors into navigable structures—such
          as clusters of nearby vectors or graphs of linked neighbors—so search
          can skip distant regions. Think of a clustered index like a city
          neighborhood map: you check local blocks instead of measuring your
          distance to every coffee shop in the country.
        </p>
        <p>
          This faster strategy is called{" "}
          <strong>approximate nearest-neighbor</strong> search, and the short
          list of close passages it returns are your{" "}
          <strong>nearest candidates</strong>. Approximate search trades some
          exactness for speed and can miss some true nearest vectors, with the
          exact trade-off depending on the index design and its settings.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            In the running example · Indexing 500,000 passages (illustrative)
          </div>
          <p>
            CloudNote embeds its 500,000 help passages once and stores those
            vectors in a vector index.
          </p>
          <p>
            When a customer asks a question, only the query is embedded at
            search time, and the index returns the top nearest candidates
            without scanning every passage.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={vectorIndexFlowImg}
            alt="Vector Index Lookup: Fast search for nearest candidates. One clustered example showing left to right flow from Query vector into Vector index (showing a highlighted Nearby group and faded Skipped groups) to Nearest candidates (Candidate 1, Candidate 2, Candidate 3). Analogy: City neighborhood map; check nearby blocks, not every street. Key takeaways: Stores passage vectors once, Skips distant vector groups, Can miss some nearest vectors."
            sizes="(max-width: 760px) 100vw, 760px"
          />
          <figcaption className="micro">
            One clustered example of a vector index: checking nearby groups
            returns nearest candidates quickly, though the speed-vs-recall
            trade-off depends on the index and its settings.
          </figcaption>
        </figure>

        <p>
          Outside help centers, the same idea helps a music platform search
          millions of songs by mood using pre-built vector structures rather
          than comparing your track against the entire catalog from scratch.
        </p>
      </section>

      <section id="similar-not-relevant">
        <h2>Why similar does not always mean relevant</h2>
        <p>
          A common misconception is that the highest-scoring vector match is
          automatically the right answer. In practice,{" "}
          <strong>similarity</strong> measures how close two texts sit in
          embedding space, while <strong>relevance</strong> measures whether a
          passage actually answers the user&apos;s specific question and
          constraints.
        </p>
        <p>
          <strong>Negations</strong> and opposite rules (such as{" "}
          <em>&ldquo;covered&rdquo;</em> vs <em>&ldquo;not covered&rdquo;</em>)
          can also sit close together in embedding space because they share
          nearly identical vocabulary.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            In the running example · High similarity, wrong rule
          </div>
          <p>
            A customer asks:{" "}
            <em>&ldquo;Can I cancel an annual plan after 30 days?&rdquo;</em>{" "}
            Passage P5 says:{" "}
            <em>
              &ldquo;Annual plan renewal reminders are sent 30 days before your
              next billing date so you can review your seats.&rdquo;
            </em>
          </p>
          <p>
            P5 shares the topic of annual plans and 30-day timing, so it can sit
            very close in embedding space—yet it says nothing about cancelling.
          </p>
          <p>
            Passage P6 says:{" "}
            <em>
              &ldquo;Annual memberships cannot be cancelled mid-term after the
              first 14 days; turning off renewal stops next year&apos;s
              charge.&rdquo;
            </em>{" "}
            Even with lower surface overlap, P6 is the passage that directly
            answers the cancellation rule.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={similarVsRelevantImg}
            alt="Similar vs Relevant: Close in vector space is not always the answer. Query 'Cancel annual plan after 30 days?' points with a shorter arrow to High similarity '30-day renewal reminder' (Wrong rule) and with a slightly longer arrow to Answers the question 'No mid-term cancel after 14 days' (Relevant). Analogy: Stroller parking vs stroller trail; same topic, different question. Key takeaways: Similarity measures topic closeness, Relevance answers the question, Check scope and negations."
            sizes="(max-width: 760px) 100vw, 760px"
          />
          <figcaption className="micro">
            A passage can sit closer to the query in vector space because of
            shared topic words while failing to answer the user&apos;s rule.
          </figcaption>
        </figure>

        <p>
          Everyday searches hit the same snag: asking{" "}
          <em>&ldquo;Is this hiking trail safe for strollers?&rdquo;</em> can
          surface a review about{" "}
          <em>&ldquo;stroller parking near the trailhead&rdquo;</em>—same topic,
          different question.
        </p>
        <p>
          That is why retrieval pipelines rarely stop at raw vector similarity.
          The next two lessons look at how{" "}
          <strong>chunking documents (Lesson 8.4)</strong> can help keep
          retrievable details intact and how{" "}
          <strong>reranking (Lesson 8.5)</strong> can re-order retrieved
          candidates to surface better answers.
        </p>
      </section>

      <section id="explore">
        <h2>Try it: Keyword vs semantic search</h2>
        <p>
          Toggle between keyword search and semantic search across three
          contrasting CloudNote Help Center queries. Watch where each method
          helps—and where high similarity still misses the right answer.
        </p>
        <SearchExplorer />
      </section>

      <section id="quick-questions">
        <h2>Quick questions</h2>
        <dl className={styles.qaList}>
          <div className={styles.qaItem}>
            <dt>Should semantic search completely replace keyword search?</dt>
            <dd>
              No. Keyword search remains strong for exact codes, part numbers,
              and rare names, which is why many systems combine both in hybrid
              search.
            </dd>
          </div>
          <div className={styles.qaItem}>
            <dt>Why use a vector index instead of comparing every vector?</dt>
            <dd>
              Comparing a query against millions of stored vectors one by one is
              usually too slow for real-time search; a vector index navigates
              clusters or neighbor links to return nearest candidates quickly.
            </dd>
          </div>
          <div className={styles.qaItem}>
            <dt>
              If a passage scores 0.91 in semantic search, is it guaranteed to
              be the right answer?
            </dt>
            <dd>
              No. A high score reflects closeness in embedding space, not
              whether the passage matches the user&apos;s rule, time window, or
              negation.
            </dd>
          </div>
        </dl>
      </section>

      <Check
        id="check"
        title="Check your understanding"
        question='A help-center bot uses semantic search to look up policy passages. A customer asks, "Can I cancel an annual plan after 30 days?" The highest-scoring passage says, "Annual plan renewal reminders are sent 30 days before your next billing date." What does this result show?'
        options={[
          "The vector index altered the stored policy text when building its neighborhoods.",
          "Semantic search can only match exact words, so it ignored the meaning of 'cancel'.",
          "High embedding similarity can reflect shared topic and phrasing rather than whether a passage actually answers the user's question.",
          "Adding more policy passages to the vector database guarantees the #1 result will be the exact answer.",
        ]}
        correct={2}
        explanation="The scenario demonstrates that a high-scoring passage can share topic and wording ('annual plan', '30 days') while leaving the cancellation question unanswered—which is why similarity does not guarantee relevance."
        wrongFeedback={[
          "A vector index organizes embeddings for fast lookup; it does not edit the underlying passages. The scenario shows a topically related passage ranking #1, not corrupted text.",
          "Exact word matching is keyword search, not semantic search. Semantic search ranks passages by embedding closeness, so a passage can still score high while missing the user's specific rule.",
          "",
          "A larger library does not guarantee that the nearest vector is relevant; more passages can add even more topically close near-misses that still fail to answer the specific question.",
        ]}
      />

      <section id="takeaway">
        <div className={styles.takeawayCard}>
          <div className={styles.takeawayEyebrow}>Key takeaway</div>
          <h2>Pair fast candidate search with a check for relevance</h2>
          <p>
            Keyword search is strong on exact words and codes, semantic search
            handles paraphrases using embeddings, and hybrid search blends
            results from both. Vector databases use vector indexes to pull
            nearest candidates quickly without scanning every stored vector.
          </p>
          <p>
            Most importantly, <strong>similar does not mean relevant</strong>: a
            high similarity score only tells you a passage sits nearby in
            embedding space, not that it answers the user&apos;s exact question.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
