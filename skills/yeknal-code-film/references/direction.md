# Direction

A model follows a precise brief precisely and a vague one by falling back on its defaults. Every field below takes a number, a hex value or a frame range. If a field cannot be filled in, the shot is not designed yet.

## Brief fields

| Field | Write | Not |
| --- | --- | --- |
| Subject | One idea per shot, as an event: "lands on the tall crate on the frame the note hits" | "a fun scene" |
| Time | Duration, fps, frame count, resolution: 8 s, 60 fps, 480 frames, 1920×1080 | "short" |
| Palette | Background, ink, one accent, as hex | "warm colours" |
| Type | Face, weight, size, tracking: Archivo 800, 96 px, −0.04 em | "bold title" |
| Shots | What moves, from which frame to which frame, which lens | "dynamic camera" |
| Easing | A curve or a spring: `cubic-bezier(0.16, 1, 0.3, 1)`, damping 0.8 | "smooth" |
| Holds | Stillness while text is read: about 0.3 s per word plus 0.5 s | "enough time" |
| Bans | The defaults you do not want, by name: glow orbs, purple gradients, fade-in on everything, zooms | nothing |
| QA | The still times to check before calling it done, and the minimum hero width | "make sure it looks good" |
| Loop | "Frame N−1 flows into frame 0 in pose, velocity, camera and light" | "loops" |

Named bans work. A default disappears once it is named in the Bans line, and models also add labels and subheaders nobody asked for, so say "only the text listed here appears on screen".

## Adjectives to numbers

| Adjective | What you get | What to write |
| --- | --- | --- |
| premium | anything shiny | roughness 0.38, clearcoat 0.35 |
| cool | blue light | key 3200 K, rim 7500 K |
| modern | a slow zoom | 35 mm, f/2.8, cut on the beat |
| smooth | ease-in-out | `cubic-bezier(0.16, 1, 0.3, 1)` |
| bouncy | random overshoot | spring, damping ratio 0.5, two bounces |
| fast cuts | a cut every second | cut on the beat: frames per beat = fps × 60 / BPM |

## Springs

The damping ratio `c / (2√(km))` decides how a landing feels.

| Ratio | Behaviour | Use for |
| --- | --- | --- |
| 1.0 | no overshoot | text, UI, anything read |
| 0.8 | one small bounce | products, cards, logos |
| 0.5 | two bounces | characters, mascots, comedy |

Write the spring as a closed-form function of time since contact, so the renderer can jump to any frame and land on the same pose:

```js
// Offset from rest at time s after release, starting at x0 with no velocity.
// zeta = 1 is critically damped; 0 < zeta < 1 overshoots.
function spring(s, { x0 = 1, omega = 24, zeta = 0.5 } = {}) {
  if (s <= 0) return x0;
  if (zeta >= 1) return x0 * (1 + omega * s) * Math.exp(-omega * s);
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return x0 * Math.exp(-zeta * omega * s) * (Math.cos(wd * s) + (zeta * omega / wd) * Math.sin(wd * s));
}
```

## Timing values

- Entrance easing `cubic-bezier(0.16, 1, 0.3, 1)`; exit `cubic-bezier(0.7, 0, 0.84, 0)`, 40 to 50% shorter than the entrance; pop `cubic-bezier(0.34, 1.56, 0.64, 1)`.
- Hero reveal 600 to 900 ms. Entrances inside a shot follow `rendered-video.md` (200 to 400 ms).
- Stagger: letters 1 frame, words 60 to 120 ms, list items 40 to 80 ms.
- Overlap: the next move starts 30 to 50% into the last one.
- Squash and stretch, volume kept: crouch 1.2 × 0.75, takeoff 0.85 × 1.28, landing 1.25 × 0.75.
- Follow-through: limbs lag about 4 frames, tails, ties and scarves about 6.
- A hop eases in the air and spends longer near the landing pose, so the face reads at speed.

## Camera

- Lenses: 35 mm for the room, 50 mm for the action, 85 mm for the face.
- Focus follows the hero's real depth on every frame, never a fixed distance. Cap the hero's own motion blur so the face stays sharp.
- Hero at least a fixed pixel width in every main shot (170 px at 1080p is a working floor for a small character on a phone). Measure it per shot.
- Energy comes from cuts on the beat, not from zooms or whip pans. A good angle holds for a whole beat.
- Shake the camera only on an impact.
- Text is fully in frame or fully out, never half cut.
- The last frame is the image. Nothing under it.

## Sound

- Every sound hit is read from `timing.json` and lands one frame after its picture event (16.7 ms at 60 fps): the eye sees the impact and the ear confirms it.
- Synthesized sound and public-domain scores avoid licensing work. Anything sampled goes in the `yeknal-free-assets` ledger.

## Follow-up notes

The first prompt starts the film; the notes make it good. A useful note names the frame times, the measured number and the target: "the hero is under 170 px at 2, 7 and 13 s; cameras at key height, at least 170 px wide in every main shot". A note that says "make it pop" gets a default.

## Agent teams

When one director splits a long film across agents:

- Each department gets a different brief and its own folder: score (`timing.json`), layout (approval stills), animation (closed-form moves from the score), look (one approved style frame), reviewer.
- The reviewer built nothing and tries to break each shot with numbers: freezes, seam, seek, hero width, contact frames, text readable at half size.
- Limits are numbers: at most 2 render processes at a time, at most 3 revisions per shot before the director decides. Without a number, parallel runs multiply.
- Keep the shared rulebook short. A rule stays only while it prevents a real bug.
