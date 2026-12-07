# Reference match loop

Use this when the user asks for implementation and a chosen reference is the direction authority: build one section at a time, have a fresh reviewer score each capture against the reference, and repair the weakest dimension until the build matches or the round cap is reached. The method is adapted from a public workflow shared by Chris (@everestchris6) in December 2026, reworded and bounded for this catalog.

Without a reference and a loop, an agent returns the same default layout for every brief. With a reference but no loop, it matches the first impression and drifts on values.

## Preconditions

Run the loop only when all of these hold:

- The research package names the reference set, and the user approved which reference, or which one or two references, the build should match.
- No approved design, established brand, or repository design system outranks the reference. If one does, that authority is the target, and the reference only fills gaps it leaves open.
- The user supplies the content and assets. The loop matches a system, never the reference's words, logo, imagery, illustrations, or brand marks.
- Both the reference and the build can be captured at the same widths. A reference you cannot render consistently is `UNVERIFIED`, and the loop scores only what was captured.

## 1. Record the reference as values

Capture the reference at desktop, tablet, and phone widths:

```bash
node tools/design-eval/capture.mjs --url <reference-url> --out runs/<slug>/reference
```

From the captures and the computed styles, record exact values rather than adjectives: font families, type scale with line heights, the spacing scale in actual use, colour roles, corner radii by component, borders, shadows, the grid and its breakpoints, and motion durations and easing.

Write the values where the project keeps its contract. If `DESIGN.md` exists, extend it in its published shape through `yeknal-design-system`. If it does not exist and the user wants none, keep a `reference-values` table in the research package. Never start a second style file beside an existing contract.

Record per-component values with their location, for example `launch chip: radius 15px, 1px #d3dff0 border, 1440 hero`. A rule a reviewer can check is a property and a value, not a relationship.

Record the full value of every shorthand: all four corners of a radius, all four sides of padding and border. A script that reads one corner reports a plain radius where the reference has an irregular one, and the loop then repairs a difference that does not exist. Check one measured value against the rendered page before trusting the script for the rest.

List the declared exceptions beside the values: places where the build is meant to differ, such as a second typeface for long instructions or a flatter surface on secondary pages. Each exception names what it covers. One that covers a family but not a colour leaves the colour scorable, so say which.

## 2. Plan sections and components

Split the page into sections in the order the user's content needs. The reference supplies rhythm, density, and values. It does not supply a section list to copy one-to-one.

For each section:

1. Reuse the project's existing primitives first.
2. Where none fits, shortlist at most two candidates from `yeknal-pick-ui-library` or a reviewed registry. Give each candidate's license and dependency cost, and say which one fits the section better and why.
3. Wait for the user to choose before installing anything, because an install adds a dependency to their project.
4. Never rewrite a component an installed library already provides.

## 3. Build one section, then review it

Build the section with the recorded values, then capture the build at the same widths as the reference:

```bash
node tools/design-eval/capture.mjs --url <local-url> --out runs/<slug>/round-<n>
node tools/design-eval/conformance.mjs --url <local-url> --out runs/<slug>/round-<n>/conformance.md --json runs/<slug>/round-<n>/conformance.json
```

Write the reviewer brief once, before round 1, and send the same brief every round. Clarifying it mid-loop, for example to say that data separators or functional controls are out of scope, changes what a score means, and the rounds stop being comparable. If the brief must change, restart the count at the new brief and say so in the report.

Hand the reviewer only the reference captures, the build captures, the reference values, and the declared exceptions. Withhold the source, the conversation, and earlier rounds' scores, so the reviewer scores the screen and not your intent. Use a fresh reviewer every round. A reviewer that remembers round two grades the improvement, not the match.

The reviewer scores each dimension from 1 to 5 against these anchors and scores the lower anchor when unsure:

| Score | Anchor |
| --- | --- |
| 5 | The values match the reference at every captured width. A side-by-side shows no measurable difference. |
| 4 | The system matches, with one value off at one width. |
| 3 | The system is right, but several values are off or one width drifts. |
| 2 | A different system wearing similar colours. |
| 1 | No relationship to the reference. |

The dimensions for a page section are:

- **Type:** families, scale, weight, line height, and measure.
- **Spacing:** scale, section rhythm, and component padding.
- **Colour:** role mapping, contrast, and surface layering.
- **Shape:** radius, border, and shadow per component.
- **Layout:** grid, alignment, and density. Do not score how closely the reference's arrangement was reproduced.
- **Motion:** duration, easing, and what moves. Score `null` from stills and drop the dimension rather than guess.

The reviewer also lists up to five patterns the build shares with a default AI-generated page. Each entry needs a viewport and a region, or it is an opinion and does not count. Run `npx yeknal slopscan` over the changed files for the code-level candidates.

## 4. Repair and stop

Fix the lowest-scoring dimension and every listed pattern, then run step 3 again with a new reviewer. Change one dimension per round when you can, so a score change can be attributed.

Before repairing a finding, sort it:

- **Drift:** the build departs from a recorded value. Repair it.
- **Owner decision:** the fix would override a declared exception, add copy the interface standard says to cut, or change how a working control behaves. Do not repair it. List it for the user with the finding, its region, and what the repair would change. A dimension held down only by owner decisions is not a repair target for the next round.
- **Measurement error:** the finding rests on a value the tools misread. Fix the tool, re-measure, and drop the finding.

When a repair touches shared code, such as a layout, a token file, or a script that runs on the reference page too, run the project's existing regression checks for every page that uses it, the reference included, and compare against the same checks at the starting commit. A check that already failed at the start is reported as pre-existing, not counted against the round. A repair that adds failures is reverted or replaced before the round is scored.

Stop at the first of these:

- **Matched:** every scored dimension is 4 or higher, the pattern list is empty, and conformance has no high-severity failure.
- **Plateau:** two consecutive rounds did not raise the lowest score. Another round would spend cost without progress, so report the blocker instead.
- **Owner decisions:** every finding still holding a dimension below 4 is an owner decision. Stop and hand the list to the user rather than spending rounds on a plateau.
- **Cap:** six rounds, unless the user set a different cap before the loop started.

Conformance failures block the section whatever the scores say. Horizontal overflow, console errors, and an unreachable primary action outrank a perfect match.

## 3D sections

For a three.js or React Three Fiber section, render the build from the reference's camera angle and place both frames side by side in one capture. Score shape, materials, lighting, scale, and motion on the same anchors. Before the section passes, confirm it holds frame rate on a phone-width capture with reduced motion, and that it is not the page's LCP element.

## Promote what passed

A section that met the stop condition with **Matched** becomes part of the product, not a gallery. Hand its values and components to `yeknal-design-system`, so the next build reuses them from `DESIGN.md` and the existing primitives before reaching for an outside library. Do not keep a parallel `/library` folder of approved sections. A second source of components drifts from the first.

## Report

For every section, return:

- the round table, with the score per dimension, the dimension repaired, and the change made;
- the stop reason (matched, plateau, owner decisions, or cap) and the final scores;
- every value that still does not match, with its width and region, sorted into drift and owner decisions;
- findings dropped as measurement errors, and the tool fix;
- the regression checks run, with their results at the starting commit and after the last round;
- any change to the reviewer brief, and the round it took effect;
- the run folders, so anyone can repeat the captures and the review;
- what was not verified: motion scored `null`, widths not captured, or a reference that rendered inconsistently.
