import json
import sys
from .probe import parse_instagram_target, diagnose_instagram_error, probe_instagram_url, compare_instagram_cost

TOOLS = [
    {"name": "parse_instagram_target", "description": "Parse an Instagram profile, post, reel, story, or hashtag URL/handle offline.", "annotations": {"readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False}, "inputSchema": {"type": "object", "properties": {"target": {"type": "string"}}, "required": ["target"]}},
    {"name": "diagnose_instagram_error", "description": "Diagnose Instagram HTTP 401/403/429, login walls, checkpoint_required, Graph API OAuthException codes & x-app-usage headroom offline.", "annotations": {"readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False}, "inputSchema": {"type": "object", "properties": {"status": {"type": "integer"}, "headers": {"type": "object"}, "body": {"type": "string"}, "arm": {"type": "string"}}}},
    {"name": "probe_instagram_url", "description": "Actively probe an Instagram URL over HTTP to detect login redirects or 429 throttles.", "annotations": {"readOnlyHint": True, "destructiveHint": False, "idempotentHint": False, "openWorldHint": True}, "inputSchema": {"type": "object", "properties": {"target": {"type": "string"}, "arm": {"type": "string"}}, "required": ["target"]}},
    {"name": "compare_instagram_cost", "description": "Compare monthly USD cost of Instagram scraping vs cookie-free pay-as-you-go API pricing.", "annotations": {"readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False}, "inputSchema": {"type": "object", "properties": {"monthly_calls": {"type": "integer"}, "action": {"type": "string"}, "current_usd_per_1k": {"type": "number"}, "retry_overhead_pct": {"type": "number"}, "arm": {"type": "string"}}}},
]


def handle_rpc(msg: dict):
    mid, method, params = msg.get("id"), msg.get("method"), msg.get("params") or {}
    if method == "initialize":
        return {"jsonrpc": "2.0", "id": mid, "result": {"protocolVersion": "2024-11-05", "capabilities": {"tools": {}}, "serverInfo": {"name": "instagram-endpoint-probe", "version": "0.1.0"}}}
    if method == "notifications/initialized":
        return None
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": mid, "result": {"tools": TOOLS}}
    if method == "tools/call":
        name, a = params.get("name"), params.get("arguments") or {}
        if name == "parse_instagram_target":
            data = parse_instagram_target(a.get("target", ""))
        elif name == "diagnose_instagram_error":
            data = diagnose_instagram_error(a.get("status", 200), a.get("headers"), a.get("body", ""), a.get("arm", "a"))
        elif name == "probe_instagram_url":
            data = probe_instagram_url(a.get("target", ""), arm=a.get("arm", "a"))
        elif name == "compare_instagram_cost":
            data = compare_instagram_cost(a.get("monthly_calls", 50000), a.get("action", "profile"), a.get("current_usd_per_1k", 2.5), a.get("retry_overhead_pct", 20.0), a.get("arm", "a"))
        else:
            return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32601, "message": f"Unknown tool: {name}"}}
        return {"jsonrpc": "2.0", "id": mid, "result": {"content": [{"type": "text", "text": json.dumps(data, indent=2)}]}}
    return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32601, "message": f"Method not found: {method}"}}


def start_mcp_server():
    for line in sys.stdin:
        s = line.strip()
        if not s:
            continue
        try:
            res = handle_rpc(json.loads(s))
            if res is not None:
                sys.stdout.write(json.dumps(res) + "\n")
                sys.stdout.flush()
        except Exception as e:
            sys.stdout.write(json.dumps({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": str(e)}}) + "\n")
            sys.stdout.flush()
