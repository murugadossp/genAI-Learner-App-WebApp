# Lesson report: math-03 Functions and graphs

## 1. Summary

- **Module / lesson ID:** `mathematics-for-ai` / `math-03` (`M3.1`)
- **Branch and PR:** see PR description
- **Head commit:** see PR description
- **webStatus (read from `meta.json` at the reviewed commit):** `draft`
- **Status changed by this work:** no (new lesson starts as `draft`)
- **Date and author:** 2026-12-09, Antigravity agent

## 2. Curriculum alignment

- **Learner outcome:** Read a function `f(x)` as an input-to-output rule, read `(x, y)` points on a graph (and apply the vertical line test), explain how slope (`w`) and intercept (`b`) shape a straight line `f(x) = w·x + b`, and distinguish linear functions (fitting on one straight line) from nonlinear functions (such as ReLU `max(0, x)` and `x²`) used by AI models.
- **Misconception addressed:** Treating a graph as a decorative shape rather than a collection of `(input, output)` pairs; confusing slope (rise per `+1` step in `x`) with intercept (output at `x = 0`); assuming straight lines can bend on their own.
- **Prerequisites and adjacent lessons:** Prerequisites: none (`needs: []`). Pairs with `c6-01` (Neurons, weights and biases). Prepares for `math-04` (`M4.1`, Derivatives and gradients) and `math-07` (`M7.1`, Information, entropy and cross-entropy).
- **Out of scope (deliberately left to other lessons):** Derivatives and tangent slopes (`math-04`), multi-layer neural network architectures and training loops (`c6-01`–`c6-03`), vectors and matrices (`math-01`, `math-02`), logarithms and entropy (`math-07`), formal algebraic domain/range proofs, and optimization (`math-08`).

## 3. What was built

- **Files added or changed:**
  - `src/lessons/mathematics-for-ai/math-03/meta.json`
  - `src/lessons/mathematics-for-ai/math-03/Lesson.tsx`
  - `src/lessons/mathematics-for-ai/math-03/FunctionGraphLab.tsx`
  - `src/lessons/mathematics-for-ai/math-03/lesson.module.css`
  - `src/lessons/mathematics-for-ai/math-03/function-machine.webp` (1200×800, 58 KB)
  - `src/lessons/mathematics-for-ai/math-03/graph-coordinates.webp` (1200×800, 42 KB)
  - `src/lessons/mathematics-for-ai/math-03/slope-intercept.webp` (1200×800, 55 KB)
  - `src/lessons/mathematics-for-ai/math-03/linear-vs-nonlinear.webp` (1200×800, 63 KB)
  - `tests/web/math-03.spec.ts`
  - `docs/lesson-reports/mathematics-for-ai/math-03.md`
- **Content added after user feedback (if any):** none (first draft).
- **Interaction:** `FunctionGraphLab` lets learners switch between `Linear: w·x + b`, `ReLU: max(0, w·x + b)` (initializing at `w = 1, b = 0` to match the worked `max(0, x)` example), and `Square: x² + b`; adjust sliders for input `x` (`-3..3`), slope/weight `w` (`-2..3`, hidden in Square mode), and intercept/bias `b` (`-2..4`); and watch an SVG coordinate plane, `(x, f(x))` probe dot, `(0, f(0))` y-intercept marker, live calculation readout, and 4-row `(x, f(x))` table update in lockstep, with a Reset button and off-grid announcements.
- **Knowledge check:**
  - Practice (`#practice`, correct at index `2`): Given `f(x) = 3x + 2`, identify slope, y-intercept, and `f(4)`. Wrong option 0 (`Slope 2, intercept 3, and f(4) = 11`): explains swapped slope/intercept; wrong option 1 (`Slope 3, intercept 2, and f(4) = 12`): explains missing `+ 2`; wrong option 3 (`Slope 5, intercept 0, and f(4) = 20`): explains not adding `3 + 2` before multiplying.
  - Final check (`#check`, correct at index `1`): Four uniform candidate rules (`f(x) = 2x + 5`, `f(x) = max(0, x)`, `f(x) = 0x + 0`, `f(x) = x²`) for outputting `0` on negative inputs and rising on positive inputs. Wrong option 0: straight line outputs `-1` at `x = -3`; wrong option 2: constant `0` never rises; wrong option 3: squaring turns negative inputs positive (`(-2)² = 4`).
- **Shared code touched:** none. Existing lessons render unchanged.

## 4. Truth and fidelity log

| Claim or value                                                                         | Verified fact or invented? | Source (URL, doc)                                                                     | Where it is disclosed in the lesson |
| -------------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------- |
| Function maps each input `x` to exactly one output `y`; vertical line test             | verified                   | OpenStax College Algebra — Functions and Function Notation                            | `#function-rule`, `#graph-points`   |
| `f(x) = w·x + b` maps algebra's slope/intercept to ML's weight/bias; affine note       | verified                   | Google Machine Learning Crash Course — Linear Regression                              | `#slope-intercept`                  |
| `ReLU(x) = max(0, x)` is piecewise linear and nonlinear overall; `(-2)² = 4`           | verified                   | Standard elementary math; ML activation function references                           | `#linear-nonlinear`                 |
| Composition of affine layers alone collapses to a single affine rule in neural nets    | verified                   | Standard linear algebra / neural network fundamentals                                 | `#linear-nonlinear`                 |
| Audio-transcription rule `f(x) = 2x + 1` seconds for `x` minutes of audio              | illustrative               | Invented running example for this lesson                                              | `#roadmap`, `#function-rule`        |
| Practice rule `f(x) = 3x + 2` and Function Grapher Lab integer sandbox (`x ∈ [-4, 4]`) | illustrative               | Invented practice / sandbox parameters                                                | `#practice`, `#lab`                 |

No unverified empirical claims or benchmarks are included.

## 5. Decisions and deviations

- **Practitioner sources surveyed:**
  - *OpenStax College Algebra ("Functions and Function Notation")* — taken: single-output function definition and vertical line test; not used: algebraic domain-restriction proofs (division by zero, even roots), which are too formal for a beginner AI primer.
  - *Khan Academy & Desmos ("Slope-Intercept Form", "Functions")* — taken: formula ↔ table ↔ plotted-point bridge, interactive parameter sliders, and addressing the "graph is just a picture" misconception; not used: point-slope and standard `Ax + By = C` forms.
  - *Google Machine Learning Crash Course ("Linear Regression")* — taken: mapping algebra's `y = mx + b` directly to ML's `y = w·x + b` (weight = slope, bias = intercept); not used: multi-feature regression and loss minimization (covered in `math-04`, `math-08`, and Chapter 6).
  - *Victor Zhou / ML Beginner Guides (Activation Functions)* — taken: contrasting straight lines with ReLU `max(0, x)` to show why neural networks add nonlinear bends; not used: derivatives and vanishing gradients (`math-04` and Chapter 6).
- **Running example switched from discrete chunks to continuous audio minutes after Gate 1 Round 1:** Using minutes of audio (`x >= 0`) lets fractional inputs like `x = 1.5 -> 4` make physical sense on a connected straight line before transitioning to negative mathematical inputs in `#linear-nonlinear`.
- **Image provider fallback:** Per `tooling.yaml`, `agy-gemini` ran first and generated `graph-coordinates.webp` (plus initial drafts of `slope-intercept` and `linear-vs-nonlinear`), then hit `429 RESOURCE_EXHAUSTED` (4h56m quota reset). We fell back to `codex` (second in `image_generation.order`) for `function-machine.webp` and the regenerated 1:1 grid versions of `slope-intercept.webp` and `linear-vs-nonlinear.webp`.

## 6. Verification evidence

### Commands

| Command                   | Result | Notes                                                                                     |
| ------------------------- | ------ | ----------------------------------------------------------------------------------------- |
| `npm run format:check`    | pass   | All matched files use Prettier code style                                                 |
| `npm run typecheck`       | pass   | `check-curriculum.mjs` + `tsc --noEmit` clean                                             |
| `npm test`                | pass   | Mockup tests, production build, 758/758 Playwright tests (`TEST_PORT=3103`), prod gating  |
| `npm run test:production` | pass   | `/learn/mathematics-for-ai/math-03: 404` and `/course/chapter-m3: 404` (draft); pub: 200  |
| CI run                    | —      | Recorded in PR description after push                                                     |

### Review log

| Gate (plan / content) | Round | Provider and model    | Finding                                                                                      | Action or reason rejected                                                                  |
| --------------------- | ----- | --------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| plan                  | 1     | `codex: gpt-6.2-sol`  | P2: Lab intercept marker `(0, b)` is wrong in ReLU mode when `b < 0`                         | Fixed: compute active-mode y-intercept strictly as `(0, f(0))`                             |
| plan                  | 1     | `codex: gpt-6.2-sol`  | P2: Whole-number chunk example conflicts with continuous connected line                      | Fixed: switched running example to continuous audio minutes (`x = 1.5 -> 4`)               |
| plan                  | 1     | `codex: gpt-6.2-sol`  | P2: ReLU lab needs guided bridge from basic `max(0, x)` to `max(0, w·x + b)`                 | Fixed: initialize ReLU mode at `w = 1, b = 0` before exploring `b`, `w < 0`, `w = 0`       |
| plan                  | 1     | `codex: gpt-6.2-sol`  | P2: Vertical line test cited in sources but missing teaching step                            | Fixed: added explicit vertical line test explanation and quick question in `#graph-points` |
| plan                  | 1     | `codex: gpt-6.2-sol`  | P3: Linear/nonlinear criterion broader than examples; two image labels; define `max`/`x²`    | Fixed: adopted "fits on a single straight line", added affine note, updated labels/defs    |
| plan                  | 2     | `codex: gpt-6.2-sol`  | No P2+ findings (clean)                                                                      | Approved plan; proceeded to build                                                          |
| content               | 1     | `codex: gpt-6.2-sol`  | P2: `slope-intercept.webp` horizontal step spanned ~1.5 grid columns instead of 1            | Fixed: regenerated on exact 1:1 grid (`(0,1)`, `(1,3)`, `(2,5)`, `+1 right`, `+2 up`)      |
| content               | 1     | `codex: gpt-6.2-sol`  | P2: ReLU negative-weight readout said "rising on the left" instead of falling toward 0       | Fixed: updated readout to "falling toward 0 on the left, flat at 0 on the right"           |
| content               | 1     | `codex: gpt-6.2-sol`  | P2: ReLU sliders called `w`/`b` "Slope"/"Intercept" instead of inner weight/bias             | Fixed: renamed to "Inner weight w" / "Inner bias b" in ReLU mode with explanatory note     |
| content               | 1     | `codex: gpt-6.2-sol`  | P2: Lead/roadmap used `f(x)`, `·`, `ReLU`, `x²`, `2x`, `2(0)` before defining them           | Fixed: plain-language lead/roadmap; explicitly defined multiplication and symbols on use   |
| content               | 1     | `codex: gpt-6.2-sol`  | P2: "Combining straight-line functions" claim too broad (multiplying `x × x` curves)         | Fixed: scoped to feeding one straight-line rule directly into another in neural networks   |
| content               | 1     | `codex: gpt-6.2-sol`  | P2: Final `#check` quiz gave away answer via wording                                         | Fixed: rewrote with four uniform candidate rules (`2x+5`, `max(0,x)`, `0x+0`, `x²`)        |
| content               | 1     | `codex: gpt-6.2-sol`  | P3: Off-grid probe marker not announced; `max(0, 0)` & `≠/< />` symbols; SVG `cy` test       | Fixed: added `(off grid)` text/aria-label, plain words, and SVG `cy` assertion in spec     |
| content               | 2     | `codex: gpt-6.2-sol`  | P2: `linear-vs-nonlinear.webp` left line `f(x) = 2x + 1` had slope ~1.45 instead of 2        | Fixed: regenerated with exact grid points `(-1,-1)`, `(0,1)`, `(1,3)`, `(2,5)`             |
| content               | 2     | `codex: gpt-6.2-sol`  | P3: Regenerated slope grid spacing varies by a few pixels (visually aligned)                 | Noted; points align accurately on intersections                                            |
| content               | 3     | `codex: gpt-6.2-sol`  | No P2+ findings (clean)                                                                      | Gate 2 complete                                                                            |

Tooling (from `references/tooling.yaml`): reviewers tried in order: `codex` (`gpt-6.2-sol`) was available and used for all plan and content rounds (no skips). Image provider and model: `agy-gemini` (`agy generate_image` default model) generated `graph-coordinates.webp`; after `agy-gemini` returned `429 RESOURCE_EXHAUSTED` (4h56m quota reset), fell back to `codex` (`codex exec`) per `tooling.yaml` for `function-machine.webp`, `slope-intercept.webp`, and `linear-vs-nonlinear.webp`.

Gate checklist: [x] reviewer and image providers follow the `tooling.yaml` order (skips explained above) [x] plan review handled [x] checks pass [x] content review done [x] every plan and content round logged (the final review is recorded in the PR description, not in this report)

Stopped after: clean round (Gate 2 Round 3).

Round count: 2 plan rounds (clean on round 2); 3 content rounds (clean on round 3).

Stacking: not stacked (branched directly from `origin/main`).

### Rendered checks (mark each cell: pass, fail, or not tested)

| Viewport | Light | Dark |
| -------- | ----- | ---- |
| 390      | pass  | pass |
| 768      | pass  | pass |
| 1440     | pass  | pass |

Screenshots saved at: scratch folder during authoring (inspected 390px light/dark lab and 390px light slope-intercept table after CSS fix; not committed).

### Behaviour checklist

- [x] Sections render in the same order as `meta.json`
- [x] No horizontal overflow; text readable; contrast acceptable in both themes
- [x] Active interactive controls maintain high contrast on hover without falling back to light panel backgrounds (verified >= 4.5:1 WCAG AA in Playwright)
- [x] Conceptual diagrams (if any) load, have descriptive alt text (>40 chars), and are verified in Playwright tests
- [x] Interaction responds meaningfully, including reset
- [x] Wrong answer shows its specific feedback; retry works; correct answer is not always in the same position as other lessons (`#practice` index 2, `#check` index 1)
- [x] Keyboard operation and visible focus throughout
- [x] Expanded workspace (if any): not applicable (inline responsive lab)
- [x] Theme switch does not reset lab or quiz state
- [x] Internal links use `next/link`
- [x] Production route matches `webStatus`: draft returns 404, published returns 200

## 7. Not tested / limitations

- Manual screen-reader pass: not done (automated ARIA roles, labels, `aria-describedby`, and live regions verified in Playwright).
- Real-device or other-browser checks: not done (Chromium desktop/mobile viewports verified via Playwright).
- Known limitations of the simulation or content: `FunctionGraphLab` uses small integer sliders on a bounded grid (`x` from `-4` to `4`, `y` from `-4` to `8`) and covers one input and one output at a time; off-grid points are explicitly announced rather than rescaling the axes.

## 8. Publication readiness

- **Current status and route:** `draft`. `/learn/mathematics-for-ai/math-03` returns `404` in production (`APP_ENV=production`) and `200` in development/preview.
- **Production navigation (separate from the lesson route):** `/` and `/studio` return `200` in production, `/course` redirects (`308`), and `/course/chapter-m3` currently returns `404` in production because Chapter M3 has no published lessons yet. When `math-03` is published, `/course/chapter-m3` will become `200` automatically via `prepare-routes.mjs`.
- **Needed before publishing or linking:** human review of the draft PR and optional manual screen-reader pass.
- **Publish step (human decision):** a PR changing `webStatus` to `published` in `src/lessons/mathematics-for-ai/math-03/meta.json`, with `test:production` passing.

## 9. Reviewer handoff

- **Look at first:** `src/lessons/mathematics-for-ai/math-03/FunctionGraphLab.tsx` (ReLU inner weight/bias labeling, `(0, f(0))` y-intercept marker, off-grid state) and the four WebP diagrams in `src/lessons/mathematics-for-ai/math-03/`.
- **Questions for the owner:** Confirm whether `math-03` should remain `draft` until Chapter M1–M4 are ready to publish together, or publish individually once reviewed.
