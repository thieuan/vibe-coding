// Command dispatch for autoresearch.mjs.
import { out, parseArgs } from "./util.mjs";
import { cmdInit } from "./commands/init.mjs";
import { cmdRun } from "./commands/run.mjs";
import { cmdLog } from "./commands/log.mjs";
import { cmdStatus } from "./commands/status.mjs";
import { cmdDashboard } from "./commands/dashboard.mjs";

const USAGE = `autoresearch.mjs — portable autoresearch runtime

Commands:
  init   --name "<goal>" --metric <name> [--unit <u>] [--direction lower|higher]
         --name "<goal>" --objective name:unit:lower|higher[:minDeltaPercent] --objective ...  (2+, Pareto)
  run    [command] [--timeout <s>] [--checks-timeout <s>] [--hypothesis "<why>"] [--prev-learning "<takeaway>"]
  log    --status keep|discard|crash|checks_failed --metric <n> --commit <sha>
         --description "<text>" [--metrics '<json>'] [--asi '<json>'] [--force]
         [--hypothesis "<why>"] [--prev-learning "<takeaway>"] [--keep-on-tie] [--revisits-run <n>]
  status
  dashboard [--out <file>] [--open]`;

export async function main(argv) {
  const [cmd, ...rest] = argv;
  const args = parseArgs(rest);
  switch (cmd) {
    case "init": cmdInit(args); break;
    case "run": await cmdRun(args); break;
    case "log": cmdLog(args); break;
    case "status": cmdStatus(); break;
    case "dashboard": cmdDashboard(args); break;
    default:
      out(USAGE);
      process.exit(cmd ? 1 : 0);
  }
}
