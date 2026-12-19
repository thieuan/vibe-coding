// Session files, working directory and the per-repo state file.
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import {
  AUTO_DIR, LOG_NAME, LEGACY_LOG_NAME, MEASURE_NAME, LEGACY_MEASURE_NAME, CHECKS_NAME, CONFIG_NAME, die,
} from "./util.mjs";

export function readSessionConfig(cwd) {
  try { return JSON.parse(fs.readFileSync(path.join(cwd, AUTO_DIR, CONFIG_NAME), "utf8")); }
  catch { return {}; }
}
export function resolveWorkDir(cwd) {
  const cfg = readSessionConfig(cwd);
  if (cfg.workingDir) {
    const dir = path.resolve(cwd, cfg.workingDir);
    if (!fs.existsSync(dir)) die(`workingDir "${cfg.workingDir}" (from .auto/config.json) does not exist.`);
    return dir;
  }
  return cwd;
}
function autoPath(workDir, name, legacyName) {
  const cur = path.join(workDir, AUTO_DIR, name);
  const legacy = legacyName ? path.join(workDir, legacyName) : null;
  // If any current-layout artifact exists, stay in current layout.
  if (fs.existsSync(path.join(workDir, AUTO_DIR))) return cur;
  if (legacy && fs.existsSync(legacy)) return legacy;
  return cur;
}
export const logPath = (w) => autoPath(w, LOG_NAME, LEGACY_LOG_NAME);
export const measurePath = (w) => autoPath(w, MEASURE_NAME, LEGACY_MEASURE_NAME);
export const checksPath = (w) => autoPath(w, CHECKS_NAME, "autoresearch.checks.sh");
export const hookPath = (w, stage) => autoPath(w, path.join("hooks", `${stage}.sh`), null);
export const maxIterations = (cwd) => {
  const cfg = readSessionConfig(cwd);
  return typeof cfg.maxIterations === "number" ? cfg.maxIterations : null;
};

function stateFilePath(workDir) {
  try {
    const gitDir = spawnSync("git", ["rev-parse", "--absolute-git-dir"], { cwd: workDir, encoding: "utf8" })
      .stdout.trim();
    if (gitDir) return path.join(gitDir, "autoresearch-state.json");
  } catch { /* not a git repo */ }
  return path.join(workDir, AUTO_DIR, ".state.json");
}
export function readState(workDir) {
  try { return JSON.parse(fs.readFileSync(stateFilePath(workDir), "utf8")); }
  catch { return {}; }
}
export function writeState(workDir, patch) {
  const next = { ...readState(workDir), ...patch };
  const p = stateFilePath(workDir);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(next));
}
