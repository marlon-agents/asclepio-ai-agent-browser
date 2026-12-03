#!/usr/bin/env node
// Asclepio Spaces: named, persistent, isolated browser environments per agent.
//
// A Space maps to one upstream agent-browser session plus one persistent
// browser profile directory. Cookies, storage and logins of one Space never
// mix with another. This wrapper is the v0.1 prototype; native Rust
// integration into the CLI is tracked in docs/asclepio/ROADMAP.md.
//
// Usage:
//   node spaces/space.mjs create <name>        create the Space profile
//   node spaces/space.mjs list                 list Spaces and running sessions
//   node spaces/space.mjs destroy <name>       delete the Space profile
//   node spaces/space.mjs <name> <args...>     run agent-browser inside the Space
//
// Example:
//   node spaces/space.mjs create research
//   node spaces/space.mjs research open example.com
//   node spaces/space.mjs research snapshot -i

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const NAME_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;

export function spacesHome(env = process.env) {
  return env.ASCLEPIO_SPACES_HOME || join(homedir(), ".asclepio", "spaces");
}

export function validateName(name) {
  if (!NAME_RE.test(name || "")) {
    throw new Error(
      `invalid space name "${name}": use 1-63 chars, lowercase letters, digits and dashes, starting with a letter or digit`
    );
  }
  return name;
}

export function spaceDir(home, name) {
  return join(home, validateName(name));
}

function metaPath(dir) {
  return join(dir, "space.json");
}

function create(home, name) {
  const dir = spaceDir(home, name);
  if (existsSync(dir)) {
    console.log(`space "${name}" already exists at ${dir}`);
    return dir;
  }
  mkdirSync(join(dir, "profile"), { recursive: true });
  writeFileSync(
    metaPath(dir),
    JSON.stringify({ name, createdAt: new Date().toISOString(), version: 1 }, null, 2) + "\n"
  );
  console.log(`created space "${name}" at ${dir}`);
  return dir;
}

function list(home) {
  if (!existsSync(home)) {
    console.log("no spaces yet");
    return [];
  }
  const running = runningSessions();
  const names = readdirSync(home, { withFileTypes: true })
    .filter((e) => e.isDirectory() && NAME_RE.test(e.name))
    .map((e) => e.name)
    .sort();
  for (const name of names) {
    let created = "?";
    try {
      created = JSON.parse(readFileSync(metaPath(join(home, name)), "utf8")).createdAt;
    } catch {}
    console.log(`${running.has(name) ? "*" : " "} ${name}\tcreated ${created}`);
  }
  if (names.length) console.log("\n* = session running");
  return names;
}

function runningSessions() {
  const out = spawnSync("agent-browser", ["session", "list"], { encoding: "utf8" });
  const names = new Set();
  if (out.status === 0) {
    for (const line of out.stdout.split("\n")) {
      const m = line.trim().match(/^([a-z0-9][a-z0-9-]*)$/);
      if (m && m[1] !== "default") names.add(m[1]);
    }
  }
  return names;
}

function destroy(home, name) {
  const dir = spaceDir(home, name);
  if (!existsSync(dir)) {
    console.error(`space "${name}" does not exist`);
    process.exitCode = 1;
    return;
  }
  if (runningSessions().has(name)) {
    spawnSync("agent-browser", ["--session", name, "close"], { stdio: "inherit" });
  }
  rmSync(dir, { recursive: true, force: true });
  console.log(`destroyed space "${name}"`);
}

function run(home, name, args) {
  const dir = spaceDir(home, name);
  if (!existsSync(dir)) create(home, name);
  const profile = join(dir, "profile");
  const result = spawnSync(
    "agent-browser",
    ["--session", name, "--profile", profile, ...args],
    { stdio: "inherit", env: { ...process.env, AGENT_BROWSER_SESSION: name } }
  );
  process.exitCode = result.status ?? 1;
}

const [, , cmd, ...rest] = process.argv;
const home = spacesHome();
try {
  if (cmd === "create") create(home, rest[0]);
  else if (cmd === "list") list(home);
  else if (cmd === "destroy") destroy(home, rest[0]);
  else if (cmd && NAME_RE.test(cmd) && rest.length) run(home, cmd, rest);
  else {
    console.error("usage: space.mjs create|list|destroy <name> | <name> <agent-browser args...>");
    process.exitCode = 2;
  }
} catch (err) {
  console.error(String(err.message || err));
  process.exitCode = 1;
}
