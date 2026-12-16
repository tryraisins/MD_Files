# Marketing pages

Load this for a landing page, launch page, portfolio, or marketing site: a page whose job is to explain, persuade, and lead to a decision. Product screens stay in `SKILL.md`. For an existing site, `yeknal-redesign-existing-projects` owns the workflow, and this file only supplies the page grammar.

Adapted from [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) at commit `ce26fc25c0e5e8cab638f883de62d9a86ee5e45b` (MIT). Licence: [../LICENSE-taste-skill.txt](../LICENSE-taste-skill.txt).

## Read the decision before the design

Add these to the plan's `Subject`:

- the page job and the one action a visitor must understand or take;
- audience, trust level, buying or decision context, and what they must believe first;
- real proof available: product artifacts, demonstrations, data, customers, outcomes, and their permission status;
- legal, localization, and performance constraints that limit claims, media, or length.

## Compose the page as an argument

- **Navigation** exposes the destinations and state this page depth needs, and nothing a first-time visitor cannot use.
- **Opening** establishes identity, value, context, and the next useful action. No fixed word count or fold position is required.
- **Evidence** uses real product material, proof, demonstration, comparison, process, or outcomes, ordered to answer the visitor's questions in the order they arise.
- **Commitment** matches CTA hierarchy to the decision: consequence, prerequisites, cost, and reassurance sit next to the action, not in a footer.
- **Continuation** gives a pre-footer that resolves the narrative and a footer with the navigation, contact, legal, and status information the product actually needs.
- **Recovery and sharing** covers 404 and dead-end recovery, and an Open Graph image composed for its fixed ratio rather than cropped from the page.

Choose layout from information relationships, not from a quota for variety. Repeated cards suit comparison; asymmetric editorial composition suits narrative emphasis. Align shared content when comparison matters and vary deliberately when hierarchy matters. Bento, masonry, carousel, split-screen, editorial columns, and sticky chapters are options only when their spatial relationships carry meaning.

## Choose the system before the sections

1. Reuse the product's tokens, primitives, icon language, and content model when they exist.
2. If adopting a formal design system, confirm its current installation path, version, accessibility contract, theme model, and responsive behavior.
3. If building a local system, define semantic roles for type, color, spacing, radius, border, elevation, motion, and layers before styling individual sections.
4. Keep exceptions explicit. A signature treatment stays rare enough to remain a signature.

Specific fonts, hues, glass, gradients, asymmetry, cards, bentos, white space, brutalism, texture, 3D, and centered heroes are neither premium nor slop on their own. They become slop when chosen without product rationale, repeated mechanically, or left incoherent across states and devices.

## Truthful content

Prefer real, approved product images and truthful sample data. Label fixtures and placeholders. Never invent realistic people, dates, metrics, endorsements, or logos to make a page look established. Generate imagery only when the user authorizes it and it has a clear content role, and record that it is generated where disclosure matters. When the deliverable is an authored product still or loop rather than working UI, `yeknal-product-scenes` enforces this rule.

## Responsive transformation

Use the matrix in `yeknal-design-reference-research/references/responsive-matrix.md`. For each region, state whether it reflows, reorders, becomes progressive disclosure, changes navigation mode, scrolls intentionally, or is omitted with a reason. A single-column collapse is not a plan. Check long words, translations, virtual keyboards, safe areas, browser chrome, pointer types, and rotation where relevant.

## Biases and vocabulary

Load [dials-and-arsenal.md](dials-and-arsenal.md) when the brief needs a starting bias on variance, motion intensity, or density, or a name for a technique (bento grid, sticky scroll stack, magnetic button, spotlight border). Dial values are biases to argue against, not targets. For a sticky stack, horizontal narrative, scroll reveal, or glass, load the matching section of [advanced-techniques.md](advanced-techniques.md) first.

## Pre-flight additions

On top of the final critique in `SKILL.md`:

- Walk the page as a first-time visitor: can they state what the product is and what to do next after the opening?
- Does every claim on the page have proof on the page or a link to it?
- Is the primary action visible and labelled by its consequence at every target width?
- Do the 404, Open Graph image, and pre-footer belong to the same page, or were they left as defaults?
