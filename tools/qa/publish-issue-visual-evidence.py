#!/usr/bin/env python3
"""Upsert the GUI3 visual UI/UX scorecard onto GitHub Issues.

The scorecard is built from a real two-engine receipt (tools/qa/run-two-engine-uiux-and-screenshots.mjs) and
links PNGs that a workflow committed to the orphan `ai-context` branch, pinned by commit SHA:

    ![name](https://github.com/OWNER/REPO/blob/<ai_context_sha>/screenshots/<scope>/<file>.png?raw=true)

One comment per Issue carries the marker below and is edited in place on later runs (idempotent).

    python3 tools/qa/publish-issue-visual-evidence.py --receipt receipts/playwright-two-engine-v0.7.0.json \
        --token-receipt receipts/token-contrast-v0.7.0.json --repo OWNER/REPO --ai-context-sha SHA \
        (--issues 168,169 | --milestone "v0.7.0 · ..." | --dry-run)

The token comes from GITHUB_TOKEN or GH_TOKEN. Standard library only.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

MARKER = "<!-- gh-multiagent:visual-uiux-evidence -->"
API = "https://api.github.com"
SHA_RE = re.compile(r"\A[0-9a-f]{7,40}\Z")
REPO_RE = re.compile(r"\A[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+\Z")
SAFE_PATH = re.compile(r"\Ascreenshots/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+\.png\Z")
MAX_IMAGES = 48


def image_url(repo: str, sha: str, path: str) -> str:
    if not REPO_RE.match(repo) or not SHA_RE.match(sha) or not SAFE_PATH.match(path):
        raise ValueError(f"refusing to link {repo}@{sha}:{path}")
    return f"https://github.com/{repo}/blob/{sha}/{path}?raw=true"


def _cell(text: object) -> str:
    return str(text).replace("|", "\\|").replace("\n", " ")


def render(receipt: dict, token: dict | None, repo: str, sha: str, run_url: str | None = None, title: str | None = None) -> str:
    """Markdown scorecard. Pure: no network."""
    engines = receipt.get("engines", {})
    lines = [MARKER, f"### {title or 'Visual UI/UX evidence'} · {receipt.get('release', '')} · {receipt.get('status', 'UNKNOWN')}", ""]
    lines.append(f"Real headless browsers (`{receipt.get('execution_mode')}`, mocked: `{str(receipt.get('mocked')).lower()}`), "
                 f"external requests **{receipt.get('external_network_requests')}**, axe-core WCAG 2.2 AA violations **{receipt.get('axe_violations')}**, "
                 f"horizontal overflow **{receipt.get('horizontal_overflow')}**, themes {', '.join(receipt.get('themes_verified', []))}, "
                 f"viewports {'/'.join(str(v) for v in receipt.get('viewports_css_px', []))} CSS px.")
    lines += ["", "| Engine | Version | axe violations | External requests | User agent |", "|---|---|---|---|---|"]
    for name, data in sorted(engines.items()):
        lines.append(f"| {_cell(name)} | {_cell(data.get('browser_version'))} | {data.get('axe_violations')} | {data.get('external_network_requests')} | `{_cell(data.get('user_agent'))}` |")
    lines += ["", "| DOM journey | Verdict |", "|---|---|"]
    for name, verdict in receipt.get("dom_journeys", {}).items():
        lines.append(f"| `{_cell(name)}` | {'✅' if verdict == 'PASS' else '❌'} {_cell(verdict)} |")
    if token:
        lines += ["", f"Token contrast: **{token.get('status')}**, {token.get('profiles_checked')} profiles, "
                      f"{token.get('wcag_aa_failures')} AA failures, minimum {token.get('min_ratio')}:1."]
    shots = [s for s in receipt.get("screenshots", []) if SAFE_PATH.match(s.get("ai_context_path", ""))]
    components = [s for s in shots if s.get("kind", "component") == "component"]
    viewports = [s for s in shots if s.get("kind") == "viewport"]
    used = 0
    if components:
        lines += ["", "#### Components", "", "| Component · state · theme · px | Chromium | Firefox |", "|---|---|---|"]
        keys = []
        for s in components:
            key = (s["component"], s["state"], s["theme"], s["viewport_px"])
            if key not in keys:
                keys.append(key)
        for key in keys:
            if used >= MAX_IMAGES:
                break
            cells = []
            for engine in ("chromium", "firefox"):
                match = next((s for s in components if (s["component"], s["state"], s["theme"], s["viewport_px"]) == key and s["engine"] == engine), None)
                if match:
                    used += 1
                    cells.append(f"![{match['component']} {engine}]({image_url(repo, sha, match['ai_context_path'])})")
                else:
                    cells.append("—")
            lines.append(f"| `{_cell(key[0])}` · `{_cell(key[1])}` · {_cell(key[2])} · {key[3]} | {cells[0]} | {cells[1]} |")
    if viewports:
        lines += ["", "#### Viewports", "", "| Engine · theme | 320 | 960 | 1440 |", "|---|---|---|---|"]
        for engine in ("chromium", "firefox"):
            for theme in receipt.get("themes_verified", []):
                row = []
                for width in (320, 960, 1440):
                    match = next((s for s in viewports if s["engine"] == engine and s["theme"] == theme and s["viewport_px"] == width), None)
                    if match and used < MAX_IMAGES:
                        used += 1
                        row.append(f"![{engine} {theme} {width}]({image_url(repo, sha, match['ai_context_path'])})")
                    else:
                        row.append("—")
                if any(cell != "—" for cell in row):
                    lines.append(f"| {engine} · {_cell(theme)} | " + " | ".join(row) + " |")
    lines += ["", f"<sub>{len(shots)} PNGs with SHA-256 digests in the receipt; images pinned to `ai-context@{sha[:12]}`"
                  + (f" · [workflow run]({run_url})" if run_url else "") + ".</sub>"]
    return "\n".join(lines) + "\n"


class GitHub:
    def __init__(self, repo: str, token: str):
        if not REPO_RE.match(repo):
            raise ValueError(f"bad repository {repo!r}")
        self.repo, self.token = repo, token

    def request(self, method: str, path: str, body: dict | None = None):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(API + path, data=data, method=method, headers={
            "Authorization": f"Bearer {self.token}", "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "gui3-visual-evidence"})
        with urllib.request.urlopen(req, timeout=30) as response:
            text = response.read().decode()
            return json.loads(text) if text else None

    def comments(self, issue: int) -> list[dict]:
        out, page = [], 1
        while True:
            batch = self.request("GET", f"/repos/{self.repo}/issues/{issue}/comments?per_page=100&page={page}") or []
            out += batch
            if len(batch) < 100:
                return out
            page += 1

    def milestone_issues(self, title: str) -> list[int]:
        milestones = self.request("GET", f"/repos/{self.repo}/milestones?state=all&per_page=100") or []
        number = next((m["number"] for m in milestones if m["title"] == title or m["title"].startswith(title + " ")), None)
        if number is None:
            raise SystemExit(f"milestone {title!r} not found")
        issues = self.request("GET", f"/repos/{self.repo}/issues?milestone={number}&state=all&per_page=100") or []
        return sorted(i["number"] for i in issues if "pull_request" not in i)

    def upsert(self, issue: int, body: str) -> dict:
        existing = next((c for c in self.comments(issue) if MARKER in (c.get("body") or "")), None)
        if existing:
            if existing.get("body") == body:
                return {"issue": issue, "action": "unchanged", "comment": existing["id"]}
            self.request("PATCH", f"/repos/{self.repo}/issues/comments/{existing['id']}", {"body": body})
            return {"issue": issue, "action": "updated", "comment": existing["id"]}
        created = self.request("POST", f"/repos/{self.repo}/issues/{issue}/comments", {"body": body})
        return {"issue": issue, "action": "created", "comment": created["id"]}


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--receipt", required=True)
    p.add_argument("--token-receipt")
    p.add_argument("--repo", default=os.environ.get("GITHUB_REPOSITORY", ""))
    p.add_argument("--ai-context-sha", required=True)
    p.add_argument("--issues", default="")
    p.add_argument("--milestone", default="")
    p.add_argument("--title")
    p.add_argument("--run-url", default="")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--require-pass", action="store_true", help="exit 1 when the receipt status is not PASS (after posting)")
    args = p.parse_args(argv)
    receipt = json.loads(Path(args.receipt).read_text(encoding="utf-8"))
    token = json.loads(Path(args.token_receipt).read_text(encoding="utf-8")) if args.token_receipt and Path(args.token_receipt).is_file() else None
    body = render(receipt, token, args.repo, args.ai_context_sha, args.run_url or None, args.title)
    if args.dry_run:
        sys.stdout.write(body)
        return 0
    secret = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if not secret:
        print("::error::GITHUB_TOKEN or GH_TOKEN is required to post comments", file=sys.stderr)
        return 2
    gh = GitHub(args.repo, secret)
    issues = [int(x) for x in re.split(r"[,\s]+", args.issues.strip()) if x.strip().isdigit()]
    if args.milestone:
        issues += gh.milestone_issues(args.milestone)
    results = []
    for issue in sorted(set(issues)):
        try:
            results.append(gh.upsert(issue, body))
        except urllib.error.HTTPError as error:
            results.append({"issue": issue, "action": "failed", "status": error.code})
    print(json.dumps({"marker": MARKER, "ai_context_sha": args.ai_context_sha, "results": results}, indent=2))
    if any(r["action"] == "failed" for r in results):
        return 1
    return 1 if args.require_pass and receipt.get("status") != "PASS" else 0


if __name__ == "__main__":
    sys.exit(main())
