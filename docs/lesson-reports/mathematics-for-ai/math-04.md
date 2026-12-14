# Lesson report: math-04 Derivatives and gradients

## 1. Summary

- **Module / lesson ID:** `mathematics-for-ai` / `math-04` (Chapter M4, Lesson M4.1)
- **Branch and PR:** see PR description
- **Head commit:** see PR description
- **webStatus (read from `meta.json` at the reviewed commit):** `draft`
- **Status changed by this work:** no (new lesson created as `draft`; publishing requires an explicit human decision)
- **Date and author:** 2026-12-14, Antigravity agent

## 2. Curriculum alignment

- **Learner outcome:** Explain what a derivative, a partial derivative, and a gradient vector measure; compute them on a simple quadratic error function; and explain why a small plain gradient-descent update at a point with a nonzero gradient moves in the opposite direction of the gradient (the negative gradient).
- **Misconception addressed:** (1) Confusing a function's value (error height) with its derivative (local slope), e.g., thinking zero slope means zero error or guarantees a global minimum; (2) thinking the gradient vector points downhill rather than steepest uphill; (3) confusing a partial derivative (varying one input while holding others fixed) with changing all inputs at once.
- **Prerequisites and adjacent lessons:** Needs `M1.1` (`math-01`: Vectors and similarity) and `M3.1` (`math-03`: Functions and graphs). Pairs with `6.3` (`c6-03`: Gradient descent: improving predictions) and leads into `M8.1` (`math-08`: Optimisation and regularisation).
- **Out of scope (deliberately left to other lessons):** Formal epsilon-delta limits, general differentiation rule tables (product/quotient/trig), Jacobians and Hessians, chain rule and backpropagation (`6.4` / `c6-04`), step-size / learning-rate tuning and schedules (`6.3` / `c6-03`, `6.5` / `c6-05`), and regularisation or advanced optimisers (`M8.1` / `math-08`).

## 3. What was built

- **Files added or changed:**
  - `src/lessons/mathematics-for-ai/math-04/meta.json`
  - `src/lessons/mathematics-for-ai/math-04/Lesson.tsx`
  - `src/lessons/mathematics-for-ai/math-04/GradientLab.tsx`
  - `src/lessons/mathematics-for-ai/math-04/lesson.module.css`
  - `src/lessons/mathematics-for-ai/math-04/images/derivative-slope.webp` (1200×800, 43 KB)
  - `src/lessons/mathematics-for-ai/math-04/images/partial-derivatives.webp` (1200×800, 47 KB)
  - `src/lessons/mathematics-for-ai/math-04/images/gradient-direction.webp` (1200×800, 50 KB)
  - `tests/web/math-04.spec.ts`
  - `docs/lesson-reports/mathematics-for-ai/math-04.md`
- **Content added after user feedback (if any):** none (initial draft authoring).
- **Interaction:** `GradientLab` ("Slope and Gradient Lab") plots a 2D contour map of the toy error bowl `E(w, b) = (w - 3)^2 + (b - 2)^2 + 1` with sliders for `w ∈ [0, 6]` and `b ∈ [0, 5]` (`step 0.01`, full internal coordinate precision), three preset points (`(1, 3) Worked example`, `(4, 1) Practice point`, `(3, 2) Flat minimum`), `Take 1 downhill step (−0.1 · ∇E)`, `Take 1 uphill step (+0.1 · ∇E)`, and `Reset`. Learners see live updates to `E(w, b)`, `||∇E||`, `∂E/∂w`, `∂E/∂b`, `∇E(w, b)`, the step trail, and boundary clamping at `[0, 6] × [0, 5]`.
- **Knowledge check:** Three local `Check` instances with varied correct answer positions:
  1. `#derivative` quick check (correct index `1`): value vs slope at `w = 3` (`E(3) = 1`, `E'(3) = 0`). Option 0 explains confusing slope with error value; option 2 explains that moving away from the flat bottom raises error.
  2. `#practice` (correct index `0`): picking `-∇E(4, 1) = [-2, +2]` given `∂E/∂w = +2`, `∂E/∂b = -2`. Option 1 explains `[+2, -2]` is `+∇E` (uphill); option 2 explains flipping `-2` gives `+2`; option 3 explains the two partial derivatives act on separate settings and do not cancel to `[0, 0]`.
  3. `#check` final check (correct index `2`): on a separate hypothetical smooth error surface with `E = 4.5` and `∇E = [0, 0]`, the slope is zero at that point so a plain gradient-descent step makes no change even though `E = 4.5`. Option 0 explains height vs slope; option 1 explains zero gradient can be a local min, local max, or saddle point; option 3 explains `4.5` is a scalar height, not a direction or step size.
- **Shared code touched:** none. `LessonFrame`, `Check`, and `src/studio/*` were not modified; existing lessons render and pass unchanged (`777 passed` in CI on updated `main`).

## 4. Truth and fidelity log

| Claim or value | Verified fact or invented? | Source (URL, doc) | Where it is disclosed in the lesson |
| --- | --- | --- | --- |
| `E(w) = (w - 3)^2 + 1`, `E'(w) = 2(w - 3)`, difference quotient `2(w - 3) + h` | Invented toy function; exact elementary calculus identity | Elementary calculus; Deisenroth et al., *Mathematics for Machine Learning* Ch. 5 | `#derivative` callout ("invented toy model") |
| `E(1) = 5, E'(1) = -4`; `(E(1.01) - E(1))/0.01 = -3.99`; `E(3) = 1, E'(3) = 0`; `E(5) = 5, E'(5) = +4` | Exact arithmetic on the toy function | Direct computation | `#derivative` callout & table |
| `E(w, b) = (w - 3)^2 + (b - 2)^2 + 1`, `∂E/∂w = 2(w - 3)`, `∂E/∂b = 2(b - 2)`, `∇E(1, 3) = [-4, +2]`, `||∇E|| ≈ 4.47` | Invented toy bowl; exact partial derivatives and Euclidean norm | Direct computation; Deisenroth et al. Ch. 5; Khan Academy Multivariable Calculus | `#partial` & `#gradient` callouts, `#lab` disclosure |
| Step `0.1` at `(1, 3)`: `+0.1·∇E` → `(0.6, 3.2)`, `E = 8.20`; `-0.1·∇E` → `(1.4, 2.8)`, `E = 4.20` | Exact arithmetic on the toy bowl with fixed step multiplier `0.1` | Direct computation | `#gradient` callout & caption ("schematic arrows, not drawn to scale"), `#lab` disclosure |
| Where `∇E ≠ 0`, `+∇E` is local steepest ascent (fastest increase per unit movement) and a sufficiently small step along `-∇E` lowers a smooth error | Verified mathematical fact | Deisenroth et al. Ch. 5; Khan Academy Multivariable Calculus; 3Blue1Brown | `#gradient`, `#takeaway` |
| `∇E = [0, 0]` can occur at a local minimum, local maximum, or saddle point (zero slope in all directions at that point, with higher and lower nearby points) | Verified mathematical fact | Standard multivariable calculus (Deisenroth et al. Ch. 5) | `#gradient` ("Real-world limit"), `#check` |
| Oven temperature, shower taps, bread crust brownness, foggy hillside compass, room floor temperature gradient | Illustrative everyday analogies | Original lesson examples | `#derivative`, `#partial`, `#gradient` |

No unverified claims remain.

## 5. Decisions and deviations

- **Practitioner sources surveyed:**
  - *Mathematics for Machine Learning* (Deisenroth, Faisal, Ong — Ch. 5 Vector Calculus): took the univariate derivative → partial derivative → gradient vector → steepest ascent / negative gradient progression; deliberately omitted Jacobians, matrix derivatives, Hessians, and full automatic-differentiation proofs as too advanced for this beginner lesson.
  - *3Blue1Brown* (*Essence of Calculus* & *Deep Learning*): took local-linearity intuition, the foggy hillside compass analogy (qualified for nonzero gradient), and distinguishing a 2D bowl from high-dimensional parameter spaces; deliberately omitted multi-layer backpropagation equations (left to `6.4`).
  - *Khan Academy* (Multivariable Calculus — Partial Derivatives & Gradient Vector): took axis-aligned slicing for partial derivatives and packaging them into the gradient vector; deliberately omitted the formal directional-derivative `∇f · u = ||∇f|| cos(θ)` proof to keep beginner cognitive load manageable.
- **Nonzero minimum (`+ 1`):** Added `+ 1` to `E(w)` and `E(w, b)` so the minimum sits at `E = 1` instead of `0`, directly reinforcing that zero slope (`E'(3) = 0`, `∇E(3, 2) = [0, 0]`) does not mean zero error.
- **Slider increment (`0.01`) vs plan (`0.2`):** Switched lab sliders from `0.2` to `0.01` and preserved full floating-point coordinate precision in state so repeated downhill steps (e.g., `(1.72, 2.64)` or near-minimum `(3.01, 2)`) never snap off-grid or stall prematurely. Disclosed in `#lab`.
- **Precision disclosure:** Updated `#lab` disclosure to state that readouts round to two decimal places while tiny nonzero partial derivatives (`0 < |n| < 0.005`) show four decimal places so they remain distinguishable from `0.00`.

## 6. Verification evidence

### Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npm run format:check` | pass | All matched files pass Prettier check |
| `npm run typecheck` | pass | `check-curriculum.mjs` + `tsc --noEmit` clean |
| `TEST_PORT=3102 npm test` | pass | `test:mockup`: 9/9 passed; `build`: 137/137 routes on updated `main`; `test:web`: 777 passed in CI (including 6 new tests in `tests/web/math-04.spec.ts`, re-verified locally after Gate 3 fixes); `test:production`: passed |
| `npm run test:production` | pass | Included in `npm test`: `/learn/mathematics-for-ai/math-04` returns 404 and `/course/chapter-m4` returns 404 (draft); all published lessons return 200 |
| CI run | see PR description | Recorded in the PR description after push |

### Review log

| Gate (plan / content) | Round | Provider and model | Finding | Action or reason rejected |
| --- | --- | --- | --- | --- |
| plan | 1 | `codex` (default CLI model) | P2: Final quiz `E=4.5, ∇E=[0,0]` impossible on toy bowl; clarify separate surface and zero slope at that point. | Fixed: framed final quiz on a separate hypothetical smooth error surface; clarified zero slope at that point and min/max/saddle ambiguity. |
| plan | 1 | `codex` (default CLI model) | P2: Qualify steepest descent as local at nonzero gradient with sufficiently small step (overshoot possible). | Fixed: qualified in prose and Image 3. |
| plan | 1 | `codex` (default CLI model) | P3: Pair scaled step arrows (`±0.1·∇E`) separately from `∇E`; avoid ambiguous "nudging up/down" in Image 1; add full quiz choice sets and lab clamping; add difference-quotient bridge `2(w-3)+h`; say "large AI models". | Fixed: all three P3 items incorporated in Rev 2 plan. |
| plan | 2 | `codex` (default CLI model) | Clean (0 P2+). Two P3 notes: carry nonzero-gradient condition into Image 3 takeaway; handle off-grid coordinates in lab sliders. | Fixed: Image 3 uses `"When ∇E ≠ 0, small -∇E steps lower error"`; lab sliders use `step=0.01` with exact internal float coordinates. |
| content | 1 | `codex` (default CLI model) | P2: Near-minimum rounding in `GradientLab` could stall a nonzero gradient; P2: nonzero-gradient condition missing in headings/analogy/roadmap/takeaway; P2: bread example equated finite `10 °C` step with partial derivative; P2: room temp example turned local gradient into destination; P2: saddle point wording; P2: define tangent line, contour map, and `b` before first use; P3: clamped edge status wording, schematic arrow note, `w=3` table row + 390px table width. | Fixed: all 6 P2s and 3 P3s addressed in `Lesson.tsx`, `GradientLab.tsx`, `meta.json`, `lesson.module.css`, and `tests/web/math-04.spec.ts`. |
| content | 2 | `codex` (default CLI model) | P2: `mag < 0.005` in `GradientLab` still treated `(3.01, 2)` after 7 downhill steps as flat `[0, 0]`; P3: tangent line "just touches at one point" phrasing. | Fixed: tightened `isFlat` to `< 1e-12`, preset match to `< 1e-9`, formatted tiny nonzero partials to 4 decimals, added `(3.01, 2)` 8-step regression test, and refined tangent-line wording. |
| content | 3 | `codex` (default CLI model) | Clean (0 P2+). One non-blocking P3 note about disclosure mentioning 2 decimal places while tiny partials show 4. | Closed Gate 2 after clean Round 3. |

Tooling (from `references/tooling.yaml`): reviewers tried in order — `codex` (default CLI model) was available first and used for all plan and content rounds (no provider skipped). Image provider and model: `agy-gemini: agy generate_image (default model)` (first in `image_generation.order`).

Gate checklist: [x] reviewer and image providers follow the `tooling.yaml` order (skips explained above) [x] plan review handled [x] checks pass [x] content review done [x] every plan and content round logged (the final review is recorded in the PR description, not in this report)

Stopped after: clean round (Gate 2 Round 3, 0 P2+ findings).

Round count: 3 content review rounds; clean round reached on Round 3.

Stacking: not stacked (branched directly from `origin/main`).

### Rendered checks (mark each cell: pass, fail, or not tested)

| Viewport | Light | Dark |
| --- | --- | --- |
| 390 | pass | pass |
| 768 | pass | pass |
| 1440 | pass | pass |

Screenshots saved at: scratch folder only during verification (not committed to the repo).

### Behaviour checklist

- [x] Sections render in the same order as `meta.json`
- [x] No horizontal overflow; text readable; contrast acceptable in both themes
- [x] Active interactive controls maintain high contrast on hover without falling back to light panel backgrounds (verified via WCAG contrast ratio `>= 4.5` in Playwright)
- [x] Conceptual diagrams (3 WebP infographics) load, have descriptive alt text (>40 chars), and are verified in Playwright tests
- [x] Interaction responds meaningfully, including reset, sliders, near-minimum precision, and `[0, 6] × [0, 5]` boundary clamping
- [x] Wrong answer shows its specific feedback; retry works; correct answer positions vary (`1`, `0`, `2`)
- [x] Keyboard operation and visible focus throughout
- [x] Expanded workspace (if any): not applicable (inline responsive lab)
- [x] Theme switch does not reset lab or quiz state
- [x] Internal links use `next/link`
- [x] Production route matches `webStatus`: draft returns 404, published returns 200

## 7. Not tested / limitations

- Manual screen-reader pass: not done (automated Playwright role, label, `aria-describedby`, `aria-pressed`, and `role="status"` live-region checks passed).
- Real-device or other-browser checks: not done (verified in headless Chromium via Playwright at 390, 768, and 1440px).
- Known limitations of the simulation or content: `GradientLab` models a single smooth quadratic bowl `E(w, b) = (w - 3)^2 + (b - 2)^2 + 1` with fixed step multiplier `0.1` and clamped display bounds `[0, 6] × [0, 5]`; it does not simulate non-convex saddle points, local minima, or adaptive learning rates.

## 8. Publication readiness

- **Current status and route:** `draft`. Neither `/learn/mathematics-for-ai/math-04` nor `/course/chapter-m4` is live in production (both return 404 under `APP_ENV=production`).
- **Production navigation (separate from the lesson route):** In production (`APP_ENV=production`), `/` and `/studio` return 200 and `/course` redirects (`308`), while `/course/chapter-m4` returns 404 until at least one Chapter M4 lesson is published.
- **Needed before publishing or linking:** Human content/owner sign-off and optional manual screen-reader pass.
- **Publish step (human decision):** A PR changing `webStatus` to `published` in `src/lessons/mathematics-for-ai/math-04/meta.json` with `npm run test:production` passing (which will also make `/course/chapter-m4` return 200).

## 9. Reviewer handoff

- **Look at first:** `src/lessons/mathematics-for-ai/math-04/Lesson.tsx`, `src/lessons/mathematics-for-ai/math-04/GradientLab.tsx`, and the three WebP diagrams in `src/lessons/mathematics-for-ai/math-04/images/`.
- **Questions for the owner:** None blocking; confirm whether you would like any additional worked examples or to publish `math-04` alongside the rest of the `mathematics-for-ai` chapter lessons.
