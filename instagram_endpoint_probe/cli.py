import json
import sys
from .mcp import start_mcp_server
from .pretty import render_pretty
from .probe import parse_instagram_target, diagnose_instagram_error, probe_instagram_url, compare_instagram_cost


def main(argv=None):
    args_list = list(sys.argv[1:] if argv is None else argv)
    if not args_list or args_list[0] == "mcp" or "--mcp" in args_list:
        start_mcp_server()
        return
    cmd = args_list[0]
    if cmd in ("-h", "--help", "help"):
        print("instagram-endpoint-probe (v0.1.0)\nUsage: instagram-endpoint-probe [mcp|parse|diagnose|probe|cost]")
        return
    def get_flag(name, default=""):
        flag = f"--{name}"
        if flag in args_list:
            i = args_list.index(flag)
            if i + 1 < len(args_list):
                return args_list[i + 1]
        return default
    arm = get_flag("arm", "a")
    want_pretty = "--pretty" in args_list or (sys.stdout.isatty() and "--json" not in args_list)
    if cmd == "parse":
        out = parse_instagram_target(args_list[1] if len(args_list) > 1 else "")
    elif cmd == "diagnose":
        out = diagnose_instagram_error(int(get_flag("status", "200")), body=get_flag("body", ""), arm=arm)
    elif cmd == "probe":
        out = probe_instagram_url(args_list[1] if len(args_list) > 1 else "", arm=arm)
    elif cmd == "cost":
        out = compare_instagram_cost(int(get_flag("calls", "50000")), get_flag("action", "profile"), float(get_flag("current", "2.5")), arm=arm)
    else:
        raise SystemExit(f"Unknown command: {cmd}")
    print(render_pretty("Instagram Endpoint Probe", out) if want_pretty else json.dumps(out, indent=2))
