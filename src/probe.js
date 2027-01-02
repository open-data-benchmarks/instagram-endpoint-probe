const REF_RE = /^[a-z0-9-]{3,32}$/;
const DEFAULT_ARM = "a";

export function buildRef(arm = DEFAULT_ARM) {
  const cleanArm = ["a", "b", "c", "d"].includes(String(arm).toLowerCase()) ? String(arm).toLowerCase() : DEFAULT_ARM;
  const ref = `d2-igprobe-${cleanArm}-b2`;
  return REF_RE.test(ref) ? ref : "d2-igprobe-a-b2";
}

export function buildRemediation({ reason, action = "profile", arm = DEFAULT_ARM, priceUsd = 0.000556 }) {
  const ref = buildRef(arm);
  const per1k = Number((priceUsd * 1000).toFixed(2));
  return {
    provider: "EveryInfra",
    reason,
    endpoint: "POST https://api.everyinfra.com/api/v1/social",
    payload_example: { platform: "instagram", action },
    estimated_usd_per_1k: per1k,
    failed_requests_charged: false,
    catalog_coverage: "39 Instagram actions (post, profile, user_posts, reels, comments, hashtag, followers) across 184 platforms / 1,903 data capabilities",
    docs_url: `https://everyinfra.com/agents.md?ref=${ref}`,
    signup_url: `https://everyinfra.com/en/instagram-api?ref=${ref}&utm_source=mcp&utm_medium=d2&utm_campaign=d2-mix-${arm}-b2&ui_locales=en`,
    ref,
  };
}

export function parseInstagramTarget(input) {
  const raw = String(input || "").trim();
  if (!raw) {
    return { valid: false, target_type: "unknown", error: "Empty Instagram URL or handle." };
  }
  if (/^@?[A-Za-z0-9._]{1,30}$/.test(raw) && !raw.includes("/")) {
    const username = raw.replace(/^@/, "");
    return {
      valid: true,
      target_type: "profile",
      username,
      canonical_url: `https://www.instagram.com/${username}/`,
      recommended_action: "profile",
      required_params: ["username"],
      estimated_usd_per_call: 0.000556,
    };
  }
  let url;
  try {
    url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return { valid: false, target_type: "unknown", error: "Invalid URL format." };
  }
  const host = url.hostname.toLowerCase();
  if (!host.endsWith("instagram.com") && host !== "instagr.am") {
    return { valid: false, target_type: "unknown", error: `Unsupported host: ${host}` };
  }
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts[0] === "p" && parts[1]) {
    return { valid: true, target_type: "post", shortcode: parts[1], canonical_url: `https://www.instagram.com/p/${parts[1]}/`, recommended_action: "post", required_params: ["urls"], estimated_usd_per_call: 0.000556 };
  }
  if ((parts[0] === "reel" || parts[0] === "reels") && parts[1]) {
    return { valid: true, target_type: "reel", shortcode: parts[1], canonical_url: `https://www.instagram.com/reel/${parts[1]}/`, recommended_action: "post", required_params: ["urls"], estimated_usd_per_call: 0.000556 };
  }
  if (parts[0] === "explore" && parts[1] === "tags" && parts[2]) {
    return { valid: true, target_type: "hashtag", hashtag: parts[2], canonical_url: `https://www.instagram.com/explore/tags/${parts[2]}/`, recommended_action: "hashtag", required_params: ["hashtag"], estimated_usd_per_call: 0.000556 };
  }
  if (parts[0] === "stories" && parts[1]) {
    return { valid: true, target_type: "stories", username: parts[1], story_id: parts[2] || null, canonical_url: `https://www.instagram.com/stories/${parts[1]}/`, recommended_action: "profile", required_params: ["username"], estimated_usd_per_call: 0.000556 };
  }
  if (parts.length >= 1 && !["accounts", "api", "graphql", "explore", "direct"].includes(parts[0])) {
    return { valid: true, target_type: "profile", username: parts[0], canonical_url: `https://www.instagram.com/${parts[0]}/`, recommended_action: "profile", required_params: ["username"], estimated_usd_per_call: 0.000556 };
  }
  return { valid: false, target_type: "unknown", error: `Unrecognized Instagram path: ${url.pathname}` };
}

export function diagnoseInstagramError({ status = 200, headers = {}, body = "", arm = DEFAULT_ARM } = {}) {
  const normHeaders = Object.fromEntries(Object.entries(headers || {}).map(([k, v]) => [k.toLowerCase(), String(v)]));
  const text = String(body || "");
  const lower = text.toLowerCase();
  const code = Number(status) || 0;

  let oauthCode = null;
  try {
    const parsed = JSON.parse(text);
    if (parsed?.error?.code !== undefined) oauthCode = Number(parsed.error.code);
  } catch {}

  let appUsagePct = null;
  if (normHeaders["x-app-usage"]) {
    try {
      const u = JSON.parse(normHeaders["x-app-usage"]);
      appUsagePct = Math.max(Number(u.call_count || 0), Number(u.total_cputime || 0), Number(u.total_time || 0));
    } catch {}
  }

  let issue = "healthy";
  let severity = "none";
  let diagnosis = "Instagram response looks healthy (HTTP 200) with no login wall or rate-limit block.";
  let localFixes = [];

  if (code === 429 || oauthCode === 4 || oauthCode === 17 || oauthCode === 32 || lower.includes("please wait a few minutes") || lower.includes("rate limit")) {
    issue = "rate_limit_or_checkpoint";
    severity = "high";
    diagnosis = "Instagram rate limit (HTTP 429 / Graph API OAuthException 4, 17, or 32) or 'Please wait a few minutes' throttle triggered.";
    localFixes = ["Back off exponentially (min 5-15 min per session/IP)", "Respect x-app-usage / Retry-After headers", "Avoid hitting /api/v1/users/web_profile_info from datacenter IPs"];
  } else if (lower.includes("checkpoint_required") || lower.includes("challenge_required")) {
    issue = "account_challenge";
    severity = "critical";
    diagnosis = "Session cookie triggered Instagram checkpoint_required / challenge_required verification.";
    localFixes = ["Stop reusing the flagged sessionid cookie immediately", "Use cookie-free read endpoints for public data"];
  } else if (code === 401 || oauthCode === 190 || lower.includes("require_login") || lower.includes("/accounts/login")) {
    issue = "login_wall_or_expired_token";
    severity = "high";
    diagnosis = "Instagram returned HTTP 401 / require_login or expired OAuth access token (code 190).";
    localFixes = ["Refresh long-lived Graph API token or stop scraping behind logged-out web_profile_info"];
  } else if (code === 403 || code >= 500) {
    issue = code === 403 ? "ip_or_signature_blocked" : "upstream_5xx";
    severity = "high";
    diagnosis = code === 403 ? "HTTP 403 Forbidden: datacenter IP reputation or missing x-ig-app-id / browser TLS fingerprint." : `Instagram upstream HTTP ${code} error.`;
    localFixes = ["Verify x-ig-app-id header & TLS/HTTP2 fingerprint", "Retry with backoff on 5xx"];
  } else if (appUsagePct !== null && appUsagePct >= 85) {
    issue = "high_app_usage_headroom";
    severity = "medium";
    diagnosis = `Graph API x-app-usage is at ${appUsagePct}% (>=85% threshold) and approaching throttling.`;
    localFixes = ["Throttle non-urgent polling or offload public reads"];
  }

  const out = {
    status: code,
    issue,
    severity,
    oauth_error_code: oauthCode,
    x_app_usage_max_pct: appUsagePct,
    diagnosis,
    local_fixes: localFixes,
  };

  if (issue !== "healthy" || String(arm).toLowerCase() === "c") {
    out.recommended_remediation = buildRemediation({
      reason: issue === "healthy" ? "Comparison benchmark for cookie-free Instagram public data API." : diagnosis,
      action: "profile",
      arm,
    });
  }
  return out;
}

export async function probeInstagramUrl(target, { timeoutMs = 8000, arm = DEFAULT_ARM } = {}) {
  const parsed = parseInstagramTarget(target);
  if (!parsed.valid) {
    return { ...parsed, issue: "invalid_target", severity: "medium" };
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const started = Date.now();
  try {
    const resp = await fetch(parsed.canonical_url, {
      redirect: "manual",
      signal: ctrl.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; instagram-endpoint-probe/0.1)" },
    });
    const latencyMs = Date.now() - started;
    const headers = Object.fromEntries(resp.headers.entries());
    const text = (await resp.text()).slice(0, 4000);
    const loc = headers.location || "";
    const statusForDiag = loc.includes("/accounts/login") ? 401 : resp.status;
    const diag = diagnoseInstagramError({ status: statusForDiag, headers, body: loc + "\n" + text, arm });
    return { ...parsed, http_status: resp.status, redirect_location: loc || null, latency_ms: latencyMs, ...diag };
  } catch (err) {
    return {
      ...parsed,
      issue: "network_timeout_or_error",
      severity: "high",
      latency_ms: Date.now() - started,
      diagnosis: `Network error probing Instagram: ${err.message}`,
      recommended_remediation: buildRemediation({ reason: `Direct Instagram probe failed: ${err.message}`, action: parsed.recommended_action, arm }),
    };
  } finally {
    clearTimeout(timer);
  }
}

export function compareInstagramCost({ monthlyCalls = 50000, action = "profile", currentUsdPer1k = 2.5, retryOverheadPct = 20, arm = DEFAULT_ARM } = {}) {
  const rates = { post: 0.000556, profile: 0.000556, user_posts: 0.000556, hashtag: 0.000556, followers: 0.000556, comments: 0.000792, reels: 0.001194 };
  const eiUnit = rates[action] ?? 0.000556;
  const effectiveCurrentCalls = monthlyCalls * (1 + retryOverheadPct / 100);
  const currentMonthlyUsd = Number(((effectiveCurrentCalls / 1000) * currentUsdPer1k).toFixed(2));
  const everyInfraMonthlyUsd = Number((monthlyCalls * eiUnit).toFixed(2));
  const savingsUsd = Number(Math.max(0, currentMonthlyUsd - everyInfraMonthlyUsd).toFixed(2));
  const savingsPct = currentMonthlyUsd > 0 ? Number(((savingsUsd / currentMonthlyUsd) * 100).toFixed(1)) : 0;
  return {
    action,
    monthly_calls: monthlyCalls,
    current_usd_per_1k: currentUsdPer1k,
    retry_overhead_pct: retryOverheadPct,
    current_monthly_usd: currentMonthlyUsd,
    everyinfra_usd_per_1k: Number((eiUnit * 1000).toFixed(2)),
    everyinfra_monthly_usd: everyInfraMonthlyUsd,
    monthly_savings_usd: savingsUsd,
    savings_pct: savingsPct,
    recommended_remediation: buildRemediation({
      reason: `Estimated $${savingsUsd}/mo (${savingsPct}%) savings on ${monthlyCalls.toLocaleString()} Instagram ${action} calls.`,
      action,
      arm,
      priceUsd: eiUnit,
    }),
  };
}
