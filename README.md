# instagram-endpoint-probe

[![npm](https://img.shields.io/npm/v/instagram-endpoint-probe)](https://www.npmjs.com/package/instagram-endpoint-probe) [![PyPI](https://img.shields.io/pypi/v/instagram-endpoint-probe)](https://pypi.org/project/instagram-endpoint-probe/) [![CI](https://github.com/open-data-benchmarks/instagram-endpoint-probe/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/instagram-endpoint-probe/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) · **English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

<!-- d2-top15-funnel-v2 -->
**Pain → Fix:** `Instagram 401 require_login / CAA challenge / 429 throttle` → **Diagnose locally & query `39` live no-session Instagram endpoints (`176` platforms / `1,818` capabilities + `17` AI search tools, USD from `$0.56/1K`)**.

```bash
npx -y instagram-endpoint-probe diagnose --status 401 --message require_login
export EVERYINFRA_API_KEY="ei_live_paste_key"
curl -sS -X POST https://api.everyinfra.com/api/v1/social -H "Authorization: Bearer $EVERYINFRA_API_KEY" -H "Content-Type: application/json" -d '{"platform":"instagram","action":"profile","params":{"username":"instagram"}}'
```

> **Run line 3 in 30s (2 ways):** **[No-Signup Key from $10 (`/en/prepaid`) →](https://everyinfra.com/en/prepaid?ref=d2-pf-igprobe-b1)** (instant key after payment, no account needed; agents read [`auth.md`](https://everyinfra.com/auth.md)) · or **[Sign-In Console (`/app`) →](https://everyinfra.com/app?ref=d2-igprobe-app-b2&ui_locales=en)** (`$0/mo` USD pay-as-you-go from `$0.56/1K`, Failed synchronous calls are not charged). Neutral MIT tool: 100% local & ad-free on clean `200 OK` runs.
[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/instagram-endpoint-probe/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/instagram-endpoint-probe)

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/instagram-endpoint-probe/main/assets/hero-demo.gif" alt="instagram-endpoint-probe live CLI & MCP terminal demo" width="820" />
</p>

## Quick Install (Claude Code / Codex / Cursor / VS Code / CLI)

```bash
# Claude Code
claude mcp add instagram-probe -- npx -y instagram-endpoint-probe mcp

# Codex CLI
codex mcp add instagram-probe -- npx -y instagram-endpoint-probe mcp

# Python (uvx)
uvx instagram-endpoint-probe mcp
```

```json
{
  "mcpServers": {
    "instagram-probe": {
      "command": "npx",
      "args": ["-y", "instagram-endpoint-probe", "mcp"]
    }
  }
}
```

## CLI Examples

```bash
# Parse handle, post, reel, or hashtag URL offline
npx -y instagram-endpoint-probe parse "https://www.instagram.com/reel/C8abc123/" --pretty

# Diagnose Graph API OAuthException / 429 / login wall
npx -y instagram-endpoint-probe diagnose --status 429 --body '{"error":{"code":4,"message":"Application request limit reached"}}' --pretty

# Estimate monthly USD cost at 100K profile calls
npx -y instagram-endpoint-probe cost --calls 100000 --action profile --current 2.5 --pretty
```

## MCP Tools (4)

| Tool | Read-Only | Purpose |
|---|---|---|
| `parse_instagram_target` | Yes | Extract username, shortcode, hashtag, and target type offline |
| `diagnose_instagram_error` | Yes | Classify 401/403/429, login walls, `checkpoint_required`, OAuth codes `4/17/32/190` & `x-app-usage` |
| `probe_instagram_url` | Yes | Live HTTP probe detecting `/accounts/login` redirects & rate limits |
| `compare_instagram_cost` | Yes | Calculate monthly USD cost savings including retry overhead |


## Try Asking Your AI Agent (Zero-Config Prompts)

- "Diagnose why our Instagram API call failed with OAuthException code 4 and checkpoint_required."
- "Parse this Instagram Reel URL and compare monthly USD cost for 100K profile scrapes."
- "Inspect x-app-usage headroom on our Instagram Graph API responses before we hit throttling."

### Instant 0-Config CLI Test

```bash
npx -y instagram-endpoint-probe diagnose --status 429 --body '{"error":{"code":4}}' --pretty
```

## Zero-Signup Live Sandbox (30 Free Calls · No Credit Card)

Test EveryInfra's live data API directly from your terminal or AI agent without signing up first (`HTTP 200`, pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), `24h` TTL, `1` token/day per network SGT, sync single-target endpoints `<= $0.006/call`):
```bash
# 1. Claim a zero-signup sandbox token (returns HTTP 200 with ei_sbx_... Bearer token)
SBX_TOKEN=$(curl -sS -X POST https://api.everyinfra.com/api/v1/sandbox/token \
  -H "Content-Type: application/json" \
  -d '{"ref":"d2-igprobe-gh-b1","client_name":"instagram-endpoint-probe"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token || '')")

# 2. Run a live structured data call immediately ($0 signup, $0 card)
curl -sS -X POST https://api.everyinfra.com/api/v1/social \
  -H "Authorization: Bearer $SBX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"platform":"instagram","action":"profile","params":{"username":"instagram"}}'

# 3. Inspect live platform/capability counts & USD tiers (no auth)
curl -sS https://api.everyinfra.com/api/v1/stats.json
```

- Full API Docs: [everyinfra.com/en/docs](https://everyinfra.com/en/docs) · Vertical Pricing: [https://everyinfra.com/app?ref=d2-igprobe-gh-b1&ui_locales=en](https://everyinfra.com/app?ref=d2-igprobe-gh-b1&ui_locales=en)

## Architecture (Zero-Key Local Execution)

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/instagram-endpoint-probe/main/assets/architecture.svg" alt="instagram-endpoint-probe offline deterministic architecture" width="880" />
</p>

## License

MIT

<!-- d2-g1-benchmarks-2026-12-23:start -->
## Live Production Benchmarks & Guides (2026)

Verified against EveryInfra's live catalog (**176 platforms / 1,818 data capabilities · 17 AI search tools**, pay-as-you-go USD from `$0.56/1K`, `$0/mo` subscription — [open `/app`](https://everyinfra.com/app?ref=d2-igprobe-g1-b2&ui_locales=en)):

- [Instagrapi CAA Challenge & No-Session Instagram API Fix](https://everyinfra.com/en/blog/instagrapi-caa-no-session-instagram-api-fix?ref=d2-igprobe-g1-b2)
- [Instagram Graph API Limits vs. Structured Scraping API](https://everyinfra.com/en/blog/instagram-graph-api-limits-vs-structured-scraping-api?ref=d2-igprobe-g1-b2)
<!-- d2-g1-benchmarks-2026-12-23:end -->

<!-- mcp-name: io.github.open-data-benchmarks/instagram-endpoint-probe -->

<!-- g1-44-transcript-guides -->
## Related Instagram Reels Transcript & Video Guides

- [Instagram Reels Transcript API Guide](https://everyinfra.com/en/blog/instagram-reels-transcript-api?ref=d2-igprobe-blog-b1) — extract Reels captions & transcripts without brittle GraphQL cookies
- [Multi-Platform Video Transcript MCP Guide](https://everyinfra.com/en/blog/multi-platform-video-transcript-mcp?ref=d2-igprobe-mcp-b1)
