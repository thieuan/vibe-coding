#!/usr/bin/env node
/**
 * autoresearch.mjs — portable runtime for the autoresearch skill.
 *
 * Plain CLI subcommands (init, run, log, status, dashboard) so any agent with
 * bash + node + git can run the experiment loop. Same .auto/log.jsonl schema as
 * the pi extension, so autoresearch-finalize works on both runtimes.
 * The code lives in ./autoresearch/; run `autoresearch.mjs` with no arguments for usage.
 */
import { main } from "./autoresearch/cli.mjs";

await main(process.argv.slice(2));
