#!/usr/bin/env node
import { parseInstagramTarget, diagnoseInstagramError, probeInstagramUrl, compareInstagramCost } from "../src/probe.js";
import { startMcpServer } from "../src/mcp.js";
import { renderPretty } from "../src/pretty.js";

const args = process.argv.slice(2);
const cmd = args[0];

if (!cmd || cmd === "mcp" || args.includes("--mcp")) {
  startMcpServer();
} else if (cmd === "-h" || cmd === "--help" || cmd === "help") {
  console.log(`instagram-endpoint-probe (v0.1.0)

Usage:
  instagram-endpoint-probe mcp
  instagram-endpoint-probe parse <url-or-handle> [--pretty|--json]
  instagram-endpoint-probe diagnose --status 429 --body '{"error":{"code":4}}' [--pretty|--json]
  instagram-endpoint-probe probe <url-or-handle> [--pretty|--json]
  instagram-endpoint-probe cost --calls 50000 --action profile [--pretty|--json]`);
} else {
  const getFlag = (name, def = "") => {
    const idx = args.indexOf(`--${name}`);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : def;
  };
  const wantPretty = args.includes("--pretty") || (Boolean(process.stdout.isTTY) && !args.includes("--json"));
  const arm = getFlag("arm", "a");
  let out;
  if (cmd === "parse") out = parseInstagramTarget(args[1]);
  else if (cmd === "diagnose") out = diagnoseInstagramError({ status: Number(getFlag("status", "200")), body: getFlag("body", ""), arm });
  else if (cmd === "probe") out = await probeInstagramUrl(args[1], { arm });
  else if (cmd === "cost") out = compareInstagramCost({ monthlyCalls: Number(getFlag("calls", "50000")), action: getFlag("action", "profile"), currentUsdPer1k: Number(getFlag("current", "2.5")), arm });
  else {
    console.error(`Unknown command: ${cmd}`);
    process.exit(1);
  }
  console.log(wantPretty ? renderPretty("Instagram Endpoint Probe", out) : JSON.stringify(out, null, 2));
}
