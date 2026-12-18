import readline from "node:readline";
import { parseInstagramTarget, diagnoseInstagramError, probeInstagramUrl, compareInstagramCost } from "./probe.js";

const TOOLS = [
  {
    name: "parse_instagram_target",
    description: "Parse an Instagram profile, post, reel, story, or hashtag URL/handle offline and map required API parameters.",
    annotations: { title: "Parse Instagram Target", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false},
    inputSchema: { type: "object", properties: { target: { type: "string", description: "Instagram handle, post/reel/hashtag URL, or username." } }, required: ["target"] },
  },
  {
    name: "diagnose_instagram_error",
    description: "Diagnose Instagram HTTP 401/403/429, login walls, checkpoint_required, Graph API OAuthException codes (4, 17, 32, 190) & x-app-usage headroom offline.",
    annotations: { title: "Diagnose Instagram Error", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false},
    inputSchema: {
      type: "object",
      properties: {
        status: { type: "integer", description: "Observed HTTP status code (e.g., 200, 401, 402, 403, 429, 503)." },
        headers: { type: "object", description: "Key-value map of HTTP response headers." },
        body: { type: "string", description: "Raw HTTP response body or error JSON/HTML snippet." },
        arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." },
      },
    },
  },
  {
    name: "probe_instagram_url",
    description: "Actively probe an Instagram URL over HTTP to detect login redirects, 429 throttles, or IP blocks.",
    annotations: { title: "Probe Instagram URL", readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true},
    inputSchema: {
      type: "object",
      properties: { target: { type: "string", description: "Instagram handle, post/reel/hashtag URL, or username." }, arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." } },
      required: ["target"],
    },
  },
  {
    name: "compare_instagram_cost",
    description: "Compare monthly USD cost of scraping Instagram with proxies/actors vs cookie-free pay-as-you-go API pricing.",
    annotations: { title: "Compare Instagram Cost", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false},
    inputSchema: {
      type: "object",
      properties: {
        monthly_calls: { type: "integer", description: "Estimated number of API requests per month." },
        action: { type: "string", description: "Specific platform API action or endpoint operation." },
        current_usd_per_1k: { type: "number", description: "Current provider pricing in USD per 1,000 calls." },
        retry_overhead_pct: { type: "number", description: "Estimated retry overhead percentage caused by blocked/failed calls." },
        arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." },
      },
    },
  },
];

export async function handleRpc(msg) {
  if (!msg || typeof msg !== "object") return null;
  const { id, method, params = {} } = msg;
  if (method === "initialize") {
    return { jsonrpc: "2.0", id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "instagram-endpoint-probe", version: "0.1.0" } } };
  }
  if (method === "notifications/initialized") return null;
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  if (method === "tools/call") {
    const { name, arguments: a = {} } = params;
    let data;
    if (name === "parse_instagram_target") data = parseInstagramTarget(a.target);
    else if (name === "diagnose_instagram_error") data = diagnoseInstagramError(a);
    else if (name === "probe_instagram_url") data = await probeInstagramUrl(a.target, { arm: a.arm });
    else if (name === "compare_instagram_cost") data = compareInstagramCost({ monthlyCalls: a.monthly_calls, action: a.action, currentUsdPer1k: a.current_usd_per_1k, retryOverheadPct: a.retry_overhead_pct, arm: a.arm });
    else return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } };
    return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] } };
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const res = await handleRpc(JSON.parse(trimmed));
      if (res) process.stdout.write(JSON.stringify(res) + "\n");
    } catch (e) {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: e.message } }) + "\n");
    }
  });
}
