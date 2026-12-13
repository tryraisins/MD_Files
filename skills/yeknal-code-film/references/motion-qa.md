# Motion QA

A model that reviews stills will approve a frozen film. In one reported video pipeline, about 100 of 160 seconds of graphics sat frozen, five checking sessions passed it, and it stayed broken until a person pressed play. Stills show pose and framing. Only the rendered file shows whether anything moved.

## Run it

```bash
node <skill>/scripts/motion-qa.mjs film.mp4 --loop --hero-color D97757 --hero-min 170 --out qa-report.json
```

| Check | What fails it | Options |
| --- | --- | --- |
| Delivery | Not H.264, not yuv420p, or `mdat` before `moov` (no faststart) | none |
| Freezes | Any still stretch of 0.5 s or longer that is not declared | `--freeze-min`, `--freeze-db`, `--allow-freeze 7.5-9` (repeatable) |
| Motion graph | Not a pass or fail: change per second, printed. Every planned move should show as a bump, and a flat stretch you did not plan for is a bug | none |
| Seam (`--loop`) | The last frame jumps to the first by more than a normal step, or is a copy of it (frame N was rendered) | none |
| Hero width | The hero colour spans fewer pixels than the minimum in any sample | `--hero-color`, `--hero-min`, `--hero-tolerance 40`, `--sample 0.25` |
| Loudness | Integrated loudness more than 1 LU from −14 LUFS, or true peak above −2 dBTP. Skipped, and said so, when there is no audio | `--lufs`, `--lufs-range`, `--peak-max` |

Exit 0 means every check passed, 1 means a check failed, and 2 means the file could not be read. Run it on a 30 fps draft for speed, then again on the final file, because loudness and the true peak change in the AAC encode.

The hero measurement counts pixels within the tolerance of one colour. It is reliable for a flat-coloured character and unreliable when that colour also appears in the set, or when lighting moves the hero far from it. In those shots, measure from the page instead: project the hero's bounding box to screen space inside `renderAt` and log it.

## Seek check

Run it before the first full render:

```bash
node <skill>/scripts/render-frames.mjs --url http://127.0.0.1:8000/film.html --fps 60 --seek 300
```

"Differs cold and after the frames before it" means state is carried between frames. "Differs when drawn twice" means something reads a clock or an unseeded random. Either way, the render will not match the preview.

## The reviewer

- The reviewer did not write the frame code. A fresh context or a person tries to break each shot: freezes, seam, seek, hero width, feet on their contact frames, text readable at half size.
- Times come from tools, not from the model. A command reads the clock and the file; the model does not type a timestamp it believes.
- Results are numbers. "Looks good" is not a result.
- Last, a person watches the whole film at 1x, muted and then with sound, and watches the seam. No tool replaces this.

## When it goes wrong

| Symptom | Fix |
| --- | --- |
| The agent stops and asks whether to continue | Restate the definition of done (full-length file rendered, every check passing with its number) and list the obstacles it may fix without asking |
| Long thinking, no output | Lower the effort one level. The highest level can spend its whole thinking budget before drawing anything |
| The hero is tiny | Set a minimum width in pixels per main shot, and ask for the measured width per shot back |
| The hero's face is soft | Make focus track the hero's actual depth every frame, use a longer lens for close shots, and limit the hero's own motion blur |
| Checks passed but the film is frozen | Run `motion-qa.mjs` on a 30 fps draft and treat every undeclared freeze as a bug |
| Sound early or late | Read every sound hit from `timing.json` and place it one frame after its picture event |
| A stutter at the loop point | Render frames 0 to N−1, and match pose, velocity, camera and light between the last frame and the first |
| Preview and render land differently | Replace integrated motion with closed-form functions of t; carry no state between frames |
| Objects pass through each other | Change the layout so their paths cannot meet, rather than correcting frames |
| Zooms used for energy | Ban zooms in the brief; cut on the beat and hold each angle for at least a beat |
| Text clipped at the frame edge | Require every word to be fully inside the frame or fully outside it |
| Labels and subheaders nobody asked for | List the only text allowed on screen |
| Default looks (purple gradients, glow orbs, lens flares) | Name each one in the Bans line |

## Related tools

| Tool | Use | License |
| --- | --- | --- |
| [motion2code](https://github.com/lovisdotio/motion2code) | Rebuilds a reference motion video as SVG + GSAP and checks it frame by frame against the source | MIT |
| [chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | Lets the agent inspect and record its own page | Apache-2.0 |
| [claude-video](https://github.com/bradautomates/claude-video) | `/watch`: frames and a transcript from a video file for the agent to read. Local transcription is optional; its hosted transcription options need API keys | MIT |
