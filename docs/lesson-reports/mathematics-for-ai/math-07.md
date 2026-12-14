# Lesson report: math-07 Information, entropy and cross-entropy

## 1. Summary

- **Module / lesson ID:** `mathematics-for-ai` / `math-07` (`M7.1`)
- **Branch and PR:** see PR description
- **Head commit:** see PR description
- **webStatus (read from `meta.json` at the reviewed commit):** `draft`
- **Status changed by this work:** no (new lesson authored as `draft`)
- **Date and author:** 2026-12-14, Antigravity agent (lesson authoring workflow)

## 2. Curriculum alignment

- **Learner outcome:** Measure surprise in bits, average surprise into Shannon entropy `H(P)`, compare a model's prediction `Q` against reality `P` with cross-entropy `H(P, Q)`, and see how cross-entropy collapses to `−log₂ Q(true token)` during next-token training.
- **Misconception addressed:** Confusing probability with surprise (thinking higher probability carries more information), conflating true entropy `H(P)` with cross-entropy `H(P, Q)` and the extra mismatch penalty `H(P, Q) − H(P)`, assuming high entropy means a model is broken, and missing why cross-entropy penalizes confident wrong predictions steeply as `q → 0`.
- **Prerequisites and adjacent lessons:** Needs `M3.1` (`math-03`, linked) and `M5.1` (`math-05`, referenced in plain text with a brief inline refresher). Pairs with `2.2` (`c2-02`, linked). Adjacent chapters: `M6` (Statistics and sampling) and `M8` (Optimisation and regularisation).
- **Out of scope (deliberately left to other lessons):** Full KL-divergence derivations and asymmetry proofs, Huffman coding tree algorithms, continuous differential entropy, PyTorch `LogSoftmax` / raw logits / tensor implementation code, and real-LLM perplexity benchmarks.

## 3. What was built

- **Files added or changed:**
  - `src/lessons/mathematics-for-ai/math-07/meta.json`
  - `src/lessons/mathematics-for-ai/math-07/Lesson.tsx`
  - `src/lessons/mathematics-for-ai/math-07/EntropyLab.tsx`
  - `src/lessons/mathematics-for-ai/math-07/lesson.module.css`
  - `src/lessons/mathematics-for-ai/math-07/surprise-bits.webp`
  - `src/lessons/mathematics-for-ai/math-07/entropy-spread.webp`
  - `src/lessons/mathematics-for-ai/math-07/cross-entropy-penalty.webp`
  - `src/lessons/mathematics-for-ai/math-07/next-token-loss.webp`
  - `tests/web/math-07.spec.ts`
  - `docs/lesson-reports/mathematics-for-ai/math-07.md`
- **Content added after user feedback (if any):** none (first draft).
- **Interaction:** `EntropyLab` ("Surprise and Cross-Entropy Lab") lets learners pick a reality / target distribution (`Skewed P (1.75 bits)`, `Uniform P (2.00 bits)`, or `One-hot target y: "mat" (0.00 bits)`) and compare it against exact model presets (`Match P`/`Match y`, `Flat guess (25% each)`, `Favors moon`) or four custom weight sliders (`w = 0..100`, normalized with a 1% floor via `Q_i = 0.01 + 0.96 * w_i / sum(w)` and an all-zero uniform fallback). Learners observe live updates to true entropy `H(P)`, cross-entropy `H(P, Q)`, extra mismatch bits `H(P, Q) − H(P)`, a stacked breakdown bar, and a per-token surprise/contribution table, plus a `Reset` button.
- **Knowledge check:**
  - Mid-lesson practice (`#practice`, correct option index `1`): Fair coin `P = (0.50, 0.50)` (`H(P) = 1.00 bit`) vs biased model `Q = (0.25, 0.75)`. Wrong option 0 explains `H(P)` depends only on reality `P`; wrong option 2 explains nonzero probabilities keep loss finite but cannot drop below `H(P)`; wrong option 3 explains extra penalty on Heads outweighs smaller surprise on Tails.
  - Final check (`#check`, correct option index `2`): One-hot target `"mat"` with Model A (`Q = 0.50`) vs Model B (`Q = 0.125`). Wrong option 0 corrects the direction of probability vs surprise; wrong option 1 distinguishes `H(P)` from single-example `H(y, Q)`; wrong option 3 explains loss is `−log₂(q)`, not `q` itself.
- **Shared code touched:** none. Existing lessons render unchanged (verified by full Playwright suite).

## 4. Truth and fidelity log

| Claim or value | Verified fact or invented? | Source (URL, doc) | Where it is disclosed in the lesson |
| --- | --- | --- | --- |
| Toy prompt `"The cat sat on the ___"` with 4-word vocabulary (`mat, bed, roof, moon`) and probabilities `(0.50, 0.25, 0.125, 0.125)` | illustrative | Author-invented running example chosen for exact base-2 arithmetic | `#surprise-bits`, `#lab` simulation disclosure |
| Surprise `I(x) = −log₂ p(x)`, halving identity `−log₂(p/2) = −log₂(p) + 1`, Shannon entropy `H(P) = Σ P(x)(−log₂ P(x))`, `0·log₂(0) = 0` | verified | Claude Shannon (1948); Christopher Olah, *Visual Information Theory* (colah.github.io); 3Blue1Brown, *Solving Wordle using information theory* | `#roadmap`, `#surprise-bits`, `#entropy-average` |
| Cross-entropy `H(P, Q) = Σ P(x)(−log₂ Q(x))`, Gibbs' inequality `H(P, Q) ≥ H(P)` with equality iff `Q = P`, extra mismatch `H(P, Q) − H(P)` (KL divergence), `P(x)>0, Q(x)=0 → +∞` | verified | Standard information theory (Gibbs' inequality); Olah, *Visual Information Theory* | `#cross-entropy-mismatch` |
| One-hot target collapse `H(y, Q) = −log₂ Q("mat")`, expectation `E_{X~P}[−log₂ Q(X)] = H(P, Q)`, and bits-to-nats conversion `loss_nats = loss_bits × ln(2) ≈ 0.693 × loss_bits` | verified | PyTorch `nn.CrossEntropyLoss` documentation; standard change-of-base identity | `#next-token-loss` |
| Exact arithmetic: `H(P_skewed) = 1.75 bits`, `H(P_uniform) = 2.00 bits`, `H(P_certain) = 0.00 bits`, `H(P_skewed, Q_uniform) = 2.00 bits` (`+0.25`), `H(P_skewed, Q_moon) = 2.625 bits` (`+0.875`), fair-coin practice `H(P, Q) ≈ 1.21 bits` (`1.207519`), one-hot losses `1.00 / 3.00 / 4.00 bits` | verified | Independently recomputed in Gate 1 plan review (`codex: gpt-6.3-astra`) and verified in `EntropyLab.tsx` | `#surprise-bits`, `#entropy-average`, `#cross-entropy-mismatch`, `#next-token-loss`, `#practice`, `#lab`, `#check` |
| Lab custom-slider 1% floor (`Q_i = 0.01 + 0.96 * w_i / sum(w)`, max 97%) and all-zero fallback (`25%` each) | illustrative | Simplified lab rule to keep custom-slider loss finite while exact presets allow 0% | `#lab` inline notices and simulation disclosure |

No unverified empirical claims or external benchmarks are included.

## 5. Decisions and deviations

- **Practitioner sources surveyed:**
  - **Christopher Olah, *Visual Information Theory* (colah.github.io):** Used the bits/halving intuition, entropy as minimum average surprise of `P`, and cross-entropy as total average surprise when coding `P` with `Q` (plus the extra mismatch gap). Deliberately omitted Huffman tree construction and full KL-divergence algebra proofs as too advanced for beginners.
  - **Grant Sanderson (3Blue1Brown), *Solving Wordle using information theory*:** Used the balanced yes/no question halving mental model for bits and expected surprise for entropy. Deliberately omitted the 243-pattern Wordle search algorithm to keep focus on next-token prediction (`c2-02`).
  - **PyTorch `nn.CrossEntropyLoss` documentation:** Used the one-hot next-token loss collapse `−log₂ Q(true token)` and the bits-vs-nats (`ln 2`) scaling note. Deliberately omitted raw logits, `LogSoftmax`, `ignore_index`, and tensor shape code (belongs in implementation courses, not introductory math).
- **Base-2 bits over natural-log nats:** Chose `log₂` (bits) throughout the worked examples and lab so powers of 2 yield exact mental arithmetic (`1.75`, `2.00`, `2.625` bits), with an explicit note in `#next-token-loss` explaining `ln` (nats) in ML libraries.
- **Exact presets vs 1%-floored sliders:** Exact presets (`Match P` / `Match y`, `Flat guess`, `Favors moon`) bypass the slider floor so learners can observe exact `0.00 bits` cross-entropy on the one-hot target `y`, while dragging any slider activates the 1% floor with deterministic preset-to-slider weight initialization (`[98, 48, 23, 23]`, `[25, 25, 25, 25]`, `[23, 23, 48, 98]`, `[100, 0, 0, 0]`) so there is no sudden jump.
- **Image fallback:** `agy-gemini` generated the first three images cleanly and returned HTTP 429 `RESOURCE_EXHAUSTED` on the fourth (`next-token-loss.webp`), so the fourth image used the `tooling.yaml` fallback (`codex`).

## 6. Verification evidence

### Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npm run format:check` | pass | Prettier check clean across all matched files |
| `npm run typecheck` | pass | `check-curriculum.mjs` + `tsc --noEmit` (strict) |
| `TEST_PORT=3103 npm test` | pass | 9 mockup tests, production build, 777 Playwright tests (incl. 6 new tests in `tests/web/math-07.spec.ts`), and `test:production` |
| `npm run test:production` | pass | Included in `npm test`; `/learn/mathematics-for-ai/math-07` and `/course/chapter-m7` return 404 while published lessons return 200 |
| CI run | see PR description | Final CI status on the PR head SHA is recorded in the PR description |

### Review log

| Gate (plan / content) | Round | Provider and model | Finding | Action or reason rejected |
| --- | --- | --- | --- | --- |
| plan | 1 | `codex: gpt-6.3-astra` | P1.1: Section 4 heading conflated cross-entropy with extra surprise (KL divergence). | Fixed: reworded heading and Olah summary so `H(P, Q)` is total average surprise and `H(P, Q) − H(P)` is extra mismatch. |
| plan | 1 | `codex: gpt-6.3-astra` | P1.2: 1% slider floor prevented `Match P` from reaching `0.00 bits` on one-hot target. | Fixed: exact presets bypass the 1% floor. |
| plan | 1 | `codex: gpt-6.3-astra` | P2.1: Zero-probability rules needed all four cross-entropy cases. | Fixed: documented all cases and skipped `P(x) = 0` terms before multiplying. |
| plan | 1 | `codex: gpt-6.3-astra` | P2.2: One-hot observed target risked confusion with underlying corpus distribution `P`. | Fixed: introduced separate symbol `y = (1, 0, 0, 0)` and expectation connection `E[−log₂ Q(X)] = H(P, Q)`. |
| plan | 1 | `codex: gpt-6.3-astra` | P2.3: Slider normalization, all-zero fallback, preset transitions, and "Confident wrong" naming under uniform `P` were underspecified. | Fixed: specified `Q_i = 0.01 + 0.96 * w_i / sum(w)`, all-zero fallback, synced `Match P`, and renamed preset to `Favors moon`. |
| plan | 1 | `codex: gpt-6.3-astra` | P2.4: Full quiz distractors and 6 quick questions missing from plan. | Fixed: added complete stems, options, correct indices, wrong feedback, and all 6 quick questions. |
| plan | 1 | `codex: gpt-6.3-astra` | P2.5: Yes/no halving analogy overgeneralized to arbitrary questions. | Fixed: qualified to balanced yes/no questions. |
| plan | 1 | `codex: gpt-6.3-astra` | P2.6: Counting distributions criterion broke down when `Q = P`. | Fixed: adopted "what is averaged, and which probabilities score the outcomes". |
| plan | 1 | `codex: gpt-6.3-astra` | P3.1–P3.4: Add `ln(2)` note without logits, M5.1/log₂ refresher, shorter image labels, causal arrows in Image 4. | Fixed: incorporated all four P3 suggestions (keeping required 3-band image template with 2 concise takeaway bullets). |
| plan | 2 | `codex: gpt-6.3-astra` | P2.3 (remaining): Preset-to-Custom slider weight initialization unspecified. | Fixed before coding: added deterministic integer weights `[98, 48, 23, 23]`, `[25, 25, 25, 25]`, `[23, 23, 48, 98]`, `[100, 0, 0, 0]` and disclosed 97% custom cap on one-hot `y`. |
| plan | 2 | `codex: gpt-6.3-astra` | P2.5 (remaining): Balanced questions halve probability mass, not necessarily choice count. | Fixed before coding: updated prose and Image 1 to "halves the remaining probability mass". |
| content | 1 | `agy-gemini: gemini-4-neon-medium` | P2.1: Typo `with H(P, P) = H(P) only when Q matches P`. | Fixed: changed to `with H(P, Q) = H(P) only when Q matches P on every outcome`. |
| content | 1 | `agy-gemini: gemini-4-neon-medium` | P2.2: Lab Step 2 said cross-entropy "stays at 1.75 bits" instead of dropping from 2.00 to 1.75. | Fixed: reworded to "drops from 2.00 bits to 1.75 bits (matching true entropy rather than falling to 0)". |
| content | 1 | `agy-gemini: gemini-4-neon-medium` | P2.3: Dragging `"mat"` down after `Match y` (`[100, 0, 0, 0]`) stayed at 97% until 0. | Fixed: displayed raw weight `w` alongside `Q` and added an inline notice when only one weight is nonzero. |
| content | 1 | `agy-gemini: gemini-4-neon-medium` | P2.4: Sliders lacked `aria-valuetext`, and `role="status"` fired on every drag tick. | Fixed: added `aria-valuetext` and restricted live announcements to discrete actions (preset clicks, reset, slider commit). |
| content | 1 | `agy-gemini: gemini-4-neon-medium` | P2.5: Per-token breakdown bars lacked a legend distinguishing `P`/`y` from `Q`. | Fixed: added compact legend `Top bar: P(x) · Bottom bar: Q(x)` above the breakdown table. |
| content | 1 | `agy-gemini: gemini-4-neon-medium` | P3.1–P3.5: Expectation wording, non-overloaded `−log₂(p/2)`, split dense paragraph, singular `1.00 bit`, unused `.nowrapCell`, slider test assertions. | Fixed all five P3 items and expanded `tests/web/math-07.spec.ts`. |
| content | 2 | `agy-gemini: gemini-4-neon-medium` | **CLEAN (0 P0–P2).** One non-blocking P3: guard `commitSliderAnnouncement` when `modelMode !== "custom"` so tabbing past a slider in `Match y` mode does not announce the 1%-floored value. | Fixed: added `if (modelMode !== "custom") return;` guard and re-ran full `format:check`, `typecheck`, and `TEST_PORT=3103 npm test`. |

Tooling (from `references/tooling.yaml`): reviewers tried in order and why any earlier provider was skipped: Gate 1 used `codex: gpt-6.3-astra` (first in order); for Gate 2, `codex` returned a usage-limit error (`You've hit your usage limit`), so Gate 2 used the next provider in order, `agy-gemini: gemini-4-neon-medium`. Image provider and model: `agy-gemini` (`agy generate_image (default model)`) for `surprise-bits.webp`, `entropy-spread.webp`, and `cross-entropy-penalty.webp`; `agy-gemini` returned HTTP 429 `RESOURCE_EXHAUSTED` on the fourth image, so `next-token-loss.webp` used the `tooling.yaml` fallback `codex`.

Gate checklist: [x] reviewer and image providers follow the `tooling.yaml` order (skips explained above) [x] plan review handled [x] checks pass [x] content review done [x] every plan and content round logged (the final review is recorded in the PR description, not in this report)

Stopped after: clean round (Gate 2 Round 2 returned 0 P0–P2 findings).

Round count: 2 content review rounds; clean round reached on Round 2.

Stacking: not stacked (branched directly from `origin/main`).

### Rendered checks (mark each cell: pass, fail, or not tested)

| Viewport | Light | Dark |
| --- | --- | --- |
| 390 | pass | pass |
| 768 | pass | pass |
| 1440 | pass | pass |

Screenshots saved at: scratch folder during authoring (inspected at 390px light and dark for tables and lab layout; not committed to the repo).

### Behaviour checklist

- [x] Sections render in the same order as `meta.json`
- [x] No horizontal overflow; text readable; contrast acceptable in both themes
- [x] Active interactive controls maintain high contrast on hover without falling back to light panel backgrounds (WCAG AA > 4.5:1 asserted in Playwright)
- [x] Conceptual diagrams (4 WebP images) load, have descriptive alt text (>40 chars), and are verified in Playwright tests
- [x] Interaction responds meaningfully, including reset
- [x] Wrong answer shows its specific feedback; retry works; correct answer is not always in the same position (`1` in `#practice`, `2` in `#check`)
- [x] Keyboard operation and visible focus throughout
- [x] Expanded workspace (if any): not applicable (inline lab, no modal/expanded workspace)
- [x] Theme switch does not reset lab or quiz state
- [x] Internal links use `next/link`
- [x] Production route matches `webStatus`: draft returns 404, published returns 200

## 7. Not tested / limitations

- Manual screen-reader pass: not done (automated ARIA attributes, `aria-valuetext`, `aria-describedby`, and restrained `role="status"` announcements were verified in code and Playwright).
- Real-device or other-browser checks: not done (verified in Playwright Chromium at 390, 768, and 1440px in light and dark modes).
- Known limitations of the simulation or content: Uses an illustrative 4-word toy vocabulary and base-2 logarithms (bits) rather than natural-log nats or real LLM vocabularies; custom slider mode enforces a 1% probability floor (max 97%), whereas exact presets allow 0%.

## 8. Publication readiness

- **Current status and route:** `draft`. `/learn/mathematics-for-ai/math-07` returns 404 in production builds and is not live.
- **Production navigation (separate from the lesson route):** `/`, `/studio`, `/course/chapter-1` through `/course/chapter-12`, and `/course/chapter-p1` return 200 in production, while `/course/chapter-m7` (and `chapter-m1`–`m6`) return 404 while all `mathematics-for-ai` lessons remain drafts. Publishing `math-07` would also make `/course/chapter-m7` live via `prepare-routes.mjs`.
- **Needed before publishing or linking:** Human review of the draft PR and an explicit decision to change `webStatus` to `published`.
- **Publish step (human decision):** A PR changing `webStatus` to `published` in `meta.json`, with `test:production` passing. Navigation changes are a separate decision.

## 9. Reviewer handoff

- **Look at first:** `src/lessons/mathematics-for-ai/math-07/EntropyLab.tsx` (zero-probability guards, exact presets vs 1%-floored sliders, restrained live region) and `src/lessons/mathematics-for-ai/math-07/Lesson.tsx` (criterion consistency and four WebP diagrams).
- **Questions for the owner:** None; ready for draft PR review.
