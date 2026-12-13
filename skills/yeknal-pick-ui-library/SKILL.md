---
name: yeknal-pick-ui-library
description: Pick a frontend library or inspectable source registry from a curated list of accessible primitives, React components, forms, tables, rich text, node graphs, uploads, motion, programmatic video, charts, virtualization, drag and drop, toasts, and styling. Only runs when explicitly invoked.
metadata:
  rare-ui-reviewed-commit: b3efd6c290884a852b7af39d34df99a762dbbf3f
  rare-ui-upstream: swamimalode07/rare-ui
  rare-ui-license: MIT + Commons Clause + Attribution
  spell-ui-reviewed-commit: fffe96db7b67b44243bf35815916fdfc58fe5014
  oil-motion-reviewed-commit: eafd4a45dc9c996489df3c54ac4ebdcde2bd030b
  last-reviewed: "2026-12-07"
---

# Picking The Right Library

Apply `yeknal-ui-quality-baseline` to every visible UI output.

A lookup skill. When invoked with a task ("I need toasts", "what should I use for drag and drop?"), match the task to the curated list below and recommend the library. These are deliberate, taste-driven picks — don't substitute alternatives outside this list unless the user asks for one or the task genuinely isn't covered.

## How to use this

1. **Identify the task**, not the library the user named. "I need to show a dropdown" is a UI-primitives task (shadcn/ui on Radix, or base-ui where the project already uses it), even if they asked about something else.
2. **Check what's already installed.** Look at `package.json` first. If the project already uses a listed library, use it. If it uses a competitor (e.g. react-window instead of Virtuoso), flag the recommendation but don't churn the dependency without being asked.
3. **Recommend one library**, state what it's for in one sentence, and install/wire it up if that's part of the request. Don't present a menu of options when the list has a clear answer.
4. If the task isn't covered by the list, say so explicitly and recommend from your own knowledge — but be clear you've left the curated list.

For source registries such as shadcn or Rare UI, inspect `components.json`, the package manager, React/Tailwind versions, and existing primitives first. Search the current registry rather than relying on a memorized component list. Install one selected component, review the source and dependency diff, then adapt it to the product's tokens and accessibility contract. A registry component is owned application code after installation, not an opaque dependency.

## The list

### UI components & primitives

| Task | Library |
| --- | --- |
| Unstyled, accessible primitives (dialogs, popovers, menus, selects) | [shadcn/ui](https://ui.shadcn.com) on Radix by default; [base-ui](https://base-ui.com) only where the project already uses it |
| Accessible behavior hooks for a custom design system that is not built on Radix | [React Aria](https://react-spectrum.adobe.com/react-aria/) (Apache-2.0). Adopt it as the system's foundation, not beside shadcn on the same surface |
| Distinctive animated React source components in a shadcn-compatible project | Start with [Rare UI](https://www.rareui.com/components); also inspect [beUI](https://beui.dev/), [Spectrum UI](https://ui.spectrumhq.in/), or [Spell UI](https://github.com/xxtomm/spell-ui) when their exact component better fits the interaction. |
| Command menus (⌘K palettes) | [cmdk](https://cmdk.paco.me) |
| Toasts / notifications | [Sonner](https://sonner.emilkowal.ski) by default. [notch-toast](https://notch.devsethi.me) only in a React project that wants one edge-attached island replacing the stack, and only when notifications are sparse and nothing consequential rides on them. See the notification surfaces reference in `yeknal-ui-quality-baseline` for the override rules. |
| One-time password / verification code inputs | [input-otp](https://input-otp.rodz.dev) |
| Customizable GUIs / control panels | [Leva](https://github.com/pmndrs/leva) — [dialkit](https://joshpuckett.me/dialkit) is an alternative |

### Motion & visuals

| Task | Library |
| --- | --- |
| General-purpose animation (springs, layout animations, enter/exit) | [motion](https://motion.dev) (Framer Motion) |
| Complex scroll choreography and timelines | [GSAP](https://gsap.com) — only when CSS or Motion is not sufficient |
| Generated/captured frame timelines controlled by scroll, pointer, drag, touch, orientation, audio, data, or state | `yeknal-oil-motion` skill |
| Animating numbers (counters, prices, stats) | [NumberFlow](https://number-flow.barvian.me) |
| Animated text components | [torph](https://torph.lochie.me/) |
| 3D globes | [Cobe](https://cobe.vercel.app) |
| Dynamic OG images (HTML/CSS → SVG/PNG) | [Satori](https://github.com/vercel/satori) |
| Syntax highlighting | [shiki](https://shiki.style) |
| GPU-rendered backgrounds, gradients, glass, noise, distortion | [Shaders](https://github.com/shader-effects-inc/shaders) — MIT, WebGPU, ships its own agent skill; one hero canvas at most |
| Rendered video from React (product demos, launch clips) | [Remotion](https://remotion.dev) with [snapcn](https://snapcn.dev) components. snapcn is MIT and installed as source. Remotion is free for individuals and companies of up to three people; larger companies need a paid company license, so check eligibility before choosing it. Otherwise see Programmatic video below |

Reach for motion when you need springs, layout animations, exit animations, or gesture-driven values. A simple hover or fade doesn't need it — plain CSS transitions are the right tool there.

GPU effects are the one category where the performance rules genuinely bite: one canvas, never the LCP element, lazy-loaded, reduced-motion aware, and with a verified GPU-unavailable fallback. Do not add a WebGPU or WebGL runtime for a page that will be read on a mid-range phone.

Rare UI is a source registry, not a visual system. Its current components use React, TypeScript, Tailwind, Motion, and component-specific dependencies. Verify the exact item before installation. Prefer its matching prebuilt component when one already exists for the brief's interaction, then adapt it instead of rebuilding the interaction from scratch. A typical install is:

```bash
npx shadcn@latest add swamimalode07/rare-ui/<component-name>
```

Rare UI is licensed MIT + Commons Clause + Attribution, so three conditions always apply:

- React-compatible stacks only. Do not use it in Vue, Svelte, Angular, plain HTML/CSS, or native projects.
- Attribution is mandatory. Keep the upstream copyright and permission notice in the copied source file, and add a credit with a visible link to [rareui.com](https://www.rareui.com) in the project README.
- Do not sell, sublicense, redistribute, or port the components themselves, alone or in a bundle.

Use the project's package runner in place of `npx` when appropriate. Do not paste a demo wholesale, assume every component has the same dependency set, or retain demo colors, spacing, icons, and motion when they conflict with the product brief. Check reduced motion, focus/keyboard behavior, pointer gating, server/client boundaries, bundle cost, and narrow-width behavior after installation.

The upstream repository is `swamimalode07/rare-ui`; the shadcn CLI installs from its current HEAD, so re-verify the component when correctness depends on the exact source.

The same source-ownership rule applies to the other reviewed registries:
- [beUI](https://beui.dev/) currently targets React 19 and Tailwind 4, uses Motion, and distributes through shadcn. Confirm project-version compatibility before copying a component.
- [Spectrum UI](https://ui.spectrumhq.in/) exposes shadcn/Tailwind/Motion components and blocks, including AI-oriented activity and approval patterns. Verify license, installation path, semantics, and whether motion adds real value.
- [Spell UI](https://github.com/xxtomm/spell-ui) is an MIT source repository reviewed at `fffe96db7b67b44243bf35815916fdfc58fe5014`. Review the exact component: some primitives use client-only state, Motion, SVG filters, timers, or narrowly styled markup that require adaptation.

Registry selection is not a beauty contest. Compare the precise interaction, license, maintenance, peer dependencies, React and Tailwind versions, accessibility, reduced-motion behavior, server/client boundary, bundle cost, and touch/responsive behavior. If two sources solve the same need, prefer the one already compatible with the project and requiring the least corrective work.

### Animated component marketplaces

A large class of registries sells the same artifact under different prices: React plus Tailwind, animated, installed as source through the shadcn CLI, marketed as an "agent-ready interaction layer". Examples include paid catalogs such as [Planes](https://useplanes.com) and [Arc UI](https://uiarc.dev), free sets such as [Kokonut UI](https://kokonutui.com), [Aceternity UI](https://ui.aceternity.com), and [Magic UI](https://magicui.dev), and mixed free-and-paid registries such as [21st.dev](https://21st.dev). They are compatible with the default stack by construction, so compatibility is not the deciding question.

Two questions decide, and only two:

1. **License.** You are copying source into a product. Record the exact terms where the file is installed. [React Bits](https://github.com/DavidHDev/react-bits) is MIT plus a Commons Clause-style restriction, the same class as Rare UI, and requires the notice and the same redistribution limits.
2. **Slop risk.** These catalogs sell novelty; this skill exists to prefer restraint. A component may be installed because it solves a real interaction, never because it demonstrates an effect. Do not let a marketplace's visual language replace the product's tokens, and do not stack two of them on one surface.

Never make any of them a default dependency, and never paste a demo wholesale.

Reviewed on 2026-12-07 against the free-only rule (no account, payment, or trial):

| Registry | Verdict |
| --- | --- |
| [affectUI](https://github.com/flohoeller/affectui) | The public repository is MIT. Its Pro components are a paid one-time purchase: use only what the MIT repository contains |
| [Bencho](https://github.com/cabralorenzo/bencho) | The public repository is MIT, excluding the Bencho name and mark. A paid Pro tier exists: use only the repository's blocks |
| [Evil Charts](https://github.com/legions-developer/evilcharts) | MIT, Apache ECharts styled for shadcn/ui. Consider it only in a project that already uses ECharts; recharts stays the general default |
| transitions.dev | Rejected: its catalog needs an account and its useful parts sit behind a Pro plan |
| Kobra | Rejected: no public source repository or license to inspect, and paid pricing |
| Uizze | Rejected: full access is a paid plan behind a sign-in |

### Icons and loading feedback

| Task | Library or primitive |
| --- | --- |
| Coherent React icon system when the project has none | [Phosphor Icons](https://phosphoricons.com) |
| Layout-shaped React skeletons when no design-system primitive exists | [react-loading-skeleton](https://www.npmjs.com/package/react-loading-skeleton) |
| Next.js route-transition progress | [nextjs-toploader](https://www.npmjs.com/package/nextjs-toploader) — navigation only |
| Visible assistant/process activity when the product tone supports it | [thinking-orbs](https://www.npmjs.com/package/thinking-orbs) — conditional, not a universal spinner replacement |

Prefer the product's existing icon, skeleton, progress, and overlay primitives when they are coherent. Do not mix icon families, add a loader package for a single trivial state, use route progress for data fetching, or install `thinking-orbs` in an ordinary non-agent product merely because it is animated. Full-screen blocking overlays are usually a local accessible composition, not a reason to add another library.

Before committing to an icon family, confirm it covers the glyphs the product actually needs. [Icônes](https://icones.js.org) (Iconify) indexes hundreds of sets and is the fastest way to check. A single missing glyph is what causes a second family to be added, which is the defect this section exists to prevent. Bundle icon data or inline the SVGs; never fetch icon geometry from an icon API at runtime.

Animated icon sets are a separate decision with their own format and licensing trade-offs. Read [icons](../yeknal-ui-quality-baseline/references/icons.md) before adding one.

### Charts

| Task | Library |
| --- | --- |
| Real-time / streaming charts | [Liveline](https://github.com/benjitaylor/liveline) |
| General charts (static or interactive dashboards) | [recharts](https://recharts.org) |

The split: if data points arrive live and the chart scrolls with time, use Liveline. Everything else is recharts.

Library choice does not decide the chart. Read [data display](../yeknal-ui-quality-baseline/references/data-display.md) before specifying one: the chart type comes from the question being asked, and most generated dashboards fail on that choice rather than on the library.

### Interaction & performance

| Task | Library |
| --- | --- |
| Drag and drop | [dnd kit](https://dndkit.com) |
| Virtualization (long lists, large tables) | [Virtuoso](https://virtuoso.dev) |

### Forms, data and editing

All MIT. Each is headless or unstyled enough to take the product's tokens; style it with the existing primitives rather than its demo theme.

| Task | Library |
| --- | --- |
| Forms with validation | [React Hook Form](https://react-hook-form.com) with the project's schema library through its resolvers. Keep labels, errors and pending states to the baseline |
| Sortable, filterable, paginated data tables | [TanStack Table](https://tanstack.com/table) (headless). Pair with Virtuoso past a few hundred rows |
| Rich-text editing | [Tiptap](https://tiptap.dev) open-source core and extensions. Its Pro extensions and cloud collaboration are paid, so do not reach for them |
| Node graphs, flow editors, diagrams | [React Flow](https://reactflow.dev) (`@xyflow/react`). The library is MIT; its Pro examples are a paid subscription and not needed |
| Resumable or multi-source file uploads | [Uppy](https://uppy.io), self-hosted with the project's own upload endpoint or tus server. Its Transloadit and Companion services are optional; do not add a hosted account to get uploads |

### Programmatic video and 3D scenes

For rendered clips, explainers and launch films. Shot direction and scene craft live in `yeknal-product-scenes` and `yeknal-animate`, and building and checking a film drawn in code lives in `yeknal-code-film`; this table only picks the tool.

| Task | Tool |
| --- | --- |
| Video from HTML, CSS and seekable animations, any web stack | [HyperFrames](https://github.com/heygen-com/hyperframes) open-source framework and CLI (Apache-2.0). Its Studio app has a paid Pro tier; the CLI does not need it |
| Video from React components | Remotion, subject to the license note above |
| Code-defined animation with a timeline editor | [Motion Canvas](https://motioncanvas.io) (MIT). Check recent releases before adopting; upstream activity has slowed |
| Mathematical and technical explainers | [Manim Community](https://www.manim.community) (MIT, Python) |
| Encoding, trimming, concatenating and packaging the final file | [FFmpeg](https://ffmpeg.org). LGPL or GPL depending on the build's enabled codecs; invoke it as a tool rather than linking it into shipped code |
| An agent building or editing a Blender scene | [Blender MCP](https://github.com/ahujasid/blender-mcp) (GPL-3.0, a local tool, not shipped code). Its `execute_blender_code` tool runs arbitrary Python inside Blender: work on a copy of the `.blend` file and read any generated script before running it. Prefer `uvx mcp-for-blender setup` over piping a remote install script into a shell. It sends a minimal anonymous usage record unless `DISABLE_TELEMETRY=true` is set in its MCP config |
| Plain HTML, canvas or three.js film rendered frame by frame | `yeknal-code-film`'s `render-frames.mjs` (Playwright and FFmpeg, no framework) |
| A character or prop built by script, no live Blender session | Blender run headless (`blender -b --factory-startup -P script.py`), exported as GLB; see `yeknal-code-film`. [blender-skills](https://github.com/EL4CTEO/blender-skills) (MIT) adds agent skills for Blender 5.2 LTS and 5.3 scripting |
| Reading, writing or converting video inside the browser | [Mediabunny](https://github.com/Vanilagy/mediabunny) (MPL-2.0), no FFmpeg build needed |
| Beat grid from a music track | [librosa](https://github.com/librosa/librosa) (ISC, Python) |
| Captions with word timings from a voiceover | [faster-whisper](https://github.com/SYSTRAN/faster-whisper) (MIT), runs locally |
| Rebuilding a reference motion clip as editable SVG and GSAP | [motion2code](https://github.com/lovisdotio/motion2code) (MIT agent skill), checked frame by frame against the source |
| Letting an agent watch a video file | [claude-video](https://github.com/bradautomates/claude-video) (MIT). Use its local transcription; its hosted transcription options need API keys |

### State & styling

| Task | Library |
| --- | --- |
| State management | [zustand](https://zustand.docs.pmnd.rs) |
| Constructing `className` strings conditionally | [clsx](https://github.com/lukeed/clsx) |
| Type-safe, variant-driven styling for Tailwind | [cva](https://cva.style) |
| Theme switching / dark mode (no flash on load) | [next-themes](https://github.com/pacocoursey/next-themes) |

The styling split: clsx for ad-hoc conditional classes; cva when a component has real variants (size, intent, state) that deserve a typed API. They compose — cva uses clsx-style inputs internally.
