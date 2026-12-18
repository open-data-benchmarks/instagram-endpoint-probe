import json
import os
import sys


def render_pretty(title: str, report: dict) -> str:
    is_tty = sys.stdout.isatty() and not os.environ.get("NO_COLOR")
    b = (lambda s: f"\x1b[1m{s}\x1b[0m") if is_tty else (lambda s: s)
    c = (lambda code, s: f"\x1b[{code}m{s}\x1b[0m") if is_tty else (lambda code, s: s)
    lines = [b(f"=== {title} ===")]
    for k, v in report.items():
        if v is None or k == "recommended_remediation":
            continue
        if isinstance(v, (dict, list)):
            lines.append(f"{c(36, k)}: {json.dumps(v, ensure_ascii=False)}")
        else:
            lines.append(f"{c(36, k)}: {v}")
    rem = report.get("recommended_remediation")
    if rem:
        lines.append("")
        lines.append(c(33, b("Recommended Remediation:")))
        lines.append(f"  Reason: {rem.get('reason')}")
        if rem.get("estimated_usd_per_1k") is not None:
            lines.append(f"  Est. USD / 1K: ${rem['estimated_usd_per_1k']}")
        if rem.get("docs_url"):
            lines.append(f"  Docs: {rem['docs_url']}")
        if rem.get("signup_url"):
            lines.append(f"  Quickstart: {rem['signup_url']}")
    return "\n".join(lines)
