# Screen recording to demo

Use this when the source is a real screen recording and the deliverable is a short product demo. The recording is evidence of what the product does, so the film may crop, cut, hold and mask it. It may not redraw it. Settle the claim and the shots with [rendered video](../../yeknal-animate/references/rendered-video.md) first.

## 1. Find the two moments

Everything hangs on two frames: the **action** (the control visibly changes state) and the **result** (the outcome is on screen and readable). Never take the action time from a description or a click log. Recordings often show the press a few frames late.

```bash
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,avg_frame_rate,r_frame_rate,nb_frames,duration -of default=nw=1 demo.mp4
ffmpeg -i demo.mp4 -vf "fps=2,scale=480:-2,tile=5x4" contact-%02d.png
ffmpeg -ss 3.5 -i demo.mp4 -t 1 -vf "fps=30" near-action-%03d.png
```

The contact sheet has one tile every 0.5 s, reading left to right. Use it to pick the neighbourhood, then step frame by frame around each moment. Record for both: the source time, a still, and the centre and size of the control as a percentage of the frame. If either moment is not in the recording, stop and ask for a new take. Do not invent the missing screen.

## 2. Turn the recording into frames

Seeking a `<video>` element inside `renderAt` can land on a neighbouring frame, which breaks the rule that every frame is a function of `t`. Extract images at the film's frame rate and index them:

```bash
mkdir -p frames && ffmpeg -i demo.mp4 -vf "fps=30" -q:v 2 frames/%05d.jpg
```

- Load every image the film uses before setting `window.__ready`.
- Put the cut list in `timing.json` as pairs of film frame and source frame, so dead waiting time is removed by data rather than by hand.
- In Remotion, use its frame-accurate video component instead of extracted images.
- Keep the source file untouched and write every output to a new name.

## 3. Budget the frames

Write this before any motion. A 12-second demo at 30 fps, 360 frames:

| Frames | Beat |
| --- | --- |
| 0–29 | Open on the starting state |
| 30–59 | Ease toward the control, using the measured centre |
| 60 | The action lands. The camera has stopped |
| 61–299 | Cut the waiting, then reveal the result |
| 300–359 | The result, completely still |

Keep `tapFrame`, `zoomScale` and `holdFrames` as named values in `timing.json`. Size the final hold from the words the viewer must read, with one second as the floor.

## 4. Choose the crop on stills

Render the action frame at three scales, for example 1.2, 1.6 and 2.0, side by side. Take the tightest one that keeps the control's whole label visible with clear space on both sides (48 px at 1080 wide is a good floor). This costs seconds and prevents the usual failure, a zoom that cuts off the label explaining the button.

A crop enlarges source pixels. If the chosen crop is narrower in source pixels than the output, it will look soft: record again at a higher resolution, or zoom less.

## 5. Bridge with one real element

Carry one element that exists on both sides of the cut: the pressed button growing into the panel it opens, a number becoming the first point of its chart, a slider edge wiping in the finished state.

- Match the element's position, size and colour at the first frame of the move.
- Reveal the result with a mask over the real result frame. Never retype or rebuild interface text, because the model will get the font, the copy or the data wrong.
- Remove every temporary overlay before the hold starts.
- If no element is clearly visible on both sides, use a plain cut.

## 6. Put the click on the frame

Sound files often begin with silence. At 30 fps, 100 ms of it puts the click three frames after the press.

```bash
ffmpeg -i click.wav -af "silenceremove=start_periods=1:start_threshold=-45dB" click-trimmed.wav
```

Check the waveform after trimming, because a quiet attack can be cut too. Then place the first sharp peak on `tapFrame`. If the recording already has a clean click, use it and add nothing.

## 7. Keep captions out of the way

- Two lines at most, in a box whose size is fixed for the whole phrase. Highlighting a word must not move its neighbours.
- Check the caption box against the control at the action frame and against the result at the hold. Move the caption, not the interface.
- For vertical video, also keep it clear of the platform's own controls along the bottom and right edges. Measure those on a current screenshot from the target app, because they change.
- Read the transcript for product names before burning it in.

## 8. Check six frames, then the file

Before the full render, make a labelled sheet of the first frame, the frame before the action, the action, the middle of the bridge, the first hold frame and the last frame. Look for clipped labels, doubled elements and leftover overlays.

After it, the final hold is a freeze you planned, so declare it. Measured motion QA still has to catch the ones you did not plan:

```bash
node <skill>/scripts/motion-qa.mjs demo-v1.mp4 --allow-freeze 10-12
```

Then watch it at 1x, muted and with sound.

## Before it is published

Recordings carry real data. Look through the extracted frames for names, email addresses, tokens, notifications, other tabs and customer records. Record again with sample data rather than blurring, and label nothing as real that was staged.
