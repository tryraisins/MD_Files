# Provenance and Credits

This catalog adapts and consolidates material from several upstream authors. Each adapted skill keeps the upstream license notice it shipped with, and this file records source, license, and attribution status. Original Yeknal skills are credited to this repository.

Licensing rule: permissive upstreams (MIT, Apache-2.0) require retaining the copyright and license notice; nothing here is re-licensed without compliance. Where a skill is an independent re-write of an idea rather than a copy, we still credit the source in good faith.

Legend: **Explicit** = `metadata.source` in frontmatter. **Notice** = bundled `LICENSE`/`NOTICE` file with an identifiable holder. **Name-match** = exact skill name published by an upstream on skills.sh. **Reference** = cites an author's public work as inspiration without copying.

## Explicit provenance

| Skill | Upstream | License | Notice | Status |
| --- | --- | --- | --- | --- |
| `yeknal-frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) (`skills/frontend-design`) | Apache-2.0 | `LICENSE.txt` | OK |
| `yeknal-frontend-design` (`references/marketing-pages.md`, `showcase-direction.md`, `dials-and-arsenal.md`, `advanced-techniques.md`) | [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) at `ce26fc25` | MIT | `LICENSE-taste-skill.txt` | OK |
| `yeknal-i-have-adhd` | [ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd) | MIT | `LICENSE.txt` | OK |
| `yeknal-mobile-app-design` | [Appllama/appllama-skills](https://github.com/Appllama/appllama-skills) | MIT | `LICENSE.txt` | OK |
| `yeknal-oil-motion` | [oil-oil/oil-motion](https://github.com/oil-oil/oil-motion) | MIT | `LICENSE.txt` | OK |
| `yeknal-verification-harness` | [cursor/plugins](https://github.com/cursor/plugins) (`pstack/skills/create-verification-skill`) | MIT | `LICENSE.txt` | OK |
| `yeknal-verification-audit` | [cursor/plugins](https://github.com/cursor/plugins) (`pstack/skills/maintain-verification-skill`) | MIT | `LICENSE.txt` | OK |
| `yeknal-security-audit` | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) (`skills/security-audit`) | MIT | `LICENSE.txt` | OK |

## Derived with bundled notice

| Skill(s) | Upstream / holder | License | Notice |
| --- | --- | --- | --- |
| `yeknal-notion` (hub; consolidates the former knowledge-capture, meeting-intelligence and research-documentation skills) | Notion Labs, Inc. | MIT | `LICENSE.txt` |
| `yeknal-deploy` (Vercel reference) | Vercel | MIT | `references/licenses/vercel.txt` |
| `yeknal-research-analysis` | NeetigyaShah/deep-research | MIT | `LICENSE.deep-research.txt` |
| `yeknal-playwright` | Microsoft (playwright-cli) | Apache-2.0 | `LICENSE.txt`, `NOTICE.txt` |
| `yeknal-figma-implement-design` | Figma | Apache-2.0 | `LICENSE.txt` |
| `yeknal-aspnet-core`, `yeknal-winui-app` | Microsoft | Apache-2.0 | `LICENSE.txt` |
| `yeknal-doc`, `yeknal-pdf`, `yeknal-slides`, `yeknal-spreadsheet`, `yeknal-jupyter-notebook` | Anthropic document skills | Apache-2.0 | `LICENSE.txt` |
| `yeknal-imagegen`, `yeknal-sora`, `yeknal-speech`, `yeknal-transcribe`, `yeknal-openai-docs`, `yeknal-chatgpt-apps` | OpenAI | Apache-2.0 | `LICENSE.txt` |
| `yeknal-deploy` (Cloudflare reference), (Netlify reference), (Render reference) | Cloudflare, Netlify, Render | Apache-2.0 | `references/licenses/cloudflare.txt`, `netlify.txt`, `render.txt` |
| `yeknal-sentry` | Sentry | Apache-2.0 | `LICENSE.txt` |
| `yeknal-linear` | Linear | Apache-2.0 | `LICENSE.txt` |
| `yeknal-gh-address-comments`, `yeknal-gh-fix-ci` | GitHub | Apache-2.0 | `LICENSE.txt` |
| `yeknal-develop-web-game`, `yeknal-screenshot`, `yeknal-yeet` | packaged reference/openai | Apache-2.0 | `LICENSE.txt` |
| `yeknal-security-best-practices`, `yeknal-security-ownership-map`, `yeknal-security-threat-model` | original workflow; incorporates openai/plugins review | Apache-2.0 | `LICENSE.txt` |

## Derivatives with MIT notices added

These match upstream skill names published on skills.sh. They are MIT-licensed upstream, and each now bundles the upstream MIT notice plus `metadata.source` / `source-commit`.

| Skill(s) | Upstream | License |
| --- | --- | --- |
| `yeknal-frontend-design` (`references/marketing-pages.md`, `showcase-direction.md`, `dials-and-arsenal.md`, `advanced-techniques.md`; notice in `LICENSE-taste-skill.txt`), archived `yeknal-design-taste-frontend`, `yeknal-design-taste-frontend-v1`, `yeknal-redesign-existing-projects`, archived `yeknal-high-end-visual-design`, `yeknal-minimalist-ui`, `yeknal-industrial-brutalist-ui`, `yeknal-stitch-design-taste`, `yeknal-gpt-taste`, `yeknal-full-output-enforcement`, `yeknal-image-to-code`, `yeknal-imagegen-frontend-web`, `yeknal-imagegen-frontend-mobile`, `yeknal-brandkit` | [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) (Copyright 2026 Leonxlnx) | MIT |
| `yeknal-animate` (absorbs the former `yeknal-emil-design-eng` reference material) | [emilkowalski/skills](https://github.com/emilkowalski/skills) (Copyright 2026 Emil Kowalski) | MIT |
| `yeknal-break-ui` | [emilkowalski/skills](https://github.com/emilkowalski/skills) (Copyright 2026 Emil Kowalski) | MIT |
| `yeknal-performance` (`references/layout-shift.md`, notice in `references/layout-shift.LICENSE.txt`) | [emilkowalski/skills `fix-layout-shift`](https://github.com/emilkowalski/skills/tree/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/fix-layout-shift) at `f2a50de` (Copyright 2026 Emil Kowalski); method and cause catalog reworded, script not vendored | MIT |
| `yeknal-ambition` | [DannyMac180/skills](https://github.com/DannyMac180/skills) (`be-ambitious`) (Copyright 2026 Dan McAteer) | MIT |

## Attribution-only (non-permissive or reference)

| Skill(s) | Obligation |
| --- | --- |
| `yeknal-pick-ui-library`, `yeknal-frontend-design`, `yeknal-redesign-existing-projects` | Rare UI (`swamimalode07/rare-ui`, MIT + Commons Clause + Attribution). Source is not vendored; any project that installs a Rare UI component must keep the notice in the copied source and add a README credit linking to rareui.com. |
| `yeknal-animate`, `yeknal-animate-expo`, `yeknal-find-animation-opportunities`, `yeknal-improve-animations`, `yeknal-prototype`, `yeknal-review-animations` | Reference/inspiration: Emil Kowalski's design-engineering philosophy (animations.dev, emilkowal.ski). No source copied. |
| `yeknal-mobile-app-design`, `yeknal-ui-quality-baseline` | Reference/inspiration: Emil Kowalski's mobile-native web guidance (emilkowal.ski, animations.dev). Adapted into the shared UI baseline's mobile web platform layer; no source copied. |
| `yeknal-design-reference-research` | Research reads live products/galleries; keeps source attribution in notes and must not present borrowed work as original. |
| `yeknal-ui-quality-baseline`, `yeknal-ui-ux-designer` | Reference/inspiration: Irene Pereyra, *Universal Principles of UX*. Independently synthesized guidance on context, user agency, research, entry paths, tradeoffs, and learning after launch; no book text or illustrations reproduced. |
| `yeknal-ui-quality-baseline`, `yeknal-ui-ux-designer`, `yeknal-animate`, `yeknal-mobile-app-design` | Reference/inspiration: Irene Pereyra, Studio Anton & Irene, *The Accessible Design Reference & Specification Book*. Original synthesis on accessible behavior, media, research, and handoff; technical requirements checked against linked W3C guidance and MDN. Detailed checks live in the shared baseline's accessibility reference; no book text or assets bundled. |
| `yeknal-ui-quality-baseline`, `yeknal-design-reference-research` | Reviewed [ibelick/ui-skills](https://github.com/ibelick/ui-skills) (Julien Thibeaut) as a reference only; an 8-word shingle scan found no verbatim overlap, so no upstream notice is bundled. |
| `yeknal-legacy-sweep` | Original production-code, failure-triage and campaign material. The test evidence gate is adapted independently from the audit concepts in [openclaw/openclaw test-audit](https://github.com/openclaw/openclaw/blob/main/.agents/skills/test-audit/SKILL.md) (previously shipped as `yeknal-test-audit`); no source text copied. |
| `yeknal-domain-modeling` | Adapted independently from [mattpocock/skills domain-modeling](https://github.com/mattpocock/skills/blob/f3fc5632f401156837ee3872f14fe33ccf1024ea/skills/engineering/domain-modeling/SKILL.md) at `f3fc5632f401156837ee3872f14fe33ccf1024ea` (MIT); no source text copied. |
| `yeknal-ambition` | Reference/inspiration: Felix Rieseberg, [How to be more ambitious: A tutorial for humans with models](https://felixrieseberg.com/how-to-be-more-ambitious-a-tutorial-for-humans-with-models/) (13 October 2026). Altitude, range, the contract boundary and the outside-check rule are independently synthesized; no article text or examples are reproduced. |
| `yeknal-agent-cost-control` | Method adapted independently from [Cloudflare, cutting our inference bill by 68%](https://blog.cloudflare.com/obsessive-inference-optimization/); no source text or code copied, and its figures are presented as one team's reference case rather than a benchmark. |
| `yeknal-agent-readable-site` | Structure informed by the public ScrollLaunch prompt [Make your whole site readable by AI agents](https://www.scrolllaunch.com/prompts/ai-readable-site) (reviewed 2026-10-26); no prompt text, route scaffolding, or marketing copy is reproduced. The `ai.txt` and AI Discovery Files guidance is written against the live [AI Visibility specification](https://www.ai-visibility.org.uk/specifications/) (ai.txt v1.7.0, set v1.14.0, CC BY 4.0), not against the prompt's older bracketed form. The platform tiers, the honest-status table and the coverage checker are original, because the source prompt assumes a server host and makes no platform distinction. |
| `yeknal-ui-quality-baseline`, `yeknal-animate`, `yeknal-review-animations`, `yeknal-frontend-design` (formerly `yeknal-design-taste-frontend`), `yeknal-slopscan` | Reviewed [Nutlope/hallmark](https://github.com/nutlope/hallmark) (MIT) as a peer design skill: its rule-identifier scheme, dealt-direction mechanic, and precision AI-tell list informed our own originals; no source text copied. Its `eval/` harness is the reference for our harness design. |
| `yeknal-animate` (frame budget reference) | Reviewed [emilkowalski/skills `animation-performance`](https://github.com/emilkowalski/skills) (MIT, Copyright 2026 Emil Kowalski) as reference; our reference states the invariants and diagnosis order, not upstream text. Emil Kowalski is already credited above for `yeknal-animate`, `yeknal-break-ui`, and the reference set. |
| `yeknal-animate` (rendered video reference), `yeknal-design-reference-research` | Reviewed [MotionVideo](https://motionvideo.xyz/en) on 2026-10-26 as a gallery of AI-made motion clips. Its public technique categories informed the wording of our own technique table; no clip, prompt, or skill text is copied, and its separately sold skill pack is not vendored. |
| `yeknal-pick-ui-library`, `yeknal-ui-quality-baseline` | Reviewed [Arc UI](https://uiarc.dev), [Shaders](https://github.com/shader-effects-inc/shaders) (MIT), [snapcn](https://snapcn.dev) (MIT), and [React Bits](https://github.com/DavidHDev/react-bits) (MIT + Commons Clause) as library references only. React Bits is not vendored; any project copying its source must keep its notice and observe the Commons Clause. |
| `yeknal-frontend-design` (formerly `yeknal-design-taste-frontend`), `yeknal-slopscan` | The precision tell list is an independent rewrite informed by publicly discussed AI-tell patterns, including Hallmark's floor. Wording is ours. |
| `yeknal-product-scenes` | Reviewed [Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow) by Benji Taylor on 2026-11-03, including its `LICENSE` (MIT, Copyright 2026 Benji Taylor), `NOTICE.md` and `README`. Only the source is MIT: `NOTICE.md` records app icons taken from product bundles, brand artwork under SVGL, payment-icons, Cryptocurrency Icons and third-party marks, and states that product and OS names grant no trademark rights. None of that artwork is copied, and the kit is not vendored. The claim-first structure, honesty rules, composition geometry, and capture verification are written here. |
| `yeknal-design-reference-research` | `references/reference-match-loop.md` adapts the workflow in a public X post by Chris ([@everestchris6](https://x.com/everestchris6/status/2128132931738886162)), reviewed 2026-12-07: record reference values, build per section, score each capture with a fresh reviewer, repair until matched. No text or images copied. The 1–5 match anchors, plateau stop, conformance gate and design-system promotion are written here. |
| `yeknal-animate` (`references/rendered-video.md`, "The idea before the polish") | Ideas from Kit Langton's public post on making videos with AI ([@kitlangton](https://x.com/kitlangton/status/2128243598760284608)), reviewed 2026-12-07. Reworded; no text copied. |
| `yeknal-ui-quality-baseline`, `yeknal-animate` (method review, 2026-12-07) | Reviewed for method, wording ours: [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0; surface modes, batched visual review, loaded-symbol rule), [MengTo/Skills](https://github.com/MengTo/Skills) `no-ai-design-slop` (MIT; removal test), [scrolltide/ui-skill](https://github.com/scrolltide/ui-skill) (MIT; sample data that adds up; the paid-library funnel is not used), [willdphan/willphan-skills](https://github.com/willdphan/willphan-skills) `ui-wireframe-reveal` (MIT; stills before renders). [remotion-dev/skills](https://github.com/remotion-dev/skills) has no license file and was not used. No text copied. |
| `yeknal-code-film`, `yeknal-agent-cost-control` (effort by stage), `yeknal-orchestration-specialists` (team guardrails), `yeknal-animate` and `yeknal-review-animations` (frame-rate-independent loops) | Method adapted from @flxrnc's public X article "The Fable 5.2 Motion Playbook" ([post](https://x.com/flxrnc/status/2120207374250049675), 2026-11-10), reviewed 2026-12-13: the timing file as master clock, the `renderAt(t)` contract, measured motion QA, numbers instead of adjectives, and its "when it goes wrong" notes. Reworded; none of its prompts or scripts copied. `render-frames.mjs` and `motion-qa.mjs` were written for this catalog. Third-party benchmark and pricing figures in the article were not carried over. |
| `yeknal-oil-motion` (scroll checkpoints, one scroll moment) | Adapted from the checks in [scrolltide/ai-studio-skill](https://github.com/scrolltide/ai-studio-skill) (skill text and scripts MIT, Copyright 2026 Scrolltide), reviewed 2026-12-13. Reworded; no script vendored. Its bundled site builds are under separate terms that forbid redistribution and were not used. |
| `yeknal-testing-strategy` (how much to run), `yeknal-orchestration-specialists` (other agents' warnings), `yeknal-agent-cost-control` (effort per model, cache lifetime) | Informed by Anthropic's [Prompting Claude Opus 5.6](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6) and [Getting the most out of Opus 5.6](https://claude.dev/blog/getting-the-most-out-of-opus-5-6), reviewed 2026-12-22. Reworded; no sample prompt copied. |
| `yeknal-code-film` (`references/recording-to-demo.md`) | Workflow ideas from @unicodef1wn's public X article on product demos ([post](https://x.com/unicodef1wn/status/2135111594661064860)), reviewed 2026-12-22: find the action and result frames, test three crops, bridge with one real element, trim leading silence, check six stills. Reworded; no prompt copied. The commands, frame extraction for `renderAt`, resolution limit and privacy check are written here. |
| `yeknal-code-graph` | Reviewed [SpannerCG](https://github.com/cloudspannerecosystem/spannercg) (MIT) on 2026-12-22 as a peer. The idea of answering "what depends on this and which tests reach it" informed `--impact`; no code copied. |
| `yeknal-security-audit` (`references/WEB-PROOF.md`) | Written for this catalog. Reviewed [OpenHack](https://github.com/openhackai/OpenHack) (AGPL-3.0) on 2026-12-22, whose pentest checklist pairs each class with a proof. Only that general idea is used; no text copied, and the source-proof and "not enough" columns are ours. |

## Original skills (no upstream identified)

`yeknal-add-changelog`, `yeknal-agent-cost-control`, `yeknal-animate`, `yeknal-animate-expo`, `yeknal-apple-design`, `yeknal-application-security`, `yeknal-brainstorm`, `yeknal-cleanup`, `yeknal-content-seo`, `yeknal-dead-code-hunter`, `yeknal-engineering-specialists`, `yeknal-finalize`, `yeknal-free-assets`, `yeknal-frontend-developer`, `yeknal-git`, `yeknal-human-ai-interface-design`, `yeknal-implement`, `yeknal-launch-readiness`, `yeknal-markdown-management`, `yeknal-nextjs-developer`, `yeknal-orchestration-specialists`, `yeknal-project-handoff`, `yeknal-review`, `yeknal-skill-router`, `yeknal-slopscan` (derived from the SlopLens rule catalog in the author's own Slop Detector project; the catalog itself remains full SlopLens material), `yeknal-testing-strategy`, `yeknal-troubleshoot`, `yeknal-ui-quality-baseline`, `yeknal-design-reference-research`, `yeknal-ui-ux-designer`, `yeknal-write-swift` (Apple/Swift guidance is referenced, not copied).

## Actions

1. Done: `ibelick/ui-skills` was reviewed as a reference only (no verbatim overlap); no upstream notice is required.
2. Keep the Rare UI attribution requirement visible wherever a Rare UI component can be installed. React Bits carries an identical MIT + Commons Clause restriction and follows the same rule.
3. Keep the README and npm README Credits sections aligned with this file when upstreams change.
4. `yeknal-animation-vocabulary` is archived under `archive/skills/`; its principle definitions were folded into `yeknal-animate/references/motion-principles.md`. It is no longer an installed skill.
