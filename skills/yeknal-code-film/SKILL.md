---
name: yeknal-code-film
description: "Build and verify films drawn entirely in code (HTML canvas, three.js, Remotion, HyperFrames or headless Blender) and rendered frame by frame to MP4: a timing file as the master clock, every frame a pure function of time, numbers instead of adjectives, and motion measured rather than judged from stills. Use for animated loops, explainers, mascot films and launch clips made without a video editor, and for turning a screen recording into a product demo."
metadata:
  last-reviewed: "2026-12-22"
  source: "https://x.com/flxrnc/status/2120207374250049675"
  adapted: "Method from @flxrnc's public article 'The Fable 5.2 Motion Playbook' (2026-11-10), reworded; no prompts copied. Scripts written for this catalog."
---

# Code film

A code film is a page that can draw any moment of itself on demand, then gets rendered one frame at a time into a video file. The render is never captured from the screen and nothing is timed by hand. A recording may be source material, once it has been split into frames. When a film made this way fails, it usually fails in one of four ways: the hero is a dot, the picture froze while every check passed, the loop stutters at the seam, or the preview and the render disagree. This skill prevents all four by construction and measures for them before anyone calls the film done.

## Where this fits

| Need | Use |
| --- | --- |
| Deciding whether a video is justified, which shots, pacing, captions, "land, hold, cut" | `yeknal-animate` [rendered video](../yeknal-animate/references/rendered-video.md), first |
| Building, rendering and checking the film in code | this skill |
| A real screen recording cut into a short product demo | this skill, starting with [screen recording to demo](references/recording-to-demo.md) |
| A single faux product still or a loop of five seconds or less | `yeknal-product-scenes` |
| Motion inside a working interface | `yeknal-animate` |
| Frames scrubbed by scroll, pointer or drag on a page | `yeknal-oil-motion` |
| Models, textures, HDRIs, archival footage | `yeknal-free-assets` |
| Choosing between Remotion, HyperFrames, Motion Canvas, Manim, three.js | `yeknal-pick-ui-library` |

`rendered-video.md` decides what the film should say. This skill makes it, and makes it the same every time it renders.

## Rules

1. **The score is the clock.** Write `timing.json` first: tempo, beat grid, and every event as a frame number. Hops, cuts, camera moves and sound hits are all read from it, and nothing is nudged by hand. One frame per beat is `fps × 60 / BPM` (120 BPM at 60 fps is 30 frames).
2. **Every frame is a pure function of t.** No `Date.now()`, no unseeded `Math.random()`, no position carried from the last frame. Springs are written in closed form, not integrated step by step. If frame 300 drawn cold is not identical to frame 300 drawn after frame 299, the film is broken, even if it looks fine in preview.
3. **Numbers, not adjectives.** "Premium", "smooth", "bouncy" and "cinematic" give you the model's defaults. Write roughness 0.38, key light 3200 K, 35 mm, `cubic-bezier(0.16, 1, 0.3, 1)`, damping ratio 0.5. [Direction](references/direction.md) has the conversion table.
4. **Measure the hero.** Give the main subject a minimum width in pixels per shot (for example 170 px at 1080p) and measure it. First drafts always frame too wide.
5. **Design collisions out.** Give every moving thing a path that cannot meet another: separate lanes, a plane behind, a grid. A collision that cannot happen needs no fix.
6. **Fix on stills, then render.** One round of notes on a contact sheet of the beat frames costs seconds. A full render costs minutes, and each re-render after a late framing note costs minutes again.
7. **Stills cannot prove motion.** A reviewer that checks stills will pass a frozen film. Run [motion QA](references/motion-qa.md) on the rendered file, then watch it at 1x with sound.
8. **Loops render frames 0 to N−1.** Frame N is frame 0 again, and a doubled frame shows as a stutter at the seam.
9. **The builder does not review.** The check is done by a fresh context or a person who did not write the frame code, and every result is reported as a number.
10. **Define done.** Done means the full-length file renders, every QA check passes with its number, and the notes list what changed. A timeout, a missing font or a locked file is an obstacle to fix, not a reason to stop and ask.

## Workflow

1. **Gate it.** Read `rendered-video.md` and settle the idea at its crudest: one sentence per shot. If it does not land as boxes and placeholder text, polish will not rescue it.
2. **Write the brief** with the fields in [direction](references/direction.md): subject, time, palette, type, shots, easing, holds, bans, QA stills and loop. Every field is a number, a hex value or a frame range.
3. **Write `timing.json`.** If there is music, derive the beats from the audio (librosa's beat tracker) rather than typing them.
   For a screen recording, find the action and result frames and choose the crop first, with [screen recording to demo](references/recording-to-demo.md).
4. **Build to the contract** in [render pipeline](references/render-pipeline.md): `window.renderAt(t)` draws time `t` from `t` alone, `window.__ready` turns true only after every asset loads, and `?render=1` stops the live loop. For a 3D character or prop, build it with [Blender by script](references/blender-by-script.md) and load the exported GLB.
5. **Stills round.** Render the beat frames to a contact sheet. Fix framing, hero size and focus on the stills, once.
6. **Seek check.** `node scripts/render-frames.mjs --url <page> --fps 60 --seek <frame>`. It must pass before any full render.
7. **Draft render** at 30 fps, then run `node scripts/motion-qa.mjs draft.mp4 --loop --hero-color <hex> --hero-min <px>`. Fix every freeze you did not plan for.
8. **Final render** at full rate, with motion blur if wanted (`--subframes 16 --shutter 0.45`) and the audio track (`--audio`). Then run motion QA again on the final file, because loudness and the true peak have to be measured after the AAC encode.
9. **Watch it yourself** at 1x with the sound on. Check the seam, then the first two seconds.

## Spend

Visual work at high effort uses up usage limits quickly. Storyboards, stills and notes do not need the effort level that an unattended build does, so raise it only for the build. In scripts, set the model explicitly on every command. `yeknal-agent-cost-control` owns the method for choosing these.

## Output

1. **The film**: the final file's path, size, duration, frame count and the exact command that rendered it.
2. **The QA report**: `motion-qa.mjs --out` JSON plus the PASS/FAIL lines, the seek check result, and the hero's smallest width per shot.
3. **Sources**: `timing.json`, the brief, and the asset ledger from `yeknal-free-assets` if any asset came from outside.
4. **Not checked**: anything not watched at 1x with sound, platform limits not confirmed against the current upload rules, and any shot whose hero colour also appears in the background, which makes the width measurement unreliable.
