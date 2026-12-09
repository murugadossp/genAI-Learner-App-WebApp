# Lesson report: math-02 Matrices and transformations

## 1. Summary

- **Module / lesson ID:** `mathematics-for-ai` / `math-02`
- **Branch and PR:** see PR description
- **Head commit:** see PR description
- **webStatus (read from `meta.json` at the reviewed commit):** `draft`
- **Status changed by this work:** no (new lesson created as `draft`)
- **Date and author:** 2026-12-09, Antigravity agent

## 2. Curriculum alignment

- **Learner outcome:** Explain what a matrix is, compute a matrix–vector product, describe how a matrix transforms a vector geometrically (scaling, rotating, shearing, or squashing space while keeping the origin fixed), and connect matrix multiplication to how a dense neural network layer computes weighted sums (`Wx`).
- **Misconception addressed:** Treating a matrix as a passive table of stored numbers (or multiplying entry-by-entry without summing each row) rather than an active transformation rule whose rows combine input vector components into new outputs and whose columns must match the input vector length.
- **Prerequisites and adjacent lessons:** Prerequisite `M1.1` (`math-01`, Vectors and similarity); next `M3.1` (`math-03`, Functions and graphs); pairs with `6.1` (`c6-01`, Neurons, weights and biases).
- **Out of scope (deliberately left to other lessons):** Non-linear activation functions and graphs (`math-03`), bias terms and full neuron computation (`c6-01`, mentioned only as a common next step after `Wx`), derivatives and gradients (`math-04`), determinants, eigenvalues, matrix inversion, SVD, and general matrix–matrix multiplication derivations.

## 3. What was built

- **Files added or changed:**
  - `src/lessons/mathematics-for-ai/math-02/meta.json`
  - `src/lessons/mathematics-for-ai/math-02/Lesson.tsx`
  - `src/lessons/mathematics-for-ai/math-02/MatrixLab.tsx`
  - `src/lessons/mathematics-for-ai/math-02/lesson.module.css`
  - `src/lessons/mathematics-for-ai/math-02/matrix-multiply.webp`
  - `src/lessons/mathematics-for-ai/math-02/linear-transform.webp`
  - `src/lessons/mathematics-for-ai/math-02/ai-weight-matrix.webp`
  - `tests/web/math-02.spec.ts`
  - `docs/lesson-reports/mathematics-for-ai/math-02.md`
- **Content added after user feedback (if any):** none (initial draft)
- **Interaction:** `MatrixLab` ("Matrix Transformation Studio") lets learners pick among four 2 × 2 presets (Scale ×2 on x, Rotate 90°, Shear, Squash to x-axis) or step individual matrix entries (−3 to 3) and input vector coordinates (−2 to 2), immediately updating a 2D SVG coordinate grid (original unit square, transformed unit square, dashed input vector `v`, solid output vector `M × v` with direction-preserving boundary ray clipping) and a live row-by-vector arithmetic breakdown, with Reset.
- **Knowledge check:**
  - Quick check 1 (`#multiply`): 4 × 3 matrix times a 3-number vector → output length. Correct position: index `1` (`"4 numbers, one from each row of the matrix."`). Wrong feedback explains column/row roles (option 0) and summing per row rather than 4×3=12 entries (option 2).
  - Quick check 2 (`#transform`): Property every linear transformation must follow (including Squash). Correct position: index `0` (`"The origin (0, 0) stays fixed, and doubling any input vector doubles its output."`). Wrong feedback explains why adding `[2, 0]` moves the origin (option 1) and why scaling/squashing change distance from the origin while remaining linear (option 2).
  - Final check (`#check`): `W × [1, 2, 4]` for `2 × 3` weight matrix `W` with Row 1 `[2, 0, -1]` and Row 2 `[1, 3, 0]`. Correct position: index `2` (`"[-2, 7]"`). Wrong feedback: option 0 (`[2, 0, -4]`) catches entry-by-entry multiplication without summing; option 1 (`[6, 7]`) catches the negative sign error in Row 1; option 3 (`[7, -2]`) catches swapping Row 1 and Row 2 outputs.
- **Shared code touched:** none. `Lesson.tsx` uses the existing `LessonFrame` (passing `chapter={{ label: "Matrices and transformations", href: "/course/chapter-m2" }}`) and shared `Check` component. Existing lessons and routes render unchanged (verified by full `npm test` suite: 9 mockup tests + 758 Playwright tests + `test:production`).

## 4. Truth and fidelity log

| Claim or value                                                                         | Verified fact or invented? | Source (URL, doc)                                                                          | Where it is disclosed in the lesson |
| -------------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------- |
| Matrix shape (`rows × columns`), matrix–vector dot-product rule, and inner-shape match | verified                   | Gilbert Strang, *Introduction to Linear Algebra*; Goodfellow et al., *Deep Learning* Ch. 2 | `#overview`, `#multiply`            |
| Linear transformation preserves scaling and addition; origin `(0, 0)` fixed            | verified                   | 3Blue1Brown, *Essence of Linear Algebra* Ch. 3; standard linear algebra                    | `#transform`                        |
| Dense neural layer computes `W × x` weighted sums before bias and activation           | verified                   | Goodfellow, Bengio, Courville, *Deep Learning* Ch. 2 & Ch. 6                               | `#ai-layers`                        |
| Cafe ingredient table (`[[2, 2], [8, 2]] × [3, 1] = [8, 26]`)                          | illustrative               | Authored for this lesson                                                                   | `#overview` (labelled illustrative) |
| Worked multiplication `W = [[2, 3], [1, -1]] × [2, 1] = [7, 1]`                        | illustrative               | Authored for this lesson (exact arithmetic)                                                | `#multiply` (labelled illustrative) |
| Shape contrast `M = [[1, 0, 2], [0, 1, -1]] × [2, 1, 3] = [8, -2]`                     | illustrative               | Authored for this lesson (exact arithmetic)                                                | `#multiply`                         |
| 2D lab integer presets & steppers (−3..3, −2..2)                                       | illustrative               | Authored for this lesson (exact 2D linear algebra)                                         | `#lab` (toy disclosure below lab)   |

No unverified claims remain for subject-matter review.

## 5. Decisions and deviations

- **Practitioner sources surveyed:**
  - **3Blue1Brown (Grant Sanderson), *Essence of Linear Algebra*, Ch. 3:** Took the geometric view of a matrix moving the whole 2D grid while fixing the origin, and reading 2 × 2 columns as where `[1, 0]` and `[0, 1]` land. Deliberately omitted formal `i-hat`/`j-hat` notation and 3D determinants to keep the lesson beginner-friendly.
  - **Gilbert Strang, *Introduction to Linear Algebra* (MIT 18.06):** Took the dual row-by-vector dot product and column-destination intuition. Deliberately omitted column spaces, null spaces, and Gaussian elimination as out of scope.
  - **Goodfellow, Bengio, Courville, *Deep Learning*, Ch. 2:** Took the dense-layer weight matrix `W × x` connection and explicit boundary to bias and non-linear activations. Deliberately omitted eigendecomposition, SVD, norms, and matrix calculus as out of scope.
- **Decision — asymmetric worked matrix `[[2, 3], [1, -1]]` on `[2, 1]`:** Chosen over a symmetric matrix so transposing `W` (`[5, 5]`), swapping columns (`[8, -1]`), and summing rows without `x` (`[5, 0]`) all yield distinct wrong answers from `[7, 1]`.
- **Decision — uniform ray scaling for out-of-bounds lab vectors and ±6 grid bounds:** Using a `±6` preview grid guarantees the transformed unit square (`(a + b, c + d)` for entries in `[-3, 3]`) never clips for any matrix setting. For larger output vectors `M × v`, the SVG scales the drawn arrow uniformly along its ray to meet the `±6` grid border while displaying exact coordinates and the transformed unit-square shape/corners in both the SVG `aria-label` and the live calculation panel.
- **Departure from template:** None.

## 6. Verification evidence

### Commands

| Command                   | Result | Notes                                                                               |
| ------------------------- | ------ | ----------------------------------------------------------------------------------- |
| `npm run format:check`    | pass   | All matched files use Prettier code style                                           |
| `npm run typecheck`       | pass   | `check-curriculum` + `tsc --noEmit` clean                                           |
| `npm test`                | pass   | `TEST_PORT=3102`: 9 mockup tests, 131 static pages built, 758 Playwright tests pass |
| `npm run test:production` | pass   | Included in `npm test`: `/learn/mathematics-for-ai/math-02` and `/course/chapter-m2` return 404; published routes return 200 |
| CI run                    | —      | Recorded in PR description after push                                               |

### Review log

| Gate (plan / content) | Round | Provider and model    | Finding                                                                                                                                              | Action or reason rejected                                                                                                                  |
| --------------------- | ----- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| plan                  | 1     | `codex: gpt-6.2-sol`  | P2: Geometric definition of linear transformation conflicted with Squash preset (parallel lines can coincide / collapse to a point)                  | Fixed: defined linearity via preserving vector scaling & addition; updated visual consequences and Quick Check 2 so Squash is covered      |
| plan                  | 1     | `codex: gpt-6.2-sol`  | P2: Worked example mislabeled `[5, 5]` and `[5, 0]` wrong-answer causes                                                                              | Fixed: accurately labeled transpose (`[5, 5]`), column swap (`[8, -1]`), and row-sum ignoring `x` (`[5, 0]`)                               |
| plan                  | 1     | `codex: gpt-6.2-sol`  | P2: Two final-check distractors (`[2, 6, -4]` and `[4, 7]`) did not match their feedback descriptions                                                | Fixed: replaced with `[2, 0, -4]` (entry-by-entry Row 1 without summing) and `[6, 7]` (`2 + 4` sign error)                                 |
| plan                  | 1     | `codex: gpt-6.2-sol`  | P3: AI section overgeneralized from a dense layer                                                                                                    | Fixed: scoped explicitly to dense (fully connected) layers and hedged bias/activation as common next steps                                 |
| plan                  | 2     | `codex: gpt-6.2-sol`  | Clean (no P2+ findings)                                                                                                                              | Verified all 4 Round 1 fixes; proceeded to build                                                                                           |
| content               | 1     | `codex: gpt-6.2-sol`  | P2: Lab output vector clamped `x` and `y` independently, bending arrow direction past `±5`                                                           | Fixed: switched to uniform ray scaling (`MAX_GRID / Math.max(\|outX\|, \|outY\|)`) in `MatrixLab.tsx`                                      |
| content               | 1     | `codex: gpt-6.2-sol`  | P2: Dense-layer intro implied `W` holds every learned parameter; diagram scores needed weighted-sum framing before bias/activation                   | Fixed: changed to "learned weights", clarified scores as weighted sums before bias/activation, and noted bias is also learned              |
| content               | 1     | `codex: gpt-6.2-sol`  | P3: "Any matrix" giving `[0, 0]` contradicted shape rule; Shear description only covered positive `y`                                                | Fixed: scoped to `2 × 2` matrices and described `y > 0`, `y < 0`, and `y = 0`                                                              |
| content               | 1     | `codex: gpt-6.2-sol`  | P3: Needed definitions for "unit square", "fully connected", "input feature", and unambiguous "distance from the origin" in Quick Check 2            | Fixed: added inline definitions before first use and updated Quick Check 2 distractor wording                                              |
| content               | 1     | `codex: gpt-6.2-sol`  | P3: Lab disclosure overgeneralized real weight matrices                                                                                              | Fixed: narrowed to "unlike production neural network layers whose matrix sizes and numeric precisions vary"                                |
| content               | 2     | `codex: gpt-6.2-sol`  | Clean (no P2+ findings)                                                                                                                              | Verified all Round 1 fixes; also verified shortened 390px cafe table headers visually in rendered screenshot                               |

Tooling (from `references/tooling.yaml`): reviewers tried in order — `codex` (`gpt-6.2-sol`) was available and used for all plan and content rounds (no skips). Image provider and model: `agy generate_image (default model)` (first in `tooling.yaml` order, no skips), converted to 1200×800 WebP with `skills/write-web-lesson/scripts/to_webp.py`.

Gate checklist: [x] reviewer and image providers follow the `tooling.yaml` order (skips explained above) [x] plan review handled [x] checks pass [x] content review done [x] every plan and content round logged (the final review is recorded in the PR description, not in this report)

Stopped after: clean round (Gate 2 Round 2 returned no P2+ findings).

Round count: 2 plan review rounds (clean on round 2); 2 content review rounds (clean on round 2).

Stacking: not stacked (branched directly from `origin/main`).

### Rendered checks (mark each cell: pass, fail, or not tested)

| Viewport | Light | Dark |
| -------- | ----- | ---- |
| 390      | pass  | pass |
| 768      | pass  | pass |
| 1440     | pass  | pass |

Screenshots saved at: scratch folder during verification (not committed to repo).

### Behaviour checklist

- [x] Sections render in the same order as `meta.json`
- [x] No horizontal overflow; text readable; contrast acceptable in both themes
- [x] Active interactive controls maintain high contrast on hover without falling back to light panel backgrounds
- [x] Conceptual diagrams (if any) load, have descriptive alt text (>40 chars), and are verified in Playwright tests
- [x] Interaction responds meaningfully, including reset
- [x] Wrong answer shows its specific feedback; retry works; correct answer is not always in the same position as other lessons
- [x] Keyboard operation and visible focus throughout
- [x] Expanded workspace (if any): not applicable (lab is inline)
- [x] Theme switch does not reset lab or quiz state
- [x] Internal links use `next/link`
- [x] Production route matches `webStatus`: draft returns 404, published returns 200

## 7. Not tested / limitations

- Manual screen-reader pass: not done (ARIA `role="status"` / `aria-describedby` on quizzes, `aria-live="polite"` on the lab calculation panel, `aria-pressed` on preset buttons, and dynamic SVG `aria-label` text were verified via Playwright; local container overflow was inspected in 390/768/1440px screenshots in addition to Playwright's page-level overflow check).
- Real-device or other-browser checks: not done (verified in headless Chromium via Playwright at 390, 768, and 1440px).
- Known limitations of the simulation or content: `MatrixLab` is intentionally restricted to 2 × 2 integer matrices (−3 to 3) and 2D integer vectors (−2 to 2) on a ±6 preview grid (keeping the entire transformed unit square in view for every matrix setting, with uniform ray clipping for larger output vectors) so learners can verify every calculation by hand.

## 8. Publication readiness

- **Current status and route:** `draft`. `/learn/mathematics-for-ai/math-02` and `/course/chapter-m2` return 404 in production builds (`APP_ENV=production`).
- **Production navigation (separate from the lesson route):** `/`, `/studio`, and published chapter course pages return 200 in production, while `/course/chapter-m2` returns 404 until at least one lesson in Chapter M2 is published.
- **Needed before publishing or linking:** Human review of the draft PR, optional manual screen-reader pass, and a separate publish decision.
- **Publish step (human decision):** A PR changing `webStatus` to `published` in `src/lessons/mathematics-for-ai/math-02/meta.json` with `npm run test:production` passing.

## 9. Reviewer handoff

- **Look at first:** `src/lessons/mathematics-for-ai/math-02/Lesson.tsx`, `src/lessons/mathematics-for-ai/math-02/MatrixLab.tsx`, and the three WebP diagrams (`matrix-multiply.webp`, `linear-transform.webp`, `ai-weight-matrix.webp`).
- **Questions for the owner:** None — ready for draft review.
