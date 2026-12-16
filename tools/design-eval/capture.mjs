#!/usr/bin/env node
"use strict";

// Captures the deterministic evidence a design judge needs: full-page
// screenshots at three widths, the same at reduced motion, and measurements
// that a reviewer should not have to take on trust.
//
// With --steps it walks a multi-step flow instead: one numbered screenshot per
// step at each width, stopping at any account, payment or bot-check wall.
//
// Playwright is required. This script refuses to fabricate evidence when it is
// missing: a run with no screenshots is worse than no run.

import fs from "node:fs";
import path from "node:path";

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const value = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
    out[key] = value;
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));

const USAGE =
  "usage: node tools/design-eval/capture.mjs --url <url> --out <run-dir> [--label <arm>] [--timeout <ms>]\n" +
  "       node tools/design-eval/capture.mjs --steps <flow.json> --out <run-dir> [--url <start-url>] [--timeout <ms>]";

if ((!args.url && !args.steps) || !args.out) {
  console.error(USAGE);
  process.exit(2);
}

// A flow file is validated before any browser starts, so a typo costs nothing.
const STEP_ACTIONS = ["goto", "click", "fill", "press", "waitFor", "wait", "scroll"];

function loadFlow(file) {
  let flow;
  try {
    flow = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`cannot read steps file ${file}: ${error.message}`);
  }
  if (Array.isArray(flow)) flow = { steps: flow };
  const problems = [];
  if (!Array.isArray(flow.steps) || flow.steps.length === 0) problems.push("`steps` must be a non-empty array");
  const start = args.url || flow.url;
  if (!start) problems.push("give the start URL as `url` in the file or --url");
  (flow.steps || []).forEach((step, index) => {
    const where = `step ${index + 1}`;
    if (!step || typeof step !== "object") return problems.push(`${where} is not an object`);
    if (!step.name || !/^[a-z0-9][a-z0-9-]*$/.test(step.name)) {
      problems.push(`${where} needs a kebab-case \`name\``);
    }
    const actions = Object.keys(step).filter((key) => STEP_ACTIONS.includes(key));
    if (actions.length > 1) problems.push(`${where} has more than one action (${actions.join(", ")}); split it`);
    const unknown = Object.keys(step).filter((key) => !STEP_ACTIONS.includes(key) && !["name", "note", "capture", "only"].includes(key));
    if (unknown.length) problems.push(`${where} has unknown keys: ${unknown.join(", ")}`);
    if (step.only !== undefined && (!Array.isArray(step.only) || step.only.length === 0)) {
      problems.push(`${where} \`only\` must be a non-empty array of widths`);
    }
    if (step.fill && (typeof step.fill !== "object" || !step.fill.target || typeof step.fill.value !== "string")) {
      problems.push(`${where} fill needs { "target": ..., "value": "..." }`);
    }
  });
  const widths = flow.widths || ["390", "1440"];
  (flow.steps || []).forEach((step, index) => {
    (Array.isArray(step?.only) ? step.only : []).forEach((name) => {
      if (!widths.map(String).includes(String(name))) problems.push(`step ${index + 1} \`only\` names width ${name}, which this flow does not capture`);
    });
  });
  widths.forEach((name) => {
    if (!VIEWPORTS.some((viewport) => viewport.name === String(name))) problems.push(`unknown width ${name}`);
  });
  if (problems.length) throw new Error(`invalid steps file ${file}:\n  - ${problems.join("\n  - ")}`);
  return { start, steps: flow.steps, widths: widths.map(String) };
}

const VIEWPORTS = [
  { name: "390", width: 390, height: 844 },
  { name: "768", width: 768, height: 1024 },
  { name: "1440", width: 1440, height: 900 },
];

const REDUCED = ["390", "1440"];

let FLOW = null;
if (args.steps) {
  try {
    FLOW = loadFlow(args.steps);
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
}

async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    return null;
  }
}

const measurePage = () => {
  const root = document.documentElement;
  const images = Array.from(document.images);

  // Only rendered controls count. Hidden textareas, off-screen inputs and
  // display:none descendants are not in the accessibility tree and must not be
  // reported as unnamed controls.
  const isRendered = (element) => {
    if (element.hasAttribute("hidden")) return false;
    if (element.closest("[hidden]")) return false;
    if (element.getAttribute("aria-hidden") === "true") return false;
    if (element.disabled) return false;
    const style = window.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return false;
    if (typeof element.checkVisibility === "function") {
      if (!element.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })) return false;
    }
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    return true;
  };

  const focusables = Array.from(
    document.querySelectorAll(
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'
    )
  ).filter(isRendered);

  const unnamedControls = focusables.filter((element) => {
    const text = (element.innerText || "").trim();
    const label = element.getAttribute("aria-label");
    const labelledBy = element.getAttribute("aria-labelledby");
    const title = element.getAttribute("title");
    const alt = element.querySelector("img[alt]");
    const svgTitle = element.querySelector("svg title");
    // A label element associated by `for`, or a wrapping label, is a real name.
    const associatedLabels = element.labels ? element.labels.length : 0;
    const wrappedLabel = element.closest("label") ? 1 : 0;
    return (
      !text &&
      !label &&
      !labelledBy &&
      !title &&
      !alt &&
      !svgTitle &&
      !associatedLabels &&
      !wrappedLabel
    );
  });

  return {
    title: document.title,
    lang: root.getAttribute("lang"),
    scrollWidth: root.scrollWidth,
    innerWidth: window.innerWidth,
    horizontalOverflow: root.scrollWidth > window.innerWidth + 1,
    h1Count: document.querySelectorAll("h1").length,
    headings: Array.from(document.querySelectorAll("h1, h2")).slice(0, 24).map((heading) => ({
      level: heading.tagName.toLowerCase(),
      text: (heading.textContent || "").trim().replace(/\s+/g, " ").slice(0, 80),
    })),
    imageCount: images.length,
    imagesMissingAlt: images.filter((image) => !image.hasAttribute("alt")).length,
    focusableCount: focusables.length,
    unnamedControlCount: unnamedControls.length,
    bodyTextLength: (document.body?.innerText || "").length,
    hasViewportMeta: Boolean(document.querySelector('meta[name="viewport"]')),
    themeColor: document.querySelector('meta[name="theme-color"]')?.getAttribute("content") || null,
    largestContentfulPaint: window.__designEvalLcp || null,
  };
};

// A teardown studies the public part of a flow. It stops where a visitor would
// have to hand over an identity, a card, or proof of being human.
const detectWall = () => {
  const visible = (element) => {
    if (element.closest("[hidden], [aria-hidden='true']")) return false;
    const style = window.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const any = (selector) => Array.from(document.querySelectorAll(selector)).some(visible);
  if (/^just a moment/i.test(document.title) || any('iframe[src*="recaptcha"], iframe[src*="hcaptcha"], iframe[src*="challenges.cloudflare.com"], .g-recaptcha, .h-captcha, .cf-turnstile')) {
    return "bot-check";
  }
  if (any('input[autocomplete^="cc-"], input[name*="cardnumber" i], iframe[src*="js.stripe.com"], iframe[src*="paypal.com"], iframe[src*="braintree"], iframe[src*="adyen"]')) {
    return "payment";
  }
  if (any('input[autocomplete="one-time-code"]')) return "one-time-code";
  if (any('input[type="password"]')) return "password";
  return null;
};

// Fields a teardown must never type into, whatever the flow file says.
const isSensitiveField = (element) => {
  const type = (element.getAttribute("type") || "").toLowerCase();
  const autocomplete = (element.getAttribute("autocomplete") || "").toLowerCase();
  const name = `${element.getAttribute("name") || ""} ${element.id || ""}`.toLowerCase();
  if (type === "password") return "password";
  if (autocomplete.startsWith("cc-") || /card|cvc|cvv|iban/.test(name)) return "payment";
  if (autocomplete === "one-time-code" || /otp|2fa/.test(name)) return "one-time-code";
  return null;
};

function locate(page, target) {
  if (typeof target === "string") return page.locator(target);
  if (target && target.role) return page.getByRole(target.role, target.name ? { name: target.name } : {});
  if (target && target.text) return page.getByText(target.text, { exact: Boolean(target.exact) });
  throw new Error(`unrecognised target ${JSON.stringify(target)}`);
}

async function settle(page, timeout, notes, label) {
  await page.waitForLoadState("load", { timeout }).catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: Math.min(timeout, 10000) }).catch(() => {
    notes.push(`${label}: network never went idle; captured after load`);
  });
}

async function runStep(page, step, timeout, record) {
  if (step.goto) {
    await page.goto(step.goto, { waitUntil: "load", timeout });
    return;
  }
  if (step.click) {
    const locator = locate(page, step.click);
    await locator.first().waitFor({ state: "visible", timeout: Math.min(timeout, 15000) }).catch(() => {});
    const count = await locator.count();
    if (count === 0) throw new Error(`click target not found: ${JSON.stringify(step.click)}`);
    if (count > 1) record.notes.push(`click target matched ${count} elements; used the first`);
    await locator.first().click({ timeout });
    return;
  }
  if (step.fill) {
    const locator = locate(page, step.fill.target).first();
    if ((await locator.count()) === 0) throw new Error(`fill target not found: ${JSON.stringify(step.fill.target)}`);
    const sensitive = await locator.evaluate(isSensitiveField);
    if (sensitive) throw new Error(`refused to type into a ${sensitive} field; a teardown stops before it`);
    await locator.fill(step.fill.value, { timeout });
    return;
  }
  if (step.press) {
    await page.keyboard.press(step.press);
    return;
  }
  if (step.waitFor) {
    await locate(page, step.waitFor).first().waitFor({ state: "visible", timeout });
    return;
  }
  if (step.wait) {
    await page.waitForTimeout(Math.min(Number(step.wait), 15000));
    return;
  }
  if (step.scroll) {
    if (step.scroll === "bottom") await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    else await locate(page, step.scroll).first().scrollIntoViewIfNeeded({ timeout });
  }
}

async function captureFlow(chromium) {
  const runDir = path.resolve(args.out);
  const timeout = Number(args.timeout || 45000);
  const manifest = {
    mode: "flow",
    start: FLOW.start,
    stepsFile: path.resolve(args.steps),
    label: args.label || null,
    capturedAt: new Date().toISOString(),
    node: process.version,
    widths: FLOW.widths,
    runs: {},
    notes: [],
  };

  const browser = await chromium.launch();
  for (const name of FLOW.widths) {
    const viewport = VIEWPORTS.find((entry) => entry.name === name);
    const dir = path.join(runDir, "shots", name);
    fs.mkdirSync(dir, { recursive: true });
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const run = { completed: 0, total: FLOW.steps.length, stoppedAt: null, stopReason: null, failed: null, console: [], steps: [] };
    manifest.runs[name] = run;
    page.on("console", (message) => {
      if (message.type() === "error") run.console.push(message.text());
    });
    page.on("pageerror", (error) => run.console.push(String(error)));

    try {
      await page.goto(FLOW.start, { waitUntil: "load", timeout });
    } catch (error) {
      run.failed = { step: 0, error: `start URL did not load: ${error.message.split("\n")[0]}` };
      await context.close();
      continue;
    }

    for (let index = 0; index < FLOW.steps.length; index += 1) {
      const step = FLOW.steps[index];
      const number = String(index + 1).padStart(2, "0");
      const record = { number: index + 1, name: step.name, note: step.note || null, notes: [] };
      run.steps.push(record);
      if (step.only && !step.only.map(String).includes(name)) {
        record.skipped = `runs only at ${step.only.join(", ")}`;
        run.completed = index + 1;
        continue;
      }
      let failure = null;
      try {
        const before = page.url();
        await runStep(page, step, timeout, record);
        // A click or key press may start a navigation after it returns. Give it
        // a moment to begin, so the step records the page it actually led to.
        if (step.click || step.press) {
          await page.waitForURL((url) => url.href !== before, { timeout: 3000 }).catch(() => {});
        }
        await settle(page, timeout, record.notes, `${name}/${number}`);
      } catch (error) {
        failure = error.message.split("\n")[0];
      }
      record.url = page.url();
      record.title = await page.title().catch(() => null);
      if (step.capture !== false || failure) {
        const file = path.join(dir, `${number}-${step.name}${failure ? "-failed" : ""}.png`);
        await page.screenshot({ path: file, fullPage: true }).catch((error) => {
          record.notes.push(`screenshot failed: ${error.message.split("\n")[0]}`);
        });
        if (fs.existsSync(file)) record.shot = path.relative(runDir, file).split(path.sep).join("/");
        const measured = await page.evaluate(measurePage).catch(() => null);
        if (measured) {
          record.horizontalOverflow = measured.horizontalOverflow;
          record.headings = measured.headings.slice(0, 6);
          record.focusableCount = measured.focusableCount;
          record.unnamedControlCount = measured.unnamedControlCount;
        }
      }
      if (failure) {
        record.error = failure;
        run.failed = { step: index + 1, name: step.name, error: failure };
        break;
      }
      run.completed = index + 1;
      const wall = await page.evaluate(detectWall).catch(() => null);
      if (wall && index < FLOW.steps.length - 1) {
        run.stoppedAt = index + 1;
        run.stopReason = wall;
        record.notes.push(`${wall} wall reached; remaining steps not attempted`);
        break;
      }
      if (wall) record.notes.push(`${wall} wall on the final step`);
    }
    await context.close();
  }
  await browser.close();

  fs.mkdirSync(runDir, { recursive: true });
  fs.writeFileSync(path.join(runDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

  let failed = false;
  for (const [name, run] of Object.entries(manifest.runs)) {
    const shots = run.steps.filter((step) => step.shot).length;
    let line = `${name}: ${run.completed}/${run.total} steps, ${shots} screenshots`;
    if (run.stopReason) line += `, stopped at step ${run.stoppedAt} (${run.stopReason} wall)`;
    if (run.failed) {
      failed = true;
      line += `, FAILED at step ${run.failed.step}${run.failed.name ? ` ${run.failed.name}` : ""}: ${run.failed.error}`;
    }
    if (run.console.length) line += `, ${run.console.length} console errors`;
    console.log(line);
  }
  console.log(`manifest -> ${path.relative(process.cwd(), path.join(runDir, "manifest.json"))}`);
  process.exit(failed ? 1 : 0);
}

async function main() {
  const playwright = await loadPlaywright();
  if (!playwright) {
    console.error(
      "Playwright is not installed. Install it in the project under test:\n  npm i -D playwright && npx playwright install chromium"
    );
    process.exit(2);
  }

  const { chromium } = playwright;
  if (FLOW) {
    await captureFlow(chromium);
    return;
  }
  const runDir = path.resolve(args.out);
  const shotsDir = path.join(runDir, "shots");
  fs.mkdirSync(shotsDir, { recursive: true });

  const timeout = Number(args.timeout || 45000);
  const manifest = {
    url: args.url,
    label: args.label || null,
    capturedAt: new Date().toISOString(),
    node: process.version,
    viewports: VIEWPORTS.map((viewport) => viewport.name),
    console: [],
    shots: [],
    measurements: {},
    notes: [],
  };

  const browser = await chromium.launch();

  const capture = async (viewport, { reduced }) => {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    const page = await context.newPage();

    await page.addInitScript(() => {
      window.__designEvalLcp = 0;
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) window.__designEvalLcp = entry.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
      } catch {
        /* older engines: LCP stays null */
      }
    });

    const suffix = reduced ? `${viewport.name}-reduced` : viewport.name;

    page.on("console", (message) => {
      if (message.type() === "error") manifest.console.push({ viewport: suffix, message: message.text() });
    });
    page.on("pageerror", (error) => {
      manifest.console.push({ viewport: suffix, pageerror: String(error) });
    });

    await page.goto(args.url, { waitUntil: "load", timeout });
    await page.waitForLoadState("networkidle", { timeout }).catch(() => {
      manifest.notes.push(`${suffix}: network never went idle; captured after load`);
    });

    const shotPath = path.join(shotsDir, `${suffix}.png`);
    await page.screenshot({ path: shotPath, fullPage: true });
    manifest.shots.push(path.relative(runDir, shotPath).split(path.sep).join("/"));

    const measurements = await page.evaluate(measurePage);
    manifest.measurements[suffix] = measurements;

    await context.close();
  };

  for (const viewport of VIEWPORTS) {
    await capture(viewport, { reduced: false });
  }
  for (const name of REDUCED) {
    const viewport = VIEWPORTS.find((entry) => entry.name === name);
    await capture(viewport, { reduced: true });
  }

  await browser.close();

  manifest.horizontalOverflow = Object.entries(manifest.measurements)
    .filter(([, value]) => value.horizontalOverflow)
    .map(([key]) => key);
  manifest.consoleErrorCount = manifest.console.length;

  const manifestPath = path.join(runDir, "manifest.json");
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  console.log(`captured ${manifest.shots.length} screenshots -> ${path.relative(process.cwd(), runDir)}`);
  if (manifest.horizontalOverflow.length) {
    console.log(`horizontal overflow at: ${manifest.horizontalOverflow.join(", ")}`);
  }
  if (manifest.console.length) {
    console.log(`console errors: ${manifest.console.length}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
