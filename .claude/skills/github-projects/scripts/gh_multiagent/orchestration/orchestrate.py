"""Compile one wave of a plan into lease-stamped dispatch bundles for the four agent hosts.

`gh-multiagent.py orchestrate <plan.json> --repo <owner/repo> [--profile <p>] [--project N] [--wave N]` prints one
bundle per host (Claude Code, Codex, Antigravity, Copilot). Each bundle carries an Agent_Group lease
(`<host>#<squad>|ttl=<UTC+20m>`), its tasks with their test gates, a write cone that no other host in the wave
touches, the peer groups it reviews (never a model vendor that wrote the work), and a launch command. Nothing is
sent or written.
"""
from __future__ import annotations

import re
import shlex
from datetime import datetime, timedelta

from ..core import contract as feature_contract
from . import queue
from ..scaffolders.host_scaffolder import SUPPORTED_HOSTS, load_contract, resolve_profile

LEASE_TTL = timedelta(minutes=20)
HOST_GROUPS = {
    "claude-code": "claude-code#alpha",
    "openai-codex": "codex#beta",
    "google-antigravity": "antigravity#gamma",
    "github-copilot": "copilot#delta",
}
# Review independence is about the model family, not the client: Copilot's role files run Claude models.
_MODEL_VENDOR_PREFIXES = (
    ("anthropic", ("claude", "opus", "sonnet", "haiku")),
    ("openai", ("gpt", "codex", "o1", "o3", "o4")),
    ("google", ("gemini", "flash", "pro")),
)
# Advertised vendor review ring (informational, not enforced): actual reviewers come from _assign_reviewers
# (cross-vendor, least loaded, ring order from the next host) and are reported per bundle in `reviewed_by`.
REVIEW_RING = ["anthropic", "google", "openai", "anthropic"]
CODEX_MAX_TASKS = 6
MERGE_MODES = ("pr", "sync")
# Antigravity /boost: a task with the conflict-sweeper role (merge-conflict resolution), or an explicit
# `"antigravity_mode": "boost"` task field (e.g. a GOV-COV-001 deliberate-fault failure; the gov-cov-001-steward
# role alone builds a normal cone and stays on /swarm or /teamwork). Otherwise /swarm for >1 task in the bundle, else /teamwork.
BOOST_ROLES = {"conflict-sweeper"}
_ROLE_IN_TITLE_RE = re.compile(r"\[role:([a-z0-9-]+)\]")


def model_vendor(model: str) -> str | None:
    name = (model or "").lower()
    return next((vendor for vendor, prefixes in _MODEL_VENDOR_PREFIXES if name.startswith(prefixes)), None)


def host_model_vendors(contract: dict) -> dict[str, set[str]]:
    """Model vendors each host's scaffolded role files run, read from the contract's tier model maps."""
    hosts = contract["host_orchestration_adapters"]["hosts"]
    return {
        host: {v for spec in (hosts.get(host) or {}).get("tier_model_map", {}).values()
               if (v := model_vendor(spec["model"] if isinstance(spec, dict) else spec))}
        for host in SUPPORTED_HOSTS
    }


def plan_waves(tasks: list[dict]) -> list[list[dict]]:
    """Layer tasks by `depends_on` (keys and dependencies are already checked by `queue.check_plan`)."""
    done: set[str] = set()
    remaining = list(tasks)
    waves: list[list[dict]] = []
    while remaining:
        ready = [t for t in remaining if set(t.get("depends_on") or []) <= done]
        if not ready:
            raise ValueError(f"Dependency cycle among {sorted(t['key'] for t in remaining)}.")
        waves.append(ready)
        done.update(t["key"] for t in ready)
        remaining = [t for t in remaining if t["key"] not in done]
    return waves


def _test_gate(task: dict, runners: list[str]) -> str:
    if task.get("test_command"):
        return task["test_command"]
    snippets = re.findall(r"`([^`]+)`", task.get("acceptance", ""))
    return next((s for s in snippets if feature_contract.command_runs_test_gate(s, runners)), task.get("acceptance", ""))


def _role(task: dict) -> str:
    if task.get("role"):
        return task["role"]
    match = _ROLE_IN_TITLE_RE.search(task.get("title", ""))
    return match.group(1) if match else "cone-builder"


def _assign_reviewers(authors: dict[str, set[str]], vendors: dict[str, set[str]]) -> dict[str, str | None]:
    """Give each authoring host the least-loaded reviewer host (ring order from the next host) whose model vendors
    share none with the author's host and task models; None when no such host exists."""
    load = {h: 0 for h in SUPPORTED_HOSTS}
    reviewer_of: dict[str, str | None] = {}
    for index, host in enumerate(SUPPORTED_HOSTS):
        if host not in authors:
            continue
        ring = [SUPPORTED_HOSTS[(index + step) % len(SUPPORTED_HOSTS)] for step in range(1, len(SUPPORTED_HOSTS))]
        candidates = [r for r in ring if not vendors[r] & authors[host]]
        reviewer = min(candidates, key=lambda r: load[r]) if candidates else None
        if reviewer is not None:
            load[reviewer] += 1
        reviewer_of[host] = reviewer
    return reviewer_of


def _assign_hosts(tasks: list[dict]) -> dict[str, list[dict]]:
    """Honour a task's `host` pin; give the rest to the least-loaded host in ring order."""
    assigned: dict[str, list[dict]] = {h: [] for h in SUPPORTED_HOSTS}
    for task in tasks:
        host = task.get("host")
        if host is not None:
            if host not in assigned:
                raise ValueError(f"Task {task['key']!r} pins unsupported host {host!r}; choose from {list(SUPPORTED_HOSTS)}.")
            assigned[host].append(task)
    if len(assigned["openai-codex"]) > CODEX_MAX_TASKS:
        raise ValueError(f"Codex bundle is capped at {CODEX_MAX_TASKS} tasks; {len(assigned['openai-codex'])} are pinned to it.")
    for task in tasks:
        if task.get("host") is None:
            open_hosts = [h for h in SUPPORTED_HOSTS if h != "openai-codex" or len(assigned[h]) < CODEX_MAX_TASKS]
            assigned[min(open_hosts, key=lambda h: len(assigned[h]))].append(task)
    return assigned


def antigravity_mode(tasks: list[dict]) -> str:
    if any(t.get("role") in BOOST_ROLES or t.get("antigravity_mode") == "boost" for t in tasks):
        return "/boost"
    return "/swarm" if len(tasks) > 1 else "/teamwork"


_HOST_FLOW = {
    "claude-code": (
        "Fan out with subagents: conflict-sweeper first (rebase/resolve conflicting PRs), then one builder subagent per task, "
        "each with `isolation: worktree`, then a cross-vendor auditor subagent that reviews the builders' diffs. "
    ),
    "openai-codex": "Work each task in its own `git worktree` and report per task. ",
    "google-antigravity": "Run the agent manager across the tasks; keep one worktree per task. ",
    "github-copilot": "Run `/fleet` with one worker per task; each worker may write only inside its path allowlist. ",
}


def _prompt(*, host: str = "", merge_mode: str = "pr", group: str, lease: str, repo: str, project: int, plan_id: str, wave: int,
            tasks: list[dict], cone: list[str], reviews: list[str], audit_role: str, gates: str) -> str:
    head = (
        f"[group: {group}] [lease: {lease}] Repo {repo} · Master Project #{project} · plan {plan_id} wave {wave}. "
        "Step 0: post [INTENT-BROADCAST] with this lease and your write cone. "
        "Step 1: skip PRs holding a live peer lease (<20m) without waiting; rebase unleased CONFLICTING/BEHIND PRs and rerun their gates. "
    )
    if tasks:
        work = "Tasks: " + "; ".join(f"{t['key']} as {t['role']} (gate: `{t['test_command']}`)" for t in tasks)
        work += f". Write only inside: {', '.join(cone)}, each task in its own `git worktree` on a new branch from origin/main. "
    else:
        work = "No task is assigned to this host in this wave: edit nothing; report `git grep -n 'shortcut:'` debt only. "
    if host in _HOST_FLOW and tasks:
        work += _HOST_FLOW[host]
    if host == "github-copilot":
        work += f"Path allowlist (per-worker write cone, disjoint from all other hosts): {', '.join(cone) or 'none'}. "
    review = f"Then review {', '.join(reviews)} PRs as read-only {audit_role}. " if reviews else "No peer review is assigned to this host in this wave. "
    if merge_mode == "sync":
        merge = "Merge mode sync: rebase on origin/main, run the gates locally, then merge synchronously; do not wait on auto-merge or a CI watch. "
    else:
        merge = "Merge mode pr: open a PR, enable auto-merge and watch CI. "
    tail = review + merge + f"Repository gates: {gates}. End with `Skipped/Unchecked: ...` and `Known Risk / Shortcuts: ...`."
    return head + work + tail


def _launch_command(host: str, prompt: str, tasks: list[dict]) -> str:
    quoted = shlex.quote(prompt)
    if host == "claude-code":
        return f"claude -p {quoted}"
    if host == "openai-codex":
        return f"codex exec {quoted}"
    if host == "google-antigravity":
        return f"{antigravity_mode(tasks)} {prompt}"
    return f"copilot -p {shlex.quote('/fleet ' + prompt)}"


def compile_dispatch(
    plan: dict,
    *,
    repo: str,
    profile: str | None = None,
    project: int | None = None,
    wave: int = 0,
    leases: dict[str, str] | None = None,
    now: datetime | None = None,
    contract: dict | None = None,
    merge_mode: str = "pr",
) -> dict:
    if merge_mode not in MERGE_MODES:
        raise ValueError(f"merge_mode must be one of {list(MERGE_MODES)}, got {merge_mode!r}.")
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repo or ""):
        raise ValueError(f"--repo must be OWNER/REPO, got {repo!r}.")
    contract = contract or load_contract()
    queue.check_plan(plan)
    feature_contract.validate_bottom_up_plan(plan, contract)
    prof = resolve_profile(contract, profile)
    project = int(project if project is not None else (plan.get("projects") or [prof["master_project"]])[0])
    runners = feature_contract.accepted_test_runners(contract)
    leases = leases or {}
    unknown = sorted(set(leases) - {t["key"] for t in plan["tasks"]})
    if unknown:
        raise ValueError(f"--lease names unknown task(s) {unknown}.")

    waves = plan_waves(plan.get("tasks") or [])
    if not 0 <= wave < len(waves):
        raise ValueError(f"Wave {wave} is out of range 0..{len(waves) - 1}.")
    wave_tasks = waves[wave]
    for task in wave_tasks:
        if "antigravity_mode" in task and task["antigravity_mode"] != "boost":
            raise ValueError(f"Task {task['key']!r} antigravity_mode must be \"boost\" when set, got {task['antigravity_mode']!r}.")
    for i, first in enumerate(wave_tasks):
        for second in wave_tasks[i + 1:]:
            if feature_contract._paths_overlap(first.get("paths") or [], second.get("paths") or []):
                raise ValueError(f"Write cones of {first['key']!r} and {second['key']!r} overlap in wave {wave}.")

    now_utc = feature_contract._normalize_utc(now)
    ttl = (now_utc + LEASE_TTL).strftime("%Y-%m-%dT%H:%M:%SZ")
    skipped, reclaimed, manual, ready = [], [], [], []
    for task in wave_tasks:
        if task.get("execution") == "manual":
            manual.append({"task": task["key"], "owner": task.get("manual_owner")})
            continue
        lease = leases.get(task["key"])
        if feature_contract.lease_is_live(lease, now_utc=now_utc):
            skipped.append({"task": task["key"], "lease": lease, "wait_ms": 0})
            continue
        if lease:
            reclaimed.append({"task": task["key"], "expired_lease": lease})
        ready.append(task)

    audit_role = (prof["verify_only_roles"] or ["ponytail-auditor"])[0]
    gates = " ; ".join(prof.get("test_gates") or []) or "none declared"
    if prof.get("node_engine"):
        gates += f" (Node.js {prof['node_engine']}, offline)"
    assigned = _assign_hosts(ready)
    vendors = host_model_vendors(contract)
    authors = {
        h: vendors[h] | {v for t in ts for m in t.get("recommended_models") or [] if (v := model_vendor(m))}
        for h, ts in assigned.items() if ts
    }
    reviewer_of = _assign_reviewers(authors, vendors)
    bundles = {}
    for host in SUPPORTED_HOSTS:
        group = HOST_GROUPS[host]
        reviews = [HOST_GROUPS[a] for a in SUPPORTED_HOSTS if reviewer_of.get(a) == host]
        reviewer = reviewer_of.get(host)
        lease = f"{group}|ttl={ttl}"
        tasks = [
            {"key": t["key"], "role": _role(t), "paths": list(t["paths"]), "test_command": _test_gate(t, runners),
             **({"antigravity_mode": t["antigravity_mode"]} if t.get("antigravity_mode") else {})}
            for t in assigned[host]
        ]
        cone = sorted({p for t in tasks for p in t["paths"]})
        prompt = _prompt(
            host=host, merge_mode=merge_mode, group=group, lease=lease, repo=repo, project=project, plan_id=plan.get("id", ""), wave=wave,
            tasks=tasks, cone=cone, reviews=reviews, audit_role=audit_role, gates=gates,
        )
        bundles[host] = {
            "group": group,
            "lease": lease,
            "model_vendors": sorted(authors.get(host, vendors[host])),
            "tasks": tasks,
            "write_cone": cone,
            "path_allowlist": list(cone),
            "merge_mode": merge_mode,
            "reviews": reviews,
            "reviewed_by": HOST_GROUPS[reviewer] if reviewer else None,
            "audit_role": audit_role,
            "blocking_wait_ms": 0,
            "launch_command": _launch_command(host, prompt, tasks),
        }

    allowlists = [(h, b["path_allowlist"]) for h, b in bundles.items()]
    for i, (first, first_paths) in enumerate(allowlists):
        for second, second_paths in allowlists[i + 1:]:
            if feature_contract._paths_overlap(first_paths, second_paths):
                raise ValueError(f"Path allowlists of {first!r} and {second!r} overlap.")

    return {
        "repository": repo,
        "profile": profile,
        "plan_id": plan.get("id"),
        "project": project,
        "wave": wave,
        "total_waves": len(waves),
        "generated_at": now_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "skipped_live_leases": skipped,
        "reclaimed_expired_leases": reclaimed,
        "manual_pending": manual,
        "unreviewed": [HOST_GROUPS[h] for h, r in reviewer_of.items() if r is None],
        "merge_mode": merge_mode,
        "review_ring": list(REVIEW_RING),
        "bundles": bundles,
    }


def parse_lease_args(values: list[str] | None) -> dict[str, str]:
    leases: dict[str, str] = {}
    for raw in values or []:
        key, sep, lease = raw.partition("=")
        group, expires = feature_contract.parse_agent_group_lease(lease)
        if not sep or not key or not group or expires is None:
            raise ValueError(f"--lease expects TASK=<host>#<squad>|ttl=<ISO-8601>, got {raw!r}.")
        leases[key] = lease
    return leases
