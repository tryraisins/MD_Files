# Render pipeline

## The page contract

Every film, whatever draws it, exposes one function and one flag. With them, any agent or script can draw any frame on its own, check it and fix it.

```js
window.renderAt = (t) => {        // draw exactly time t, in seconds
  updateEverythingFrom(t);        // no clocks, no unseeded random, no accumulated state
  renderer.render(scene, camera);
};
const live = !new URLSearchParams(location.search).has("render");
if (live) renderer.setAnimationLoop((ms) => renderAt((ms / 1000) % DURATION));
window.__ready = true;            // only after fonts, models and textures have loaded
```

- `renderAt` may be async; the render script awaits it.
- Randomness comes from a seeded generator keyed by an index, such as particle id, never by call order.
- Set `__ready` only after `document.fonts.ready` and every loader has finished. A missing font renders as a fallback without any warning.
- Assets are local files. No network fetch during a render.

Remotion and HyperFrames already work this way: a composition is a function of the frame number, and they ship their own renderers. Use their renderers for their projects. `scripts/render-frames.mjs` is for plain HTML, canvas and three.js films.

## Rendering

```bash
python -m http.server 8000          # or any static server, from the film's folder
node <skill>/scripts/render-frames.mjs --url http://127.0.0.1:8000/film.html --seconds 8 --fps 60 --out film.mp4
```

- It loads Playwright from the current project (`npm i -D playwright && npx playwright install chromium`). With `playwright-core` and `--channel chrome` it uses the installed Chrome and downloads nothing.
- It asks Chromium for the GPU (ANGLE on D3D11 for Windows, Metal for macOS). A WebGL canvas does not need `preserveDrawingBuffer`.
- It renders frames 0 to N−1 and pipes PNGs into ffmpeg as H.264 High, yuv420p, CRF 16, faststart.
- `--seek <frame>` renders no film. It draws that frame cold, after the second of frames before it, and twice on the same page, and fails if any of the three differ. It saves the PNGs so you can see what changed.
- `--subframes K --shutter S` draws K sub-frames spread over fraction S of each frame interval and averages them: motion blur. 16 sub-frames at a 0.45 shutter is a good final setting; it multiplies render time by K, so use 1 for drafts.
- `--audio file.wav` muxes the soundtrack as AAC 192k and trims it to the picture.

Capturing the finished film with a screen recorder is not a substitute: it drops frames and ties the result to the machine's speed. A recording used as source footage is different; see [screen recording to demo](recording-to-demo.md).

## Beats from audio

When the music already exists, take the beat grid from it rather than typing it:

```python
# pip install librosa
import json, librosa, numpy as np
y, sr = librosa.load("score.wav")
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
fps = 60
json.dump({"bpm": float(np.atleast_1d(tempo)[0]), "beats": [round(t * fps) for t in beats]}, open("beats.json", "w"))
```

Check the result by ear against the first four bars before building on it. The tracker's estimates drift: on a 120 BPM click track it reported about 117.5 BPM, with beats a frame early or late. When the tempo is known and constant, keep the first beat and snap the rest to the exact grid.

## Captions

Most views are muted, so captions ship (`rendered-video.md`). For a voiceover, [faster-whisper](https://github.com/SYSTRAN/faster-whisper) (MIT) produces word-level timestamps locally. Write them into `timing.json` and draw the captions in `renderAt`, so they follow the same clock as the picture.

## Export for X

These are the rules X stated when this was written. Confirm them against the platform's current upload guidance before a launch.

- Video: H.264 High, yuv420p, up to 60 fps, AAC audio, faststart. `render-frames.mjs` already writes this.
- Sound: −14 LUFS integrated, true peak at or below −2 dBTP, measured on the final encoded file. AAC raises peaks, so a mix that passes before encoding can clip after it. Run `motion-qa.mjs` on the file you will upload.
- GIF: up to 15 MB, 1280 × 1080, 350 frames, and 300 million pixels in total (width × height × frames). A 6 s loop at 50 fps is 300 frames and fits at 960 × 960, not at 1080 × 1080. At 60 fps it is 360 frames, over the cap.
- Other platforms have their own limits. Check them; do not reuse these.

## Tools

| Tool | Use | Terms |
| --- | --- | --- |
| [three.js](https://github.com/mrdoob/three.js) | 3D in the page | MIT |
| [Remotion](https://github.com/remotion-dev/remotion) | Video in React, own renderer, official agent skills | Free for individuals and companies of up to 3 people; larger companies need a license |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | HTML compositions rendered to video, built for agents | Apache-2.0 |
| [Mediabunny](https://github.com/Vanilagy/mediabunny) | Read, write and convert video in the browser, no ffmpeg | MPL-2.0 |
| [librosa](https://github.com/librosa/librosa) | Beat tracking | ISC |
| [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | Local transcription with word timestamps | MIT |
| ffmpeg | Encode, measure, export | LGPL/GPL builds; installed, not vendored |
