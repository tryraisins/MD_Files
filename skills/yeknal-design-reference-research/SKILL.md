---
name: yeknal-design-reference-research
description: Research interface references into an evidence ledger and implementation brief, and, when asked to build, match a chosen reference through a scored review loop. Use before design or redesign when references or benchmark evidence should drive direction.
---

# Design reference research

Convert references into decisions, not a collage. This skill is read-only unless the user also asks for implementation. If they do, build through the [reference match loop](references/reference-match-loop.md).

Apply `yeknal-ui-quality-baseline` to anything produced from the research. An approved design, an established brand, the repository design system, and working behavior all outrank external inspiration.

## Establish the comparison frame

Before browsing, identify or infer:

- product category, audience, and primary user job;
- platform and input mode;
- page, screen, flow, or component being decided;
- content density, data sensitivity, and accessibility needs;
- target widths, heights, orientations, and themes;
- existing tokens, primitives, and behavior that must survive.

Do not compare surfaces that share only an aesthetic. A checkout belongs beside other commitment flows before it belongs beside attractive landing pages.

## Build a useful reference set

1. Inspect the product's current interface and design system first.
2. Choose references by functional similarity, audience, platform, and state complexity. Use [references/source-atlas.md](references/source-atlas.md) to route to the right libraries.
3. Study at least three relevant examples when the source material allows it. A small varied set beats dozens of near-identical trend examples.
4. Capture evidence at the relevant desktop and mobile widths. For interactive work, inspect the trigger, transition, settled state, interruption, exit, and reduced-motion behavior—not a single still frame.
5. Record each source's date, URL, access limitation, and whether it is a live product, gallery screenshot, editorial interpretation, or source-code registry.
6. Stop when two consecutive references add no decision-relevant pattern and the required devices, states, and flow stages are covered. Further browsing past saturation is noise.

Use a gallery to discover examples, then follow through to the original product when a consequential claim depends on current behavior. A screenshot gallery does not prove usability, conversion, accessibility, performance, or production adoption.

When the decision concerns a sequence (onboarding, pricing to checkout, setup, search to result), walk the live products with a [flow teardown](references/flow-teardown.md). It captures every public step at phone and desktop widths from a repeatable steps file, and stops at any sign-in, payment, or bot-check wall.

If the repository's visual rules are unclear, or the user wants a reusable `DESIGN.md`, treat that as a separate design-system documentation job and keep this research to decisions.

## Extract patterns before styling

For every useful example, record:

- user goal and stage in the journey;
- hierarchy and reading order;
- navigation model and escape or recovery path;
- placement, wording, and commitment level of the primary action;
- content model, density, and progressive disclosure;
- grid, alignment, span, and responsive transformation;
- type, color, material, imagery, and motion roles;
- loading, empty, error, offline, success, and permission states that are visible or missing;
- what is product-specific versus reusable.

Classify observations as:

- **Invariant:** repeated because the task or platform demands it.
- **Common option:** one proven solution among several.
- **Outlier:** distinctive and potentially useful, but not evidence of a convention.
- **Failure or risk:** attractive in a still but weak for comprehension, input, performance, or small screens.

For page- and component-specific questions, load [references/pattern-atlas.md](references/pattern-atlas.md). For cross-device behavior and verification, load [references/responsive-matrix.md](references/responsive-matrix.md).

## Synthesize a direction

Do not average the references into a fashionable middle. Produce one coherent thesis:

- one sentence connecting the product's subject to a visual and interaction idea;
- the structural pattern adopted and why;
- the one memorable element that earns emphasis;
- role-based color, type, spacing, shape, and motion decisions;
- explicit responsive transformations;
- a short rejection list naming tempting patterns that do not fit.

Every major decision must trace to one of four authorities: product content, user need, platform convention, or observed reference pattern. If the rationale is only "modern," "premium," or "looks cool," the decision is not ready.

## Protect originality and product fit

- Extract grammar, hierarchy, and behavior; do not copy a composition, illustration, copy line, brand asset, or distinctive interaction one-to-one.
- Respect licenses and terms. Source-code registries are implementation candidates only after license, dependency, and code review.
- Keep source attribution in research notes. Do not reproduce gallery watermarks or present borrowed work as original.
- Distinguish inspiration from evidence. Popularity labels, sponsorship, and gallery ordering are not quality measurements.
- Adapt imported components to the product's tokens, semantics, accessibility, responsive behavior, bundle budget, and motion policy.

## Build to match a reference

When the user asks for the build as well as the research, and an approved reference is the direction authority, follow [references/reference-match-loop.md](references/reference-match-loop.md). The loop records the reference as exact values, builds one section at a time, and has a fresh reviewer score each capture against the reference. It repairs the weakest dimension until every score reaches 4 of 5, scores stop rising, or six rounds pass. It matches values and system, never the reference's copy, imagery, or brand assets, and it feeds approved values into `yeknal-design-system` rather than a parallel library.

## Required research output

Return a compact package another designer or developer can act on:

1. **Comparison frame** — scope, users, platform, constraints, and proof boundary.
2. **Evidence matrix** — source, observed pattern, classification, device or state, and relevance.
3. **Synthesis and direction** — invariants, meaningful variants, risks, saturation note, thesis, structure, system decisions, and rejection list.
4. **Responsive, state, and implementation handoff** — what reflows, moves, condenses, becomes a sheet, or stays fixed; component boundaries, existing primitives to reuse, and unknowns that need a rendered check.

When the reference match loop ran, add its per-section round table, stop reason, remaining mismatches, and run folders.

When access is blocked or a source is paywalled, label it `UNVERIFIED` for the unavailable claim and continue with other evidence. Never imply that transport success or a search snippet proves the interface was reviewed.
