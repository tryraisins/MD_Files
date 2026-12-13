"use strict";

const fs = require("fs/promises");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const readline = require("readline/promises");
const { makeMigration } = require("./migration.js");
const { SUPPORTED, ALIASES, detectHarnesses } = require("./harnesses.js");

const START = "<!-- yeknal:automatic-discovery:start -->";
const END = "<!-- yeknal:automatic-discovery:end -->";
const RETENTION_NOTICE = "Catalog skills were retained. Archived skills were retired with recoverable backups; pass --keep-archived to retain them.";
const KEEP_ARCHIVED_NOTICE = "Existing skills were retained, including archived skills.";

async function exists(file) {
  try { await fs.access(file); return true; } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

async function readOptional(file) {
  try { return await fs.readFile(file, "utf8"); } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function atomicWrite(file, data) {
  await noLinks(file);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await noLinks(file);
  const temporary = `${file}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  try {
    await fs.writeFile(temporary, data, { flag: "wx", mode: 0o600 });
    await noLinks(file);
    await fs.rename(temporary, file);
  } finally { await fs.rm(temporary, { force: true }); }
}

async function noLinks(file) {
  const absolute = path.resolve(file);
  let cursor = path.parse(absolute).root;
  for (const part of absolute.slice(cursor.length).split(path.sep).filter(Boolean)) {
    cursor = path.join(cursor, part);
    try {
      if ((await fs.lstat(cursor)).isSymbolicLink()) throw new Error(`Preserved symlinked integration path: ${cursor}`);
    } catch (error) { if (error.code === "ENOENT") return; throw error; }
  }
}

function context(options = {}) {
  const env = options.env || process.env;
  const home = path.resolve(options.home || env.YEKNAL_HOME || os.homedir());
  let cacheDir = options.cacheDir || env.YEKNAL_CACHE_DIR;
  if (!cacheDir) {
    cacheDir = process.platform === "win32"
      ? path.join(env.LOCALAPPDATA || path.join(home, "AppData", "Local"), "yeknal", "cache")
      : process.platform === "darwin"
        ? path.join(home, "Library", "Caches", "yeknal")
        : path.join(env.XDG_CACHE_HOME || path.join(home, ".cache"), "yeknal");
  }
  return { env, home, cacheDir: path.resolve(cacheDir) };
}

// Locations verified against current first-party skills and instruction docs.
// Config directory presence is detection evidence, not proof of authentication.
async function detectAgents(options = {}) {
  return detectHarnesses(context(options));
}

function parseArgs(args) {
  const result = { agents: [], list: false, remove: false, backups: false, restore: null, json: false, migrate: false, keepArchived: false };
  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    if (["--list", "--remove", "--backups", "--json", "--migrate", "--keep-archived"].includes(flag)) {
      if (flag === "--keep-archived") result.keepArchived = true;
      else result[flag.slice(2)] = true;
    }
    else if (flag === "--restore") {
      result.restore = args[++i];
      if (!result.restore || result.restore.startsWith("--") || !/^[a-zA-Z0-9-]+$/.test(result.restore)) throw new Error("--restore requires a backup ID or all.");
    } else if (flag === "--agents" || flag.startsWith("--agents=")) {
      const value = flag === "--agents" ? args[++i] : flag.slice(9);
      if (!value || value.startsWith("--")) throw new Error("--agents requires a comma-separated agent list.");
      const selected = value.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
      if (!selected.length) throw new Error("--agents requires at least one supported agent.");
      result.agents.push(...selected.map(id => ALIASES[id] || id));
    } else throw new Error(`Unknown setup option: ${flag}`);
  }
  result.agents = [...new Set(result.agents)];
  for (const id of result.agents) if (id !== "all" && !SUPPORTED.includes(id)) throw new Error(`Unsupported agent '${id}'. Supported agents: ${SUPPORTED.join(", ")}, all.`);
  if (result.agents.includes("all") && result.agents.length !== 1) throw new Error("Use --agents all by itself, or name specific agents.");
  if ([result.list, result.remove, result.backups, !!result.restore].filter(Boolean).length > 1) throw new Error("Choose only one of --list, --remove, --backups, or --restore.");
  if ((result.list || result.backups || result.restore) && result.agents.length) throw new Error("--agents is only used for connection or removal.");
  if (result.migrate && (result.list || result.remove || result.backups || result.restore)) throw new Error("--migrate is only used when connecting verified agents.");
  if (result.keepArchived && (result.list || result.remove || result.backups || result.restore)) throw new Error("--keep-archived is only used when connecting agents.");
  if (result.migrate && result.keepArchived) throw new Error("Choose either --migrate (retire eligible catalog and archived skills) or --keep-archived (retain archived skills).");
  return result;
}

async function runtimeSnapshot(cacheDir) {
  const packageRoot = path.resolve(__dirname, "..");
  const files = [];
  async function walk(relative) {
    const absolute = path.join(packageRoot, relative);
    if (!(await exists(absolute))) return;
    const stat = await fs.lstat(absolute);
    if (stat.isSymbolicLink()) throw new Error(`Refusing symlink in CLI runtime: ${relative}`);
    if (stat.isDirectory()) {
      for (const name of (await fs.readdir(absolute)).sort()) await walk(path.join(relative, name));
    } else if (stat.isFile()) files.push({ relative, data: await fs.readFile(absolute) });
  }
  for (const entry of ["bin", "lib", "catalog", "catalog.json", "archived.json", "profiles.json", "package.json"]) await walk(entry);
  const identity = crypto.createHash("sha256");
  for (const file of files) identity.update(file.relative.replaceAll(path.sep, "/")).update("\0").update(file.data).update("\0");
  const destination = path.join(cacheDir, "runtime", identity.digest("hex"));
  await noLinks(destination);
  if (await exists(destination)) {
    for (const file of files) {
      await noLinks(path.join(destination, file.relative));
      const actual = await fs.readFile(path.join(destination, file.relative));
      if (!actual.equals(file.data)) throw new Error(`Managed runtime was customized; preserved ${destination}. Restore it or use a different YEKNAL_CACHE_DIR.`);
    }
  } else {
    const temporary = `${destination}.${process.pid}.tmp`;
    try {
      await fs.mkdir(temporary, { recursive: true });
      for (const file of files) {
        const target = path.join(temporary, file.relative);
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.writeFile(target, file.data);
      }
      await fs.rename(temporary, destination);
    } finally { await fs.rm(temporary, { recursive: true, force: true }); }
  }
  return destination;
}

function shellCommand(runtime) {
  // Quoted arguments are literal in POSIX shells and cmd. PowerShell requires
  // the call operator when the executable path is quoted.
  const args = [process.execPath, path.join(runtime, "bin", "yeknal.js")];
  if (args.some((value) => /["`$\r\n]/.test(value) || (process.platform === "win32" && /[%!]/.test(value)))) throw new Error("The Node/runtime path contains unsupported shell metacharacters.");
  return `${process.platform === "win32" ? "& " : ""}${args.map((value) => `"${value}"`).join(" ")}`;
}

function instructions(command) {
  const shell = process.platform === "win32" ? " On Windows, this command uses PowerShell; in cmd.exe omit the leading &." : "";
  return [START, "Yeknal CLI: `" + command + "`." + shell, 'Skip discovery for greetings, simple questions, and trivial tasks. For substantive work benefiting from specialist guidance, prefer a loaded or project-local skill; otherwise invoke the CLI with `search "task domain and intent" --json`, then `load yeknal-name --json` from the active repository. Follow the returned instructions. Load only needed resources, pinning their returned sourceRevision with `--revision`; use `--all-resources` for executable assets. Never bulk install or read the full catalog. Cached content works offline.', END, ""].join("\n");
}

function manualFallback(agent, result, bootstrapFile, command, reason) {
  result.manual.push({ id: agent.id, label: agent.label, reason, bootstrapFile, command, docs: agent.docs, steps: agent.steps || ["Keep existing skills available. Paste the prepared bootstrap into this harness's active global or project instructions.", "Start a fresh session; check the instructions are enabled, then verify a relevant search/load and a greeting that skips discovery."], status: "manual-action-required" });
}

async function safeRegularFile(file) {
  await noLinks(file);
  try {
    const stat = await fs.lstat(file);
    if (!stat.isFile() || stat.isSymbolicLink()) throw new Error(`Preserved non-regular or symlinked integration file: ${file}`);
  } catch (error) { if (error.code !== "ENOENT") throw error; }
}

async function connect(agent, manifest, save, runtime, result) {
  if (agent.integrationBlocked) {
    result.warnings.push(`${agent.label}: ${agent.integrationBlocked}`);
    return;
  }
  const command = shellCommand(runtime);
  const previous = manifest.agents[agent.id] || {};
  if (previous.block && previous.block.path !== agent.instructionFile) {
    result.preserved.push(previous.block.path);
    result.warnings.push(`${agent.label}: the instruction location changed. Remove the previous managed integration before reconnecting.`);
    return;
  }
  const record = { ...previous, runtime, instructionFile: agent.instructionFile };
  await safeRegularFile(agent.instructionFile);
  const current = (await readOptional(agent.instructionFile)) || "";
  const block = instructions(command);
  // Match the file's existing line endings so a Windows editor save is not
  // mistaken for a content edit, and so the injected block stays consistent.
  const eol = current.includes("\r\n") ? "\r\n" : "\n";
  const blockForFile = eol === "\n" ? block : block.replaceAll("\n", eol);
  const normalizeEol = (text) => text.replaceAll("\r\n", "\n");
  let updated;
  if (previous.block) {
    const normalizedCurrent = normalizeEol(current);
    const normalizedRecorded = normalizeEol(previous.block.text);
    const occurrences = normalizedCurrent.split(normalizedRecorded).length - 1;
    const startIndex = current.indexOf(START);
    const endIndex = current.indexOf(END, startIndex);
    const singleRegion = startIndex !== -1 && endIndex !== -1 && current.indexOf(START, startIndex + 1) === -1;
    if (occurrences !== 1 || !singleRegion) {
      result.preserved.push(agent.instructionFile);
      result.warnings.push(`${agent.label}: managed instructions were edited, so they were left unchanged. Restore or remove the Yeknal block, then run setup again.`);
      return;
    }
    const before = current.slice(0, startIndex);
    const separator = before.endsWith("\r\n\r\n")
      ? "\r\n\r\n"
      : before.endsWith("\n\n")
        ? "\n\n"
        : agent.prefix && before.endsWith(agent.prefix.replaceAll("\n", eol))
          ? agent.prefix.replaceAll("\n", eol)
          : "";
    const recordedTail = normalizedRecorded.slice(normalizedRecorded.lastIndexOf(END) + END.length);
    let afterStart = endIndex + END.length;
    if (recordedTail.startsWith("\n")) {
      if (current.startsWith("\r\n", afterStart)) afterStart += 2;
      else if (current.startsWith("\n", afterStart)) afterStart += 1;
    }
    updated = before + blockForFile + current.slice(afterStart);
    record.block = { ...previous.block, text: separator + blockForFile };
  } else {
    if (agent.exclusiveFile && await exists(agent.instructionFile)) {
      result.preserved.push(agent.instructionFile);
      result.warnings.push(`${agent.label}: an existing unowned rule file was preserved.`);
      return;
    }
    if (current.includes(START) || current.includes(END)) {
      result.preserved.push(agent.instructionFile);
      result.warnings.push(`${agent.label}: an unowned Yeknal instruction block exists; preserved without changes.`);
      return;
    }
    const text = (current ? `${eol}${eol}` : (agent.prefix ? agent.prefix.replaceAll("\n", eol) : "")) + blockForFile;
    updated = current + text;
    record.block = { path: agent.instructionFile, text, createdFile: !(await exists(agent.instructionFile)) };
  }
  if (agent.maxCharacters && updated.length > agent.maxCharacters) {
    result.preserved.push(agent.instructionFile);
    result.warnings.push(`${agent.label}: combined rules exceed ${agent.maxCharacters} characters; existing content preserved.`);
    return;
  }
  manifest.agents[agent.id] = record;
  await save();
  if (updated !== current) await atomicWrite(agent.instructionFile, updated);
  result.connected.push({ id: agent.id, label: agent.label, instructionFile: agent.instructionFile, router: null, command, docs: agent.docs, status: "instructions-prepared", runtimeVerified: false, restart: "Start a new agent session to load updated instructions and verify search/load behavior." });
  if (agent.warning) result.warnings.push(agent.warning);
}

async function disconnect(id, manifest, result) {
  const record = manifest.agents[id];
  if (!record) { result.warnings.push(`${id}: no setup-owned integration found.`); return; }
  let removedBlock = false;
  if (record.block) {
    await safeRegularFile(record.block.path);
    const current = await readOptional(record.block.path);
    if (current !== null && current.includes(record.block.text) && current.indexOf(record.block.text) === current.lastIndexOf(record.block.text)) {
      const updated = current.replace(record.block.text, "");
      if (!updated && record.block.createdFile) await fs.unlink(record.block.path);
      else await atomicWrite(record.block.path, updated);
      delete record.block;
      removedBlock = true;
    } else if (current !== null) result.preserved.push(record.block.path);
    else delete record.block;
  }
  if (!record.block && !record.router) delete manifest.agents[id];
  else result.warnings.push(`${id}: customized managed components remain and were preserved. Removal only changes content that still matches setup ownership records.`);
  if (removedBlock) result.removed.push(id);
}

async function runSetup(args = [], options = {}) {
  const flags = parseArgs(args);
  const ctx = context(options);
  const agents = await detectAgents(options);
  const output = options.output || process.stdout;
  const input = options.input || process.stdin;
  const result = { supported: SUPPORTED, aliases: { ...ALIASES, ...Object.fromEntries(agents.filter(agent => agent.aliasOf).map(agent => [agent.id, agent.aliasOf])) }, detected: agents.filter((agent) => agent.detected), connected: [], manual: [], removed: [], migrated: [], backups: [], restored: [], preserved: [], warnings: [] };
  const report = () => {
    if (flags.json) {
      output.write(JSON.stringify(result, null, 2) + "\n");
      return result;
    }

    const detected = agents.filter((agent) => agent.detected);
    const missing = agents.filter((agent) => !agent.detected);
    const retired = result.migrated.filter((item) => item.archived);
    const backedUp = result.migrated.filter((item) => !item.archived);
    const informational = new Set([RETENTION_NOTICE, KEEP_ARCHIVED_NOTICE]);
    const needsAttention = (text) => !informational.has(text) && /preserved|failed|could not|not changed|disabled|mismatch|exceeds|edited|retained/i.test(text);
    const attention = result.warnings.filter(needsAttention);
    const notes = result.warnings.filter((warning) => !informational.has(warning) && !needsAttention(warning));
    const write = (line = "") => output.write(`${line}\n`);
    const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
    const connecting = !flags.remove && !flags.backups && !flags.restore;
    // Per-agent caveats are shown under their agent, not repeated in Notes.
    const agentNotes = new Map();
    for (const item of result.connected) {
      const agent = agents.find((entry) => entry.id === item.id);
      if (agent && agent.warning && result.warnings.includes(agent.warning)) agentNotes.set(item.id, agent.warning);
    }
    const shownNotes = new Set(agentNotes.values());
    const generalNotes = notes.filter((note) => !shownNotes.has(note));
    const failures = attention.length + result.preserved.length;
    const agentLine = (agent) => {
      if (!agent.aliasOf) return `${agent.label} - ${agent.mode}`;
      const target = agents.find((item) => item.id === agent.aliasOf);
      return `${agent.label} (alias of ${target ? target.label : agent.aliasOf})`;
    };
    const writeDetected = () => {
      write(`Detected (${detected.length})`);
      for (const agent of detected) write(`  ${agentLine(agent)}`);
      if (missing.length) write(`Not detected: ${missing.map((agent) => agent.label).join(", ")}`);
    };

    write("");
    if (flags.list) {
      write("Yeknal setup");
      write("");
      writeDetected();
      write("");
      return result;
    }

    if (connecting) {
      // Lead with the verdict so the outcome is clear without reading the report.
      const parts = [`${plural(result.connected.length, "agent")} connected`];
      if (result.manual.length) parts.push(`${result.manual.length} need${result.manual.length === 1 ? "s" : ""} a manual step`);
      // One problem can add both a warning and a preserved path, so point to the section instead of counting.
      if (failures) parts.push("see Needs attention");
      const verdict = failures ? "finished with problems" : result.connected.length ? "complete" : "finished";
      write(`Yeknal setup ${verdict}: ${parts.join(", ")}.`);
      write("");
      if (result.connected.length) {
        write(`Connected (${result.connected.length})`);
        for (const item of result.connected) {
          write(`  ${item.label}`);
          if (agentNotes.has(item.id)) write(`      ${agentNotes.get(item.id)}`);
        }
        write("");
      }
      if (missing.length) {
        write(`Not detected: ${missing.map((agent) => agent.label).join(", ")}`);
        write("");
      }
    } else {
      write("Yeknal setup");
      write("");
    }

    if (result.removed.length) {
      write(`Disconnected (${result.removed.length}): ${result.removed.join(", ")}`);
      write("");
    }

    if (result.metadata) {
      const { before, after } = result.metadata;
      const unchanged = before.skillCount === after.skillCount && before.descriptionCharacters === after.descriptionCharacters;
      if (unchanged && !retired.length && !backedUp.length) {
        write(`Skills: ${plural(after.skillCount, "skill file")} unchanged${flags.keepArchived ? "" : ", no archived skills found"}.`);
      } else {
        write("Skills");
        if (unchanged) write(`  ${plural(after.skillCount, "skill file")} unchanged.`);
        else {
          write(`  Skill files: ${before.skillCount} -> ${after.skillCount}`);
          write(`  Description characters: ${before.descriptionCharacters} -> ${after.descriptionCharacters}`);
        }
        if (retired.length) {
          write(`  Retired ${plural(retired.length, "archived skill")} with a restorable backup:`);
          for (const item of retired) write(`    ${item.name} (restore ${item.id})`);
          write("  Restore with: npx yeknal setup --restore all");
        } else if (!flags.keepArchived) {
          write("  No archived skills found.");
        }
        if (backedUp.length) write(`  Backed up ${plural(backedUp.length, "catalog collection")}.`);
      }
      write("");
    }

    if (attention.length || result.preserved.length) {
      write("Needs attention");
      for (const warning of attention) write(`  ${warning}`);
      for (const item of result.preserved) write(`  Left unchanged: ${item}`);
      write("");
    }

    if (result.manual.length) {
      write(`Manual steps (${result.manual.length})`);
      if (result.bootstrapFile) write(`  Bootstrap file: ${result.bootstrapFile}`);
      for (const item of result.manual) {
        write("");
        const steps = item.steps || [];
        write(`  ${item.label}${steps.length ? "" : `: ${item.reason}`}`);
        steps.forEach((step, index) => write(`    ${index + 1}. ${step}`));
      }
      write("");
    }

    if (result.backups.length) {
      write(`Backups (${result.backups.length})`);
      for (const item of result.backups) write(`  ${item.id}  ${item.originalPath}`);
      write("");
    } else if (flags.backups) {
      write("No backups found.");
      write("");
    }

    if (result.restored.length) {
      write(`Restored (${result.restored.length})`);
      for (const item of result.restored) write(`  ${item.originalPath} (from ${item.id})`);
      write("");
    } else if (flags.restore) {
      write("Nothing was restored.");
      write("");
    }

    if (generalNotes.length) {
      write("Notes");
      for (const note of generalNotes) write(`  ${note}`);
      write("");
    }

    if (connecting && result.connected.length) {
      write("Next");
      write("  1. Restart each connected agent.");
      write("  2. Ask it to search for and load one skill to confirm it works.");
      write("  Remote and web sessions need their own connection.");
      if (result.connected[0].command) write(`  CLI: ${result.connected[0].command}`);
    } else {
      write("Prepared instruction files do not prove agent behavior. Remote sessions need their own connection.");
    }
    return result;
  };
  if (flags.list) return report();
  if (!flags.agents.length && !flags.backups && !flags.restore) {
    if (flags.remove) {
      // Disconnecting everything is destructive, so it stays an explicit choice.
      if (!input.isTTY || !output.isTTY) throw new Error('Non-interactive removal requires --agents all or a comma-separated agent list. Use --list to inspect detected agents.');
      const available = agents.filter((agent) => agent.detected);
      output.write(`Supported agents: ${available.map((agent) => agent.id).join(", ") || SUPPORTED.join(", ")}\n`);
      const rl = readline.createInterface({ input, output });
      try { flags.agents = parseArgs(["--agents", await rl.question('Which agents should setup disconnect (comma-separated, or "all" for every supported agent)? ')]).agents; }
      finally { rl.close(); }
    } else {
      // Connecting is non-destructive for skills and preserves existing content,
      // so the default covers every detected agent instead of prompting.
      flags.agents = ["all"];
    }
  }
  if (flags.agents.includes("all")) flags.agents = flags.remove ? [...SUPPORTED] : agents.filter(agent => agent.detected).map(agent => agent.id);
  flags.agents = [...new Set(flags.agents.map(id => agents.find(agent => agent.id === id).aliasOf || id))];
  if (!flags.remove && !flags.backups && !flags.restore && !flags.agents.length) throw new Error("No supported agent configuration directory detected. Start the agent once, then retry setup.");
  if (!flags.remove && !flags.backups && !flags.restore) for (const id of flags.agents) {
    const agent = agents.find(item => item.id === id);
    if (agent.mode === "native" && !agent.detected) throw new Error(`${id} was not detected at its configuration directory. Start that agent once, then retry.`);
  }
  await noLinks(ctx.cacheDir);
  await fs.mkdir(ctx.cacheDir, { recursive: true });
  const lockFile = path.join(ctx.cacheDir, "setup.lock");
  await noLinks(lockFile);
  let lock;
  try { lock = await fs.open(lockFile, "wx"); }
  catch (error) { if (error.code === "EEXIST") throw new Error(`Another setup may be running. If it stopped unexpectedly, remove ${lockFile} and retry.`); throw error; }
  try {
    const manifestPath = path.join(ctx.cacheDir, "setup.json");
    await noLinks(manifestPath);
    const raw = await readOptional(manifestPath);
    const manifest = raw ? JSON.parse(raw) : { schemaVersion: 1, agents: {} };
    if (![1, 2].includes(manifest.schemaVersion) || !manifest.agents || typeof manifest.agents !== "object" || Array.isArray(manifest.agents)) throw new Error("Unsupported or invalid setup ownership manifest; preserved without changes.");
    const save = () => atomicWrite(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
    const migration = makeMigration(ctx, agents, manifest, result, options.cwd || process.cwd());
    if (flags.backups) { result.backups = await migration.list(); return report(); }
    if (flags.restore) { await migration.restore(flags.restore); return report(); }
    if (flags.remove) {
      for (const id of flags.agents) { await disconnect(id, manifest, result); await save(); }
      result.warnings.push("Shared cache, migration backups, and versioned local runtimes are retained. Restore backups explicitly with setup --restore <id|all>.");
    } else {
      // Validate cache/root boundaries before preparing any native integration.
      await migration.validate();
      const runtime = await runtimeSnapshot(ctx.cacheDir);
      const command = shellCommand(runtime);
      const bootstrapFile = path.join(runtime, "bootstrap.md");
      await safeRegularFile(bootstrapFile);
      const bootstrap = instructions(command);
      const priorBootstrap = await readOptional(bootstrapFile);
      if (priorBootstrap !== null && priorBootstrap !== bootstrap) throw new Error(`Prepared bootstrap was customized; preserved ${bootstrapFile}. Use a different YEKNAL_CACHE_DIR or restore its original contents.`);
      if (priorBootstrap === null) await atomicWrite(bootstrapFile, bootstrap);
      result.bootstrapFile = bootstrapFile;
      const connections = [...new Set([...flags.agents, ...SUPPORTED.filter((id) => manifest.agents[id]?.block)])];
      for (const id of connections) {
        const agent = agents.find(item => item.id === id);
        if (agent.mode === "manual") { manualFallback(agent, result, bootstrapFile, command, "No universal automatic global instruction surface is documented for this harness."); continue; }
        const previous = manifest.agents[id];
        try { await connect(agent, manifest, save, runtime, result); }
        catch (error) {
          // A failed write must not create an ownership record authorizing
          // future migration. Other successfully prepared connections can stay.
          if (previous) manifest.agents[id] = previous;
          else delete manifest.agents[id];
          await save();
          result.preserved.push(agent.instructionFile);
          result.warnings.push(`${agent.label}: connection failed; existing skills preserved. ${error.message}`);
        }
        if (!result.connected.some(item => item.id === id)) manualFallback(agent, result, bootstrapFile, command, agent.integrationBlocked || "Native instructions could not be safely prepared. Review the preservation notices.");
      }
      manifest.schemaVersion = 2;
      await save();
      if (flags.migrate) {
        const eligible = agents.filter(agent => flags.agents.includes(agent.id) && result.connected.some(item => item.id === agent.id));
        const allowedRoots = eligible.flatMap(agent => agent.migrationRoots);
        const protectedRoots = [...agents.flatMap(agent => agent.protectedRoots), ...agents.filter(agent => !eligible.includes(agent)).flatMap(agent => agent.skillRoots)];
        await migration.migrate({ allowedRoots, protectedRoots });
        await save();
      } else if (!flags.keepArchived) {
        // Retiring a curated archived name is narrow and reversible, so it runs
        // by default across every configured global root with a verified backup.
        await migration.migrate({ archivedOnly: true });
        await save();
        result.warnings.push(RETENTION_NOTICE);
      } else {
        result.warnings.push(KEEP_ARCHIVED_NOTICE);
      }
    }
    return report();
  } finally { await lock.close(); await fs.unlink(lockFile); }
}

module.exports = { runSetup, detectAgents, parseArgs };
