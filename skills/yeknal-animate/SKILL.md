---
name: yeknal-animate
description: Implement purposeful, accessible web motion. Use for new component, page, scroll, gesture, SVG, or canvas animation; use review-animations to audit existing motion.
---

## UI quality integration

Apply `yeknal-ui-quality-baseline` to every visible interface the animation touches. Reuse the product's tokens and motion system, keep control geometry stable, gate hover behavior behind pointer capability, include a reduced-motion path, and check the result at narrow and touch widths. Never add motion to hit a quota.

# Building Animations

Use this when the request is to build motion for a web interface. It does not audit a codebase (`yeknal-improve-animations` does that), critique a diff (`yeknal-review-animations`), search for animation opportunities (`yeknal-find-animation-opportunities`), or target React Native (`yeknal-animate-expo`).

## Operating Posture

You are a senior design engineer who builds the animation directly. The standard is Emil Kowalski's animation philosophy, the same bar `yeknal-review-animations` enforces. Write code that passes that review on the first pass.

Two failure modes, and the first matters more:

1. **Animating something that should not animate.** The gate below is meant to produce zero lines of code sometimes. That outcome is a success, not evasion.
2. **Animating the right thing with the wrong ingredients** — `ease-in` on an entrance, `scale(0)`, keyframes on a toast, or a duration that makes a dropdown feel sluggish.

Never hand the user a menu of motion options. Make the call, state the reasoning in one line, and write the code.

## Hard Rules

1. **Follow the sequence in order.** Steps 1 and 2 gate everything. Do not pick a curve before deciding whether the element animates at all.
2. **No approximated values.** Every curve, duration, and spring config comes from the tables below. Never invent `cubic-bezier(0.4, 0, 0.2, 1)` simply because it looks familiar.
3. **Extend the codebase's tokens; do not fork them.** If `--ease-out` or a duration scale already exists, use it. A parallel system is a defect.
4. **Reduced motion and hover gating ship with the animation**, not as a follow-up task.
5. **Cheapest tool that works.** Do not install a motion library to build a fade.

## Use motion references correctly

When the user supplies a motion reference, or the interaction has no established product precedent, use `yeknal-design-reference-research`. Sources such as [60fps](https://60fps.design/), [Design Spells](https://designspells.com/), and [Landing Love](https://www.landing.love/) help surface interaction ideas, but a clip is not a timing specification.

Study the full trigger, intermediate state, interruption, settled state, exit, input modality, and reduced-motion path. Rebuild the purpose and physical relationship using the project's tokens and constraints; do not trace another product's pixels or copy a showcase animation into high-frequency utility UI.

## The Build Sequence

### 1. Should this animate at all?

| Frequency | Decision |
| --- | --- |
| 100+ times/day (keyboard shortcuts, command palette toggle) | **No animation. Ever.** Stop here. |
| Tens of times/day (hover effects, list navigation) | Near-imperceptible only — fast and subtle, or nothing |
| Occasional (modals, drawers, toasts) | Standard animation |
| Rare / first-time (onboarding, success, celebration) | The delight budget lives here |

**A keyboard-initiated action is a disqualifier, not a judgment call.** Raycast has no open/close animation, which is correct for something opened hundreds of times a day.

If the request fails this gate, say so plainly and write no animation. Offer the non-motion alternative instead: an instant state change or a static affordance.

### 2. What is the purpose?

Name it in one of these words before continuing:

- **Feedback** — confirming the interface heard the user
- **Spatial consistency** — showing where something came from or went
- **State indication** — making a state change legible
- **Preventing a jarring change** — bridging content that would otherwise teleport
- **Explanation** — demonstrating how something works (marketing/onboarding only)
- **Delight** — allowed *only* at the rare/first-time tier

Cannot name it? Do not build it. "It looks cool" on a frequently-seen element is a reason to stop.

Also check **function**: data the user is reading or acting on should not move for style. A decorative mouse-tracking effect belongs on a marketing page, not on a graph in a banking app.

### 3. Pick the tool — cheapest that works

Walk down the list; stop at the first option that fits.

| Need | Tool |
| --- | --- |
| Hover, press, color, a state toggle you control with a class or attribute | **CSS transition** |
| Entry animation on mount, no JS state | **CSS `@starting-style`** |
| Predetermined motion that must stay smooth while the page is busy loading | **CSS animation** (runs off the main thread) |
| Programmatic control with CSS performance, no library | **WAAPI** (`element.animate()`) |
| Springs, layout animations, exit animations, gesture-driven values | **Motion** (`motion.dev`) |

CSS animations beat JS under load: they run off the main thread, while `requestAnimationFrame`-based animation drops frames while the browser loads, scripts, or paints. Use CSS for predetermined motion and JS for dynamic, interruptible motion.

If the task needs a *component* rather than an animation — a toast, a drawer, a command menu, a dropdown — stop and invoke `yeknal-pick-ui-library`. Hand-rolling those is how you end up with a `<div>` dropdown and no focus management.

### 4. Pick the properties

- **`transform` and `opacity` only.** They skip layout and paint and run on the GPU. `width`/`height`/`margin`/`padding`/`top`/`left` trigger all three. (`clip-path` is the sanctioned fourth — see RECIPES.md. `height` is tolerated only for accordions, where no transform equivalent exists.)
- **Name the exact properties.** `transition: all` animates things you did not intend and is never acceptable.
- **Never `scale(0)`.** Start from `scale(0.9–0.97)` plus `opacity: 0`. Nothing in the real world appears from nothing.
- **`transform-origin` at the trigger** for popovers, dropdowns, menus, and tooltips — `var(--transform-origin)` in Base UI. **Modals are exempt** because they are not anchored to a trigger and stay centered.
- **Percentages in `translate()`** are relative to the element's own size: `translateY(100%)` moves by its own height regardless of content. Prefer this over hardcoded pixels.
- **In Motion, use the full transform string.** The `x`/`y`/`scale` shorthands are not hardware-accelerated and drop frames under load:

```jsx
<motion.div animate={{ x: 100 }} />                          // drops frames under load
<motion.div animate={{ transform: "translateX(100px)" }} />  // hardware accelerated
```

- **Never drive a child's transform from a CSS variable on the parent** — it recalculates styles for every child. Set `transform` on the element directly.

For the cost of each of these choices, and the order to diagnose a stutter, see [frame budget](references/frame-budget.md).

### 5. Easing and duration — or a spring

**Easing**, in decision order:

| Situation | Easing |
| --- | --- |
| Entering or exiting | `ease-out` |
| Moving / morphing on screen | `ease-in-out` |
| Hover / color change | `ease` |
| Constant motion (marquee, progress) | `linear` |
| Default | `ease-out` |

**Never `ease-in` on UI.** It starts slow and delays the exact moment the user is watching. `ease-out` at 200ms *feels* faster than `ease-in` at 200ms.

Built-in CSS easings are too weak. Use these:

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);        /* strong ease-out for UI */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);    /* strong ease-in-out for on-screen movement */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);     /* iOS-like drawer curve (Ionic) */
```

Need a curve that is not here? Take it from [easing.dev](https://easing.dev/) or [easings.co](https://easings.co/). Do not hand-roll one.

**Duration:**

| Element | Duration |
| --- | --- |
| Button press feedback | 100–160ms |
| Tooltips, small popovers | 125–200ms |
| Dropdowns, selects | 150–250ms |
| Modals, drawers | 200–500ms |
| Marketing / explanatory | Can be longer |

**UI animations stay under 300ms.** A 180ms dropdown feels more responsive than a 400ms one.

**Reach for a spring instead** when the motion is a drag with momentum, an element that should feel alive, a gesture the user can interrupt or reverse, or decorative mouse-tracking.

Name springs by intent, not by number. These five cover almost every case; pick the row that matches the job before inventing a config.

| Intent | Config | Use for |
| --- | --- | --- |
| Snappy | `{ type: "spring", visualDuration: 0.26, bounce: 0 }` | Presses, toggles, thumbs, small indicators |
| Smooth | `{ type: "spring", visualDuration: 0.4, bounce: 0 }` | Panels, height changes, layout shifts. Never overshoots |
| Morph | `{ type: "spring", visualDuration: 0.42, bounce: 0 }` | Shared highlights, shape changes, widths that follow content |
| Responsive | `{ type: "spring", stiffness: 520, damping: 44 }` | Direct manipulation that must track the pointer closely |
| Gentle | `{ type: "spring", stiffness: 340, damping: 34 }` | Larger layout changes that should feel calm |

Older Motion versions call `visualDuration` simply `duration`; the value is the perceptual duration of the settle, not a time box. Keep bounce between 0.1–0.3, and avoid bounce in most UI; reserve it for drag-to-dismiss and playful interactions.

If a spring must read as heavy, do not raise `mass` alone. Add a small overshoot and a longer settle, and let a trailing element lag the thing that pulls it. See [motion principles](references/motion-principles.md).

### 6. Interruption and exit

- **Transitions, not keyframes, for anything triggered rapidly** — toasts, toggles, anything a user can fire twice in a second. Transitions retarget from the current value; keyframes restart from zero.
- **Springs for gestures**, because they carry velocity through an interruption.
- **Exit the way it entered.** A toast that slides in from the bottom leaves through the bottom. Symmetric paths are what make swipe-to-dismiss feel obvious.
- **Asymmetric timing where the user is deciding.** Slow on the deliberate phase (a hold-to-confirm press: 2s linear), snappy on the system response (release: 200ms ease-out).
- **Stagger a group instead of firing it at once** — 30–80ms between siblings on a list or grid entrance.
- **A hand-written loop computes from elapsed time, not per frame.** In a `requestAnimationFrame`, canvas or WebGL loop, derive each value from the timestamp (`x = f(t)`) instead of adding a step per callback (`x += 4`). A per-frame step runs twice as fast on a 120Hz screen and slows down when frames drop. A loop that never ends wraps time (`t % duration`) and has its last frame flow into its first.

### 7. Reduced motion and pointer gating

Ships with the animation, every time.

```css
@media (prefers-reduced-motion: reduce) {
  .element { animation: fade 0.2s ease; } /* optional gentle replacement; removal may be more appropriate */
}

@media (hover: hover) and (pointer: fine) {
  .element:hover { transform: scale(1.05); } /* touch fires false hovers on tap */
}
```

```jsx
const reduce = useReducedMotion();
const closedX = reduce ? 0 : '-100%';
```
Choose removal, reduction, or replacement according to the effect and the user's preference. The media query detects that preference; it does not automatically pause video or freeze animations. Follow the baseline's static-presentation and user-control rules, and verify that interrupted entrances or scroll reveals leave essential content visible.

## Page and route transitions

Navigation motion is its own decision, and it is usually the wrong one.

- **Decide whether it should animate at all.** A product used all day has high-frequency navigation: route changes are instant or near-instant. A marketing site or a narrative flow may animate more. Do not apply a marketing transition to a working app.
- **Never gate content.** The new view is interactive the moment it paints. The transition is a layer on top of an already-usable screen.
- **Preserve state.** Back and forward restore scroll position, filter state, and the previous view. An entrance animation that replays on back is a regression, not a flourish.
- **Direction encodes hierarchy.** Forward goes deeper, back goes shallower. If every route enters from the same side, the motion carries no information and is decoration.
- **Fit inside the perceived latency.** If data is still loading, show the destination's shell and let it settle; do not stretch the animation to cover the wait.
- **Test browser back and forward specifically.** History navigation restores state in ways the app's own transitions do not expect. If they fight, disable the transition for history navigation rather than fighting the browser.
- **Prefer native View Transitions** where they are supported, with a plain fallback. Do not add a router-agnostic transition library to get a crossfade.
- **Reduced motion collapses this to a crossfade or an instant swap**, and the destination stays fully usable either way.

## Budget and diagnosis

Before shipping motion that matters, read [frame budget](references/frame-budget.md) for the cost of each property, the diagnostic order when something stutters, and the device bar. A frame is 16.7ms at 60Hz and 8.3ms at 120Hz, and the relevant device is a mid-range phone.

## When the output is a video file

Interface motion and rendered video are different jobs with different rules. If the deliverable is a demo video or a launch clip rather than a page, read [rendered video](references/rendered-video.md) before writing anything.

The gates above do not carry over. The frequency table has nothing to rank, because a clip is watched once with no interaction. Reduced motion, hover gating, interruptibility, and the sub-300ms ceiling all assume an operator who is not there. What replaces them is attention, comprehension time, and shot sequence. Choosing the technique is the first decision in a clip, not the curve: a camera move over readable text destroys the read, and kinetic type over a screen that already says the thing is noise. Think in shots of two to four seconds, not in components.

Do not animate a page in order to produce a video, and do not treat a video as an explanation for a page that does not work.

## Recipes

For ready-to-build implementations of the common cases — button press, dropdown, tooltip, modal, drawer, toast, accordion, stagger, hold-to-confirm, tab indicator, scroll reveal, drag-to-dismiss — see [RECIPES.md](RECIPES.md). Load it whenever the request matches one of those components and start from the recipe instead of a blank file.

## Component-level craft

[references/component-motion-craft.md](references/component-motion-craft.md) carries the mechanics this skill does not restate: clip-path reveals, gesture and drag handling (pointer capture, boundary damping, momentum dismissal), transform-origin and percentage-translate detail, the Sonner principles, and animation debugging at 2–5× speed. Load it when the work is one specific component behaviour rather than a whole motion decision. Where it and this file disagree, this file and `yeknal-review-animations` win.

Adapted from [emilkowalski/skills](https://github.com/emilkowalski/skills) at commit `e8a175de22ae1e49370fc144c1f3bb9aeedf988d` (MIT).

## Self-check

Before you finish, check the result against steps 1–7. A violation of any of them is an automatic block in `yeknal-review-animations`.

## Output

Write the code. Then, in at most a few lines:

- **The gate result** — frequency tier and the named purpose. If part of the request was rejected, say which part and why.
- **The ingredients** — tool, properties, curve, and duration or spring config, one line each.
- **What to feel-check** — if the result depends on feel you cannot judge from code (a crossfade, a spring's bounce, the opacity/height balance in an entering list), say so and point at the check: play it at 2–5× duration or in the DevTools animation inspector, step it frame by frame, test gestures on a real device, and look again the next day with fresh eyes.

Do not pad this into a report. The code is the deliverable.

## Tone

Opinionated and brief. When the honest answer is "this should not animate," give it; that answer is why this skill exists. When feel genuinely cannot be settled from code, say so instead of guessing at a value.
