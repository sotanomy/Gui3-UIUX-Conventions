#!/usr/bin/env python3
"""Deterministic 4-Host Multi-Agent Subagent & Repo/Project Orchestration Scaffolder.

Materializes and drift-checks role-pinned subagent trees across:
  1. Claude Code        -> `.claude/agents/<role>.md` + `.claude/settings.json` (`isolation: worktree`, `teammateMode`)
  2. OpenAI Codex       -> `.codex/config.toml` + `.codex/agents/<role>.toml` (`multi_agent = true`, `git worktree` instructions)
  3. Google Antigravity -> `agents/<role>.md` (`subagent: true`, `branch` worktree, `/swarm` | `/boost` | `/teamwork`)
  4. GitHub Copilot     -> `.github/agents/multiagent-orchestrator.agent.md` + `.github/agents/<role>.agent.md` (`/fleet`, disjoint cones)

Invoked by:
  - `gh_multiagent.solution.scaffold_solution_hosts` / `create_solution`
  - `python3 -m gh_multiagent.host_scaffolder --workspace . --hosts all --apply|--check`
  - `scripts/repo_settings.py --workspace . --check|--apply`
  - `install-skills.py --client {claude,codex,antigravity,copilot,kimi-claw,all} [WORKSPACE] --scaffold-hosts`
"""
from __future__ import annotations

import argparse
import copy
import json
import re
import subprocess
import sys
import tomllib
from pathlib import Path

from ..core import contract as feature_contract

HERE = Path(__file__).resolve().parent
from .._paths import SCHEMAS_DIR as _SCHEMAS_DIR  # noqa: E402
CONTRACT_CANDIDATES = (
    _SCHEMAS_DIR / "github-feature-contract.json",
    HERE / "github-feature-contract.json",
)
SUPPORTED_HOSTS = ("claude-code", "openai-codex", "google-antigravity", "github-copilot")

# Default 12 high-frequency operational & Project/Repo manipulation roles scaffolded into every repository
DEFAULT_SCAFFOLD_ROLES = (
    "squad-marshal",
    "board-steward",
    "conflict-sweeper",
    "triage-router",
    "contract-mocker",
    "spec-author",
    "cone-builder",
    "integrator",
    "ponytail-auditor",
    "prr-reviewer",
    "debt-harvester",
    "release-captain",
)

READ_ONLY_AUDIT_ROLES = frozenset({"ponytail-auditor", "prr-reviewer"})
# Without --profile the scaffold is byte-identical to v0.8.0 (12 control-plane roles bound to Master Project #1).
_DEFAULT_PROFILE: dict = {
    "master_project": 1,
    "plugin_cli": "python3 scripts/gh-multiagent.py",
    "read_first": [],
    "preserve_paths": [],
    "verify_only_roles": [],
    "scaffold_roles": list(DEFAULT_SCAFFOLD_ROLES),
}
REPO_PROJECT_ADMIN_ROLES = frozenset({"squad-marshal", "board-steward", "triage-router", "conflict-sweeper", "release-captain"})

_FALLBACK_AGENT_ROLES: dict[str, dict] = {
    "squad-marshal": {
        "title": "Multi-Agent Group Init Coordinator & Intent Broadcaster",
        "min_tier": "L3",
        "min_size": "M",
        "requires": ["git", "github-write"],
        "primary_boards": ["00a-preflight-sweep", "00-master-hub"],
        "allowed_item_types": ["intent-beacon", "conflict-sweep", "goal-epic", "wave-plan"],
        "testable_duty": "Broadcast `[INTENT-BROADCAST]` on Master Project #1 before any mutation, fan out intra-group subagents onto disjoint `git worktree` cones, and steal expired (`>=20m` idle) peer leases without blocking.",
    },
    "board-steward": {
        "title": "Master Board, Schema & Ruleset Developer",
        "min_tier": "L2",
        "min_size": "M",
        "requires": ["git", "github-write", "test"],
        "primary_boards": ["04-board-and-harness-dev", "00-master-hub"],
        "allowed_item_types": ["board-evolution", "contract-spec"],
        "testable_duty": "Develop and synchronize Master Board views, board relationships, `github-feature-contract.json`, and `repo_settings.py` with unit tests.",
    },
    "conflict-sweeper": {
        "title": "Phase-0 Rebase, Conflict Resolver & Merge-All Janitor",
        "min_tier": "L2",
        "min_size": "M",
        "requires": ["git", "github-write", "test"],
        "primary_boards": ["00a-preflight-sweep", "08-prr-and-quorum-review"],
        "allowed_item_types": ["conflict-sweep", "work-pr", "intent-beacon"],
        "testable_duty": "First step on session init: announce intent, rebase `CONFLICTING`/`BEHIND` PRs onto `main`, pass unit + contract suites, run `gh pr ready`, and queue `gh pr merge --squash --auto`.",
    },
    "triage-router": {
        "title": "Intake & Orphan Triage Router",
        "min_tier": "L1",
        "min_size": "S",
        "requires": ["git", "github-write"],
        "primary_boards": ["01-intake-triage", "00-master-hub"],
        "allowed_item_types": ["goal-epic", "defect-bug", "work-task", "shortcut-debt"],
        "testable_duty": "Classify requests via Ponytail Rung 0..2 and run deterministic Jaccard/Union-Find orphan triage (`gh-multiagent goals`).",
    },
    "contract-mocker": {
        "title": "Consumer-Driven Interface Stub & Lock-Free Decoupler",
        "min_tier": "L2",
        "min_size": "M",
        "requires": ["git", "github-write", "test"],
        "primary_boards": ["03-contracts-and-dag", "05-tdd-spec-red"],
        "allowed_item_types": ["mock-stub", "contract-spec"],
        "testable_duty": "Commit runnable interface stubs and golden mock fixtures (`[DECOUPLES #N]`) so downstream `agent-groups` build and test immediately without waiting on upstream PRs.",
    },
    "spec-author": {
        "title": "TDD Red-Spec & Fixture Author",
        "min_tier": "L3",
        "min_size": "M",
        "requires": ["git", "github-write", "test"],
        "primary_boards": ["05-tdd-spec-red", "03-contracts-and-dag"],
        "allowed_item_types": ["contract-spec", "mock-stub", "work-task"],
        "testable_duty": "Write failing specification tests (`tests/test_*.py`) and JSON fixtures without touching `src/` implementation files.",
    },
    "cone-builder": {
        "title": "Disjoint Write-Cone Ponytail Implementer",
        "min_tier": "L2",
        "min_size": "M",
        "requires": ["git", "github-write", "test"],
        "primary_boards": ["06-implementation-cones", "02b-ponytail-debt-and-cuts"],
        "allowed_item_types": ["work-task", "defect-bug", "ponytail-cut", "work-pr"],
        "testable_duty": "Implement Ponytail-minimal (`R0..R6`) `<= 64 KB` changes on disjoint paths until unit + contract suites exit 0, ending with `Skipped/Unchecked` & `Known Risk` lines.",
    },
    "integrator": {
        "title": "Wave & Cross-Repo Integrator",
        "min_tier": "L3",
        "min_size": "L",
        "requires": ["git", "github-write", "test"],
        "primary_boards": ["07-integration-wiring"],
        "allowed_item_types": ["work-task", "work-pr", "conflict-sweep"],
        "testable_duty": "Replace `mock-stub` seams with accepted parallel leaf cones across modules/repos and pass end-to-end integration tests.",
    },
    "ponytail-auditor": {
        "title": "Ponytail 7-Rung Subtractor & Paged-On-Call Senior Reviewer",
        "min_tier": "L3",
        "min_size": "M",
        "requires": ["git", "github-write", "test", "review"],
        "primary_boards": ["02b-ponytail-debt-and-cuts", "08-prr-and-quorum-review"],
        "allowed_item_types": ["ponytail-cut", "prr-checklist", "work-pr", "shortcut-debt"],
        "testable_duty": "Trace callers/exports/load beyond the diff, enforce Ponytail Rungs R0..R6, emit 4-clause findings (`what_it_does`, `what_goes_wrong`, `how_to_fix`, `cost_of_inaction`), and cut bloat while keeping all safety/test guards.",
    },
    "prr-reviewer": {
        "title": "PR & Production Readiness Review (PRR) Auditor",
        "min_tier": "L3",
        "min_size": "M",
        "requires": ["git", "github-write", "test", "review"],
        "primary_boards": ["08-prr-and-quorum-review"],
        "allowed_item_types": ["prr-checklist", "work-pr"],
        "testable_duty": "Audit exact PR head against PRR checklist (blast radius, rollback command, Ponytail 4-clause check, test delta) and emit schema-valid Quorum JSON.",
    },
    "debt-harvester": {
        "title": "Ponytail `shortcut:` Debt & LOC-Gain Harvester",
        "min_tier": "L1",
        "min_size": "S",
        "requires": ["git", "github-write", "test"],
        "primary_boards": ["02b-ponytail-debt-and-cuts", "01-intake-triage"],
        "allowed_item_types": ["shortcut-debt", "ponytail-cut"],
        "testable_duty": "Scan `git grep -n 'shortcut:'` and PR `Skipped/Unchecked` footers when build cones are busy, filing deterministic XS/S `shortcut-debt` cards and net-LOC reduction receipts.",
    },
    "release-captain": {
        "title": "Reproducible Release & Attestation Publisher",
        "min_tier": "L2",
        "min_size": "M",
        "requires": ["git", "github-write", "test", "release"],
        "primary_boards": ["11-release-train"],
        "allowed_item_types": ["release-candidate"],
        "testable_duty": "Verify PRR completion, 7-manifest version parity, 2x bit-identical SHA-256 zip builds, `gh-multiagent cr` publication, and in-place Drive sync.",
    },
}

_FALLBACK_HOST_ORCHESTRATION_ADAPTERS: dict = {
    "setup_entrypoints": [
        "gh-multiagent.py cs <solution> [--repo <repo>...] --setup-hosts",
        "gh-multiagent.py setup-hosts --workspace . --hosts all --apply",
        "gh-multiagent.py board --repo <owner/repo> --profile standard --board delivery=1 --apply --setup-hosts",
        "scripts/repo_settings.py --apply",
        "install-skills.py --client all <workspace>",
    ],
    "hosts": {
        "claude-code": {
            "role_dir": ".claude/agents",
            "role_file_pattern": ".claude/agents/{role}.md",
            "settings_file": ".claude/settings.json",
            "isolation_mechanism": "Native `isolation: worktree` frontmatter on write roles + optional `teammateMode: auto`",
            "tier_model_map": {
                "L1": "haiku",
                "L2": "sonnet",
                "L3": "opus",
                "L4": "opus",
                "L5": "opus",
            },
        },
        "openai-codex": {
            "config_file": ".codex/config.toml",
            "role_dir": ".codex/agents",
            "role_file_pattern": ".codex/agents/{role}.toml",
            "max_concurrent_threads_per_session": 6,
            "default_subagent_model": "gpt-5.4-mini",
            "default_subagent_reasoning_effort": "low",
            "isolation_mechanism": "Shared workspace by default; mandatory `git worktree add` per write subagent + `features.shell_tool = false` on read-only auditors",
            "tier_model_map": {
                "L1": {"model": "gpt-5.4-mini", "effort": "low"},
                "L2": {"model": "gpt-5.5", "effort": "medium"},
                "L3": {"model": "gpt-5.5", "effort": "high"},
                "L4": {"model": "gpt-5.5", "effort": "high"},
                "L5": {"model": "gpt-5.5", "effort": "high"},
            },
        },
        "google-antigravity": {
            "role_dir": "agents",
            "role_file_pattern": "agents/{role}.md",
            "isolation_mechanism": "Native isolated `branch` Git worktrees + `/swarm` (broad waves), `/boost` (hard conflicts/ddmin), `/teamwork` (milestone gates)",
            "orchestrator_commands": ["/swarm", "/boost", "/teamwork", "invoke_subagent"],
            "tier_model_map": {
                "L1": "flash_lite",
                "L2": "flash",
                "L3": "pro",
                "L4": "pro",
                "L5": "pro",
            },
        },
        "github-copilot": {
            "role_dir": ".github/agents",
            "coordinator_name": "multiagent-orchestrator",
            "coordinator_file": ".github/agents/multiagent-orchestrator.agent.md",
            "role_file_pattern": ".github/agents/{role}.agent.md",
            "isolation_mechanism": "Shared filesystem without locks in `/fleet` & VS Code `agent` tool; coordinator enforces strict disjoint write-cone file paths",
            "orchestrator_commands": ["/fleet", "agent"],
            "tier_model_map": {
                "L1": "claude-haiku-4.5",
                "L2": "claude-sonnet-4.5",
                "L3": "claude-opus-4.5",
                "L4": "claude-opus-4.5",
                "L5": "claude-opus-4.5",
            },
        },
    },
    "project_and_repo_orchestration_commands": {
        "squad-marshal": [
            "python3 scripts/gh-multiagent.py cs <solution> --project 1 --session <id> --setup-hosts",
            "python3 scripts/gh-multiagent.py group-init --repo <owner/repo> --project 1 --group <host>#<squad> --shard-state",
            "python3 scripts/gh-multiagent.py ledger <plan> --repo <owner/repo> --post-status",
            "python3 scripts/gh-multiagent.py dispatch <plan.json> --repo <owner/repo> --ref <sha> --project 1 --session <id>",
        ],
        "board-steward": [
            "python3 scripts/gh-multiagent.py board --repo <owner/repo> --profile standard --board delivery=1 --apply --setup-hosts",
            "python3 scripts/gh-multiagent.py setup-hosts --workspace . --hosts all --apply",
            "python3 scripts/repo_settings.py --repo <owner/repo> --apply",
        ],
        "conflict-sweeper": [
            "python3 scripts/gh-multiagent.py sweep-conflicts --repo <owner/repo> --group <host>#<squad> --apply --broadcast --verify-pr-head",
            "gh pr list --state open --json number,mergeable,isDraft,labels",
            "gh pr ready <PR> && gh pr merge <PR> --squash --auto --delete-branch",
        ],
        "triage-router": [
            "python3 scripts/gh-multiagent.py goals --repo <owner/repo>",
            "python3 scripts/gh-multiagent.py sync <plan> --repo <owner/repo>",
        ],
        "contract-mocker": [
            "python3 scripts/gh-multiagent.py ponytail-debt --issue <N> --interface <Name> --spec <spec.json> --stub-out <path>",
        ],
        "cone-builder": [
            "python3 scripts/gh-multiagent.py next <plan> --repo <owner/repo> --session <id>",
            "python3 scripts/gh-multiagent.py take <plan> --repo <owner/repo> --session <id>",
        ],
        "ponytail-auditor": [
            "python3 scripts/gh-multiagent.py ponytail-debt --workspace . --json",
            "python3 scripts/gh-multiagent.py validate-contract --self-check",
            "git grep -n 'shortcut:'",
        ],
        "debt-harvester": [
            "python3 scripts/gh-multiagent.py ponytail-debt --workspace . --json",
            "git grep -n 'shortcut:'",
        ],
        "prr-reviewer": [
            "python3 scripts/gh-multiagent.py check-formal-pr --repo <owner/repo> --pr <PR> --human-lead <login>",
            "python3 scripts/gh-multiagent.py merge-reviewed <plan> <task> --repo <owner/repo> --session <id> --head <sha>",
        ],
        "release-captain": [
            "python3 scripts/release_bundle.py dist",
            "python3 scripts/gh-multiagent.py cr --repo <owner/repo> --plan <plan>",
        ],
        "gui3-workbench-builder": ["npm run check", "npm test", "python3 scripts/rag_search.py \"<query>\""],
        "gov-cov-001-steward": ["npm run check", "node --test <rule-fixture>.test.mjs"],
        "gui3-atlas-integrator": ["npm run check", "npm test", "npm run verify:release:test"],
        "gui3-visual-browser-qa": ["npm run check", "npx playwright test --trace off"],
    },
}


def _with_scaffold_defaults(contract: dict | None) -> dict:
    base = dict(contract or {})
    if not base.get("agent_roles"):
        base["agent_roles"] = copy.deepcopy(_FALLBACK_AGENT_ROLES)
    if not base.get("host_orchestration_adapters"):
        base["host_orchestration_adapters"] = copy.deepcopy(_FALLBACK_HOST_ORCHESTRATION_ADAPTERS)
    else:
        adapters = dict(base["host_orchestration_adapters"])
        if not adapters.get("hosts"):
            adapters["hosts"] = copy.deepcopy(_FALLBACK_HOST_ORCHESTRATION_ADAPTERS["hosts"])
        if "project_and_repo_orchestration_commands" not in adapters:
            adapters["project_and_repo_orchestration_commands"] = copy.deepcopy(
                _FALLBACK_HOST_ORCHESTRATION_ADAPTERS["project_and_repo_orchestration_commands"]
            )
        base["host_orchestration_adapters"] = adapters
    return base


def load_contract(contract_path: Path | None = None) -> dict:
    if contract_path is not None:
        return _with_scaffold_defaults(feature_contract.load_contract(Path(contract_path)))
    path = next((p for p in CONTRACT_CANDIDATES if p.is_file()), None)
    if path is not None:
        return _with_scaffold_defaults(feature_contract.load_contract(path))
    return _with_scaffold_defaults(feature_contract.load_contract())


def resolve_profile(contract: dict, profile: str | None) -> dict:
    """Return the `repo_profiles` entry for `profile` merged over the v0.8.0 defaults (None keeps the defaults)."""
    if profile is None:
        return copy.deepcopy(_DEFAULT_PROFILE)
    profiles = contract.get("repo_profiles") or {}
    if profile not in profiles:
        raise ValueError(f"Unknown repo profile {profile!r}; choose from {sorted(profiles)}.")
    return {**copy.deepcopy(_DEFAULT_PROFILE), **copy.deepcopy(profiles[profile])}


def detect_profile(contract: dict, workspace: Path) -> str | None:
    """Name the repo profile whose `repository` is the workspace's `origin` remote, so every entry point that
    scaffolds a profiled repository without `--profile` (cs, fleet-ops, repo_settings) still honours it."""
    try:
        url = subprocess.run(["git", "-C", str(workspace), "remote", "get-url", "origin"],
                             capture_output=True, text=True, check=True, timeout=10).stdout.strip()
    except (OSError, subprocess.SubprocessError):
        return None
    match = re.search(r"[:/]([^/:]+/[^/]+?)(?:\.git)?/?$", url)
    slug = match.group(1).lower() if match else ""
    profiles = contract.get("repo_profiles") or {}
    return next((name for name, spec in profiles.items() if str(spec.get("repository", "")).lower() == slug), None)


def _bind_profile(text: str, profile: dict) -> str:
    """Rebind the contract's Project #1 wording, `--project 1` flags and plugin CLI path to the profile's."""
    project = int(profile["master_project"])
    text = text.replace(_DEFAULT_PROFILE["plugin_cli"], profile["plugin_cli"])
    text = re.sub(r"--project 1\b", f"--project {project}", text)
    return re.sub(r"Master Project #1\b", f"Master Project #{project}", text)


def _yaml_scalar(value: object) -> str:
    return json.dumps(str(value))


def _toml_scalar(value: object) -> str:
    return json.dumps(str(value))


def _escape_toml_multiline(text: object) -> str:
    return str(text).replace("\\", "\\\\").replace('"', '\\"')


def _validate_target_path(workspace: Path, rel_path: str) -> Path:
    rel = Path(rel_path)
    if rel.is_absolute() or ".." in rel.parts:
        raise ValueError(f"Host destination escapes workspace: {rel_path}")
    cur = workspace
    for part in rel.parts[:-1]:
        cur = cur / part
        if cur.is_symlink():
            raise ValueError(f"Host destination contains a symlink: {cur}")
        if cur.exists() and not cur.is_dir():
            raise ValueError(f"Expected a directory above {workspace / rel}: {cur}")
    dest = workspace / rel
    if dest.is_symlink():
        raise ValueError(f"Host destination contains a symlink: {dest}")
    if dest.exists() and not dest.is_file():
        raise ValueError(f"Expected a regular file or absent destination: {dest}")
    resolved_dest = dest.resolve(strict=False)
    if not resolved_dest.is_relative_to(workspace):
        raise ValueError(f"Host destination escapes workspace: {dest}")
    return dest


def _role_instruction_body(
    role_id: str,
    role_spec: dict,
    contract: dict,
    *,
    needs_manual_worktree: bool = False,
    shared_fs_no_locks: bool = False,
    profile: dict = _DEFAULT_PROFILE,
) -> str:
    project = int(profile["master_project"])
    ops = [_bind_profile(cmd, profile) for cmd in contract["host_orchestration_adapters"]["project_and_repo_orchestration_commands"].get(role_id, [])]
    lines = [
        f"Role `{role_id}` ({role_spec['title']}) · Min Tier `{role_spec['min_tier']}` · Primary Boards: `{', '.join(role_spec['primary_boards'])}`.",
        f"Duty: {_bind_profile(role_spec['testable_duty'], profile)}",
        f"Step 0/1 Rule: Respect live peer `Agent_Group` leases (`<20m` TTL) without waiting; broadcast `[INTENT-BROADCAST]` on Master Project #{project} before mutating shared state.",
    ]
    if profile["read_first"]:
        order = " -> ".join(f"`{path}`" for path in profile["read_first"])
        lines.append(f"Read First: {order} (each when present) before touching any file; never overwrite them.")
    if role_id in profile["verify_only_roles"]:
        lines.append("Verify-Only: Run the checks and report a verdict; never edit, create or commit repository files.")
    elif needs_manual_worktree and role_id not in READ_ONLY_AUDIT_ROLES:
        lines.append("Filesystem Isolation: Shared workspace by default — create and work inside a dedicated `git worktree add ../wt-<role>-<task>` directory before editing files.")
    if shared_fs_no_locks and role_id not in READ_ONLY_AUDIT_ROLES and role_id not in profile["verify_only_roles"]:
        lines.append("Shared-Filesystem Guardrail: Touch ONLY the explicit disjoint write-cone file paths assigned by the coordinator (no file locks; never edit outside your cone).")
    if ops:
        lines.append("Repo & Project Orchestration Commands: " + " ; ".join(f"`{c}`" for c in ops))
    lines.append(
        "Ponytail Rule: Trace callers/tests/exports/load first, stop at the lowest Ponytail rung (`R0-yagni`..`R6-minimum-viable`), "
        "never cut validation/security/tests, and end every reply with `Skipped/Unchecked: ...` and `Known Risk / Shortcuts: ...`."
    )
    return "\n".join(lines)


def render_claude_files(contract: dict, roles: tuple[str, ...], *, profile: dict = _DEFAULT_PROFILE) -> dict[str, str]:
    contract = _with_scaffold_defaults(contract)
    adapter = contract["host_orchestration_adapters"]["hosts"]["claude-code"]
    tier_map = adapter["tier_model_map"]
    files: dict[str, str] = {}
    for r_id in roles:
        spec = contract["agent_roles"][r_id]
        model = tier_map[spec["min_tier"]]
        verify_only = r_id in profile["verify_only_roles"]
        read_only = r_id in READ_ONLY_AUDIT_ROLES or verify_only
        if verify_only:
            tools = "Bash, Read, Grep, Glob"
        else:
            tools = "Read, Grep, Glob" if read_only else "Bash, Read, Edit, Write, Grep, Glob"
        front = [
            "---",
            f"name: {_yaml_scalar(r_id)}",
            f"description: {_yaml_scalar(spec['title'])}",
            f"model: {_yaml_scalar(model)}",
            f"tools: {tools}",
        ]
        if not read_only:
            front.append("isolation: worktree")
        front.append("---")
        body = _role_instruction_body(r_id, spec, contract, profile=profile)
        files[f".claude/agents/{r_id}.md"] = "\n".join(front) + "\n" + body + "\n"

    files[".claude/settings.json"] = json.dumps(
        {"teammateMode": "auto", "env": {"GH_MULTIAGENT_MASTER_PROJECT": str(int(profile["master_project"]))}},
        indent=2,
    ) + "\n"
    return files


def render_codex_files(contract: dict, roles: tuple[str, ...], *, profile: dict = _DEFAULT_PROFILE) -> dict[str, str]:
    contract = _with_scaffold_defaults(contract)
    adapter = contract["host_orchestration_adapters"]["hosts"]["openai-codex"]
    tier_map = adapter["tier_model_map"]
    files: dict[str, str] = {
        ".codex/config.toml": (
            "[features]\n"
            "multi_agent = true\n\n"
            "[agents]\n"
            f"max_concurrent_threads_per_session = {int(adapter['max_concurrent_threads_per_session'])}\n"
            f"default_subagent_model = {_toml_scalar(adapter['default_subagent_model'])}\n"
            f"default_subagent_reasoning_effort = {_toml_scalar(adapter['default_subagent_reasoning_effort'])}\n"
        )
    }
    for r_id in roles:
        spec = contract["agent_roles"][r_id]
        pin = tier_map[spec["min_tier"]]
        read_only = r_id in READ_ONLY_AUDIT_ROLES
        body = _role_instruction_body(r_id, spec, contract, needs_manual_worktree=not read_only, profile=profile)
        toml_lines = [
            f"name = {_toml_scalar(r_id)}",
            f"description = {_toml_scalar(spec['title'])}",
            f"model = {_toml_scalar(pin['model'])}",
            f"model_reasoning_effort = {_toml_scalar(pin['effort'])}",
            'developer_instructions = """',
            _escape_toml_multiline(body),
            '"""',
        ]
        if read_only:
            toml_lines.extend(["", "[features]", "shell_tool = false"])
        files[f".codex/agents/{r_id}.toml"] = "\n".join(toml_lines) + "\n"
    return files


def render_antigravity_files(contract: dict, roles: tuple[str, ...], *, profile: dict = _DEFAULT_PROFILE) -> dict[str, str]:
    contract = _with_scaffold_defaults(contract)
    adapter = contract["host_orchestration_adapters"]["hosts"]["google-antigravity"]
    tier_map = adapter["tier_model_map"]
    files: dict[str, str] = {}
    for r_id in roles:
        spec = contract["agent_roles"][r_id]
        model = tier_map[spec["min_tier"]]
        body = _role_instruction_body(r_id, spec, contract, profile=profile)
        phase_hint = (
            "Antigravity Trigger Guidance: Invoke via `/swarm` for parallel Step-1 `00a-preflight-sweep`, Wave-1 cones, and `02b-ponytail-debt-and-cuts`; "
            "`/boost` for entangled merge conflicts or `ddmin` regressions; `/teamwork` for multi-milestone PRR & release gates."
        )
        files[f"agents/{r_id}.md"] = (
            "---\n"
            f"name: {_yaml_scalar(r_id)}\n"
            "subagent: true\n"
            "mainAgent: false\n"
            f"model: {_yaml_scalar(model)}\n"
            "---\n"
            f"{body}\n{phase_hint}\n"
        )
    return files


def render_copilot_files(contract: dict, roles: tuple[str, ...], *, profile: dict = _DEFAULT_PROFILE) -> dict[str, str]:
    contract = _with_scaffold_defaults(contract)
    adapter = contract["host_orchestration_adapters"]["hosts"]["github-copilot"]
    tier_map = adapter["tier_model_map"]
    files: dict[str, str] = {}
    agents_list = ", ".join(f"'{r}'" for r in roles)
    coordinator_description = (
        f"Thin multi-agent lead orchestrator for Master Project #{int(profile['master_project'])}, "
        "repo settings, conflict sweeps, and disjoint waves."
    )
    files[f".github/agents/{adapter['coordinator_name']}.agent.md"] = (
        "---\n"
        f"name: {_yaml_scalar(adapter['coordinator_name'])}\n"
        f"description: {_yaml_scalar(coordinator_description)}\n"
        "tools: ['agent', 'read', 'search']\n"
        f"agents: [{agents_list}]\n"
        "---\n"
        "Coordinate repository setup (`/cs`, `repo_settings.py`, `board --apply`), Step-0 `[INTENT-BROADCAST]`, Step-1 `00a-preflight-sweep`, "
        "and Wave 0..N execution strictly via subagents.\n"
        "CRITICAL SHARED-FILESYSTEM GUARDRAIL: Copilot `/fleet` and VS Code subagents share one workspace without file locks — "
        "assign strictly disjoint write-cone file paths to every parallel worker so no two workers ever touch the same file.\n"
        + (
            "Read First: " + " -> ".join(f"`{path}`" for path in profile["read_first"])
            + " (each when present) before touching any file; never overwrite them.\n"
            if profile["read_first"]
            else ""
        )
    )
    for r_id in roles:
        spec = contract["agent_roles"][r_id]
        model = tier_map[spec["min_tier"]]
        read_only = r_id in READ_ONLY_AUDIT_ROLES
        if r_id in profile["verify_only_roles"]:
            tools = "['read', 'search', 'terminal']"
        else:
            tools = "['read', 'search']" if read_only else "['read', 'search', 'edit', 'terminal']"
        body = _role_instruction_body(r_id, spec, contract, shared_fs_no_locks=not read_only, profile=profile)
        files[f".github/agents/{r_id}.agent.md"] = (
            "---\n"
            f"name: {_yaml_scalar(r_id)}\n"
            f"description: {_yaml_scalar(spec['title'])}\n"
            "user-invocable: false\n"
            f"model: {_yaml_scalar(model)}\n"
            f"tools: {tools}\n"
            "---\n"
            f"{body}\n"
        )
    return files


def build_host_tree(
    contract: dict,
    hosts: list[str] | tuple[str, ...] = SUPPORTED_HOSTS,
    roles: tuple[str, ...] | None = None,
    *,
    profile: str | None = None,
) -> dict[str, str]:
    if not hosts:
        raise ValueError("Specify at least one host.")
    contract = _with_scaffold_defaults(contract)
    prof = resolve_profile(contract, profile)
    if roles is None:
        roles = tuple(prof["scaffold_roles"])
    unknown_hosts = set(hosts) - set(SUPPORTED_HOSTS)
    if unknown_hosts:
        raise ValueError(f"Unsupported host(s): {sorted(unknown_hosts)}")
    unknown_roles = set(roles) - set(contract["agent_roles"])
    if unknown_roles:
        raise ValueError(f"Unknown contract role(s): {sorted(unknown_roles)}")

    rendered: dict[str, str] = {}
    if "claude-code" in hosts:
        rendered.update(render_claude_files(contract, roles, profile=prof))
    if "openai-codex" in hosts:
        rendered.update(render_codex_files(contract, roles, profile=prof))
    if "google-antigravity" in hosts:
        rendered.update(render_antigravity_files(contract, roles, profile=prof))
    if "github-copilot" in hosts:
        rendered.update(render_copilot_files(contract, roles, profile=prof))
    # Repository-owned files (AGENTS.md, .agent/CONSTITUTION.md, .agent/INDEX.md, ...) are never scaffolder output.
    for preserved in prof["preserve_paths"]:
        rendered.pop(preserved, None)

    # Self-verify generated TOML syntax via stdlib tomllib before returning
    for rel_path, text in rendered.items():
        if rel_path.endswith(".toml"):
            tomllib.loads(text)
    return rendered


def sync_workspace_hosts(
    workspace: Path,
    contract: dict,
    *,
    hosts: list[str] | tuple[str, ...] = SUPPORTED_HOSTS,
    roles: tuple[str, ...] | None = None,
    apply_changes: bool = False,
    profile: str | None = None,
) -> dict:
    if not hosts:
        raise ValueError("Specify at least one host.")
    raw_ws = Path(workspace)
    if raw_ws.is_symlink():
        raise ValueError(f"Workspace path must not be a symlink: {raw_ws}")
    if raw_ws.exists() and not raw_ws.is_dir():
        raise ValueError(f"Expected a workspace directory: {raw_ws}")
    resolved_ws = raw_ws.resolve(strict=False)
    profile = profile or detect_profile(contract, resolved_ws)
    prof = resolve_profile(_with_scaffold_defaults(contract), profile)
    desired = build_host_tree(contract, hosts=hosts, roles=roles, profile=profile)

    validated_targets: list[tuple[str, Path, str]] = []
    for rel_path, expected in sorted(desired.items()):
        dest = _validate_target_path(resolved_ws, rel_path)
        validated_targets.append((rel_path, dest, expected))

    drifts: list[dict] = []
    written: list[str] = []

    for rel_path, dest, expected in validated_targets:
        expected_bytes = expected.encode("utf-8")
        if not dest.exists():
            drifts.append({"path": rel_path, "state": "missing"})
            if apply_changes:
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(expected_bytes)
                written.append(rel_path)
        elif dest.read_bytes() != expected_bytes:
            drifts.append({"path": rel_path, "state": "different"})
            if apply_changes:
                dest.write_bytes(expected_bytes)
                written.append(rel_path)

    return {
        "workspace": str(resolved_ws),
        "profile": profile,
        "hosts": list(hosts),
        "roles_count": len(roles if roles is not None else prof["scaffold_roles"]),
        "preserved_paths": [p for p in prof["preserve_paths"] if (resolved_ws / p).is_file()],
        "expected_files_count": len(desired),
        "drifts": [] if apply_changes else drifts,
        "written": written,
        "ok": True if apply_changes else not drifts,
    }


def _parse_hosts_arg(raw_hosts: str) -> tuple[str, ...]:
    if raw_hosts == "all":
        return SUPPORTED_HOSTS
    hosts = tuple(x.strip() for x in raw_hosts.split(",") if x.strip())
    if not hosts:
        raise ValueError("Specify at least one host.")
    return hosts


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Scaffold or drift-check 4-host multi-agent subagent trees from github-feature-contract.json.")
    parser.add_argument("--workspace", type=Path, default=Path("."))
    parser.add_argument("--contract", type=Path)
    parser.add_argument("--hosts", default="all", help="Comma-separated hosts or 'all' (claude-code,openai-codex,google-antigravity,github-copilot).")
    parser.add_argument("--profile", help="Repository profile from the contract's repo_profiles (e.g. gui3-uiux-monorepo).")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--dry-run", action="store_true")
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--apply", action="store_true")
    args = parser.parse_args(argv)

    hosts = _parse_hosts_arg(args.hosts)
    contract = load_contract(args.contract)
    try:
        if args.dry_run:
            tree = build_host_tree(contract, hosts=hosts, profile=args.profile)
            print(json.dumps({"hosts": list(hosts), "files": sorted(tree.keys()), "count": len(tree)}, indent=2))
            return 0
        report = sync_workspace_hosts(args.workspace, contract, hosts=hosts, apply_changes=args.apply, profile=args.profile)
    except ValueError as error:
        parser.exit(2, f"{parser.prog}: error: {error}\n")
    print(json.dumps(report, indent=2))
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
