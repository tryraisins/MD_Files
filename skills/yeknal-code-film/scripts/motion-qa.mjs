#!/usr/bin/env node
/**
 * motion-qa.mjs
 *
 * Measure a rendered film instead of judging it from stills. Zero dependencies
 * beyond ffmpeg and ffprobe on PATH.
 *
 * Usage:
 *   node motion-qa.mjs film.mp4
 *   node motion-qa.mjs film.mp4 --loop --hero-color D97757 --hero-min 170
 *   node motion-qa.mjs film.mp4 --allow-freeze 7.5-9 --out qa-report.json
 *
 * Checks:
 *   freezes    ffmpeg freezedetect: every still stretch of --freeze-min seconds (default 0.5)
 *   motion     frame-to-frame change per second, printed as a graph; every planned move should be a bump
 *   seam       with --loop: the last frame must flow into the first like any other step,
 *              and must not be a copy of it (that means frame N was rendered)
 *   hero       with --hero-color: width in pixels of the pixels matching that colour,
 *              sampled every --sample seconds (default 0.25); under --hero-min is a failure
 *   loudness   when there is audio: integrated loudness near -14 LUFS, true peak at or below -2 dBTP,
 *              measured on this file, after encoding
 *   delivery   H.264, yuv420p, faststart (moov before mdat)
 *
 * Options: --freeze-db -60, --freeze-min 0.5, --hero-tolerance 40, --lufs -14, --lufs-range 1,
 *          --peak-max -2, --allow-freeze a-b (repeatable, seconds), --out report.json
 *
 * Exit codes: 0 every check passed, 1 a check failed, 2 usage or probe error.
 */

import { spawn } from "node:child_process";
import { open, writeFile } from "node:fs/promises";
import process from "node:process";

function parseArgs(argv) {
  const args = {
    file: null, loop: false, heroColor: null, heroMin: null, heroTolerance: 40, sample: 0.25,
    freezeDb: -60, freezeMin: 0.5, lufs: -14, lufsRange: 1, peakMax: -2, allow: [], out: null
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    const next = () => {
      const value = argv[i + 1];
      if (value === undefined) throw new Error(`${token} needs a value`);
      i += 1;
      return value;
    };
    const num = () => {
      const value = Number(next());
      if (!Number.isFinite(value)) throw new Error(`${token} must be a number`);
      return value;
    };
    if (token === "--help" || token === "-h") {
      console.log("See the header of motion-qa.mjs for usage.");
      process.exit(0);
    } else if (token === "--loop") args.loop = true;
    else if (token === "--hero-color") args.heroColor = next().replace(/^#/, "");
    else if (token === "--hero-min") args.heroMin = num();
    else if (token === "--hero-tolerance") args.heroTolerance = num();
    else if (token === "--sample") args.sample = num();
    else if (token === "--freeze-db") args.freezeDb = num();
    else if (token === "--freeze-min") args.freezeMin = num();
    else if (token === "--lufs") args.lufs = num();
    else if (token === "--lufs-range") args.lufsRange = num();
    else if (token === "--peak-max") args.peakMax = num();
    else if (token === "--out") args.out = next();
    else if (token === "--allow-freeze") {
      const [a, b] = next().split("-").map(Number);
      if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) throw new Error("--allow-freeze takes start-end in seconds, like 7.5-9");
      args.allow.push([a, b]);
    } else if (token.startsWith("--")) throw new Error(`Unknown argument: ${token}`);
    else if (!args.file) args.file = token;
    else throw new Error(`Unexpected argument: ${token}`);
  }
  if (!args.file) throw new Error("Give the video file to check.");
  if (args.heroColor && !/^[0-9a-fA-F]{6}$/.test(args.heroColor)) throw new Error("--hero-color takes a hex colour like D97757");
  return args;
}

function run(command, argv, { binary = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, argv, { stdio: ["ignore", "pipe", "pipe"] });
    const out = [];
    let err = "";
    child.stdout.on("data", (chunk) => out.push(chunk));
    child.stderr.on("data", (chunk) => {
      err += chunk.toString();
    });
    child.on("error", (error) => reject(new Error(`Could not start ${command} (is it on PATH?): ${error.message}`)));
    child.on("close", (code) => {
      const stdout = Buffer.concat(out);
      if (code !== 0) reject(new Error(`${command} exited with ${code}:\n${err.slice(-2000)}`));
      else resolve({ stdout: binary ? stdout : stdout.toString(), stderr: err });
    });
  });
}

/** Stream raw frames of a fixed byte size from ffmpeg and hand each one to onFrame. */
function eachFrame(argv, frameBytes, onFrame) {
  return new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", argv, { stdio: ["ignore", "pipe", "pipe"] });
    let pending = Buffer.alloc(0);
    let index = 0;
    let err = "";
    child.stdout.on("data", (chunk) => {
      pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
      while (pending.length >= frameBytes) {
        onFrame(pending.subarray(0, frameBytes), index);
        index += 1;
        pending = pending.subarray(frameBytes);
      }
    });
    child.stderr.on("data", (chunk) => {
      err += chunk.toString();
    });
    child.on("error", (error) => reject(new Error(`Could not start ffmpeg (is it on PATH?): ${error.message}`)));
    child.on("close", (code) => (code === 0 ? resolve(index) : reject(new Error(`ffmpeg exited with ${code}:\n${err.slice(-2000)}`))));
  });
}

async function probe(file) {
  const { stdout } = await run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file]);
  const data = JSON.parse(stdout);
  const video = data.streams.find((s) => s.codec_type === "video");
  if (!video) throw new Error("No video stream in the file.");
  const audio = data.streams.find((s) => s.codec_type === "audio") || null;
  const [num, den] = String(video.avg_frame_rate || video.r_frame_rate).split("/").map(Number);
  return {
    width: video.width, height: video.height, codec: video.codec_name, profile: video.profile,
    pixFmt: video.pix_fmt, fps: den ? num / den : num, duration: Number(data.format.duration),
    frames: video.nb_frames ? Number(video.nb_frames) : null, audio: audio ? audio.codec_name : null
  };
}

async function faststart(file) {
  const handle = await open(file, "r");
  try {
    const { size } = await handle.stat();
    const header = Buffer.alloc(8);
    let offset = 0;
    while (offset + 8 <= size) {
      await handle.read(header, 0, 8, offset);
      let length = header.readUInt32BE(0);
      const type = header.toString("latin1", 4, 8);
      if (type === "moov") return true;
      if (type === "mdat") return false;
      if (length === 1) {
        const big = Buffer.alloc(8);
        await handle.read(big, 0, 8, offset + 8);
        length = Number(big.readBigUInt64BE(0));
      }
      if (length < 8) return null;
      offset += length;
    }
    return null;
  } finally {
    await handle.close();
  }
}

async function freezes(file, args) {
  const { stderr } = await run("ffmpeg", ["-hide_banner", "-i", file, "-vf", `freezedetect=n=${args.freezeDb}dB:d=${args.freezeMin}`, "-map", "0:v:0", "-f", "null", "-"]);
  const found = [];
  let start = null;
  for (const line of stderr.split(/\r?\n/)) {
    const s = line.match(/freeze_start: ([\d.]+)/);
    const e = line.match(/freeze_end: ([\d.]+)/);
    if (s) start = Number(s[1]);
    if (e && start !== null) {
      found.push([start, Number(e[1])]);
      start = null;
    }
  }
  if (start !== null) found.push([start, null]);
  return found;
}

async function motion(file, info) {
  const w = 96;
  const h = Math.max(2, Math.round((info.height / info.width) * w / 2) * 2);
  const size = w * h;
  const steps = [];
  let first = null;
  let prev = null;
  let last = null;
  await eachFrame(["-hide_banner", "-loglevel", "error", "-i", file, "-vf", `scale=${w}:${h},format=gray`, "-f", "rawvideo", "-"], size, (frame) => {
    const copy = Buffer.from(frame);
    if (!first) first = copy;
    if (prev) {
      let sum = 0;
      for (let i = 0; i < size; i += 1) sum += Math.abs(copy[i] - prev[i]);
      steps.push(sum / size);
    }
    prev = copy;
    last = copy;
  });
  let seam = null;
  if (first && last && first !== last) {
    let sum = 0;
    for (let i = 0; i < size; i += 1) sum += Math.abs(first[i] - last[i]);
    seam = sum / size;
  }
  return { steps, seam };
}

async function heroWidths(file, info, args) {
  const r = parseInt(args.heroColor.slice(0, 2), 16);
  const g = parseInt(args.heroColor.slice(2, 4), 16);
  const b = parseInt(args.heroColor.slice(4, 6), 16);
  const tol = args.heroTolerance;
  const { width, height } = info;
  const bytes = width * height * 3;
  const widths = [];
  await eachFrame(["-hide_banner", "-loglevel", "error", "-i", file, "-vf", `fps=1/${args.sample}`, "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], bytes, (frame, index) => {
    const counts = new Uint16Array(width);
    for (let y = 0; y < height; y += 1) {
      const row = y * width * 3;
      for (let x = 0; x < width; x += 1) {
        const p = row + x * 3;
        if (Math.abs(frame[p] - r) <= tol && Math.abs(frame[p + 1] - g) <= tol && Math.abs(frame[p + 2] - b) <= tol) counts[x] += 1;
      }
    }
    let lo = -1;
    let hi = -1;
    for (let x = 0; x < width; x += 1) {
      if (counts[x] >= 2) {
        if (lo < 0) lo = x;
        hi = x;
      }
    }
    widths.push({ t: Number((index * args.sample).toFixed(3)), px: lo < 0 ? 0 : hi - lo + 1 });
  });
  return widths;
}

async function loudness(file) {
  const { stderr } = await run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const summary = stderr.slice(stderr.lastIndexOf("Summary:"));
  const integrated = summary.match(/I:\s+(-?[\d.]+|-inf) LUFS/);
  const peak = summary.match(/True peak:[\s\S]*?Peak:\s+(-?[\d.]+|-inf) dBFS/);
  return {
    integrated: integrated ? Number(integrated[1]) : null,
    truePeak: peak ? Number(peak[1]) : null
  };
}

function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))];
}

function graph(steps, fps) {
  const perSecond = [];
  for (let i = 0; i < steps.length; i += Math.round(fps)) {
    const slice = steps.slice(i, i + Math.round(fps));
    perSecond.push(slice.reduce((a, b) => a + b, 0) / slice.length);
  }
  const max = Math.max(...perSecond, 0.0001);
  return perSecond.map((v, s) => `${String(s).padStart(4)}s ${"#".repeat(Math.round((v / max) * 40)).padEnd(40)} ${v.toFixed(2)}`);
}

async function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    return 2;
  }
  const info = await probe(args.file);
  const checks = [];
  const add = (name, pass, detail) => checks.push({ name, pass, detail });

  add("delivery: codec", info.codec === "h264", `${info.codec} ${info.profile || ""}`.trim());
  add("delivery: pixel format", info.pixFmt === "yuv420p", info.pixFmt);
  const fast = await faststart(args.file);
  add("delivery: faststart", fast === true, fast === null ? "could not read the atom order" : fast ? "moov before mdat" : "mdat before moov");

  const frozen = await freezes(args.file, args);
  const unexpected = frozen.filter(([s, e]) => !args.allow.some(([a, b]) => s >= a - 0.05 && (e ?? info.duration) <= b + 0.05));
  add("freezes", unexpected.length === 0, frozen.length
    ? frozen.map(([s, e]) => `${s.toFixed(2)}-${e === null ? "end" : e.toFixed(2)} s${unexpected.some((u) => u[0] === s) ? " (not allowed)" : " (allowed)"}`).join(", ")
    : "none");

  const { steps, seam } = await motion(args.file, info);
  const lines = graph(steps, info.fps);
  if (args.loop) {
    const normal = percentile(steps.filter((v) => v > 0.01), 0.95);
    const median = percentile(steps, 0.5);
    if (seam === null) add("seam", false, "fewer than two frames");
    else if (seam < 0.01 && median > 0.01) add("seam", false, `last frame equals the first (${seam.toFixed(3)}): frame N was rendered, so the loop shows a double frame`);
    else add("seam", seam <= normal * 1.5 + 0.05, `last to first ${seam.toFixed(2)}, normal step up to ${normal.toFixed(2)}`);
  }

  let widths = null;
  if (args.heroColor) {
    widths = await heroWidths(args.file, info, args);
    const visible = widths.filter((w) => w.px > 0);
    const smallest = visible.reduce((m, w) => (w.px < m.px ? w : m), visible[0] || { t: null, px: 0 });
    if (args.heroMin !== null) {
      const under = visible.filter((w) => w.px < args.heroMin);
      add("hero width", under.length === 0 && visible.length > 0, visible.length
        ? `smallest ${smallest.px} px at ${smallest.t} s; ${under.length} of ${visible.length} samples under ${args.heroMin} px; absent in ${widths.length - visible.length}`
        : "hero colour not found in any sample");
    } else {
      add("hero width", true, visible.length ? `smallest ${smallest.px} px at ${smallest.t} s (no minimum given)` : "hero colour not found");
    }
  }

  let loud = null;
  if (info.audio) {
    loud = await loudness(args.file);
    add("loudness: integrated", loud.integrated !== null && Math.abs(loud.integrated - args.lufs) <= args.lufsRange, `${loud.integrated} LUFS, target ${args.lufs} +-${args.lufsRange}`);
    add("loudness: true peak", loud.truePeak !== null && loud.truePeak <= args.peakMax, `${loud.truePeak} dBTP, limit ${args.peakMax}`);
  }

  console.log(`${args.file}: ${info.width}x${info.height}, ${info.fps.toFixed(3)} fps, ${info.duration.toFixed(2)} s, ${info.frames ?? "?"} frames, audio ${info.audio ?? "none (loudness skipped)"}`);
  console.log("\nchange per second (each planned move should show as a bump):");
  for (const line of lines) console.log(line);
  console.log("");
  for (const c of checks) console.log(`${c.pass ? "PASS" : "FAIL"}  ${c.name}: ${c.detail}`);

  const report = { file: args.file, checkedAt: new Date().toISOString(), info, checks, freezes: frozen, motionPerFrame: steps.map((v) => Number(v.toFixed(3))), seam, heroWidths: widths, loudness: loud };
  if (args.out) {
    await writeFile(args.out, JSON.stringify(report, null, 2));
    console.log(`\nreport: ${args.out}`);
  }
  return checks.every((c) => c.pass) ? 0 : 1;
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error.message);
    process.exit(2);
  }
);
