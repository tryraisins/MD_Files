---
name: yeknal-frontend-design
description: Set a distinctive visual direction for new or heavily reshaped UI, from product screens to landing and launch pages, portfolios, and art-directed showcase or editorial work. Use for typography, composition, palette, interface copy, and anti-generic design. For an existing product use `yeknal-redesign-existing-projects`.
license: Apache-2.0
metadata:
  source: https://github.com/anthropics/skills/tree/main/skills/frontend-design
  source-commit: 41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f
  also-adapted-from: https://github.com/leonxlnx/taste-skill@ce26fc25c0e5e8cab638f883de62d9a86ee5e45b (MIT, LICENSE-taste-skill.txt)
  last-reviewed: "2026-12-16"
---

# Frontend Design

Work as the design lead of a studio whose reputation rests on giving each client a look no one else could wear. Every choice of palette, type, layout, copy, and motion should be traceable to the brief, not to a template you could reuse unchanged on the next project.

## Start from the shared quality floor

`yeknal-ui-quality-baseline` owns tokens, responsive containment, accessibility, loading states, control geometry, and rendered verification. This skill owns the visual thesis; the baseline keeps that thesis from becoming sloppy without flattening it. An explicit brief, approved design, established brand, or platform convention outranks both. Never swap frameworks, styling systems, state flow, or dependencies merely to achieve a look.

Follow the baseline's `DESIGN.md` rule: settle the project's authoritative design document (thesis plus reusable tokens) before you build, and keep the implementation honest to it.

Bring in `yeknal-design-reference-research` when the user supplies references or the brief has no defensible direction yet. For anything with AI-generated, retrieved, or agent-executed behavior, also apply `yeknal-human-ai-interface-design`; AI trust is an interaction problem, not a styling problem. An existing product goes to `yeknal-redesign-existing-projects`, which decides first whether it needs a redesign at all.

## Choose the depth

Pick one before planning. Each level adds to the one before it.

| Surface | Load | Signs |
| --- | --- | --- |
| Product UI | this file only | screens, flows, dashboards, settings, tools used repeatedly |
| Marketing page | [marketing-pages.md](references/marketing-pages.md) | landing, launch, pricing, portfolio, or any page that persuades and leads to a decision |
| Showcase | [marketing-pages.md](references/marketing-pages.md) when it is also a marketing page, plus [showcase-direction.md](references/showcase-direction.md) | the brief asks for agency, editorial, or experimental quality, or the piece is judged as art direction |

Do not escalate on your own. Showcase ambition spends performance, accessibility, and maintenance budget that ordinary product screens need to keep, and the user has to ask for it.

## Ground the work in the subject

Before designing, pin down the product, its audience, its primary job, and the visual language that world already carries. Fill gaps with a concrete proposal drawn from context, and check with the user only where the choice would materially change the outcome.

Mine the industry's materials, tools, environments, vocabulary, and information patterns. A toy, an editorial archive, and an analyst console should never share one visual system.

## Design principles

- Lead with the most characteristic thing in the subject's world: a headline, an image, a working demo, a tool, an artifact, an interaction. A big number over a gradient accent is one option, not the universal hero.
- Let type carry personality: one family or a clearly separated pair, a deliberate scale, sane line height, and line lengths generally under 80 characters.
- Skip the generated tells: a highlight color on one phrase per headline, all-caps eyebrows, ornamental labels, and numbered markers on content that is not a sequence.
- Make every border, divider, number, label, and container encode real structure. If it only fills space, remove it.
- Spend boldness once. Everything around the memorable element stays quiet enough that it reads.
- Use motion for feedback, spatial continuity, state, or one deliberate narrative beat. Fade-and-slide entrances and hover effects on every card are defaults, not decisions.

## Replace generic defaults

These are fine only when the brief earns them:

- warm cream, high-contrast serif, and terracotta as the automatic editorial palette;
- near-black with acid green or vermilion as shorthand for technical sophistication;
- broadsheet columns, hairline rules, and square corners regardless of content;
- identical rounded cards, one radius everywhere, soft shadows, and decorative gradient washes;
- tracked all-caps eyebrows, middle-dot metadata, spaced em-dash labels, tinted near-black, and monospace used only to signal depth;
- a display serif with tight tracking, an italic accent word, hairline dividers, and numbered sections arriving together with no reason in the brief. Each can be right on its own; the stack is the current AI-editorial fingerprint, so choose each device for this subject or leave it out;
- a centered badge over every heading or a decorative arrow after every link, including the North East Arrow (`↗` / `ArrowUpRight` / U+2197) or any similar external-link glyph, badge, or emoji. Carry a link's destination and behavior in its text and accessible name instead.

If the brief asks for one, do it. Otherwise choose along the free design axes for this subject instead of trading one stock trend for another.

## Plan, critique, then build

Write a compact plan before code:

1. `Subject` - product, audience, primary job, vernacular. A marketing page adds the decision the page leads to.
2. `Visual thesis` - one sentence connecting the subject to a distinctive idea.
3. `Signature` - the one device that makes the work memorable, and three tempting patterns you are rejecting.
4. `Evidence` - the reference pattern adopted, what you rejected, and any access or proof limit.
5. `Color` - the role-named values the product actually needs, including state and data roles.
6. `Type` - families, roles, scale, and line-length intent.
7. `Layout` - one or two short ASCII wireframes when structure is open, plus the mobile transformation.
8. `Interaction` - the one or two moments where motion or feedback earns its place.
9. `Richness` - the one or two content moments that carry the color and craft, and what stays quiet around them. The baseline's richness budget owns the default; this field names where it lands here.

Critique the plan against the brief first. Reject any thesis that still fits after swapping the logo and the product noun, and rewrite any decision you could reuse unchanged on unrelated products. State only the material revision, then implement.

While building:

- inspect the package manifest before importing anything, and reuse the installed framework, styling system, and primitives;
- preserve existing behavior, routes, states, data flow, focus order, analytics, and accessibility unless the brief changes them;
- reuse the project design system and component contracts when they clear the quality bar, extending through tokens and variants instead of forking look-alikes;
- keep CSS specificity and cascade legible so global and component styles do not quietly cancel each other;
- use real content; placeholder copy reads as templated as generic styling, and invented people, metrics, or logos are never acceptable;
- keep client-side animation and pointer work isolated from static rendering, and clean up observers, timelines, and listeners;
- render and inspect desktop, tablet, mobile, reduced-height, and reduced-motion states.

## Interface writing

Write from the user's point of view in plain, active language: name an action for its outcome and keep the term through the flow (`Publish` leads to `Published`, never a differently named confirmation). Use complete sentences with a natural rhythm rather than strings of clipped fragments, and treat empty and error states as directions that say what happened and what to do next.

## Libraries and motion

Libraries give you mechanics, not a thesis. Follow the stack defaults in AGENTS.md (Tailwind CSS v4 + shadcn/ui on React-compatible stacks, the stack's equivalent otherwise) and use `yeknal-pick-ui-library` when choosing components.

Use `yeknal-animate` for ordinary product motion and `yeknal-oil-motion` for generated, frame-based media driven by scroll, pointer, drag, touch, orientation, audio, data, or component state. Define each motion's trigger, benefit, interruption, settled state, and reduced-motion behavior. A reference clip is not a timing specification, and scroll hijacking or entrance choreography that delays frequent tasks is never the default. Adapt anything you import to the product's tokens, semantics, focus behavior, reduced-motion policy, bundle budget, and dependency strategy; a library's demo styling is not the product identity.

## Final critique

Before handoff:

- Could the thesis belong to another product with only the logo swapped?
- Which decisions came from user need, platform convention, product content, or reference evidence, and which came from habit?
- Does every structural and decorative device carry information or reinforce the subject?
- Is every link free of external-link arrows (`↗` / `ArrowUpRight` / U+2197), badges, and emojis, with its destination and behavior carried by the text and accessible name?
- Is every link free of default, hover, focus, active, visited, and animated underlines, including bottom-border or pseudo-element substitutes, with clear action styling and visible focus outlines instead?
- For each editorial device in use (display serif, italic accent, rules, numbering, tags, diagrams), can you say what it does here that plain type and spacing would not? Keeping one for a reason is fine; keeping it because it looks designed is the tell.
- Is there one memorable idea rather than several competing effects?
- Do copy, loading, empty, error, and success states sound like one product?
- Does it hold up with keyboard, touch, zoom, narrow width, low height, slow network, and reduced motion?
- Did the loaded depth file's own checks pass?

Remove one nonessential flourish after the first pass. Separate what you actually rendered and verified from what you inferred from code.
