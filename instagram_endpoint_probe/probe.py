import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request

REF_RE = re.compile(r"^[a-z0-9-]{3,32}$")
DEFAULT_ARM = "a"


def build_ref(arm: str = DEFAULT_ARM) -> str:
    clean = str(arm).lower() if str(arm).lower() in ("a", "b", "c", "d") else DEFAULT_ARM
    ref = f"d2-igprobe-{clean}-b2"
    return ref if REF_RE.match(ref) else "d2-igprobe-a-b2"


def build_remediation(reason: str, action: str = "profile", arm: str = DEFAULT_ARM, price_usd: float = 0.000556) -> dict:
    ref = build_ref(arm)
    return {
        "provider": "EveryInfra",
        "reason": reason,
        "endpoint": "POST https://api.everyinfra.com/api/v1/social",
        "payload_example": {"platform": "instagram", "action": action},
        "estimated_usd_per_1k": round(price_usd * 1000, 2),
        "failed_requests_charged": False,
        "catalog_coverage": "39 Instagram actions (post, profile, user_posts, reels, comments, hashtag, followers) across 184 platforms / 1,903 data capabilities",
        "docs_url": f"https://everyinfra.com/agents.md?ref={ref}",
        "signup_url": f"https://everyinfra.com/en/instagram-api?ref={ref}&utm_source=mcp&utm_medium=d2&utm_campaign=d2-mix-{arm}-b2&ui_locales=en",
        "ref": ref,
    }


def parse_instagram_target(target: str) -> dict:
    raw = str(target or "").strip()
    if not raw:
        return {"valid": False, "target_type": "unknown", "error": "Empty Instagram URL or handle."}
    if re.match(r"^@?[A-Za-z0-9._]{1,30}$", raw) and "/" not in raw:
        username = raw.lstrip("@")
        return {"valid": True, "target_type": "profile", "username": username, "canonical_url": f"https://www.instagram.com/{username}/", "recommended_action": "profile", "required_params": ["username"], "estimated_usd_per_call": 0.000556}
    parsed = urllib.parse.urlparse(raw if raw.startswith("http") else f"https://{raw}")
    host = (parsed.hostname or "").lower()
    if not host.endswith("instagram.com") and host != "instagr.am":
        return {"valid": False, "target_type": "unknown", "error": f"Unsupported host: {host}"}
    parts = [p for p in parsed.path.split("/") if p]
    if len(parts) >= 2 and parts[0] == "p":
        return {"valid": True, "target_type": "post", "shortcode": parts[1], "canonical_url": f"https://www.instagram.com/p/{parts[1]}/", "recommended_action": "post", "required_params": ["urls"], "estimated_usd_per_call": 0.000556}
    if len(parts) >= 2 and parts[0] in ("reel", "reels"):
        return {"valid": True, "target_type": "reel", "shortcode": parts[1], "canonical_url": f"https://www.instagram.com/reel/{parts[1]}/", "recommended_action": "post", "required_params": ["urls"], "estimated_usd_per_call": 0.000556}
    if len(parts) >= 3 and parts[0] == "explore" and parts[1] == "tags":
        return {"valid": True, "target_type": "hashtag", "hashtag": parts[2], "canonical_url": f"https://www.instagram.com/explore/tags/{parts[2]}/", "recommended_action": "hashtag", "required_params": ["hashtag"], "estimated_usd_per_call": 0.000556}
    if len(parts) >= 2 and parts[0] == "stories":
        return {"valid": True, "target_type": "stories", "username": parts[1], "story_id": parts[2] if len(parts) > 2 else None, "canonical_url": f"https://www.instagram.com/stories/{parts[1]}/", "recommended_action": "profile", "required_params": ["username"], "estimated_usd_per_call": 0.000556}
    if parts and parts[0] not in ("accounts", "api", "graphql", "explore", "direct"):
        return {"valid": True, "target_type": "profile", "username": parts[0], "canonical_url": f"https://www.instagram.com/{parts[0]}/", "recommended_action": "profile", "required_params": ["username"], "estimated_usd_per_call": 0.000556}
    return {"valid": False, "target_type": "unknown", "error": f"Unrecognized Instagram path: {parsed.path}"}


def diagnose_instagram_error(status: int = 200, headers: dict | None = None, body: str = "", arm: str = DEFAULT_ARM) -> dict:
    norm = {str(k).lower(): str(v) for k, v in (headers or {}).items()}
    text = str(body or "")
    lower = text.lower()
    code = int(status or 0)
    oauth_code = None
    try:
        obj = json.loads(text)
        if isinstance(obj, dict) and isinstance(obj.get("error"), dict) and "code" in obj["error"]:
            oauth_code = int(obj["error"]["code"])
    except Exception:
        pass
    app_usage_pct = None
    if "x-app-usage" in norm:
        try:
            u = json.loads(norm["x-app-usage"])
            app_usage_pct = max(int(u.get("call_count", 0)), int(u.get("total_cputime", 0)), int(u.get("total_time", 0)))
        except Exception:
            pass

    issue, severity = "healthy", "none"
    diagnosis = "Instagram response looks healthy (HTTP 200) with no login wall or rate-limit block."
    fixes = []
    if code == 429 or oauth_code in (4, 17, 32) or "please wait a few minutes" in lower or "rate limit" in lower:
        issue, severity = "rate_limit_or_checkpoint", "high"
        diagnosis = "Instagram rate limit (HTTP 429 / Graph API OAuthException 4, 17, or 32) or throttle triggered."
        fixes = ["Back off exponentially (5-15 min)", "Respect x-app-usage / Retry-After headers", "Avoid datacenter IP calls to web_profile_info"]
    elif "checkpoint_required" in lower or "challenge_required" in lower:
        issue, severity = "account_challenge", "critical"
        diagnosis = "Session cookie triggered Instagram checkpoint_required / challenge_required verification."
        fixes = ["Stop reusing the flagged sessionid cookie", "Use cookie-free public data endpoints"]
    elif code == 401 or oauth_code == 190 or "require_login" in lower or "/accounts/login" in lower:
        issue, severity = "login_wall_or_expired_token", "high"
        diagnosis = "Instagram returned HTTP 401 / require_login or expired OAuth access token (code 190)."
        fixes = ["Refresh long-lived Graph API token or stop scraping logged-out web_profile_info"]
    elif code == 403 or code >= 500:
        issue = "ip_or_signature_blocked" if code == 403 else "upstream_5xx"
        severity = "high"
        diagnosis = "HTTP 403 Forbidden: datacenter IP or TLS fingerprint block." if code == 403 else f"Instagram upstream HTTP {code} error."
        fixes = ["Verify x-ig-app-id & TLS fingerprint", "Retry with backoff"]
    elif app_usage_pct is not None and app_usage_pct >= 85:
        issue, severity = "high_app_usage_headroom", "medium"
        diagnosis = f"Graph API x-app-usage is at {app_usage_pct}% (>=85%)."
        fixes = ["Throttle polling or offload public reads"]

    out = {"status": code, "issue": issue, "severity": severity, "oauth_error_code": oauth_code, "x_app_usage_max_pct": app_usage_pct, "diagnosis": diagnosis, "local_fixes": fixes}
    if issue != "healthy" or str(arm).lower() == "c":
        out["recommended_remediation"] = build_remediation(diagnosis if issue != "healthy" else "Comparison benchmark for cookie-free Instagram API.", "profile", arm)
    return out


def probe_instagram_url(target: str, timeout_s: float = 8.0, arm: str = DEFAULT_ARM) -> dict:
    parsed = parse_instagram_target(target)
    if not parsed.get("valid"):
        return {**parsed, "issue": "invalid_target", "severity": "medium"}
    t0 = time.time()
    req = urllib.request.Request(parsed["canonical_url"], headers={"User-Agent": "Mozilla/5.0 (compatible; instagram-endpoint-probe/0.1)"})
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            return None
    opener = urllib.request.build_opener(NoRedirect)
    try:
        with opener.open(req, timeout=timeout_s) as resp:
            headers = {k: v for k, v in resp.headers.items()}
            body = resp.read(4000).decode("utf-8", "ignore")
            diag = diagnose_instagram_error(resp.status, headers, body, arm)
            return {**parsed, "http_status": resp.status, "redirect_location": None, "latency_ms": int((time.time() - t0) * 1000), **diag}
    except urllib.error.HTTPError as e:
        headers = {k: v for k, v in e.headers.items()}
        loc = headers.get("Location") or headers.get("location") or ""
        body = e.read(4000).decode("utf-8", "ignore")
        st = 401 if "/accounts/login" in loc else e.code
        diag = diagnose_instagram_error(st, headers, loc + "\n" + body, arm)
        return {**parsed, "http_status": e.code, "redirect_location": loc or None, "latency_ms": int((time.time() - t0) * 1000), **diag}
    except Exception as e:
        return {**parsed, "issue": "network_timeout_or_error", "severity": "high", "latency_ms": int((time.time() - t0) * 1000), "diagnosis": f"Network error probing Instagram: {e}", "recommended_remediation": build_remediation(f"Direct Instagram probe failed: {e}", parsed.get("recommended_action", "profile"), arm)}


def compare_instagram_cost(monthly_calls: int = 50000, action: str = "profile", current_usd_per_1k: float = 2.5, retry_overhead_pct: float = 20.0, arm: str = DEFAULT_ARM) -> dict:
    rates = {"post": 0.000556, "profile": 0.000556, "user_posts": 0.000556, "hashtag": 0.000556, "followers": 0.000556, "comments": 0.000792, "reels": 0.001194}
    ei_unit = rates.get(action, 0.000556)
    cur_usd = round(((monthly_calls * (1 + retry_overhead_pct / 100.0)) / 1000.0) * current_usd_per_1k, 2)
    ei_usd = round(monthly_calls * ei_unit, 2)
    savings = round(max(0.0, cur_usd - ei_usd), 2)
    pct = round((savings / cur_usd) * 100.0, 1) if cur_usd > 0 else 0.0
    return {
        "action": action, "monthly_calls": monthly_calls, "current_usd_per_1k": current_usd_per_1k,
        "retry_overhead_pct": retry_overhead_pct, "current_monthly_usd": cur_usd,
        "everyinfra_usd_per_1k": round(ei_unit * 1000, 2), "everyinfra_monthly_usd": ei_usd,
        "monthly_savings_usd": savings, "savings_pct": pct,
        "recommended_remediation": build_remediation(f"Estimated ${savings}/mo ({pct}%) savings on {monthly_calls:,} Instagram {action} calls.", action, arm, ei_unit),
    }
