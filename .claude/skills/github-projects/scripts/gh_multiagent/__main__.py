import argparse
import contextlib
import io
import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

from .scaffolders import action_scaffolder, fleet_ops, host_scaffolder
from .integrations import context_fabric, project_schema
from .core import contract, ponytail
from .runtime import ddmin_escalate
from .orchestration import orchestrate, parallel_planner, scale_federation, squad_sync
from .registry_engine import strategy_catalog
from .orchestration.board_work import (board_reference, delivery_project, execute_board, execute_project, project_from_url, repository_from_url)
from .runtime.calibration import calibration_report
from .orchestration.closeout import check_release, plan_checkpoint, repository_work
from .core.formal import check_formal_pr
from .integrations.github import APIError, Repository, gh
from .core.graph import analyze
from .core.ledger import ledger
from .orchestration.planning import board, dispatched_waves, goal_inventory
from .integrations.project_views import parse_roles, planned_views, profile_board
from .orchestration.progress import progress_report
from .orchestration.prompt import handoff_board, review_prompt, worker_prompt
from .runtime.providers import PROFILES
from .integrations.publication import publish_release, validate_delivery
from .orchestration.queue import (check_plan, current, destinations, dispatch, load, merge_reviewed, sync, take, transition)
from .runtime.routing import KEY, SESSION, SIZES, profile, selection
from .registry_engine.schemes import (catalog, model_coverage, parse_model_pool, parse_request, planning_brief, worker_frontier)
from .integrations.source import run_source
from .orchestration.solution import create_solution, scaffold_solution_actions, scaffold_solution_hosts
from .integrations.storage import ShardedStateStore, validate_group_id
from .runtime.tiers import EFFORTS, tier_catalog
from .orchestration.watch import wait_for_work


def parser():
    cli = argparse.ArgumentParser(prog="gh-multiagent", description="Coordinate GitHub work and query committed source.")
    commands = cli.add_subparsers(dest="command", required=True)
    cp = commands.add_parser("cp", aliases=["/cp", "consolidate+plan", "/consolidate+plan"],
                             help="Consolidate earlier goals and prepare the planner's selected schemes.")
    cp.set_defaults(command="cp")
    solo = commands.add_parser("solo", aliases=["/solo"], help="Plan on GitHub and execute the pinned board in one session.",
                               description="Prepare the host's solo planning brief for [repository URL] [schemes] Goal: outcome, "
                                           "or dispatch and execute a published manifest with --manifest.")
    solo.set_defaults(command="solo")
    for planner in (cp, solo):
        planner.add_argument("goal", nargs="*", help="Optional goal text following a scheme list. Defaults to the repository's known goals.")
        planner.add_argument("--scheme", "--schemes", action="append", default=[], help="Ordered scheme names, comma-separated or repeated.")
        planner.add_argument("--list-tiers", action="store_true", help="Show five-tier model, effort and proof routes offline.")
        planner.add_argument("--list-schemes", action="store_true", help="List planning schemes and their suggested task views offline.")
        planner.add_argument("--repo", metavar="OWNER/REPO", help="Defaults to the current GitHub checkout.")
        planner.add_argument("--project", metavar="NUMBER", type=int, help="Use this one personal Project for all the plan's boards.")
        planner.add_argument("--board", action="append", default=[], metavar="ROLE=PROJECT",
                             help="Name a Project by role: delivery=NUMBER and optionally planning=NUMBER. Uses the shared views of --profile.")
        planner.add_argument("--profile", default="standard", help="Board profile from the github-projects schema.")
        planner.add_argument("--merge", action="store_true", help="Plan independent review and merge under the repository rules.")
        planner.add_argument("--release-tag", metavar="TAG", help="Plan a checked merge and publication of this GitHub release tag.")
        planning_model_flag(planner)
    solo.add_argument("--manifest", metavar="PATH", help="Dispatch this already published v2 manifest and immediately execute its handoff.")
    solo.add_argument("--ref", help="Full planning commit on the default branch for --manifest.")
    solo.add_argument("--session", help="Stable planner and worker session ID for --manifest.")
    worker_flags(solo)
    ep = commands.add_parser("ep", aliases=["/ep", "eb", "/eb", "execute-board", "/execute-board"],
                             help="Execute eligible work visible in a personal Project or saved view.")
    ep.set_defaults(command="ep")
    ep.add_argument("board", nargs="?", help="GitHub repository URL, Project number, PROJECT/VIEW, or GitHub Project URL.")
    ep.add_argument("--repo", metavar="OWNER/REPO", help="Limit a Project URL to this repository. An unpinned Project URL spans its repositories.")
    ep.add_argument("--plan", help="Limit execution to a dispatched plan.")
    ep.add_argument("--session", required=True)
    ep.add_argument("--preview", action="store_true", help="Inspect the proposed assignment without claiming work.")
    worker_flags(ep)
    for cmd in (ep, cp, solo):
        scope = cmd.add_mutually_exclusive_group()
        scope.add_argument("--all-boards", dest="all_boards", action="store_true", help="Follow eligible work throughout the Project.")
        scope.add_argument("--view-only", dest="all_boards", action="store_false", help="Work only in the selected saved view.")
        cmd.set_defaults(all_boards=None)
    for cmd in (ep, solo):
        cmd.add_argument("--wait", type=float, default=0, metavar="SECONDS", help="Poll the same selection when idle. Zero checks once.")
    cr = commands.add_parser("cr", aliases=["/cr", "check+release", "/check+release"],
                             help="Check all repository work and publish the authorized release from a tested commit.")
    cr.set_defaults(command="cr")
    cr.add_argument("repository", nargs="?", help="GitHub repository root URL. Defaults to the current checkout.")
    cr.add_argument("--repo", metavar="OWNER/REPO")
    cr.add_argument("--plan", help="Select a dispatched release plan. The default discovers the active release.")
    cr.add_argument("--preview", action="store_true", help="Inspect release readiness without writing to GitHub.")
    cr.add_argument("--ref", metavar="FULL_SHA", help="Publish the tested default-branch head.")
    cr.add_argument("--asset", action="append", default=[], type=Path, help="File built from the tested commit. Repeat for each artifact.")
    local = commands.add_parser("plan", help="Validate a plan locally and show initially ready tasks.")
    local.add_argument("file", type=Path)
    local.add_argument("--repo", metavar="OWNER/REPO", help="Preview the exact Project view names, layouts and filters for this repository.")
    planning_model_flag(local)
    cs = commands.add_parser("cs", aliases=["/cs"], help="Create a GitHub solution and its human-owned credential setup tasks.",
                             allow_abbrev=False)
    cs.set_defaults(command="cs")
    cs.add_argument("solution", help="Name of the primary GitHub repository and new personal Project.")
    cs.add_argument("--repo", dest="repos", metavar="NAME", action="append", default=[], help="Related repository name. Repeat for each repository.")
    cs.add_argument("--owner", help="Personal account to use. Defaults to the authenticated GitHub user.")
    cs.add_argument("--project", metavar="NUMBER", help="Link to this existing personal Project.")
    cs.add_argument("--human", metavar="LOGIN", help="Human assigned to credential setup. Defaults to the solution owner.")
    cs.add_argument("--secret", "--secret-name", metavar="[REPO:]NAME", action="append", default=[], help="Required Actions secret name. Repeat for each token, API key or secret.")
    cs.add_argument("--public", action="store_true", help="Create new repositories as public. The default is private.")
    cs.add_argument("--session", help="Stable ID for resuming an interrupted initialization.")
    cs.add_argument("--preview", action="store_true", help="Show the requested resources and human tasks offline.")
    cs.add_argument("--setup-hosts", action="store_true", help="Also scaffold 4-host multi-agent subagents in the workspace.")
    cs.add_argument("--setup-actions", action="store_true", help="Also scaffold Zero-Human Cloud Auto-Land & Release Actions and cloud-ship skill.")
    cs.add_argument("--workspace", type=Path, help="Workspace root for --setup-hosts/--setup-actions (defaults to current directory).")
    goals = commands.add_parser("goals", help="Read all published and dispatched goals, issues, milestones and known Project views.")
    goals.add_argument("--repo", required=True, metavar="OWNER/REPO")
    progress = commands.add_parser("progress", help="Count accepted issues across repository waves and Projects.")
    progress.add_argument("--repo", action="append", required=True, metavar="OWNER/REPO", help="Repeat to combine repositories.")
    progress.add_argument("--plan", action="append", default=[], metavar="PLAN", help="Limit the report to named waves. Repeatable.")
    calibration = commands.add_parser("calibration", help="Summarize optional anonymous worker observations locally.")
    calibration.add_argument("--observations", type=Path, metavar="FILE", help="JSON array of observation records.")
    view = commands.add_parser("board", help="Create or reuse a personal Project and board view.")
    view.add_argument("--repo", required=True, metavar="OWNER/REPO")
    project = view.add_mutually_exclusive_group()
    project.add_argument("--project", type=int)
    project.add_argument("--project-title", help="Find an open personal Project by exact title or create it.")
    view.add_argument("--name", help="Board view name. Not used with --profile.")
    view.add_argument("--board", action="append", default=[], metavar="ROLE=PROJECT",
                      help="With --profile: a Project by role, delivery=NUMBER and optionally planning=NUMBER.")
    view.add_argument("--profile", help="Show or apply this board profile on the --board Projects. A dry run writes nothing.")
    view.add_argument("--apply", action="store_true", help="With --profile: create and update the profile's views.")
    view.add_argument("--retire", action="store_true", help="With --profile --apply: delete plugin views outside the profile.")
    view.add_argument("--layout", choices=("board", "table", "roadmap"), default="board")
    view.add_argument("--filter", help="GitHub Project view filter.")
    view.add_argument("--setup-hosts", action="store_true", help="Also scaffold or drift-check 4-host subagent trees.")
    view.add_argument("--setup-actions", action="store_true", help="Also scaffold or drift-check Zero-Human Cloud Auto-Land & Release Actions.")
    view.add_argument("--workspace", type=Path, help="Workspace root for --setup-hosts/--setup-actions (defaults to current directory).")
    publish = commands.add_parser("publish-release", help="Publish the release authorized by a dispatched plan and close its milestone.")
    publish.add_argument("plan_id")
    publish.add_argument("--repo", metavar="OWNER/REPO", required=True)
    publish.add_argument("--ref", metavar="FULL_SHA", required=True, help="Tested default-branch commit to release.")
    publish.add_argument("--asset", action="append", default=[], type=Path, help="File built from the tested commit. Repeat for each artifact.")
    schema = commands.add_parser("schema", help="Show the github-projects schema or check a repository and its Projects against it.")
    mode = schema.add_mutually_exclusive_group(required=True)
    mode.add_argument("--show", action="store_true", help="Print the schema as JSON. Works offline.")
    mode.add_argument("--check", action="store_true", help="Report drift from the schema. Reads only. Exits 1 on drift.")
    schema.add_argument("--repo", metavar="OWNER/REPO", help="Repository to check.")
    schema.add_argument("--project", type=int, action="append", default=[], help="Delivery Project number to check. Repeatable.")
    schema.add_argument("--planning-project", type=int, action="append", default=[], help="Planning Project number to check.")
    vc = commands.add_parser("validate-contract", help="Validate GitHub feature contract conformance offline.")
    vc.add_argument("--self-check", action="store_true", help="Run embedded contract self-checks.")
    vc.add_argument("--check-label", metavar="LABEL", help="Validate a workflow or board label name.")
    vc.add_argument("--check-ruleset", type=Path, metavar="JSON_FILE", help="Validate a branch ruleset JSON file.")
    vc.add_argument("--check-plan", type=Path, metavar="PLAN_JSON", help="Validate a v2 plan JSON file against bottom-up/testability rules.")
    vc.add_argument("--check-verdict", type=Path, metavar="VERDICT_JSON", help="Validate a Quorum judge verdict JSON file.")
    formal = commands.add_parser("check-formal-pr", help="Verify human approval on a repository formal PR from trusted base CI.")
    formal.add_argument("--repo", required=True)
    formal.add_argument("--pr", type=int, required=True)
    formal.add_argument("--human-lead", required=True)
    entry = commands.add_parser("ledger", help="Print the plan's wave-ledger entry in Markdown, at most 4 KB.")
    entry.add_argument("plan_id")
    entry.add_argument("--repo", required=True, metavar="OWNER/REPO")
    entry.add_argument("--post-status", action="store_true",
                       help="Also post the entry as an ON_TRACK, AT_RISK or COMPLETE status update to each destination Project.")
    for cmd in ("merge-reviewed", "dispatch", "status", "prompt", "next", "take", "claim", "release", "submit", "accept", "sync"):
        p = commands.add_parser(cmd)
        p.add_argument("--repo", required=True, metavar="OWNER/REPO")
        if cmd == "dispatch":
            p.add_argument("file", help="Manifest path in the specified repository.")
            p.add_argument("--ref", required=True, help="Full commit already merged into the default branch.")
            p.add_argument("--project", type=int, action="append", help="Personal Project number, repeatable. Defaults to the published destinations.")
        else:
            p.add_argument("plan_id")
        if cmd == "prompt":
            p.add_argument("--short", action="store_true", help="Print the one-line /ep command.")
            p.add_argument("--portable", action="store_true", help="Wrap the short command in plain chat text for all clients.")
            p.add_argument("--board", help="Use this Project or saved view in the short execution command.")
            p.add_argument("--review", action="store_true",
                           help="Print the reviewer handoff and the owner's one-line authorization for this plan.")
        if cmd in ("claim", "release", "submit", "accept", "merge-reviewed"):
            p.add_argument("task")
        if cmd not in ("status", "sync", "prompt"):
            p.add_argument("--session", required=True)
        if cmd in ("next", "take", "claim", "accept", "merge-reviewed"):
            worker_flags(p)
        if cmd == "submit":
            p.add_argument("--pr", type=int, required=True)
        if cmd in ("accept", "merge-reviewed"):
            p.add_argument("--head", required=True)
        if cmd == "merge-reviewed":
            p.add_argument("--wait", type=int, default=600, metavar="SECONDS",
                           help="When the reviewed branch is behind a strict base, wait this long for checks on the updated head.")
    for cmd in ("index", "search", "ask"):
        p = commands.add_parser(cmd)
        p.add_argument("--repo", required=True)
        p.add_argument("--ref", default="HEAD", help="A checked-out repository commit or HEAD.")
        p.add_argument("--profile", choices=sorted(PROFILES), default="local")
        p.add_argument("--db", help="SQLite file; the default is in the current Git directory.")
        if cmd != "index":
            p.add_argument("question")
            p.add_argument("--limit", type=int, default=4)
    hosts = commands.add_parser("setup-hosts", help="Check or apply 4-host subagent scaffolding in a workspace.")
    hosts.add_argument("--workspace", type=Path, default=Path("."), help="Target repository workspace root.")
    hosts.add_argument("--hosts", default="all", help="Comma-separated hosts or 'all'.")
    hosts.add_argument("--contract", type=Path, help="Optional path to github-feature-contract.json.")
    hosts.add_argument("--profile", help="Repository profile from repo_profiles, e.g. gui3-uiux-monorepo (default: v0.8.0 control-plane roles).")
    host_mode = hosts.add_mutually_exclusive_group()
    host_mode.add_argument("--check", action="store_true", help="Check host files for drift without writing (default).")
    host_mode.add_argument("--apply", action="store_true", help="Write missing or drifted host files.")
    host_mode.add_argument("--dry-run", action="store_true", help="List expected files without touching the workspace.")
    actions = commands.add_parser("setup-actions", help="Check or apply Zero-Human Cloud Auto-Land & Release Actions in a workspace.")
    actions.add_argument("--workspace", type=Path, default=Path("."), help="Target repository workspace root.")
    actions.add_argument("--profile", choices=action_scaffolder.SUPPORTED_PROFILES, default="plugin-control-plane",
                         help="Repository profile (plugin-control-plane or gui3-uiux-monorepo).")
    actions.add_argument("--project", type=int, default=4, help="Personal GitHub Project v2 number (default: 4).")
    actions.add_argument("--pack", choices=action_scaffolder.PACK_CHOICES, default="control-plane",
                         help="Action pack: control-plane (default), polyglot-sidecar or all.")
    actions.add_argument("--pool-order", default=action_scaffolder.DEFAULT_POOL_ORDER,
                         help="Model pool order for the polyglot sidecar (default: gemini,openai,claude,copilot).")
    action_mode = actions.add_mutually_exclusive_group()
    action_mode.add_argument("--check", action="store_true", help="Check workflow and cloud-ship skill for drift without writing (default).")
    action_mode.add_argument("--apply", action="store_true", help="Write missing or drifted workflow and cloud-ship skill files.")
    action_mode.add_argument("--dry-run", action="store_true", help="List expected files without touching the workspace.")
    commands.add_parser("list-actions", help="List the installable GitHub Actions packs (control-plane, polyglot-sidecar).")
    sc = commands.add_parser("sweep-conflicts", help="Plan or apply Step-0/Step-1 conflict rebase & merge-all preflight sweep.")
    sc.add_argument("--repo", metavar="OWNER/REPO", help="Target repository. Defaults to the current GitHub checkout.")
    sc.add_argument("--group", required=True, metavar="HOST#SQUAD", help="Multi-agent group ID, e.g. antigravity#gamma.")
    sc.add_argument("--max-prs", type=int, default=20, help="Maximum number of open PRs to inspect (default: 20).")
    sc.add_argument("--plan", metavar="PLAN_ID", help="Optional plan ID for status broadcast and project discovery.")
    sc.add_argument("--cwd", type=Path, help="Optional workspace checkout for isolated verification checks.")
    sc.add_argument("--apply", action="store_true", help="Execute branch updates, verification, ready flips, and auto-merge.")
    sc.add_argument("--ttl-minutes", type=int, default=squad_sync.DEFAULT_TTL_MINUTES, help="Optimistic lease TTL in minutes.")
    sc.add_argument("--broadcast", action="store_true", help="Include Step-0 [INTENT-BROADCAST] before sweeping PRs.")
    sc.add_argument("--verify-pr-head", action="store_true", help="Re-verify exact PR head SHA before queuing merge.")
    sc.add_argument("--project", type=int, action="append", default=[], metavar="NUMBER", help="Optional Project number for [INTENT-BROADCAST].")
    sc.add_argument("--shard-state", action="store_true", help="Write group lease shard to multiagent-state when applying.")
    gi = commands.add_parser("group-init", help="Post Step-0 [INTENT-BROADCAST] and optional sharded lease on multiagent-state.")
    gi.add_argument("--repo", metavar="OWNER/REPO", help="Target repository. Defaults to the current GitHub checkout.")
    gi.add_argument("--project", type=int, action="append", default=[], metavar="NUMBER", help="Master Project number (repeatable).")
    gi.add_argument("--projects", action="append", default=[], metavar="NUMBER[,NUMBER...]", help="Project numbers, comma-separated or repeated.")
    gi.add_argument("--group", required=True, metavar="HOST#SQUAD", help="Multi-agent group ID, e.g. antigravity#gamma.")
    gi.add_argument("--targets", action="append", default=[], help="Target PRs or issues, comma-separated or repeated.")
    gi.add_argument("--write-cones", action="append", default=[], help="Write-cone repository paths, comma-separated or repeated.")
    gi.add_argument("--plan", metavar="PLAN_ID", help="Optional plan ID.")
    gi.add_argument("--action", default="init", help="Intent phase/action label (default: init).")
    gi.add_argument("--ttl-minutes", type=int, default=squad_sync.DEFAULT_TTL_MINUTES, help="Optimistic lease TTL in minutes (default: 20).")
    gi.add_argument("--notes", help="Optional short intent note.")
    gi.add_argument("--shard-state", action="store_true", help="Also write leases/<host>__<squad>.json onto multiagent-state.")
    pd = commands.add_parser(
        "ponytail-debt",
        help="Harvest Ponytail `shortcut:` markers, generate [DECOUPLES #N] mock stubs, or reduce ddmin escalation logs.",
    )
    pd.add_argument("--workspace", type=Path, default=Path("."), help="Workspace root for `shortcut:` harvesting.")
    pd.add_argument("--json", action="store_true", help="Emit JSON output.")
    pd.add_argument("--issue", type=int, help="Target issue number for stub decoupling or ddmin escalation.")
    pd.add_argument("--stub-out", type=Path, help="Destination path to write the generated [DECOUPLES #N] mock stub.")
    pd.add_argument("--group", default="ponytail-auditor", help="Group ID (e.g. host#squad) or role label for mock-stub generation.")
    pd.add_argument("--interface", help="Interface class name for [DECOUPLES #N] mock-stub generation.")
    pd.add_argument("--spec", type=Path, help="JSON file describing the contract_spec for mock-stub generation.")
    pd.add_argument("--escalate-log", type=Path, help="CI failure log file to reduce via ddmin to <= 12 KB.")
    pd.add_argument("--project", type=int, help="Optional personal Project number to post status update.")
    pd.add_argument("--repo", metavar="OWNER/REPO", help="Optional OWNER/REPO for AT_RISK escalation or Project status post.")
    pd.add_argument("--refutes-issue", type=int, help="Optional earlier probe/stub issue number for [REFUTES #N].")
    fo = commands.add_parser(
        "fleet-ops",
        help="Multi-repo fleet operations, Master Project linking, parallel drift healing, and wave cascade dispatch.",
    )
    fleet_ops.build_parser(fo)
    orch = commands.add_parser(
        "orchestrate",
        help="Print lease-stamped, disjoint dispatch bundles for Claude Code, Codex, Antigravity and Copilot from one plan wave.",
    )
    orch.add_argument("plan", type=Path, help="Plan JSON file.")
    orch.add_argument("--repo", required=True, metavar="OWNER/REPO", help="Repository the hosts work in.")
    orch.add_argument("--profile", help="Repository profile from repo_profiles, e.g. gui3-uiux-monorepo.")
    orch.add_argument("--project", type=int, help="Master Project number (default: the plan's first project, else the profile's).")
    orch.add_argument("--wave", type=int, default=0, help="Zero-based wave index (default 0).")
    orch.add_argument("--lease", action="append", metavar="TASK=LEASE", help="Existing task lease `<host>#<squad>|ttl=<ISO-8601>`; repeatable.")
    orch.add_argument("--merge-mode", choices=orchestrate.MERGE_MODES, default="pr", help="pr: auto-merge and CI watch (default); sync: rebase, test locally, merge synchronously.")
    orch.add_argument("--now", help="UTC time to stamp leases from (ISO-8601, default: now).")
    fed = commands.add_parser("federate", help="Zero-GraphQL board snapshot, 256-way lease shard lookup and Project shard rollover.")
    fed.add_argument("--mode", required=True, choices=scale_federation.FEDERATE_MODES)
    fed.add_argument("--plan", action="append", default=[], type=Path, help="Plan JSON whose tasks seed the snapshot; repeatable.")
    fed.add_argument("--input", type=Path, help="JSON object merged into the federate arguments.")
    fed.add_argument("--key", help="Task key for --mode shard-of.")
    fed.add_argument("--counts", help="Comma-separated item counts per Project shard.")
    fed.add_argument("--owner", default="", help="Project owner for --mode manifest.")
    fed.add_argument("--generated-from", default="", help="Commit SHA the snapshot was built from.")
    fed.add_argument("--out", type=Path, help="With --mode snapshot: write board-snapshot.json here.")
    for name, help_text in V012_COMMANDS.items():
        commands.add_parser(name, help=help_text, add_help=False)
    ctx = commands.add_parser("context-sync", help="Plan or apply <2 KB thin-pointer context sync to Drive and SharePoint slots.")
    ctx.add_argument("--input", type=Path, required=True, help="JSON object: files, slots, site_id, targets and card pointers.")
    ctx.add_argument("--apply", action="store_true", help="Upload in place. Default is a dry run; tokens come only from env.")
    ls = commands.add_parser("list-strategies", help="List the 20 SOTA strategy presets with their default tier, size and exit gate.")
    ls.add_argument("--workspace", type=Path, help="Merge this checkout's .github/multiagent-extensions.json.")
    ls.add_argument("--tags", action="store_true", help="List every contracted tag with its colour and description instead.")
    ap = commands.add_parser("apply-preset", help="Expand strategy-* and other schema tags into roles, pyramid gates, model route and checklist.")
    ap.add_argument("--labels", required=True, help="Comma-separated schema tags, e.g. strategy-tdd-red-green,complexity-s.")
    ap.add_argument("--repo", metavar="OWNER/REPO", help="With --issue and --apply: label the issue and set its checklist.")
    ap.add_argument("--issue", type=int, help="Issue number to label with --apply.")
    ap.add_argument("--gdrive-url", default="", help="Google Drive spec URL for the thin-pointer checklist.")
    ap.add_argument("--sharepoint-url", default="", help="SharePoint spec URL for the thin-pointer checklist.")
    ap.add_argument("--workspace", type=Path, help="Merge this checkout's .github/multiagent-extensions.json.")
    ap.add_argument("--apply", action="store_true", help="Write labels and the checklist. Default is a dry run.")
    sl = commands.add_parser("sync-labels", help="Create or correct every contracted label in a repository (149 tags).")
    sl.add_argument("--repo", metavar="OWNER/REPO", help="Target repository (default: the current checkout).")
    sl.add_argument("--workspace", type=Path, help="Merge this checkout's .github/multiagent-extensions.json.")
    sl.add_argument("--apply", action="store_true", help="Create and update labels. Default is a dry run.")
    forms = commands.add_parser("issue-forms", help="Check or write the 6 schema-locked .github/ISSUE_TEMPLATE forms.")
    forms.add_argument("--workspace", type=Path, default=Path("."), help="Target repository workspace root.")
    forms.add_argument("--apply", action="store_true", help="Write missing or drifted forms. Default is a check.")
    pp = commands.add_parser("plan-parallel", help="Split tasks into file-disjoint parallel cones with Welsh-Powell waves and seam stubs.")
    pp.add_argument("plan", type=Path, help="Plan JSON (tasks with key and paths) or a JSON object with tasks.")
    pp.add_argument("--root", type=Path, help="Source root to scan for the import/call graph.")
    pp.add_argument("--stub-dir", default="tests/stubs", help="Directory for generated mock-stub seams.")
    return cli


def _json_file(path, what):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"{what} must be a JSON object.")
    return data


def plan_tasks(plan):
    """Plan task rows for federation and the parallel planner: key, paths, deps and labels."""
    return [{"key": t["key"], "paths": list(t.get("paths", [])), "deps": list(t.get("depends_on", [])),
             "status": t.get("status", "todo"),
             "labels": [x for x in (t.get("tier"), t.get("task_type") and f"type-{t['task_type']}") if x]}
            for t in plan.get("tasks", []) if isinstance(t, dict) and "key" in t]


def run_federate(args):
    params = _json_file(args.input, "--input") if args.input else {}
    params["mode"] = args.mode
    if args.plan:
        params.setdefault("tasks", [])
        for plan in args.plan:
            params["tasks"] += plan_tasks(_json_file(plan, "Plan"))
    if args.key:
        params["key"] = args.key
    if args.counts:
        params["counts"] = [int(c) for c in args.counts.split(",") if c.strip()]
    if args.owner:
        params["owner"] = args.owner
    if args.generated_from:
        params["generated_from"] = args.generated_from
    if args.mode == "shard-of" and "key" not in params:
        raise ValueError("--mode shard-of needs --key.")
    result = scale_federation.federate(params)
    if args.out and args.mode == "snapshot":
        args.out.write_text(result["text"], encoding="utf-8")
        result = {k: v for k, v in result.items() if k not in ("text", "snapshot")} | {"written": str(args.out)}
    return result


def run_plan_parallel(args):
    data = _json_file(args.plan, "Plan")
    params = {"tasks": [{"key": t["key"], "paths": t["paths"]} for t in plan_tasks(data)], "stub_dir": args.stub_dir}
    if args.root:
        params["root"] = str(args.root)
    return parallel_planner.plan_parallel(params)


def planning_model_flag(p):
    p.add_argument("--models", action="append", default=[], metavar="MODEL[,MODEL...]",
                   help="Available worker models for capacity planning. Repeat or separate with commas.")


def worker_flags(p):
    p.add_argument("--model", help="Actual model ID or displayed model name.")
    p.add_argument("--effort", choices=EFFORTS, help="Actual reasoning effort selected by the host.")
    p.add_argument("--capacity", choices=SIZES, help="Lower complexity ceiling for this session.")
    p.add_argument("--can", action="append", default=[], help="One verified capability. Repeat for additional capabilities.")


def run_validate_contract(args):
    checked = []
    if args.check_label is not None:
        contract.validate_label(args.check_label)
        checked.append("label")
    if args.check_ruleset is not None:
        ruleset = contract._read_json_arg(args.check_ruleset, "Ruleset")
        contract.validate_ruleset(ruleset)
        checked.append("ruleset")
    if args.check_plan is not None:
        plan = contract._read_json_arg(args.check_plan, "Plan")
        contract.validate_bottom_up_plan(plan)
        checked.append("plan")
    if args.check_verdict is not None:
        verdict = contract._read_json_arg(args.check_verdict, "Verdict")
        contract.validate_quorum_verdict(verdict)
        checked.append("verdict")
    if args.self_check or not checked:
        with contextlib.redirect_stdout(io.StringIO()):
            contract.main(["--self-check"])
        checked.append("self-check")
    return {"ok": True, "contract_version": contract.CONTRACT["contract_version"], "checked": checked}


def progress_for_repositories(repositories, plans):
    requested = set(plans)
    found = set()
    inventories = []
    for name in dict.fromkeys(name.casefold() for name in repositories):
        inventory = goal_inventory(Repository(name))
        waves = [wave for wave in inventory["waves"] if not requested or wave["id"] in requested]
        found.update(wave["id"] for wave in waves)
        inventories.append({"repository": inventory["repository"], "waves": waves})
    if requested - found:
        raise ValueError("Unknown plan in these repositories: " + ", ".join(sorted(requested - found)))
    return progress_report(inventories)


def prepare_solo(args):
    request = " ".join(args.goal).strip()
    if request.lower().startswith(("https://", "http://")):
        url, *goal = request.split(maxsplit=1)
        target = repository_from_url(url, args.repo)
        if target is None:
            raise ValueError("Use a GitHub repository root URL as the /solo target.")
        args.repo, args.goal = target, goal
    if args.manifest:
        if args.goal or args.scheme or args.list_schemes or args.list_tiers or not args.ref or not args.session:
            raise ValueError("Use --manifest with --ref and --session. The manifest supplies the goal and schemes.")
        if args.merge or args.release_tag is not None:
            raise ValueError("The pinned manifest supplies merge and release policy. Set delivery during planning.")
        if args.models:
            raise ValueError("Use --models only during planning. Use --model for the actual executor with --manifest.")
    elif args.ref or args.session or args.model or args.can or args.capacity or args.effort or args.wait:
        raise ValueError("Use --manifest for terminal dispatch and worker options.")


def run_ep(args, worker):
    if not SESSION.fullmatch(args.session):
        raise ValueError("Specify a stable alphanumeric session ID.")
    reference = args.board
    target = project_from_url(reference) if reference else None
    explicit_repo = args.repo
    wide = args.all_boards if args.all_boards is not None else not (explicit_repo or args.plan)
    if target and (wide or not explicit_repo):
        return wait_for_work(lambda: execute_project(*target, args.session, worker, args.preview, plan_id=args.plan,
                                                     all_boards=wide, repository=explicit_repo), args.wait)
    repo_url = repository_from_url(reference, explicit_repo) if reference else None
    if repo_url:
        reference = None
    repo, board = None, None

    def select():
        nonlocal repo, board
        if repo is None:
            repo = Repository(repo_url or explicit_repo or gh("repo", "view", "--json", "nameWithOwner")["nameWithOwner"])
        if reference and board is None:
            board = board_reference(reference, repo.owner)
        if board is None:
            board, idle = delivery_project(repo, args.plan, include_completed=True)
            if board is None:
                return idle
        if wide:
            return execute_project(repo.owner, board, args.session, worker, args.preview,
                                   plan_id=args.plan, all_boards=True, repository=explicit_repo)
        return execute_board(repo, board.url(repo.owner), args.plan, args.session, worker, args.preview)

    return wait_for_work(select, args.wait)


def _split_csv_items(values):
    return [part.strip() for raw in values for part in str(raw).split(",") if part.strip()]


def _validate_ttl_minutes(ttl):
    if type(ttl) is not int or not (1 <= ttl <= squad_sync.MAX_TTL_MINUTES):
        raise ValueError(
            f"ttl_minutes must be an integer between 1 and {squad_sync.MAX_TTL_MINUTES}, got {ttl!r}."
        )
    return ttl


def _validate_stub_dest(dest: Path, workspace: Path) -> None:
    if dest.is_symlink():
        raise ValueError(f"Refusing to write mock stub through symlink: {dest}")
    if dest.exists() and not dest.is_file():
        raise ValueError(f"Mock-stub destination must be a regular file: {dest}")
    ws_resolved = workspace.resolve() if workspace.exists() else None
    temp_root = Path(tempfile.gettempdir())
    for parent in dest.parents:
        if parent == Path("."):
            continue
        if parent.is_absolute() and (parent == temp_root or len(parent.parts) <= 2):
            break
        if ws_resolved is not None and parent.exists() and parent.resolve() == ws_resolved and not parent.is_symlink():
            break
        if parent.exists() and parent.is_symlink():
            raise ValueError(f"Refusing to write mock stub through symlink directory: {parent}")


def _parse_project_list(project_ints, project_csv):
    numbers = []
    for n in project_ints:
        if type(n) is not int or n < 1:
            raise ValueError(f"Project numbers must be positive integers, got {n!r}.")
        if n not in numbers:
            numbers.append(n)
    for token in _split_csv_items(project_csv):
        try:
            n = int(token)
        except ValueError:
            raise ValueError(f"Project numbers must be positive integers, got {token!r}.") from None
        if n < 1:
            raise ValueError(f"Project numbers must be positive integers, got {token!r}.")
        if n not in numbers:
            numbers.append(n)
    return numbers


def run_setup_hosts(args):
    selected = host_scaffolder._parse_hosts_arg(args.hosts)
    contract_doc = host_scaffolder.load_contract(args.contract)
    if args.dry_run:
        profile = args.profile or host_scaffolder.detect_profile(contract_doc, Path(args.workspace))
        tree = host_scaffolder.build_host_tree(contract_doc, hosts=selected, profile=profile)
        return {
            "workspace": str(Path(args.workspace).resolve()),
            "profile": profile,
            "hosts": list(selected),
            "expected_files_count": len(tree),
            "files": sorted(tree),
            "ok": True,
        }, 0
    report = host_scaffolder.sync_workspace_hosts(
        args.workspace,
        contract_doc,
        hosts=selected,
        apply_changes=bool(args.apply),
        profile=args.profile,
    )
    return report, (0 if report["ok"] else 1)


def run_setup_actions(args):
    if type(args.project) is not int or args.project < 1:
        raise ValueError(f"Choose a positive personal Project number, got {args.project!r}.")
    raw_ws = Path(args.workspace)
    if raw_ws.is_symlink():
        raise ValueError(f"Refusing to traverse or write through symlink: {raw_ws}")
    if raw_ws.exists() and not raw_ws.is_dir():
        raise ValueError(f"Expected a workspace directory: {raw_ws}")
    if args.dry_run:
        files = action_scaffolder.render_action_files(profile=args.profile, project_number=args.project, pack=args.pack,
                                                      pool_order=args.pool_order)
        if "polyglot-zero-block-sidecar" in action_scaffolder.resolve_packs(args.pack):
            files[action_scaffolder.CLAUDE_MD_REL_PATH] = ""
        return {
            "workspace": str(raw_ws.resolve()),
            "profile": args.profile,
            "project_number": args.project,
            "expected_files_count": len(files),
            "files": sorted(files),
            "ok": True,
        }, 0
    report = action_scaffolder.scaffold_repo_actions(
        args.workspace,
        profile=args.profile,
        project_number=args.project,
        apply=bool(args.apply),
        pack=args.pack,
        pool_order=args.pool_order,
    )
    return report, (0 if report["ok"] else 1)


def run_ponytail_debt(args):
    stub_mode = args.stub_out is not None or args.interface is not None or args.spec is not None
    if stub_mode and args.escalate_log is not None:
        raise ValueError("Use either mock-stub flags (--interface/--stub-out) or --escalate-log, not both.")
    if args.project is not None and args.project < 1:
        raise ValueError("Choose a positive personal Project number.")

    if stub_mode:
        if args.issue is None:
            raise ValueError("Specify --issue NUMBER for [DECOUPLES #N] mock-stub generation.")
        if not args.interface:
            raise ValueError("Specify --interface NAME for mock-stub generation.")
        spec_obj = {}
        if args.spec is not None:
            if not args.spec.is_file():
                raise ValueError(f"Contract spec file does not exist: {args.spec}")
            spec_obj = json.loads(args.spec.read_text(encoding="utf-8"))
        stub = ponytail.generate_mock_stub(args.issue, args.interface, spec_obj, group_id=args.group)
        if args.stub_out is not None:
            dest = args.stub_out
            _validate_stub_dest(dest, args.workspace)
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(stub["source"], encoding="utf-8")
            stub["written_to"] = str(dest)
        return stub, True

    if args.escalate_log is not None:
        if args.issue is None:
            raise ValueError("Specify --issue NUMBER for --escalate-log escalation.")
        if not args.escalate_log.is_file():
            raise ValueError(f"Escalation log file does not exist: {args.escalate_log}")
        raw_log = args.escalate_log.read_text(encoding="utf-8", errors="replace")
        reduced = ddmin_escalate.reduce_ci_failure_log(raw_log)
        repo_obj = Repository(args.repo or gh("repo", "view", "--json", "nameWithOwner")["nameWithOwner"]) if args.project is not None else None
        repo_name = repo_obj.name if repo_obj is not None else (args.repo or "duongtu-codex/github-multiagent-plugin")
        escalation = ddmin_escalate.build_at_risk_escalation(
            repo_name,
            args.issue,
            args.refutes_issue,
            str(reduced["reduced_log"]),
        )
        posted = []
        if repo_obj is not None:
            repo_obj.personal_projects().write(
                "create_project_status_update",
                owner=repo_obj.owner,
                owner_type="user",
                project_number=args.project,
                body=escalation["body"],
                status=escalation["status"],
            )
            posted.append({"project": args.project, "status": escalation["status"]})
        return {
            "issue": args.issue,
            "repository": repo_name,
            "reduction": reduced,
            "escalation": escalation,
            "posted": posted,
        }, True

    items = ponytail.harvest_shortcuts(args.workspace)
    ledger_md = ponytail.format_shortcut_ledger(items)
    posted = []
    if args.project is not None:
        contract.validate_status_update("ON_TRACK", ledger_md)
        repo_obj = Repository(args.repo or gh("repo", "view", "--json", "nameWithOwner")["nameWithOwner"])
        repo_obj.personal_projects().write(
            "create_project_status_update",
            owner=repo_obj.owner,
            owner_type="user",
            project_number=args.project,
            body=ledger_md,
            status="ON_TRACK",
        )
        posted.append({"project": args.project, "status": "ON_TRACK"})
    if args.json:
        return {
            "workspace": str(Path(args.workspace).resolve()),
            "count": len(items),
            "items": items,
            "markdown": ledger_md,
            **({"posted": posted} if posted else {}),
        }, True
    return ledger_md, False


def run_group_init(args):
    validate_group_id(args.group)
    if args.plan is not None and not KEY.fullmatch(args.plan):
        raise ValueError(f"Invalid plan id {args.plan!r}.")
    _validate_ttl_minutes(args.ttl_minutes)
    projects = _parse_project_list(args.project, args.projects)
    targets = _split_csv_items(args.targets)
    write_cones = _split_csv_items(args.write_cones)
    repo = Repository(args.repo or gh("repo", "view", "--json", "nameWithOwner")["nameWithOwner"])
    if not projects and args.plan:
        try:
            projects = destinations(load(repo, args.plan)[0])
        except APIError as error:
            if error.status != 404:
                raise
    if not projects:
        raise ValueError("Specify --project NUMBER (or --projects) for [INTENT-BROADCAST].")
    store = None
    if args.shard_state:
        repo.ensure_branch("multiagent-state")
        store = ShardedStateStore(repo)
    return squad_sync.emit_intent_broadcast(
        repo,
        projects,
        args.group,
        targets=targets,
        write_cones=write_cones,
        plan_id=args.plan,
        action=args.action,
        ttl_minutes=args.ttl_minutes,
        notes=args.notes,
        store=store,
    )


def run_sweep_conflicts(args):
    validate_group_id(args.group)
    if type(args.max_prs) is not int or args.max_prs <= 0:
        raise ValueError(f"max_prs must be a positive integer, got {args.max_prs!r}.")
    _validate_ttl_minutes(args.ttl_minutes)
    if args.plan is not None and not KEY.fullmatch(args.plan):
        raise ValueError(f"Invalid plan id {args.plan!r}.")
    if args.cwd is not None and not Path(args.cwd).is_dir():
        raise ValueError(f"Workspace checkout does not exist: {args.cwd}")
    projects = _parse_project_list(args.project, ())

    repo = Repository(args.repo or gh("repo", "view", "--json", "nameWithOwner")["nameWithOwner"])
    peer_leases = squad_sync.read_peer_leases(repo)
    prs = squad_sync.fetch_open_prs(repo, max_prs=args.max_prs)
    sweep_plan = squad_sync.plan_preflight_sweep(prs, our_group_id=args.group, peer_leases=peer_leases)
    if not args.apply:
        payload = {"mode": "dry-run", **sweep_plan}
        if args.broadcast:
            payload["intent_broadcast_preview"] = squad_sync.build_intent_broadcast_status(
                args.group,
                [item["pr"] for item in sweep_plan["actions"]],
                sweep_plan["write_cones"],
                plan_id=args.plan,
                action="00a-preflight-sweep",
                ttl_minutes=args.ttl_minutes,
            )
        return payload, 0

    if not projects and args.plan:
        try:
            projects = destinations(load(repo, args.plan)[0])
        except APIError as error:
            if error.status != 404:
                raise
    store = None
    if args.shard_state:
        repo.ensure_branch("multiagent-state")
        store = ShardedStateStore(repo)
    result = squad_sync.apply_preflight_sweep(
        repo,
        sweep_plan,
        our_group_id=args.group,
        project_numbers=projects,
        broadcast_first=bool(args.broadcast),
        verify_fn=lambda item: squad_sync.run_verification(item, cwd=args.cwd),
        store=store,
        plan_id=args.plan,
        ttl_minutes=args.ttl_minutes,
        verify_pr_head=bool(args.verify_pr_head),
    )
    return result, (1 if result["failed"] else 0)


def run_strategy_command(args):
    """list-strategies, apply-preset, sync-labels and issue-forms: the unified SOTA taxonomy commands."""
    doc = strategy_catalog.load_taxonomy(workspace=args.workspace) if getattr(args, "workspace", None) else None
    if args.command == "list-strategies":
        if args.tags:
            return strategy_catalog.all_contracted_labels(doc), 0
        return {"strategies": strategy_catalog.list_strategies(doc)}, 0
    if args.command == "issue-forms":
        report = strategy_catalog.write_issue_forms(args.workspace, apply=args.apply, doc=doc)
        return report, 0 if report["clean"] else 1
    if args.command == "apply-preset":
        labels = [t.strip() for t in args.labels.split(",") if t.strip()]
        if args.apply and not (args.repo and args.issue):
            raise ValueError("--apply needs --repo OWNER/REPO and --issue NUMBER.")
        repo = Repository(args.repo) if args.repo and args.issue else None
        return strategy_catalog.apply_preset(labels, repo=repo, issue=args.issue, apply=args.apply, doc=doc,
                                             gdrive_url=args.gdrive_url, sharepoint_url=args.sharepoint_url), 0
    repo = Repository(args.repo or gh("repo", "view", "--json", "nameWithOwner")["nameWithOwner"])
    return strategy_catalog.sync_labels(repo, apply=args.apply, doc=doc), 0


V012_COMMANDS = {
    "enforce-blueprint": "Enforce .github/project-settings.schema.json: --triage-issue label/checklist expansion or --verify-branch gates.",
    "route-credits": "Route L1..L5 tasks across the 5 monthly provider credit buckets with 75%%-before-day-20 auto-shift.",
    "pitcrew": "Build origin/ai-context knowledge (code graph, board snapshot, STACK_DOCS, A/B release profile) and publish it.",
    "calibrate": "Learn tier promotions into .github/calibrated-routing.json, render 15-line needs-human cards, parse /retry-with-hint.",
    "new": "Add one drop-in registry primitive: new {state|type|role|artifact|strategy|blueprint|action} <id> --title \"...\".",
    "import-jira": "Import a Jira Cloud JSON template or OSWorkflow XML into registry/ files, issue forms and project-settings.schema.json.",
    "registry": "List the drop-in registry or compile a blueprint: registry list | registry compile --blueprint ID [--out PATH].",
    "docs": "Compile the living documentation from the registry and manifests: docs --generate | docs --check [--workspace PATH].",
    "doctor": "Check version parity, registry integrity, Markdown links, module cones and shim parity: doctor [--strict] [--workspace PATH].",
    "check-release": "Inspect a published GitHub Release's 14 assets and sync-audit receipt: check-release --repo OWNER/REPO --tag vX.Y.Z.",
    "release-audit": "Run and record every post-release side effect as WRITTEN, NO_OP, SKIPPED_MISSING_SECRET or FAILED: "
                     "release-audit --repo OWNER/REPO --tag vX.Y.Z [--release-dir build/dist] [--dry-run].",
}


def run_v012_command(name, rest):
    """Delegate a v0.12.0 runtime command to its module's own argparse entry point."""
    if name == "new":
        from .registry_engine import registry_loader
        return registry_loader.run_new(rest)
    if name == "registry":
        from .registry_engine import registry_loader
        return registry_loader.main(rest)
    if name == "import-jira":
        from .importers import jira
        return jira.main(rest)
    if name in ("docs", "doctor", "check-release", "release-audit"):
        from .scaffolders import workspace_tools
        return workspace_tools.run(name, rest)
    from .registry_engine import blueprint_enforcer
    from .runtime import credit_router, pitcrew_sidecar, self_calibration
    modules = {"enforce-blueprint": blueprint_enforcer, "route-credits": credit_router,
               "pitcrew": pitcrew_sidecar, "calibrate": self_calibration}
    return modules[name].main(rest)


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv[:1] and argv[0] in V012_COMMANDS:
        return run_v012_command(argv[0], argv[1:])
    if argv[:2] in (["/execute", "board"], ["execute", "board"]):
        argv[:2] = ["ep"]
    elif argv[:1] in (["/execute board"], ["execute board"]):
        argv[0] = "ep"
    cli = parser()
    args, extra = cli.parse_known_args(argv)
    if extra:
        # A mistyped credential argument can contain a value. Keep it out of diagnostics.
        if args.command == "cs":
            cli.error("Unexpected /cs arguments. Use --secret [REPO:]NAME. Enter values directly in GitHub settings.")
        cli.error("unrecognized arguments: " + " ".join(extra))
    try:
        if args.command == "validate-contract":
            print(json.dumps(run_validate_contract(args), indent=2))
            return 0
        if args.command == "orchestrate":
            plan_doc = json.loads(args.plan.read_text(encoding="utf-8"))
            if not isinstance(plan_doc, dict):
                raise ValueError("Plan must be a JSON object.")
            print(json.dumps(orchestrate.compile_dispatch(
                plan_doc,
                repo=args.repo,
                profile=args.profile,
                project=args.project,
                wave=args.wave,
                leases=orchestrate.parse_lease_args(args.lease),
                merge_mode=args.merge_mode,
                now=contract.parse_lease_timestamp(args.now) if args.now else None,
            ), indent=2))
            return 0
        if args.command == "federate":
            print(json.dumps(run_federate(args), indent=2))
            return 0
        if args.command == "context-sync":
            params = _json_file(args.input, "--input")
            params["dry_run"] = not args.apply
            report = context_fabric.context_sync(params)
            print(json.dumps(report, indent=2))
            return 1 if args.apply and report.get("missing_slots") else 0
        if args.command == "plan-parallel":
            print(json.dumps(run_plan_parallel(args), indent=2))
            return 0
        if args.command in ("list-strategies", "apply-preset", "sync-labels", "issue-forms"):
            report, code = run_strategy_command(args)
            print(json.dumps(report, indent=2))
            return code
        if args.command == "setup-hosts":
            report, code = run_setup_hosts(args)
            print(json.dumps(report, indent=2))
            return code
        if args.command in ("list-actions", "setup-actions"):
            report, code = (action_scaffolder.list_actions(), 0) if args.command == "list-actions" else run_setup_actions(args)
            print(json.dumps(report, indent=2))
            return code
        if args.command == "ponytail-debt":
            output, is_json = run_ponytail_debt(args)
            print(json.dumps(output, indent=2) if is_json else output, end="" if not is_json else "\n")
            return 0
        if args.command == "group-init":
            print(json.dumps(run_group_init(args), indent=2))
            return 0
        if args.command == "sweep-conflicts":
            report, code = run_sweep_conflicts(args)
            print(json.dumps(report, indent=2))
            return code
        if args.command == "fleet-ops":
            report, code = fleet_ops.run_cli(args)
            print(
                json.dumps(report, indent=2) if args.json else fleet_ops._format_human_summary(report),
                end="\n" if args.json else "",
            )
            return code
        if args.command == "cs":
            print(json.dumps(create_solution(args), indent=2))
            return 0
        if args.command in ("index", "search", "ask"):
            print(run_source(args))
            return 0
        if args.command == "solo":
            prepare_solo(args)
        if args.command in ("ep", "solo") and (not math.isfinite(args.wait) or args.wait < 0):
            raise ValueError("Wait duration must be finite and nonnegative.")
        if args.command in ("cp", "solo") and args.project is not None and args.project < 1:
            raise ValueError("Choose a positive personal Project number.")
        if args.command == "schema":
            if args.show:
                print(json.dumps(project_schema.describe(), indent=2))
                return 0
            if not args.repo:
                raise ValueError("schema --check needs --repo OWNER/REPO.")
            projects = {**{n: "delivery" for n in args.project}, **{n: "planning" for n in args.planning_project}}
            report = project_schema.check(Repository(args.repo), projects)
            print(json.dumps(report, indent=2))
            return 0 if report["clean"] else 1
        if args.command in ("cp", "solo") and args.list_tiers:
            print(json.dumps(tier_catalog(), indent=2))
            return 0
        if args.command in ("cp", "solo") and args.list_schemes:
            print(json.dumps(catalog(), indent=2))
            return 0
        model_pool = parse_model_pool(getattr(args, "models", ()))
        worker = profile(args.model, args.can, args.capacity, args.effort) if hasattr(args, "model") else None
        if args.command == "ep":
            result = run_ep(args, worker)
        elif args.command == "progress":
            result = progress_for_repositories(args.repo, args.plan)
        elif args.command == "calibration":
            rows = json.loads(args.observations.read_text(encoding="utf-8")) if args.observations else []
            if not isinstance(rows, list):
                raise ValueError("The observations file must contain a JSON array.")
            result = calibration_report(rows)
        elif args.command == "plan":
            plan = check_plan(json.loads(args.file.read_text(encoding="utf-8")))
            frontier = worker_frontier(plan)
            result = {"id": plan["id"], "tasks": len(plan["tasks"]), "ready": frontier["ready"], "worker_frontier": frontier,
                      "graph": analyze(plan)}
            if plan.get("schema_version") == 2:
                result["closeout"] = plan_checkpoint(plan)
            for field in ("worker_scope", "delivery"):
                if field in plan:
                    result[field] = plan[field]
            if args.repo and plan.get("board_types"):
                result["boards"] = planned_views(plan, args.repo)
            if any(t.get("execution") == "manual" for t in plan["tasks"]):
                result["manual"] = [t["key"] for t in plan["tasks"] if t.get("execution") == "manual"]
            tiers = {t["key"]: t["tier"] for t in plan["tasks"] if "tier" in t}
            if tiers:
                result["tiers"] = tiers
            if model_pool:
                result["model_plan"] = model_coverage(plan["tasks"], model_pool)
        else:
            if args.command in ("cp", "solo"):
                goal, schemes = parse_request(" ".join(args.goal), args.scheme)
            if args.command == "board" and getattr(args, "workspace", None) is not None:
                ws = Path(args.workspace)
                if ws.is_symlink() or (ws.exists() and not ws.is_dir()):
                    raise ValueError(f"Expected a workspace directory: {ws}")
            if args.command == "cr" and args.repository:
                args.repo = repository_from_url(args.repository, args.repo)
                if not args.repo:
                    raise ValueError("Use a GitHub repository root URL as the /cr target.")
            repo = Repository(args.repo or gh("repo", "view", "--json", "nameWithOwner")["nameWithOwner"])
            if args.command == "solo" and args.manifest:
                opening = repository_work(repo, dispatched_waves(repo)[1])
                state = dispatch(repo, args.manifest, args.ref, args.project, args.session, require_estimates=True)
                target = handoff_board(state)
                wide = args.all_boards if args.all_boards is not None else state.get("worker_scope") == "project"
                if wide:
                    select = lambda: execute_project(repo.owner, target, args.session, worker, all_boards=True)
                else:
                    select = lambda: execute_board(repo, target.url(repo.owner), state["id"], args.session, worker)
                result = wait_for_work(select, args.wait)
                result["opening_check"] = opening
                if result["action"] in ("wave-complete", "project-complete", "publish-release"):
                    selected = state["id"] if (state.get("delivery") or {}).get("release_tag") else None
                    result["closing_check"] = check_release(repo, selected, preview=True)
            elif args.command in ("cp", "solo"):
                delivery = {"merge": "after-review"} if args.merge or args.release_tag is not None else None
                if args.release_tag is not None:
                    delivery = validate_delivery({**delivery, "release_tag": args.release_tag})
                scope = "view" if args.all_boards is False else "project"
                roles = parse_roles(args.board)
                if roles and args.project is not None:
                    raise ValueError("Use --board delivery=NUMBER instead of --project together with --board.")
                result = planning_brief(goal_inventory(repo, args.project or roles.get("delivery")), goal, schemes,
                                        solo=args.command == "solo", delivery=delivery, worker_scope=scope, models=model_pool,
                                        roles=roles or None, profile=args.profile)
                if args.project is not None:
                    result["projects"] = [args.project]
            elif args.command == "cr":
                result = check_release(repo, args.plan, args.ref, args.asset, preview=args.preview)
            elif args.command == "publish-release":
                result = publish_release(repo, args.plan_id, args.ref, args.asset)
            elif args.command == "goals":
                result = goal_inventory(repo)
            elif args.command == "board" and args.profile:
                if args.name or args.project or args.project_title or args.filter:
                    raise ValueError("--profile takes --board ROLE=PROJECT, not --project, --project-title, --name or --filter.")
                roles = parse_roles(args.board)
                if not roles:
                    raise ValueError("--profile needs --board delivery=NUMBER and optionally --board planning=NUMBER.")
                result = profile_board(repo, roles, args.profile, apply=args.apply, retire=args.retire)
                if args.setup_hosts or args.workspace is not None:
                    target_ws = args.workspace if args.workspace is not None else Path.cwd()
                    result["hosts_scaffold"] = scaffold_solution_hosts(target_ws, apply_changes=bool(args.apply))
                if args.setup_actions:
                    target_ws = args.workspace if args.workspace is not None else Path.cwd()
                    action_prof = args.profile if args.profile in action_scaffolder.SUPPORTED_PROFILES else "plugin-control-plane"
                    result["actions_scaffold"] = scaffold_solution_actions(
                        target_ws,
                        profile=action_prof,
                        project_number=roles.get("delivery", 4),
                        apply_changes=bool(args.apply),
                    )
            elif args.command == "board":
                if args.board or args.apply or args.retire:
                    raise ValueError("--board, --apply and --retire go with --profile.")
                if not args.name or not (args.project or args.project_title):
                    raise ValueError("A single board needs --name and --project or --project-title.")
                result = board(repo, args.project, args.project_title, args.name, args.filter, args.layout)
                if args.setup_hosts or args.workspace is not None:
                    target_ws = args.workspace if args.workspace is not None else Path.cwd()
                    result["hosts_scaffold"] = scaffold_solution_hosts(target_ws, apply_changes=True)
                if args.setup_actions:
                    target_ws = args.workspace if args.workspace is not None else Path.cwd()
                    proj_num = args.project if isinstance(args.project, int) and args.project >= 1 else 4
                    result["actions_scaffold"] = scaffold_solution_actions(
                        target_ws,
                        profile="plugin-control-plane",
                        project_number=proj_num,
                        apply_changes=True,
                    )
            elif args.command == "dispatch":
                result = dispatch(repo, args.file, args.ref, args.project, args.session)
            elif args.command == "status":
                result, _ = current(repo, args.plan_id)
            elif args.command == "ledger":
                text, posted = ledger(repo, args.plan_id, args.post_status)
                print(text, end="")
                for receipt in posted:
                    print(f"Posted {receipt['status']} to Project {receipt['project']}.", file=sys.stderr)
                return 0
            elif args.command == "prompt":
                target = board_reference(args.board, repo.owner) if args.board else None
                if args.review:
                    if args.short or args.portable:
                        raise ValueError("--review prints the full reviewer handoff. Omit --short and --portable.")
                    print(review_prompt(repo.name, current(repo, args.plan_id)[0], board=target), end="")
                    return 0
                if (args.board or args.portable) and not args.short:
                    raise ValueError("--board and --portable apply to the --short worker command.")
                message = worker_prompt(repo.name, current(repo, args.plan_id)[0], short=args.short, board=target)
                print(("Use the ep skill to run " if args.portable else "") + message, end="")
                return 0
            elif args.command == "next":
                result = selection(current(repo, args.plan_id)[0], args.session, worker)
            elif args.command == "take":
                result = take(repo, args.plan_id, args.session, worker)
            elif args.command == "check-formal-pr":
                result = check_formal_pr(repo, args.pr, args.human_lead)
            elif args.command == "merge-reviewed":
                result = merge_reviewed(repo, args.plan_id, args.task, args.session, args.head, worker, args.wait)
            elif args.command == "sync":
                sync(repo, args.plan_id)
                result = {"synced": args.plan_id}
            else:
                result = transition(repo, args.plan_id, args.command, args.task, args.session,
                                    getattr(args, "pr", None), getattr(args, "head", None), worker)
        print(json.dumps(result, indent=2))
        if args.command == "cr" and args.ref and not args.preview and result["action"] != "released":
            return 1
        if args.command == "publish-release" and result.get("action") == "owner-publish":
            return 1  # Nothing was published. The owner runs the returned command.
        return 0
    except (ValueError, TypeError, RuntimeError, OSError, subprocess.CalledProcessError, KeyError) as e:
        print(f"gh-multiagent: {e}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
