# Lesson report: math-01 Vectors and similarity

## 1. Summary

- **Module / lesson ID:** `mathematics-for-ai` / `math-01`
- **Branch and PR:** see PR description
- **Head commit:** see PR description
- **webStatus (read from `meta.json` at the reviewed commit):** `draft`
- **Status changed by this work:** no (new lesson created as `draft`)
- **Date and author:** 2026-12-09, AI coding agent

## 2. Curriculum alignment

- **Learner outcome:** Explain what a vector is (an ordered list of numbers with both length and direction), compute and interpret Euclidean length, dot product, cosine similarity, and Euclidean distance on 2D vectors, and explain why these measures can rank candidates differently — and how normalizing non-zero vectors to a common positive length (typically unit length `1`) guarantees that all three produce the same ranking.
- **Misconception addressed:** Treating similarity as one fixed number where dot product, cosine similarity, and Euclidean distance always agree — specifically assuming a larger dot product always means a smaller angle, or that two vectors pointing in the same direction must be close in Euclidean distance.
- **Prerequisites and adjacent lessons:** Prerequisites: none (`needs: []`). Pairs with `c6-06` (*Embeddings: representing similarity*). Next math lesson: `math-02` (*Matrices and transformations*).
- **Out of scope (deliberately left to other lessons):** Matrices and linear transformations (`math-02`), high-dimensional embedding training (`c6-06`), Transformer attention, L1/Manhattan norms, Cauchy-Schwarz proofs, and TF-IDF weighting.

## 3. What was built

- **Files added or changed:**
  - `src/lessons/mathematics-for-ai/math-01/meta.json`
  - `src/lessons/mathematics-for-ai/math-01/Lesson.tsx`
  - `src/lessons/mathematics-for-ai/math-01/VectorSimilarityLab.tsx`
  - `src/lessons/mathematics-for-ai/math-01/lesson.module.css`
  - `src/lessons/mathematics-for-ai/math-01/images/vector-length-direction.webp` (1200×800, 55 KB)
  - `src/lessons/mathematics-for-ai/math-01/images/dot-vs-cosine.webp` (1200×800, 50 KB)
  - `src/lessons/mathematics-for-ai/math-01/images/distance-and-normalization.webp` (1200×800, 72 KB)
  - `tests/web/math-01.spec.ts`
  - `docs/lesson-reports/mathematics-for-ai/math-01.md`
- **Content added after user feedback (if any):** none.
- **Interaction:** `VectorSimilarityLab` lets learners compare fixed reference vector `q = (3, 4)` against five worked presets (`a (6, 8)`, `b (4, 3)`, `e (10, 0)`, `c (4, -3)`, `d (-3, -4)`) or any custom integer vector `v` on a `−10` to `+10` grid via sliders, plus a **Normalize to unit length** toggle and **Reset** button. Learners observe live SVG arrows, angle arc, dashed Euclidean distance segment, and synchronized dot product / cosine similarity / Euclidean distance readouts (including the `(0, 0)` zero-vector edge case).
- **Knowledge check:** Given `q = (3, 4)` (length `5`), `X = (4, 3)` (length `5`, dot `24`, cosine `0.96`), and `Y = (10, 0)` (length `10`, dot `30`, cosine `0.60`), asks how halving `Y` to `Y' = (5, 0)` affects dot-product vs cosine-similarity rankings. Correct option position: index `2` ("Only the dot-product ranking flips (X now beats Y'), while the cosine-similarity ranking stays the same.").
  - Wrong option 0 feedback: positive scaling keeps `Y'` in the same direction, so cosine stays `0.60` (below `0.96`) and the cosine ranking does not flip.
  - Wrong option 1 feedback: dot product scales with length, so halving `Y` cuts `q · Y'` from `30` to `15` (below `24`), flipping the dot-product ranking.
  - Wrong option 3 feedback: positive scaling changes length, not direction — flipping dot product (`30 -> 15`) while leaving cosine fixed at `0.60`.
- **Shared code touched:** none. Existing lessons render unchanged (verified by full `npm test`).

## 4. Truth and fidelity log

| Claim or value | Verified fact or invented? | Source (URL, doc) | Where it is disclosed in the lesson |
| --- | --- | --- | --- |
| Euclidean length `‖v‖ = √(x² + y²)`, dot product `a · b = a₁b₁ + a₂b₂ = ‖a‖‖b‖cos(θ)`, cosine similarity `(a · b)/(‖a‖‖b‖)`, Euclidean distance `√((a₁−b₁)² + (a₂−b₂)²)` | verified | Deisenroth, Faisal & Ong, *Mathematics for Machine Learning* Ch. 2–3 (`https://mml-book.github.io/book/mml-book.pdf`) | `#vectors`, `#dot-cosine`, `#distance-norm` |
| Unit-vector identity `d(q̂, x̂) = √(2 − 2 cos θ)` and ranking equivalence for unit vectors (and any common positive candidate length against a fixed non-zero query) | verified | Google ML Crash Course — Supervised Similarity (`https://developers.google.com/machine-learning/clustering/dnn-clustering/supervised-similarity`) | `#distance-norm`, `#lab` |
| Cosine similarity is undefined for `(0, 0)` because `‖(0, 0)‖ = 0` | verified | Standard linear algebra / *Mathematics for Machine Learning* Ch. 3 | `#dot-cosine`, `#distance-norm`, `#lab` |
| Reader-taste 2D vectors `(Sci-Fi, Comedy)` (`q = (3, 4)`, `a = (6, 8)`, `b = (4, 3)`, `e = (10, 0)`, `c = (4, −3)`, `d = (−3, −4)`) and interactive `−10..+10` grid | illustrative | Author-created 2D teaching example using exact Pythagorean triples | `#vectors` ("Illustrative 2D reader-taste vectors") and `#lab` disclosure |
| Real AI embeddings typically have hundreds or thousands of learned dimensions | verified (hedged tendency) | Google ML Crash Course — Embeddings (`https://developers.google.com/machine-learning/crash-course/embeddings`) | `#vectors`, `#lab` disclosure |

No unverified claims require human fact-checking; all formulas and worked numbers are standard mathematics independently verified across all 441 slider states.

## 5. Decisions and deviations

- **Practitioner sources surveyed:**
  - *Google Machine Learning Crash Course (Embeddings & Similarity Metrics)* — taken: direction vs. length comparison across dot product, cosine, and Euclidean distance, plus `d = √(2 − 2 cos θ)` for unit vectors; not used: matrix-factorization popularity bias in recommender systems (too specialized for an intro math lesson).
  - *Jurafsky & Martin, Speech and Language Processing (Vector Semantics)* — taken: document-length intuition showing why raw dot product favors longer items with the same topic proportions; not used: TF-IDF / PPMI matrices (belongs in NLP/IR).
  - *3Blue1Brown, Essence of Linear Algebra (Vectors & Dot Products)* — taken: dual list-of-numbers / arrow-from-origin mental model and geometric sign intuition for non-zero vectors; not used: linear transformations and Riesz representation duality (belongs in `math-02` or advanced linear algebra).
  - *Deisenroth, Faisal & Ong, Mathematics for Machine Learning (Ch. 2–3)* — taken: L2 norm, inner product, angle via cosine, and zero-vector undefined caveat; not used: general Lp norms and inner-product axioms (too abstract for beginners).
- **Running example choice:** Chose signed 2D `(Sci-Fi, Comedy)` reader-taste vectors with `3-4-5` / `6-8-10` / `10-0` Pythagorean coordinates so every worked length, dot product, cosine, and distance can be checked by hand, while naturally supporting negative coordinates (`c = (4, −3)` and `d = (−3, −4)`).
- **Image provider fallback:** Tried `agy-gemini` first for all three images per `tooling.yaml`. Image 2 (`dot-vs-cosine.webp`) succeeded on `agy-gemini`. Image 3 hit HTTP 503 (`No capacity available for model gemini-nano-banana-3`), and Image 1's collinearity retry hit HTTP 429 (`RESOURCE_EXHAUSTED`); per `tooling.yaml`, fell back to `codex` for Images 1 and 3.

## 6. Verification evidence

### Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npm run format:check` | pass | All matched files formatted with Prettier |
| `npm run typecheck` | pass | `check-curriculum.mjs` + `tsc --noEmit` clean |
| `TEST_PORT=3101 npm test` | pass | Includes mockup tests (9/9), production build (131 static pages), full Playwright suite including `tests/web/math-01.spec.ts` (7/7), and `test:production` |
| `npm run test:production` | pass | `/learn/mathematics-for-ai/math-01: 404` and `/course/chapter-m1: 404` (matches `webStatus: "draft"`); published lessons return 200 |
| CI run | see PR description | Recorded on PR head after push |

### Review log

| Gate (plan / content) | Round | Provider and model | Finding | Action or reason rejected |
| --- | --- | --- | --- | --- |
| plan | 1 | codex: gpt-6.2-sol | P2: "unless normalized to unit length" overstated necessity; any shared positive candidate length gives the same ranking against a fixed non-zero query | Fixed: stated unit normalization as a guarantee with `d = √(2 − 2 cos θ)` and noted shared positive candidate length |
| plan | 1 | codex: gpt-6.2-sol | P2: Image 1 "Scaling changes length" and Image 2 "Dot product grows with length" lacked positive-scaling and acute-angle qualifiers | Fixed: updated both image labels and prose to "Positive scaling changes length, not direction" and "Dot product depends on length and angle" |
| plan | 1 | codex: gpt-6.2-sol | P2: Zero-vector `(0, 0)` lab behavior unspecified and perpendicular rule needed "for two non-zero vectors" | Fixed: specified raw & normalized `(0, 0)` lab state, omitted angle arc, and qualified sign rule |
| plan | 1 | codex: gpt-6.2-sol | P3: Progression/analogies (define `‖v‖` first, dot before cosine, matching review proportions, compass-pointer normalization analogy), Image 3 distances (`0.00` & `0.28`), and quiz parallel options | Fixed: adopted all progression, analogy, Image 3 distance, and quiz improvements; rejected removing Analogy/Key takeaways cards from images because `SKILL.md` / `educational-image-prompt.md` require the 3-band layout |
| plan | 2 | codex: gpt-6.2-sol | CLEAN (no P2+ findings) | Approved |
| content | 1 | codex: gpt-6.2-sol | P2: Near-collinear `v = (9, 10)` labeled "Same direction" and rounded cosine to `1.00` | Fixed: used exact integer cross-product check for collinearity; added 3-decimal cosine and "Nearly the same direction" |
| content | 1 | codex: gpt-6.2-sol | P2: Normalized dot-product breakdown (`0.60×0.95 + 0.80×0.32`) rounded differently from displayed `0.82` | Fixed: updated breakdown precision (then replaced with exact integer expression in Round 2) |
| content | 1 | codex: gpt-6.2-sol | P2: Header badge showed `‖v‖ = 1` when normalized at `(0, 0)` | Fixed: updated badge to reflect that only `q̂` is normalized at `(0, 0)` |
| content | 1 | codex: gpt-6.2-sol | P3/P4: Endpoint angles `0°`/`180°`, dashed distance segment covered by arrows, missing qualifications/notation intros (`a₁, a₂`, `0` neutral, table caption), tighter zero-vector test assertions | Fixed all in `Lesson.tsx`, `VectorSimilarityLab.tsx`, and `tests/web/math-01.spec.ts` (kept exact visible image labels in alt text per `SKILL.md`) |
| content | 2 | codex: gpt-6.2-sol | P2: `(7, 9)` and `(-7, -9)` still rounded to `±1.000`; normalized interpretation mismatched dot vs cosine decimals | Fixed: added `formatUnitScore` (4 decimals for `\|n\| >= 0.9995`) shared by both `dotDisplay` and `cosDisplay` in normalized mode |
| content | 2 | codex: gpt-6.2-sol | P2: Rounded 3-decimal breakdown still drifted for `(10, -3)` (`0.3452 -> 0.35` vs `0.34`) | Fixed: displayed exact integer-based expression `${dotRaw} / (5 × √${vx² + vy²})` |
| content | 2 | codex: gpt-6.2-sol | P2: Zero-vector badge read `only q̂ = 1` (equating vector to scalar) | Fixed: changed to `Normalized mode (only ‖q̂‖ = 1)` and updated test |
| content | 3 | codex: gpt-6.2-sol | P2: Normalized distance for `(-6, -10)` rounded to `2.00` (apparent tie with `d = (-3, -4)`) and interpretation used `=` | Fixed: added `formatUnitDistance` (4 decimals near `0` and `2`), used `≈` for non-collinear normalized distances, and added rounding disclosure |
| content | 4 | codex: gpt-6.2-sol | CLEAN (no P2+ findings); all 441 slider states verified | Approved |

Tooling (from `references/tooling.yaml`): reviewers tried in order — `codex` (`gpt-6.2-sol`) was available and used for all plan and content rounds. Image provider and model: `agy-gemini` (default model) for `dot-vs-cosine.webp`; `codex` fallback for `vector-length-direction.webp` (after `agy` 429 quota) and `distance-and-normalization.webp` (after `agy` 503 capacity).

Gate checklist: [x] reviewer and image providers follow the `tooling.yaml` order (skips explained above) [x] plan review handled [x] checks pass [x] content review done [x] every plan and content round logged (the final review is recorded in the PR description, not in this report)

Stopped after: clean round (Gate 2 Round 4).

Round count: 4 content rounds; clean round reached on Round 4.

Stacking: not stacked (branched directly from `origin/main`).

### Rendered checks (mark each cell: pass, fail, or not tested)

| Viewport | Light | Dark |
| --- | --- | --- |
| 390 | pass | pass |
| 768 | pass | pass |
| 1440 | pass | pass |

Screenshots saved at: `/tmp/math-01-rendered/math-01-{390,768,1440}-{light,dark}.png`

### Behaviour checklist

- [x] Sections render in the same order as `meta.json`
- [x] No horizontal overflow; text readable; contrast acceptable in both themes
- [x] Active interactive controls maintain high contrast on hover without falling back to light panel backgrounds
- [x] Conceptual diagrams (if any) load, have descriptive alt text (>40 chars), and are verified in Playwright tests
- [x] Interaction responds meaningfully, including reset
- [x] Wrong answer shows its specific feedback; retry works; correct answer is not always in the same position as other lessons
- [x] Keyboard operation and visible focus throughout
- [x] Expanded workspace (if any): not applicable (inline responsive lab)
- [x] Theme switch does not reset lab or quiz state
- [x] Internal links use `next/link`
- [x] Production route matches `webStatus`: draft returns 404, published returns 200

## 7. Not tested / limitations

- Manual screen-reader pass: not done (automated ARIA role, live region, and label checks passed in Playwright).
- Real-device or other-browser checks: not done (tested in Chromium via Playwright at 390, 768, and 1440px).
- Known limitations of the simulation or content: 2D integer grid (`−10` to `+10`) is an illustrative teaching aid; real AI embeddings are high-dimensional floating-point vectors.

## 8. Publication readiness

- **Current status and route:** `draft`. `/learn/mathematics-for-ai/math-01` and `/course/chapter-m1` return `404` in production builds (`APP_ENV=production`).
- **Production navigation (separate from the lesson route):** `/`, `/studio`, and `/course` (redirects to published chapters) are live (`200`/`308`) in production, while `/course/chapter-m1` returns `404` until at least one M1 lesson is published.
- **Needed before publishing or linking:** Human review of this draft PR, optional manual screen-reader pass, and an explicit decision to publish.
- **Publish step (human decision):** A PR changing `webStatus` to `published` in `src/lessons/mathematics-for-ai/math-01/meta.json` with `test:production` passing.

## 9. Reviewer handoff

- **Look at first:** `src/lessons/mathematics-for-ai/math-01/VectorSimilarityLab.tsx` (zero-vector and unit-length rounding behavior across all 441 grid states) and the three WebP diagrams under `src/lessons/mathematics-for-ai/math-01/images/`.
- **Questions for the owner:** None.
