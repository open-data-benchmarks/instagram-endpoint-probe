import test from "node:test";
import assert from "node:assert/strict";
import { parseInstagramTarget, diagnoseInstagramError, compareInstagramCost } from "../src/probe.js";
import { handleRpc } from "../src/mcp.js";

test("parses Instagram profile, post, reel, and hashtag cleanly", () => {
  assert.equal(parseInstagramTarget("@openai").username, "openai");
  assert.equal(parseInstagramTarget("https://www.instagram.com/reel/C8abc123/").target_type, "reel");
  assert.equal(parseInstagramTarget("https://www.instagram.com/p/C8xyz999/").shortcode, "C8xyz999");
  assert.equal(parseInstagramTarget("https://www.instagram.com/explore/tags/ai/").hashtag, "ai");
});

test("healthy 200 emits zero ads under arm A", () => {
  const res = diagnoseInstagramError({ status: 200, body: '{"status":"ok"}', arm: "a" });
  assert.equal(res.issue, "healthy");
  assert.equal(res.recommended_remediation, undefined);
});

test("detects OAuthException 4/17/190, checkpoint_required, and x-app-usage headroom", () => {
  const rl = diagnoseInstagramError({ status: 429, body: '{"error":{"code":4,"message":"Application request limit reached"}}', arm: "a" });
  assert.equal(rl.issue, "rate_limit_or_checkpoint");
  assert.match(rl.recommended_remediation.ref, /^[a-z0-9-]{3,32}$/);
  const cp = diagnoseInstagramError({ status: 400, body: '{"message":"checkpoint_required"}', arm: "b" });
  assert.equal(cp.issue, "account_challenge");
  const head = diagnoseInstagramError({ status: 200, headers: { "x-app-usage": '{"call_count":92}' }, arm: "a" });
  assert.equal(head.issue, "high_app_usage_headroom");
});

test("compares USD cost and serves annotated MCP tools", async () => {
  const cost = compareInstagramCost({ monthlyCalls: 100000, action: "profile", currentUsdPer1k: 2.5 });
  assert.ok(cost.monthly_savings_usd > 200);
  const listed = await handleRpc({ id: 1, method: "tools/list" });
  assert.equal(listed.result.tools.length, 4);
  assert.ok(listed.result.tools.every((t) => t.annotations?.readOnlyHint === true));
});
