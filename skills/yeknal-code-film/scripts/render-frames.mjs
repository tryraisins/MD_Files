#!/usr/bin/env node
/**
 * render-frames.mjs
 *
 * Render a code-drawn film frame by frame into an MP4, or check that a frame
 * renders the same when it is reached cold and in sequence.
 *
 * The page must follow the contract in references/render-pipeline.md:
 *   window.renderAt(t)  draws exactly time t, in seconds, from t alone
 *   window.__ready      true only after fonts, models and textures load
 *   ?render=1           in the URL stops any live animation loop
 *
 * Usage:
 *   node render-frames.mjs --url http://127.0.0.1:8000/film.html --seconds 8 --fps 60 --out film.mp4
 *   node render-frames.mjs --url ... --seconds 8 --subframes 16 --shutter 0.45 --out film.mp4
 *   node render-frames.mjs --url ... --seconds 8 --audio score.wav --out film.mp4
 *   node render-frames.mjs --url ... --fps 60 --seek 300
 *
 * Options:
 *   --width 1920 --height 1080   viewport size (default 1920x1080)
 *   --subframes K                render K sub-frames per frame and average them (motion blur)
 *   --shutter S                  fraction of the frame interval the sub-frames span (default 0.5)
 *   --channel chrome             use an installed browser instead of Playwright's bundled one
 *                                (PW_CHANNEL works too)
 *   --ready-timeout ms           how long to wait for window.__ready (default 60000)
 *
 * Requires: Playwright in the project (npm i -D playwright, or playwright-core with --channel)
 * and ffmpeg on PATH. Frames 0 to N-1 are rendered, never frame N, so a loop has no double frame.
 *
 * Exit codes: 0 done, 1 seek mismatch, 2 usage or render error.
 */

import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

function parseArgs(argv) {
  const args = {
    url: null, seconds: null, fps: 60, width: 1920, height: 1080, out: "film.mp4",
    subframes: 1, shutter: 0.5, audio: null, seek: null,
    channel: process.env.PW_CHANNEL || null, readyTimeout: 60000
  };
  const numeric = new Set(["seconds", "fps", "width", "height", "subframes", "shutter", "seek", "readyTimeout"]);
  const names = {
    "--url": "url", "--seconds": "seconds", "--fps": "fps", "--width": "width", "--height": "height",
    "--out": "out", "--subframes": "subframes", "--shutter": "shutter", "--audio": "audio",
    "--seek": "seek", "--channel": "channel", "--ready-timeout": "readyTimeout"
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--help" || token === "-h") {
      console.log("See the header of render-frames.mjs for usage.");
      process.exit(0);
    }
    const key = names[token];
    if (!key) throw new Error(`Unknown argument: ${token}`);
    const value = argv[i + 1];
    if (value === undefined) throw new Error(`${token} needs a value`);
    i += 1;
    args[key] = numeric.has(key) ? Number(value) : value;
    if (numeric.has(key) && !Number.isFinite(args[key])) throw new Error(`${token} must be a number`);
  }
  if (!args.url) throw new Error("--url is required");
  if (args.seek === null && !(args.seconds > 0)) throw new Error("--seconds is required to render");
  if (!Number.isInteger(args.subframes) || args.subframes < 1) throw new Error("--subframes must be a whole number of 1 or more");
  if (!(args.shutter > 0 && args.shutter <= 1)) throw new Error("--shutter must be above 0 and at most 1");
  const url = new URL(args.url);
  url.searchParams.set("render", "1");
  args.url = url.toString();
  return args;
}

async function loadPlaywright() {
  const fromProject = createRequire(path.join(process.cwd(), "package.json"));
  for (const name of ["playwright", "playwright-core"]) {
    try {
      return fromProject(name);
    } catch {
      // try the next name
    }
  }
  try {
    return await import("playwright");
  } catch {
    throw new Error("Playwright is not installed in this project. Run: npm i -D playwright && npx playwright install chromium");
  }
}

function gpuArgs() {
  const base = ["--enable-gpu", "--ignore-gpu-blocklist"];
  if (process.platform === "win32") return [...base, "--use-angle=d3d11"];
  if (process.platform === "darwin") return [...base, "--use-angle=metal"];
  return base;
}

async function openPage(browser, args) {
  const page = await browser.newPage({ viewport: { width: args.width, height: args.height } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(args.url, { waitUntil: "load" });
  try {
    await page.waitForFunction(() => window.__ready === true, null, { timeout: args.readyTimeout });
  } catch {
    const detail = errors.length ? ` Page errors: ${errors.join(" | ")}` : "";
    throw new Error(`window.__ready was not true after ${args.readyTimeout} ms.${detail}`);
  }
  const hasRenderAt = await page.evaluate(() => typeof window.renderAt === "function");
  if (!hasRenderAt) throw new Error("window.renderAt(t) is not defined on the page.");
  return page;
}

async function frameAt(page, t) {
  await page.evaluate((time) => window.renderAt(time), t);
  return page.screenshot({ type: "png" });
}

function startFfmpeg(args) {
  const rate = args.fps * args.subframes;
  const input = ["-y", "-f", "image2pipe", "-framerate", String(rate), "-i", "-"];
  if (args.audio) input.push("-i", args.audio);
  const filters = [];
  if (args.subframes > 1) {
    const k = args.subframes;
    filters.push(`tmix=frames=${k}`, `select='eq(mod(n\\,${k})\\,${k - 1})'`, `setpts=N/(${args.fps}*TB)`);
  }
  const video = ["-c:v", "libx264", "-preset", "slow", "-crf", "16", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", String(args.fps)];
  if (filters.length) video.unshift("-vf", filters.join(","));
  const audio = args.audio ? ["-c:a", "aac", "-b:a", "192k", "-shortest"] : [];
  const child = spawn("ffmpeg", [...input, ...video, ...audio, "-movflags", "+faststart", args.out], {
    stdio: ["pipe", "ignore", "pipe"]
  });
  let log = "";
  child.stderr.on("data", (chunk) => {
    log = (log + chunk.toString()).slice(-4000);
  });
  const done = new Promise((resolve, reject) => {
    child.on("error", (error) => reject(new Error(`Could not start ffmpeg (is it on PATH?): ${error.message}`)));
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited with ${code}:\n${log}`))));
  });
  return { child, done };
}

function write(stream, buffer) {
  return new Promise((resolve, reject) => {
    stream.write(buffer, (error) => (error ? reject(error) : resolve()));
  });
}

async function render(browser, args) {
  const total = Math.round(args.seconds * args.fps);
  const page = await openPage(browser, args);
  const ffmpeg = startFfmpeg(args);
  const started = Date.now();
  try {
    for (let i = 0; i < total; i += 1) {
      for (let s = 0; s < args.subframes; s += 1) {
        const offset = args.subframes > 1 ? (s / args.subframes) * args.shutter : 0;
        await write(ffmpeg.child.stdin, await frameAt(page, (i + offset) / args.fps));
      }
      if (i % args.fps === 0) process.stdout.write(`\rframe ${i + 1}/${total}`);
    }
  } finally {
    ffmpeg.child.stdin.end();
  }
  await ffmpeg.done;
  const secs = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`\rrendered ${total} frames (0 to ${total - 1}) at ${args.fps} fps in ${secs} s -> ${args.out}`);
}

async function seekCheck(browser, args) {
  const frame = args.seek;
  if (!Number.isInteger(frame) || frame < 1) throw new Error("--seek needs a frame number of 1 or more");
  const t = frame / args.fps;
  const cold = await openPage(browser, args);
  const coldShot = await frameAt(cold, t);
  const warm = await openPage(browser, args);
  for (let i = Math.max(0, frame - args.fps); i < frame; i += 1) await frameAt(warm, i / args.fps);
  const warmShot = await frameAt(warm, t);
  const revisit = await frameAt(cold, t);
  const coldMatches = coldShot.equals(warmShot);
  const stable = coldShot.equals(revisit);
  if (coldMatches && stable) {
    console.log(`seek check passed: frame ${frame} is identical cold, after frames ${Math.max(0, frame - args.fps)}-${frame - 1}, and on a second draw`);
    return 0;
  }
  await writeFile(`seek-${frame}-cold.png`, coldShot);
  await writeFile(`seek-${frame}-sequential.png`, warmShot);
  await writeFile(`seek-${frame}-redraw.png`, revisit);
  if (!coldMatches) console.log(`seek check FAILED: frame ${frame} differs cold and after the frames before it. State is carried between frames.`);
  if (!stable) console.log(`seek check FAILED: frame ${frame} differs when drawn twice. Something reads a clock or an unseeded random.`);
  console.log(`wrote seek-${frame}-cold.png, seek-${frame}-sequential.png and seek-${frame}-redraw.png`);
  return 1;
}

async function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    return 2;
  }
  const { chromium } = await loadPlaywright();
  const launch = { args: gpuArgs() };
  if (args.channel) launch.channel = args.channel;
  const browser = await chromium.launch(launch);
  try {
    if (args.seek !== null) return await seekCheck(browser, args);
    await render(browser, args);
    return 0;
  } finally {
    await browser.close();
  }
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error.message);
    process.exit(2);
  }
);
