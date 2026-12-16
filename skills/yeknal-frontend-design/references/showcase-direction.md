# Showcase direction

Load this only when the brief asks for agency, editorial, or experimental quality: a launch, a portfolio piece, a campaign page, or anything judged first as a piece of art direction. Load [marketing-pages.md](marketing-pages.md) first if the piece is also a marketing page. Everyday product UI does not need this file. Its extra ambition costs performance, accessibility, and maintenance budget that ordinary screens should keep.

Adapted from [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) at commit `ce26fc25c0e5e8cab638f883de62d9a86ee5e45b` (MIT). Licence: [../LICENSE-taste-skill.txt](../LICENSE-taste-skill.txt).

Build one coherent visual world, not a collection of fashionable effects. Premium work is recognizable by authorship, restraint, and finish, not by mandatory gradients, bentos, 3D, glass, grain, or scroll choreography.

## Build a visual system, not a mood board

- Let product content and real artifacts supply the strongest imagery whenever possible.
- Choose type for voice and reading conditions. Spend expressive display type sparingly, keep a highly legible text face for sustained reading, and load only the weights and scripts you need.
- Name colors by role. Neutrals, accent, feedback states, data colors, and materials each need contrast behavior in every theme the page ships.
- Define a grid with intentional alignments, spans, margins, and break behavior. Asymmetry earns its place when it creates focus or narrative; random offsets are noise.
- Keep a small vocabulary for radius, border, and elevation. Hard frames, soft shells, halftone, blur, grain, or continuous corners each need a subject-specific reason and a performance budget.
- Hold illustration, photography, icons, 3D, and generated assets to one language of palette, lighting, texture, and perspective.
- Keep 404, empty, loading, error, success, and offline states inside the same visual world.

## Choreograph motion by priority

1. Input feedback and state continuity.
2. Spatial explanation and navigation.
3. One optional narrative or signature moment.
4. Rare delight.

Use the cheapest capable tool and the project's existing motion system. Keep native scroll unless a custom model materially improves the story and stays accessible. Keep high-frequency actions immediate, make gestures interruptible, prefer compositor-friendly properties, and give reduced motion a path that keeps the meaning. Study motion references as full recordings; a still cannot show timing, interruption, exit, or cost. For a named technique, load the matching section of [advanced-techniques.md](advanced-techniques.md).

## Responsive art direction

Do not shrink the desktop composition proportionally. At each meaningful width and height, decide:

- which element owns focus;
- what reorders, condenses, becomes a sheet, or moves to overflow;
- how the signature survives without hiding the primary task;
- how imagery crops and type reflows;
- whether a complex grid re-spans, merges, scrolls deliberately, or simplifies.

## Budgets and fallbacks

Set an explicit performance budget for video, shaders, canvas, blur, 3D, custom cursors, and scroll-linked effects, and ship a usable static or lightweight fallback for each. Treat source registries as code suppliers, not art directors: review license, dependencies, semantics, focus, keyboard, touch, reduced motion, client boundaries, bundle cost, and responsive behavior before adopting anything. Do not add several animation or icon libraries for visual variety.

## Showcase critique

Answer these on top of the final critique in `SKILL.md`:

- Can users still complete the primary job if the signature imagery or motion fails to load?
- Does every viewport feel composed rather than merely contained?
- Are components consistent across idle, focus, pressed, loading, empty, error, success, and disabled states?
- Was the complete flow inspected in motion and under reduced motion?

Never claim agency-level polish without inspecting the result at the actual target sizes.
