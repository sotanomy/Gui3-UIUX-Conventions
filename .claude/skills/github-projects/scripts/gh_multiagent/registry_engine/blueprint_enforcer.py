#!/usr/bin/env python3
"""Live Blueprint Runtime Enforcer: a project-settings blueprint becomes an active triage and branch contract.

`triage_issue` expands one strategy tag (or an issue-form body) into the full label closure, tier, models and a thin
checklist by building on `strategy_catalog.resolve_issue_execution_plan`. `verify_branch` enforces the blueprint's commit
convention, DCO trailer, required artifacts and accepted test runners. Settings come from
`.github/project-settings.schema.json` when present, overlaid on BUILTIN_SETTINGS.

Labels a blueprint owns (`type-`, `role-`, `artifact-`, `gate-`) are valid inside that blueprint even when the
SOTA taxonomy does not know them; every other label must pass `strategy_catalog.validate_schema_tag`.
"""
from __future__ import annotations

import sys
from pathlib import Path

if not __package__:  # Plain-script mode. Drop our own dir first: it holds queue.py, which would shadow the stdlib.
    _here = str(Path(__file__).resolve().parent)
    sys.path[:] = [p for p in sys.path if p not in ("", _here)]
    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

import argparse
import copy
import fnmatch
import json
import re
import subprocess

if __package__:
    from . import strategy_catalog
else:
    from gh_multiagent import strategy_catalog

DEFAULT_SCHEMA_PATH = ".github/project-settings.schema.json"
CHECKLIST_MAX_BYTES = 1536
OWNED_PREFIXES = ("type-", "role-", "artifact-", "gate-")
LABEL_RE = re.compile(r"^(type|role|artifact|gate)-[a-z0-9][a-z0-9-]{0,43}$")
DCO_RE = re.compile(r"^Signed-off-by: \S.* <[^<>\s]+@[^<>\s]+>[ \t]*$", re.MULTILINE)
CONVENTIONAL = r"^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([\w./-]+\))?!?: \S.*"
KERNEL_SUBJECT = r"^[a-z0-9_./,-]+: \S.*"
TIERS = ("L1", "L2", "L3", "L4", "L5")


def _models(*per_tier: tuple) -> dict:
    return {t: list(m) for t, m in zip(TIERS[1:], per_tier)}


BUILTIN_SETTINGS: dict = {
    "version": 1,
    "default_blueprint": "frontend-uiux",
    "blueprints": {
        "frontend-uiux": {
            "id": "frontend-uiux",
            "default_item_type": "type-feature",
            "default_strategy": "strategy-testing-pyramid",
            "min_tier": "L2",
            "labels": {
                "type": ["type-feature"],
                "role": ["role-gui3-workbench-builder", "role-gui3-visual-browser-qa"],
                "artifact": ["artifact-token-contrast-receipt", "artifact-playwright-verdict"],
                "gate": ["gate-token-contrast", "gate-two-engine-playwright"],
            },
            "commit_conventions": {"subject_regex": CONVENTIONAL, "require_dco": False},
            "required_artifacts": [
                {"label": "artifact-token-contrast-receipt", "gate": "gate-token-contrast",
                 "path": "receipts/token-contrast*.json"},
                {"label": "artifact-playwright-verdict", "gate": "gate-two-engine-playwright",
                 "path": "receipts/playwright-two-engine*.json"},
            ],
            "accepted_test_runners": ["playwright", "vitest"],
            "models": _models(("claude-sonnet-5-5", "gpt-6.1-sol"), ("claude-opus-5-5", "gpt-6.2-sol"),
                              ("claude-opus-5-5", "gemini-4-carbon"), ("claude-fable-5-2",)),
            "drive_url": "", "sharepoint_url": "",
        },
        "linux-kernel-module": {
            "id": "linux-kernel-module",
            "default_item_type": "type-feature",
            "default_strategy": "strategy-contract-first",
            "min_tier": "L3",
            "labels": {
                "type": ["type-feature"],
                "role": ["role-cone-builder", "role-integrator"],
                "artifact": ["artifact-dt-binding-report", "artifact-kunit-log", "artifact-checkpatch-report"],
                "gate": ["gate-dt-binding-check", "gate-kunit", "gate-checkpatch"],
            },
            "commit_conventions": {"subject_regex": KERNEL_SUBJECT, "require_dco": True},
            "required_artifacts": [
                {"label": "artifact-dt-binding-report", "gate": "gate-dt-binding-check",
                 "path": "receipts/dt-binding-check*"},
                {"label": "artifact-kunit-log", "gate": "gate-kunit", "path": "receipts/kunit*"},
                {"label": "artifact-checkpatch-report", "gate": "gate-checkpatch", "path": "receipts/checkpatch*"},
            ],
            "accepted_test_runners": ["kunit", "kselftest"],
            "models": _models(("claude-sonnet-5-5",), ("claude-opus-5-5", "gpt-6.2-sol"),
                              ("claude-opus-5-5", "gemini-4-carbon"), ("claude-fable-5-2",)),
            "drive_url": "", "sharepoint_url": "",
        },
        "backend-distributed-api": {
            "id": "backend-distributed-api",
            "default_item_type": "type-feature",
            "default_strategy": "strategy-contract-first",
            "min_tier": "L3",
            "labels": {
                "type": ["type-feature"],
                "role": ["role-cone-builder", "role-contract-mocker"],
                "artifact": ["artifact-openapi-contract", "artifact-load-test-report"],
                "gate": ["gate-contract-tests", "gate-idempotency"],
            },
            "commit_conventions": {"subject_regex": CONVENTIONAL, "require_dco": False},
            "required_artifacts": [
                {"label": "artifact-openapi-contract", "gate": "gate-contract-tests", "path": "**/openapi*.y*ml"},
                {"label": "artifact-load-test-report", "gate": "gate-idempotency", "path": "receipts/load-test*"},
            ],
            "accepted_test_runners": ["pytest", "unittest", "go-test", "k6"],
            "models": _models(("claude-sonnet-5-5", "gpt-6.1-sol"), ("claude-opus-5-5", "gpt-6.2-sol"),
                              ("claude-opus-5-5", "gemini-4-carbon"), ("claude-fable-5-2",)),
            "drive_url": "", "sharepoint_url": "",
        },
        "ai-agent-control-plane": {
            "id": "ai-agent-control-plane",
            "default_item_type": "type-feature",
            "default_strategy": "strategy-tdd-red-green",
            "min_tier": "L3",
            "labels": {
                "type": ["type-feature"],
                "role": ["role-cone-builder", "role-breaker-saboteur"],
                "artifact": ["artifact-eval-report", "artifact-guardrail-receipt"],
                "gate": ["gate-eval-suite", "gate-guardrails"],
            },
            "commit_conventions": {"subject_regex": CONVENTIONAL, "require_dco": False},
            "required_artifacts": [
                {"label": "artifact-eval-report", "gate": "gate-eval-suite", "path": "receipts/eval*.json"},
                {"label": "artifact-guardrail-receipt", "gate": "gate-guardrails", "path": "receipts/guardrail*.json"},
            ],
            "accepted_test_runners": ["pytest", "unittest", "promptfoo"],
            "models": _models(("claude-sonnet-5-5", "gpt-6.1-sol"), ("claude-opus-5-5", "gpt-6.2-sol"),
                              ("claude-opus-5-5", "gemini-4-carbon"), ("claude-fable-5-2",)),
            "drive_url": "", "sharepoint_url": "",
        },
    },
}


def _overlay(base: dict, over: dict) -> dict:
    """Dicts merge key by key; every other value (lists included) is replaced by the file's value."""
    for key, value in over.items():
        if isinstance(value, dict) and isinstance(base.get(key), dict):
            _overlay(base[key], value)
        else:
            base[key] = copy.deepcopy(value)
    return base


def load_project_settings(workspace: str | Path = ".", path: str | Path | None = None) -> dict:
    """BUILTIN_SETTINGS, overlaid by the schema file when one exists. `source` names the file or `builtin`."""
    target = Path(path) if path else Path(workspace) / DEFAULT_SCHEMA_PATH
    settings = copy.deepcopy(BUILTIN_SETTINGS)
    if not target.is_file():
        settings["source"] = "builtin"
        return settings
    loaded = json.loads(target.read_text(encoding="utf-8"))
    if not isinstance(loaded, dict):
        raise ValueError(f"{target} must hold a JSON object.")
    _overlay(settings, loaded)
    for bid, bp in settings["blueprints"].items():
        bp.setdefault("id", bid)
    settings["source"] = str(target)
    return settings


def _blueprint(settings: dict, blueprint_id: str | None) -> dict:
    bid = blueprint_id or settings.get("default_blueprint")
    bp = settings["blueprints"].get(bid or "")
    if bp is None:
        raise ValueError(f"Unknown blueprint {bid!r}; known: {sorted(settings['blueprints'])}.")
    return bp


def _owned_labels(bp: dict) -> set[str]:
    owned = {lbl for group in bp.get("labels", {}).values() for lbl in group}
    for lbl in owned:
        if not LABEL_RE.fullmatch(lbl):
            raise ValueError(f"Blueprint {bp['id']!r} label {lbl!r} must match {LABEL_RE.pattern}.")
    return owned


def _form_inputs(body: str) -> dict[str, list[str]]:
    """GitHub issue-form sections (`### Heading` + value) as heading -> values."""
    out: dict[str, list[str]] = {}
    for m in re.finditer(r"^###[ \t]+(.+?)[ \t]*\n(.*?)(?=^###[ \t]|\Z)", body or "", re.MULTILINE | re.DOTALL):
        vals = [v.strip() for v in re.split(r"[,\n]", m.group(2)) if v.strip() and v.strip() != "_No response_"]
        out[m.group(1).strip().lower()] = vals
    return out


def _prefixed(prefix: str, values: list[str]) -> list[str]:
    return [v.lower() if v.lower().startswith(prefix) else prefix + v.lower() for v in values]


def _clip(url: str, limit: int | None) -> str:
    return url if limit is None or len(url) <= limit else url[:limit - 1] + "…"


def _checklist(bid: str, tier: str, size: str, models: list[str], strategies: list[tuple[str, str]],
               gates: list[str], artifacts: list[str], drive: str, sharepoint: str) -> str:
    """Thin pointer under CHECKLIST_MAX_BYTES. Detail is dropped in a fixed order, then URLs are clipped."""
    def build(with_strategy: bool, with_gates: bool, url_limit: int | None) -> str:
        lines = [f"### Blueprint `{bid}` (`{tier}` · `{size}`)", f"- **Qualified models:** `{'`, `'.join(models[:4])}`"]
        if with_strategy:
            lines += [f"- **Strategy `{s}`:** {gate}" for s, gate in strategies]
        if with_gates and (gates or artifacts):
            lines.append(f"- **Gates:** {', '.join(gates)} | **Artifacts:** {', '.join(artifacts)}")
        if drive:
            lines.append(f"- [Google Drive Spec]({_clip(drive, url_limit)})")
        if sharepoint:
            lines.append(f"- [SharePoint Spec]({_clip(sharepoint, url_limit)})")
        return "\n".join(lines)

    for args in ((True, True, None), (False, True, None), (False, False, None), (False, False, 400),
                 (False, False, 150), (False, False, 60)):
        text = build(*args)
        if len(text.encode("utf-8")) < CHECKLIST_MAX_BYTES:
            return text
    return text.encode("utf-8")[:CHECKLIST_MAX_BYTES - 1].decode("utf-8", "ignore")


def triage_issue(labels, body: str = "", *, settings: dict | None = None, blueprint_id: str | None = None,
                 gdrive_url: str = "", sharepoint_url: str = "") -> dict:
    """Expand labels and issue-form inputs into the blueprint's full label closure, tier, models and checklist."""
    settings = settings or load_project_settings()
    form = _form_inputs(body)
    incoming = [str(x).strip() for x in labels if str(x).strip()]
    incoming += _prefixed("strategy-", form.get("strategy", []))
    incoming += _prefixed("complexity-", form.get("complexity", []))
    incoming += _prefixed("tier-", form.get("tier", []))
    chosen = blueprint_id or next((b.removeprefix("blueprint-") for b in incoming if b.startswith("blueprint-")), None) \
        or next(iter(_prefixed("", form.get("blueprint", []))), None)
    bp = _blueprint(settings, chosen)
    incoming = [lbl for lbl in incoming if not lbl.startswith("blueprint-")]
    owned = _owned_labels(bp)

    explicit_types = [lbl for lbl in incoming if lbl.startswith("type-")]
    plain = [lbl for lbl in incoming if lbl not in owned and not lbl.startswith(("type-", "role-", "artifact-", "gate-"))]
    taxonomy_ok = [lbl for lbl in incoming if lbl.startswith(("type-", "role-")) and lbl not in owned]
    for lbl in incoming:  # artifact-/gate- outside the blueprint, and unknown labels, fail here.
        if lbl.startswith(("artifact-", "gate-")) and lbl not in owned:
            raise ValueError(f"Label {lbl!r} is not part of blueprint {bp['id']!r}.")
    if not any(lbl.startswith("strategy-") for lbl in plain) and bp.get("default_strategy"):
        plain.append(bp["default_strategy"])
    known = plain + taxonomy_ok
    # Owned type-/role- labels skip the taxonomy: they are valid by the blueprint.
    owned_in = [lbl for lbl in incoming if lbl in owned]
    plan = strategy_catalog.resolve_issue_execution_plan(known, doc=strategy_catalog.default_taxonomy())

    size = plan["resolved_complexity"]
    tier = strategy_catalog._max_tier([plan["resolved_tier"], bp.get("min_tier", "L1")])
    types = explicit_types[:1] or [bp["default_item_type"]]
    roles = {lbl for lbl in plan["expanded_labels"] + owned_in if lbl.startswith("role-")}
    roles |= set(bp["labels"].get("role", []))
    artifacts = list(dict.fromkeys(bp["labels"].get("artifact", [])))
    gates = list(dict.fromkeys(bp["labels"].get("gate", [])))
    rest = [lbl for lbl in plan["expanded_labels"]
            if not lbl.startswith(("type-", "role-", "tier-", "complexity-"))]
    closure = sorted(set(rest) | set(types) | roles | set(artifacts) | set(gates)
                     | {f"tier-{tier.lower()}", f"complexity-{size.lower()}"})

    models = list(bp.get("models", {}).get(tier) or plan["preferred_models"])
    presets = strategy_catalog.default_taxonomy()["strategy_presets"]
    strategies = [(s, presets[s]["exit_gate"]) for s in plan["strategies"] if s in presets]
    drive = gdrive_url or bp.get("drive_url", "")
    sharepoint = sharepoint_url or bp.get("sharepoint_url", "")
    checklist = _checklist(bp["id"], tier, size, models, strategies, gates, artifacts, drive, sharepoint)
    return {"blueprint_id": bp["id"], "labels": closure, "tier": tier, "complexity": size, "models": models,
            "checklist": checklist, "checklist_bytes": len(checklist.encode("utf-8"))}


def _git(workspace: str | Path, *args: str) -> str:
    done = subprocess.run(["git", "-C", str(workspace), *args], capture_output=True, text=True, encoding="utf-8")
    if done.returncode:
        raise RuntimeError(f"git {' '.join(args)} failed: {done.stderr.strip()}")
    return done.stdout


def collect_branch(workspace: str | Path = ".", base: str = "origin/main", head: str = "HEAD") -> dict:
    """Commits in base..head (oldest first) and the files changed since their merge base."""
    raw = _git(workspace, "log", "--reverse", "--format=%H%x1f%s%x1f%B%x1e", f"{base}..{head}")
    commits = []
    for rec in raw.split("\x1e"):
        if rec.strip():
            sha, subject, message = rec.strip("\n").split("\x1f", 2)
            commits.append({"sha": sha, "subject": subject, "message": message.strip()})
    files = [f for f in _git(workspace, "diff", "--name-only", f"{base}...{head}").splitlines() if f]
    return {"commits": commits, "files": files}


def verify_branch(commits: list[dict], files: list[str], *, settings: dict | None = None,
                  blueprint_id: str | None = None, test_runner: str | None = None,
                  evidence_files: list[str] | None = None) -> dict:
    """Check commits, artifacts and test runner against the blueprint. `ok` is True when no rule is violated."""
    settings = settings or load_project_settings()
    bp = _blueprint(settings, blueprint_id)
    conv = bp.get("commit_conventions", {})
    subject_re = re.compile(conv["subject_regex"]) if conv.get("subject_regex") else None
    violations: list[dict] = []
    for c in commits:
        subject = c.get("subject", "")
        if subject.startswith("Merge "):
            continue
        if subject_re and not subject_re.match(subject):
            violations.append({"rule": "commit-subject", "sha": c.get("sha"),
                               "detail": f"{subject!r} does not match {conv['subject_regex']}"})
        if conv.get("require_dco") and not DCO_RE.search(c.get("message", "")):
            violations.append({"rule": "dco", "sha": c.get("sha"),
                               "detail": "missing 'Signed-off-by: Name <email>' trailer"})
    present = list(files) + list(evidence_files or [])
    for art in bp.get("required_artifacts", []):
        pattern = art["path"]
        if not any(fnmatch.fnmatchcase(p, pattern) or p == pattern for p in present):
            violations.append({"rule": "required-artifact",
                               "detail": f"{art.get('label') or art.get('gate')}: no file matches {pattern}"})
    accepted = bp.get("accepted_test_runners", [])
    if test_runner and accepted and test_runner.lower() not in [a.lower() for a in accepted]:
        violations.append({"rule": "test-runner", "detail": f"{test_runner!r} not in {accepted}"})
    return {"ok": not violations, "blueprint_id": bp["id"], "violations": violations,
            "checked": {"commits": len(commits), "files": len(present),
                        "artifacts": len(bp.get("required_artifacts", [])), "test_runner": test_runner}}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Live Blueprint Runtime Enforcer.")
    mode = ap.add_mutually_exclusive_group(required=True)
    mode.add_argument("--triage-issue", action="store_true", help="Expand labels and a form body into the label closure")
    mode.add_argument("--verify-branch", action="store_true", help="Check base..head against the blueprint")
    ap.add_argument("--workspace", default=".")
    ap.add_argument("--schema", help=f"Settings file (default WORKSPACE/{DEFAULT_SCHEMA_PATH})")
    ap.add_argument("--blueprint")
    ap.add_argument("--labels", default="", help="Comma-separated labels")
    ap.add_argument("--body-file", help="Issue-form body markdown")
    ap.add_argument("--gdrive-url", default="")
    ap.add_argument("--sharepoint-url", default="")
    ap.add_argument("--base", default="origin/main")
    ap.add_argument("--head", default="HEAD")
    ap.add_argument("--test-runner")
    args = ap.parse_args(argv)
    try:
        schema = Path(args.schema) if args.schema else Path(args.workspace) / DEFAULT_SCHEMA_PATH
        if args.verify_branch and not schema.is_file() and not args.blueprint:
            result = {"ok": True, "skipped": "no compiled project-settings schema"}
        else:
            settings = load_project_settings(args.workspace, args.schema)
            if args.triage_issue:
                body = Path(args.body_file).read_text(encoding="utf-8") if args.body_file else ""
                labels = [x.strip() for x in args.labels.split(",") if x.strip()]
                result = triage_issue(labels, body, settings=settings, blueprint_id=args.blueprint,
                                      gdrive_url=args.gdrive_url, sharepoint_url=args.sharepoint_url)
            else:
                branch = collect_branch(args.workspace, args.base, args.head)
                result = verify_branch(branch["commits"], branch["files"], settings=settings,
                                       blueprint_id=args.blueprint, test_runner=args.test_runner)
    except (ValueError, RuntimeError, OSError) as err:
        print(json.dumps({"ok": False, "error": str(err)}, indent=2))
        return 2
    print(json.dumps(result, indent=2))
    return 0 if result.get("ok", True) else 1


if __name__ == "__main__":
    sys.exit(main())
