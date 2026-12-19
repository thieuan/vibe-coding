// Shared constants and helpers for the autoresearch runtime.
export const AUTO_DIR = ".auto";
export const LOG_NAME = "log.jsonl";
export const LEGACY_LOG_NAME = "autoresearch.jsonl";
export const MEASURE_NAME = "measure.sh";
export const LEGACY_MEASURE_NAME = "autoresearch.sh";
export const CHECKS_NAME = "checks.sh";
export const CONFIG_NAME = "config.json";
export const HOOK_TIMEOUT_MS = 30_000;
export const HOOK_STDOUT_MAX = 8 * 1024;
export const TAIL_LINES = 10;
export const TAIL_BYTES = 4 * 1024;
export const CHECKS_TAIL_LINES = 80;
export const DENIED_METRIC_NAMES = new Set(["__proto__", "constructor", "prototype"]);

const fmt = new Intl.NumberFormat("en-US");
const fmt2 = new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const formatNum = (v, unit) =>
  v === null || v === undefined ? "—" : (v === Math.round(v) ? fmt.format(v) : fmt2.format(v)) + (unit || "");

export function die(msg) {
  console.error(msg);
  process.exit(1);
}
export function out(msg) {
  process.stdout.write(msg + "\n");
}
export function truncateTail(text, maxLines, maxBytes) {
  let s = text;
  if (Buffer.byteLength(s, "utf8") > maxBytes) {
    s = Buffer.from(s, "utf8").subarray(Buffer.byteLength(s, "utf8") - maxBytes).toString("utf8");
  }
  const lines = s.split("\n");
  const truncated = lines.length > maxLines;
  return { content: truncated ? lines.slice(-maxLines).join("\n") : s, truncated };
}

/**
 * `--key value`, `--key=value`, bare `--flag`. The last value wins in `args[key]`;
 * every value is also kept in `args.__all[key]` so a flag can repeat (`--objective`).
 */
export function parseArgs(argv) {
  const args = { _: [], __all: {} };
  const put = (key, value) => {
    args[key] = value;
    (args.__all[key] ||= []).push(value);
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") { args._.push(...argv.slice(i + 1)); break; }
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq > -1) { put(a.slice(2, eq), a.slice(eq + 1)); continue; }
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) { put(key, next); i++; }
      else put(key, true);
    } else args._.push(a);
  }
  return args;
}
export const flag = (v) => v === true || v === "true";
