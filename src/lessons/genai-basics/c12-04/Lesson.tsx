import Image from "next/image";
import four_rights_layers_img from "./images/four-rights-layers.webp";
import inputs_and_tool_terms_img from "./images/inputs-and-tool-terms.webp";
import provenance_trail_img from "./images/provenance-trail.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { RightsCheckLab } from "./RightsCheckLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="12.4"
      chapter={{
        label: "Responsible AI, Safety and Security",
        href: "/course/chapter-12",
      }}
      title="Copyright, ownership and provenance"
      lead="Seeing a clean text or image appear on your screen does not mean it is free to publish or yours to own exclusively. Before shipping AI-assisted work, check four distinct layers: source licenses going in, the tool's terms, copyright ownership, and attribution or provenance records."
    >
      <section id="why-not-free">
        <h2 tabIndex={-1}>AI output is not automatically free to use.</h2>
        <p>
          A common misconception is that anything an AI tool generates is
          automatically free to publish, sell, and claim as your own. In
          practice, four separate checks govern an AI-assisted asset, sorted by{" "}
          <strong>which layer of the creation chain the rule applies to</strong>
          :
        </p>
        <ul>
          <li>
            <strong>Input &amp; source licensing:</strong> May we reuse the
            source material going into the workflow?
          </li>
          <li>
            <strong>Model &amp; service terms:</strong> Do the AI tool&apos;s
            terms or model license allow this use?
          </li>
          <li>
            <strong>Copyright &amp; ownership:</strong> Can we claim exclusive
            copyright in the output, and who holds it?
          </li>
          <li>
            <strong>Attribution &amp; provenance:</strong> What{" "}
            <strong>attribution</strong> (required creator and license credit)
            or <strong>provenance</strong> (documented origin and edit record)
            should accompany publication?
          </li>
        </ul>
        <p>
          Our running example is <strong>Northwind Trails</strong>, a fictional
          hiking-guide publisher preparing a commercial{" "}
          <strong>Trail Pocket Guide</strong> sold in print and online. Its
          small editorial team uses AI tools to tighten trail blurbs, draft
          illustrations, and clean up photos—so every asset must clear the right
          checks before going to print.
        </p>
        <p>
          Real releases often touch more than one layer at once, and people
          frequently mix <em>permission to use</em> with{" "}
          <em>exclusive copyright</em>. Separating the four layers helps you
          spot the immediate blocker instead of guessing. (This lesson teaches
          practical risk-spotting, not legal advice; copyright rules vary by
          country and continue to evolve.)
        </p>
        <figure className={styles.figure}>
          <Image
            src={four_rights_layers_img}
            alt="Four Rights Checks Along the AI Chain: left-to-right flow from Source inputs (Input & source licensing) to AI tool (Model & service terms) to Generated output (Copyright & ownership) to Published asset (Attribution & provenance), with Analogy and Key takeaways cards below."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Each stage along the creation chain carries its own rights or
            provenance check before publication.
          </figcaption>
        </figure>
        <p>
          Everyday example: downloading a photo from the web does not mean you
          can print it on T-shirts you sell. You still check who owns the photo
          and what its license allows.
        </p>
      </section>

      <section id="inputs-and-terms">
        <h2 tabIndex={-1}>
          Check what went in and what the tool&apos;s terms allow.
        </h2>
        <p>
          Before you worry about owning an output, two independent gates can
          block commercial publication under your current permissions: what you
          fed <em>into</em> the tool, and what the <em>tool itself</em> allows.
        </p>
        <ul>
          <li>
            <strong>Input &amp; source licensing:</strong> Pasting licensed
            text, code, or images into a prompt does not erase the original
            license. For example, <strong>CC BY-NC 4.0</strong> (Creative
            Commons Attribution-NonCommercial 4.0) lets people share and adapt a
            work with credit, but does not grant commercial reuse permission. If
            Northwind Trails pastes CC BY-NC 4.0 volunteer wiki paragraphs into
            a commercial AI tool and keeps adapted expressive wording in a sold
            booklet, the publisher cannot rely on that license for commercial
            publication—it would need separate permission or an applicable
            copyright exception. Models trained on web data can also
            occasionally reproduce recognizable protected material, so teams
            review outputs that look close to known works.
          </li>
          <li>
            <strong>Model &amp; service terms:</strong> Paid commercial plans,
            free consumer tiers, and downloadable{" "}
            <strong>open-weight models</strong> (models whose learned parameter
            files are published for download) follow different contracts. A{" "}
            <strong>model card</strong> documents a model&apos;s capabilities
            and intended use, while the{" "}
            <strong>license or service terms</strong> set the legally binding
            rules. An open-weight model is not automatically free for commercial
            products: its license may forbid commercial sales or use a{" "}
            <strong>Responsible AI License (RAIL)</strong>—a family of licenses
            that restrict specified uses and pass those restrictions downstream
            according to the license terms. If Northwind Trails generates cover
            art with a research-only model whose license excludes using the
            model or its outputs in commercial products, that license stops the
            print run even with an original prompt.
          </li>
        </ul>
        <figure className={styles.figure}>
          <Image
            src={inputs_and_tool_terms_img}
            alt="Two Independent Gates Before Release: parallel gates for Input & source license (Check source reuse rights, with red branch Stop: e.g., CC BY-NC 4.0 and green branch If commercial reuse permitted) and Model & service terms (Check tool or model license, with red branch Stop: e.g., Research-only license and green branch If commercial sale allowed). Both green pass arrows meet at Continue to remaining checks."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Source licenses and tool terms are independent gates: failing either
            one stops commercial publication under your current permissions;
            passing both lets you move on to ownership and provenance checks.
          </figcaption>
        </figure>
        <p>
          Everyday example: renting a woodworking shop (tool terms) and buying
          lumber from a supplier (source rights) are separate agreements. Paying
          the shop rental does not pay for the wood.
        </p>
      </section>

      <section id="ownership-and-provenance">
        <h2 tabIndex={-1}>
          Separate permission to use from copyright and provenance.
        </h2>
        <p>
          Even when source inputs and tool terms both permit commercial use, two
          more questions remain before you ship: whether you hold exclusive{" "}
          <strong>copyright</strong>, and what{" "}
          <strong>attribution and provenance</strong> records should travel with
          the file.
        </p>
        <ul>
          <li>
            <strong>Copyright &amp; ownership:</strong> A vendor&apos;s terms
            may grant you permission to publish an output commercially, but
            terms of service cannot create copyright where the law requires{" "}
            <strong>human authorship</strong> (the creative expression a person
            contributes). For current generative AI technology assessed in U.S.
            Copyright Office guidance (2023 and Part 2, January 2025), typing
            text prompts alone—even detailed ones—does not make a purely
            AI-generated output copyrightable. Works that combine AI with{" "}
            <strong>sufficiently creative human contributions</strong> (such as
            creative selection, arrangement, or human editing) may be protected,
            but only for the human-authored parts. Because copyright rules
            differ across countries and remain active in courts, teams treat
            unedited prompt-only assets as hard to protect exclusively against
            competitors.
          </li>
          <li>
            <strong>Attribution &amp; provenance:</strong>{" "}
            <strong>Attribution</strong> gives required credit—for instance,{" "}
            <strong>CC BY 4.0</strong> (Creative Commons Attribution 4.0)
            permits commercial reuse and adaptation, yet when you rely on it for
            adapted wording, you still must retain required credit and notices
            when supplied, indicate that changes were made, and provide the
            license text or URL. <strong>Provenance</strong> is a documented
            record of where a file came from and how it was edited. One open
            standard is <strong>C2PA Content Credentials</strong> (from the
            Coalition for Content Provenance and Authenticity), which attaches a
            cryptographically signed <strong>manifest</strong> (a tamper-evident
            container of signed origin and edit statements) to supported files
            or to a separate <strong>sidecar manifest</strong> file.
          </li>
        </ul>
        <p>
          Provenance has two practical limits. First,{" "}
          <strong>metadata stripping</strong> is common: many websites,
          messaging apps, image optimizers, and screenshots remove embedded
          manifests during upload or re-encoding. Having{" "}
          <em>no credential embedded in a copy</em> does not prove the file is
          fake—an external credential, an unstripped master, or another record
          may still exist. Second, validation checks the cryptographic
          signature, whether the record changed, and its binding to that file;
          it documents only the signed statements recorded in the manifest, not
          whether the signer personally performed every step or whether the
          content depicts factual truth—a boundary explored further in Lesson
          12.5 on misinformation and synthetic media.
        </p>
        <figure className={styles.figure}>
          <Image
            src={provenance_trail_img}
            alt="How Content Provenance Can Be Lost: left-to-right flow from Signed export (C2PA Content Credentials) to Web upload or screenshot (Strips embedded metadata) to No credential embedded (In this copy — not proof of a fake), with Analogy and Key takeaways cards below."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Re-encoding or screenshotting often strips embedded C2PA metadata;
            keep an unstripped signed export when partners need the documented
            edit history.
          </figcaption>
        </figure>
        <p>
          Everyday example: a grocery receipt shows where ingredients were
          bought (provenance), and losing the receipt hides that copy&apos;s
          paper trail—not whether the food is real.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Choose the next rights or terms check.</h2>
        <div className={styles.callout}>
          <h3>Try it in this order</h3>
          <ol>
            <li>
              Read the Northwind Trails scenario and inspect the three fact
              cards.
            </li>
            <li>
              Pick the single layer that represents the{" "}
              <strong>most urgent next check</strong> before publishing.
            </li>
            <li>
              Read the feedback to see why that layer comes first—and why the
              other layers miss the immediate blocker.
            </li>
            <li>
              Work through all five scenarios, then use{" "}
              <strong>Reset checks</strong> to practice again.
            </li>
          </ol>
        </div>
        <RightsCheckLab />
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>
            If a vendor&apos;s terms say &ldquo;you own the output,&rdquo; does
            that guarantee copyright?
          </dt>
          <dd>
            No. Depending on the contract wording, vendor terms may assign
            whatever rights the vendor has, but copyright law still determines
            whether an output has enough human authorship to be protected
            exclusively.
          </dd>
          <dt>
            If an AI-shortened draft keeps distinctive wording from a CC BY 4.0
            source, can we skip attribution because commercial reuse is allowed?
          </dt>
          <dd>
            No. When you rely on CC BY 4.0 to publish adapted wording, you still
            must retain supplied credit and notices, indicate that changes were
            made, and provide the license text or URL (including in print).
          </dd>
          <dt>
            If an image has no C2PA Content Credentials embedded, does that
            prove it is fake or AI-generated?
          </dt>
          <dd>
            No. Websites, optimizers, and screenshots frequently strip embedded
            metadata, so no credential embedded in that copy does not prove a
            fake—and an external or unstripped record may still exist.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="A publisher pays for a commercial AI tool whose terms permit commercial use. An editor types a two-sentence prompt and gets a finished illustration with no human editing, then asks whether the publisher can both print it in a paid book and stop competitors from copying it. Which answer is most accurate?"
        options={[
          "Yes to both: a commercial plan grants both permission to print and full exclusive copyright in every output.",
          "No to both: commercial AI plans still forbid printing generated illustrations in any paid book or booklet.",
          "Terms may allow printing it (if no third-party rights are infringed), but prompt-only outputs may lack exclusive copyright where human authorship is required.",
          "Only after attaching a C2PA Content Credential, because signed provenance metadata is what creates exclusive copyright.",
        ]}
        correct={2}
        explanation="Commercial tool terms govern permission to use outputs (subject to third-party rights), whereas copyright law governs exclusive ownership—and jurisdictions like the U.S. require sufficiently creative human authorship."
        wrongFeedback={[
          "Paying for a commercial plan addresses tool permission, not copyrightability; vendor terms cannot create copyright where law requires human authorship.",
          "Many paid commercial plans do allow commercial publication under their terms; the catch here is exclusive copyright over an unedited prompt-only image.",
          "",
          "C2PA Content Credentials carry signed origin and edit statements (provenance); they do not create legal copyright protection.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeaway}>
          <p>
            <strong>AI output is not automatically free to use.</strong> Before
            publishing an AI-assisted asset, separate four questions:
          </p>
          <ul>
            <li>
              <strong>Input &amp; source licensing:</strong> May we reuse what
              went into the prompt or workflow?
            </li>
            <li>
              <strong>Model &amp; service terms:</strong> Does the tool or
              open-weight model license allow this use?
            </li>
            <li>
              <strong>Copyright &amp; ownership:</strong> Does any part qualify
              for copyright? Who owns that copyright?
            </li>
            <li>
              <strong>Attribution &amp; provenance:</strong> What credit,
              license notice, or C2PA origin record should travel with the
              release?
            </li>
          </ul>
        </div>
      </section>
    </LessonFrame>
  );
}
