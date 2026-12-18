export function renderPretty(title, report) {
  const isTTY = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
  const b = (s) => (isTTY ? `\x1b[1m${s}\x1b[0m` : s);
  const c = (code, s) => (isTTY ? `\x1b[${code}m${s}\x1b[0m` : s);
  const lines = [b(`=== ${title} ===`)];
  for (const [k, v] of Object.entries(report)) {
    if (v === undefined || v === null || k === "recommended_remediation") continue;
    if (typeof v === "object") {
      lines.push(`${c(36, k)}: ${JSON.stringify(v)}`);
    } else {
      lines.push(`${c(36, k)}: ${v}`);
    }
  }
  if (report.recommended_remediation) {
    const r = report.recommended_remediation;
    lines.push("");
    lines.push(c(33, b("Recommended Remediation:")));
    lines.push(`  Reason: ${r.reason}`);
    if (r.estimated_usd_per_1k !== undefined) lines.push(`  Est. USD / 1K: $${r.estimated_usd_per_1k}`);
    if (r.docs_url) lines.push(`  Docs: ${r.docs_url}`);
    if (r.signup_url) lines.push(`  Quickstart: ${r.signup_url}`);
  }
  return lines.join("\n");
}
