#!/usr/bin/env python3
"""Small stdio MCP adapter for the plugin's read tools. Repository writes use the CLI."""
import json
import subprocess
import sys
from pathlib import Path

from gh_multiagent import (action_scaffolder, blueprint_enforcer, context_fabric, credit_router, parallel_planner, pitcrew_sidecar,
                           registry_loader, scale_federation, self_calibration, strategy_catalog)
from gh_multiagent.importers import jira
from gh_multiagent.scaffolders import workspace_tools
from gh_multiagent.project_views import VIEW_TYPES, view_recipe
from gh_multiagent.schemes import catalog, template_directory
from gh_multiagent.source import REPO
from gh_multiagent.tiers import tier_catalog

HERE = Path(__file__).resolve().parent
PARAMS = {
    "planning_catalog": ("List planning schemes, tier routes and native Project views.", {}),
    "list_schemes": ("Read the bundled multi-agent plan manifests.", {}),
    "queue_status": ("Read owners, dependencies and issue states from a dispatched GitHub plan.",
                     {"repository": "GitHub OWNER/REPO", "plan": "Published plan id"}),
    "source_search": ("Find line citations in a complete local SHA-pinned source index.",
                      {"repository": "GitHub OWNER/REPO", "workspace": "Absolute path of the target Git checkout",
                       "revision": "Full commit SHA or HEAD", "question": "Text to retrieve"}),
    "orchestrate": ("Compile one plan wave into lease-stamped, disjoint dispatch bundles for the four agent hosts; nothing is sent or written.",
                    {"repository": "GitHub OWNER/REPO the hosts work in", "plan_file": "Absolute path of the plan JSON file",
                     "merge_mode": "pr (auto-merge and CI watch) or sync (rebase, test locally, merge synchronously)"}),
    "setup_actions": ("Drift-check Zero-Human Cloud Auto-Land & Release Actions and cloud-ship skill in a workspace (read-only; use CLI --apply to write).",
                      {"workspace": "Absolute path of the target Git checkout"}),
    "federate": ("Zero-GraphQL federation: build board-snapshot.json from a plan, map a task to its ai-leases shard ref, or plan Project shard rollover at 35,000 items.",
                 {"mode": "snapshot, shard-of, rollover-plan or manifest"}),
    "plan_parallel": ("Split a plan's tasks into strictly file-disjoint parallel cones (Welsh-Powell waves, mock-stub seams); nothing is written.",
                      {"plan_file": "Absolute path of the plan JSON file"}),
    "context_sync": ("Dry-run the <2 KB thin-pointer context fabric: in-place Drive PATCH and SharePoint PUT operations plus the pointer card.",
                     {"input_file": "Absolute path of a JSON object with files, slots, site_id, targets and card pointers"}),
    "list_strategies": ("List the 20 SOTA strategy presets (strategy-* tags) with default tier, size, auto-tags and exit gate.", {}),
    "apply_preset": ("Expand schema tags (one strategy-* tag is enough) into roles, Testing Pyramid gates, spec contracts, the lowest "
                     "capable L1-L5 model route and a <1.5 KB thin-pointer checklist; nothing is written.",
                     {"labels": "Comma-separated schema tags, e.g. strategy-tdd-red-green,complexity-s"}),
    "sync_labels": ("Dry-run the contracted label sync for a repository: which of the 149 schema labels to create or correct.",
                    {"repository": "GitHub OWNER/REPO"}),
    "enforce_blueprint": ("Triage an issue against .github/project-settings.schema.json: expand one strategy-* tag or Issue Form "
                          "body into type/role/artifact/gate/tier/complexity labels and a <1.5 KB thin-pointer checklist; nothing is written.",
                          {"labels": "Comma-separated issue labels, e.g. strategy-tdd-red-green"}),
    "route_credits": ("Pick the provider bucket and model for a minimum L1-L5 tier across the 5 monthly credit buckets, shifting "
                      "L1-L4 away from any bucket past 75% burn before day 20 and never below the minimum tier.",
                      {"tier": "Minimum reasoning tier L1..L5"}),
    "pitcrew": ("Build the stdlib AST code graph for a source root: subsystem communities, caller blast radius, God-node diet "
                "candidates and dead exports, as published to origin/ai-context.", {"root": "Absolute source root to scan"}),
    "new_primitive": ("Render the drop-in registry JSON for `gh-multiagent new`: one state workflow, type, role, artifact, strategy "
                      "or blueprint file, validated; nothing is written (use the CLI to write).",
                      {"kind": "state, type, role, artifact, strategy or blueprint", "id": "Primitive id (slugified)"}),
    "import_jira": ("Dry-run a Jira Cloud template JSON or OSWorkflow XML import: the registry files, issue forms and compiled "
                    "project-settings.schema.json summary it would produce; nothing is written.",
                    {"input_file": "Absolute path of the Jira .json or .xml file"}),
    "calibrate": ("Compute .github/calibrated-routing.json tier promotions from PR outcome records (retry rate > 25%); nothing is written.",
                  {"records_file": "Absolute path of a JSON array of outcome records"}),
    "docs_check": ("Compile the living documentation in memory from the registry and manifests and list stale generated pages "
                   "(`gh-multiagent docs --check`); nothing is written.",
                   {"workspace": "Absolute path of a github-multiagent checkout (holds tools/dev/doc_gen.py)"}),
    "repo_doctor": ("Run the repository doctor: manifest version parity, registry referential integrity, relative Markdown links, "
                    "module size cones and legacy shim parity (`gh-multiagent doctor`); nothing is written.",
                    {"workspace": "Absolute path of a github-multiagent checkout (holds tools/dev/repo_doctor.py)"}),
    "check_release": ("Inspect a published GitHub Release: core zip, RELEASE-INFO, catalog index, SHA256SUMS, 9+ schema packs, "
                      "release-sync-audit-<tag>.json and the receipt in its notes (`gh-multiagent check-release`); nothing is written.",
                      {"repository": "GitHub OWNER/REPO", "tag": "Release tag vX.Y.Z",
                       "workspace": "Absolute path of a github-multiagent checkout (holds tools/ops/release_audit_and_sync.py)"}),
    "release_audit": ("Read a release-sync-audit-<tag>.json and return its 4-state records (WRITTEN, NO_OP, SKIPPED_MISSING_SECRET, "
                      "FAILED) with the Markdown receipt (`gh-multiagent release-audit`); nothing is written.",
                      {"audit_file": "Absolute path of a release-sync-audit-<tag>.json",
                       "workspace": "Absolute path of a github-multiagent checkout (holds tools/ops/release_audit_and_sync.py)"}),
}
# Optional string arguments per tool; every other argument is required.
OPTIONAL = {
    "orchestrate": {"profile": "Repository profile from repo_profiles, e.g. gui3-uiux-monorepo",
                    "wave": "Zero-based wave index (default 0)"},
    "setup_actions": {"profile": "Repository profile (plugin-control-plane or gui3-uiux-monorepo)",
                      "project": "Positive GitHub Project v2 number (default 4)"},
    "federate": {"key": "Task key for shard-of", "counts": "Comma-separated item counts per Project shard",
                 "plan_file": "Absolute path of a plan JSON file for snapshot", "owner": "Project owner for manifest"},
    "plan_parallel": {"root": "Absolute source root to scan for the import/call graph"},
    "list_strategies": {"workspace": "Absolute checkout path whose .github/multiagent-extensions.json is merged"},
    "apply_preset": {"gdrive_url": "Google Drive spec URL for the checklist", "sharepoint_url": "SharePoint spec URL for the checklist",
                     "workspace": "Absolute checkout path whose .github/multiagent-extensions.json is merged"},
    "enforce_blueprint": {"body": "Issue body markdown (Issue Form sections are read as labels)", "blueprint": "Blueprint id",
                          "gdrive_url": "Google Drive spec URL", "sharepoint_url": "SharePoint spec URL",
                          "workspace": "Absolute checkout path holding .github/project-settings.schema.json"},
    "new_primitive": {"title": "Human title for the primitive"},
    "import_jira": {"slug": "Blueprint slug override", "project": "Positive GitHub Project v2 number (default 4)",
                    "registry": "Absolute registry root (default: the plugin registry)"},
    "route_credits": {"ledger_file": "Absolute path of a credit-ledger.json", "day": "Day of the billing cycle",
                      "cycle_days": "Billing cycle length in days", "workspace": "Absolute checkout path for the ledger lookup"},
}
PROTOCOLS = ("2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05")


def descriptions():
    return [{"name": name, "description": desc, "inputSchema": {"type": "object",
             "properties": {k: {"type": "string", "description": v} for k, v in {**params, **OPTIONAL.get(name, {})}.items()},
             "required": list(params), "additionalProperties": False}, "annotations": {"readOnlyHint": True}}
            for name, (desc, params) in PARAMS.items()]


def call(name, args):
    if (name not in PARAMS or not isinstance(args, dict) or not set(PARAMS[name][1]) <= set(args)
            or not set(args) <= set(PARAMS[name][1]) | set(OPTIONAL.get(name, {}))):
        raise ValueError("Unknown tool or invalid arguments.")
    if not all(isinstance(v, str) and 0 < len(v) <= 4000 for v in args.values()):
        raise ValueError("Tool arguments must be nonempty strings.")
    if name == "planning_catalog":
        return json.dumps({"schemes": catalog(), "tiers": tier_catalog(), "board_plan": [view_recipe(key) for key in VIEW_TYPES]}, indent=2)
    if name == "list_schemes":
        return json.dumps([json.loads(p.read_text()) for p in sorted(template_directory().glob("*.json"))], indent=2)
    if name == "setup_actions":
        raw_ws = Path(args["workspace"])
        if not raw_ws.is_absolute() or raw_ws.is_symlink() or not raw_ws.is_dir():
            raise ValueError("Workspace must be an existing absolute non-symlink checkout directory.")
        profile = args.get("profile", "plugin-control-plane")
        if profile not in action_scaffolder.SUPPORTED_PROFILES:
            raise ValueError(f"Unknown repo profile {profile!r}; allowed: {action_scaffolder.SUPPORTED_PROFILES}.")
        project_raw = args.get("project", "4")
        if not project_raw.isdigit() or int(project_raw) < 1:
            raise ValueError("project must be a positive integer.")
        return json.dumps(
            action_scaffolder.scaffold_repo_actions(
                raw_ws,
                profile=profile,
                project_number=int(project_raw),
                apply=False,
            ),
            indent=2,
        )
    if name in ("federate", "plan_parallel", "context_sync"):
        return json.dumps(_fabric_tool(name, args), indent=2)
    if name in ("list_strategies", "apply_preset"):
        return json.dumps(_strategy_tool(name, args), indent=2)
    if name in ("enforce_blueprint", "route_credits", "pitcrew", "calibrate"):
        return json.dumps(_runtime_tool(name, args), indent=2)
    if name in ("new_primitive", "import_jira"):
        return json.dumps(_registry_tool(name, args), indent=2, ensure_ascii=False)
    if name in ("docs_check", "repo_doctor", "check_release", "release_audit"):
        return json.dumps(_workspace_tool(name, args), indent=2, ensure_ascii=False)
    if not REPO.fullmatch(args["repository"]):
        raise ValueError("Expected OWNER/REPO.")
    cwd = None
    if name == "orchestrate":
        plan_file = Path(args["plan_file"])
        if not plan_file.is_absolute() or not plan_file.is_file():
            raise ValueError("plan_file must be an existing absolute path.")
        if args["merge_mode"] not in ("pr", "sync"):
            raise ValueError("merge_mode must be pr or sync.")
        if "wave" in args and not args["wave"].isdigit():
            raise ValueError("wave must be a non-negative integer.")
        cmd = ["orchestrate", "--merge-mode", args["merge_mode"]]
        if "profile" in args:
            cmd += [f"--profile={args['profile']}"]
        if "wave" in args:
            cmd += ["--wave", args["wave"]]
        cmd += ["--repo", args["repository"], "--", str(plan_file)]
    elif name == "queue_status":
        cmd = ["status", args["plan"]]
    elif name == "sync_labels":
        cmd = ["sync-labels"]
    else:
        cwd = Path(args["workspace"])
        if not cwd.is_absolute() or not cwd.is_dir():
            raise ValueError("Workspace must be an existing absolute checkout path.")
        cmd = ["search", "--ref", args["revision"]]
    if name != "orchestrate":
        cmd += ["--repo", args["repository"]]
    if name == "source_search":
        cmd += ["--", args["question"]]
    proc = subprocess.run([sys.executable, str(HERE / "gh-multiagent.py"), *cmd], cwd=cwd,
                          timeout=100, capture_output=True, text=True)
    if proc.returncode:
        raise ValueError(proc.stderr.strip() or "Tool failed.")
    return proc.stdout.strip()


def _json_object(raw):
    path = Path(raw)
    if not path.is_absolute() or not path.is_file():
        raise ValueError("File arguments must be existing absolute paths.")
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError("Expected a JSON object.")
    return data


def _plan_tasks(plan):
    return [{"key": t["key"], "paths": list(t.get("paths", [])), "deps": list(t.get("depends_on", [])),
             "status": t.get("status", "todo")} for t in plan.get("tasks", []) if isinstance(t, dict) and "key" in t]


def _strategy_tool(name, args):
    doc = None
    if "workspace" in args:
        workspace = Path(args["workspace"])
        if not workspace.is_absolute() or not workspace.is_dir():
            raise ValueError("workspace must be an existing absolute directory.")
        doc = strategy_catalog.load_taxonomy(workspace=workspace)
    if name == "list_strategies":
        return {"strategies": strategy_catalog.list_strategies(doc)}
    labels = [t.strip() for t in args["labels"].split(",") if t.strip()]
    return strategy_catalog.apply_preset(labels, gdrive_url=args.get("gdrive_url", ""),
                                         sharepoint_url=args.get("sharepoint_url", ""), doc=doc)["plan"]


def _abs_dir(value, field):
    path = Path(value)
    if not path.is_absolute() or not path.is_dir():
        raise ValueError(f"{field} must be an existing absolute directory.")
    return path


def _runtime_tool(name, args):
    """v0.12.0 read-only runtime tools: blueprint triage, credit routing, pit-crew graph and calibration."""
    if name == "enforce_blueprint":
        workspace = _abs_dir(args["workspace"], "workspace") if "workspace" in args else Path(".")
        labels = [t.strip() for t in args["labels"].split(",") if t.strip()]
        return blueprint_enforcer.triage_issue(labels, args.get("body", ""),
                                               settings=blueprint_enforcer.load_project_settings(workspace),
                                               blueprint_id=args.get("blueprint"), gdrive_url=args.get("gdrive_url", ""),
                                               sharepoint_url=args.get("sharepoint_url", ""))
    if name == "route_credits":
        workspace = _abs_dir(args["workspace"], "workspace") if "workspace" in args else Path(".")
        ledger = credit_router.load_ledger(workspace, path=args.get("ledger_file"))
        day = int(args["day"]) if "day" in args else None
        cycle = int(args["cycle_days"]) if "cycle_days" in args else None
        return credit_router.route_task(args["tier"], ledger=ledger, day=day, cycle_days=cycle)
    if name == "pitcrew":
        graph = pitcrew_sidecar.build_code_graph(_abs_dir(args["root"], "root"))
        return {"communities": graph["communities"], "god_nodes": graph["god_nodes"], "blast_radius": graph["blast_radius"],
                "dead_exports": pitcrew_sidecar.find_dead_exports(graph)}
    records = _json_file_list(args["records_file"])
    return self_calibration.calibrate(records)


def _registry_tool(name, args):
    """v0.13.0 read-only registry tools: render a drop-in primitive or dry-run a Jira import."""
    if name == "new_primitive":
        doc = registry_loader.scaffold_new_primitive(None, kind=args["kind"], item_id=args["id"],
                                                     title=args.get("title", ""), dry_run=True)
        folder = registry_loader.kind_folder(args["kind"])
        return {"path": f"plugins/github-multiagent/registry/{folder}/{doc['id']}.json", "document": doc}
    source = Path(args["input_file"])
    if not source.is_absolute() or not source.is_file():
        raise ValueError("input_file must be an existing absolute file.")
    project_raw = args.get("project", "4")
    if not project_raw.isdigit() or int(project_raw) < 1:
        raise ValueError("project must be a positive integer.")
    registry = _abs_dir(args["registry"], "registry") if "registry" in args else registry_loader.default_registry_root()
    report = jira.import_jira(source, registry_root=registry, slug=args.get("slug"), project_number=int(project_raw),
                              dry_run=True)
    compiled = report.pop("compiled")
    report["status_options"] = compiled["project_board_settings"]["fields"][0]["options"]
    report["ready_queue_filter"] = compiled["project_board_settings"]["managed_views"][1]["filter"]
    report["labels"] = sorted(compiled["labels"])
    report["compiled_schema_sha256_16"] = compiled["compiled_schema_sha256_16"]
    return report


def _workspace_tool(name, args):
    """v0.14.0 read-only living-docs check and repository doctor for a checkout."""
    root = _abs_dir(args["workspace"], "workspace")
    if name in ("check_release", "release_audit"):
        module, _ws = workspace_tools.load_tool("release-audit", root)
        if name == "check_release":
            if not REPO.fullmatch(args["repository"]):
                raise ValueError("Expected OWNER/REPO.")
            return module.check_release(args["repository"], args["tag"])
        path = Path(args["audit_file"])
        if not path.is_absolute() or not path.is_file():
            raise ValueError("audit_file must be an existing absolute path.")
        audit = json.loads(path.read_text(encoding="utf-8"))
        if audit.get("schema") != module.AUDIT_SCHEMA or any(r.get("status") not in module.STATES for r in audit.get("records", [])):
            raise ValueError("Not a release-sync-audit file.")
        return {"tag": audit["tag"], "ok": audit["ok"], "counts": audit["counts"],
                "records": {r["step"]: r["status"] for r in audit["records"]}, "receipt_md": module.render_receipt(audit)}
    if name == "docs_check":
        module, ws = workspace_tools.load_tool("docs", root)
        return module.check(ws)
    module, ws = workspace_tools.load_tool("doctor", root)
    return module.doctor(ws)


def _json_file_list(value):
    path = Path(value)
    if not path.is_absolute() or not path.is_file():
        raise ValueError("records_file must be an existing absolute file.")
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, list):
        raise ValueError("records_file must contain a JSON array.")
    return data


def _fabric_tool(name, args):
    if name == "context_sync":
        params = _json_object(args["input_file"])
        params["dry_run"] = True
        return context_fabric.context_sync(params, environ={})
    if name == "plan_parallel":
        params = {"tasks": [{"key": t["key"], "paths": t["paths"]} for t in _plan_tasks(_json_object(args["plan_file"]))]}
        if "root" in args:
            root = Path(args["root"])
            if not root.is_absolute() or not root.is_dir():
                raise ValueError("root must be an existing absolute directory.")
            params["root"] = str(root)
        return parallel_planner.plan_parallel(params)
    if args["mode"] not in scale_federation.FEDERATE_MODES:
        raise ValueError(f"mode must be one of {scale_federation.FEDERATE_MODES}.")
    params = {"mode": args["mode"]}
    if "plan_file" in args:
        params["tasks"] = _plan_tasks(_json_object(args["plan_file"]))
    if "counts" in args:
        if not all(c.strip().isdigit() for c in args["counts"].split(",")):
            raise ValueError("counts must be comma-separated non-negative integers.")
        params["counts"] = [int(c) for c in args["counts"].split(",")]
    for key in ("key", "owner"):
        if key in args:
            params[key] = args[key]
    if params["mode"] == "shard-of" and "key" not in params:
        raise ValueError("shard-of needs key.")
    result = scale_federation.federate(params)
    result.pop("text", None)
    return result


def reply(msg):
    if not isinstance(msg, dict) or "method" not in msg:
        return {"error": {"code": -32600, "message": "Invalid request"}}
    method, params = msg["method"], msg.get("params", {})
    if "id" not in msg:
        return None
    if method == "initialize":
        desired = params.get("protocolVersion")
        return {"result": {"protocolVersion": desired if desired in PROTOCOLS else PROTOCOLS[0],
                "capabilities": {"tools": {}}, "serverInfo": {"name": "github-multiagent", "version": "0.15.0"}}}
    if method == "tools/list":
        return {"result": {"tools": descriptions()}}
    if method == "tools/call":
        try:
            result = call(params.get("name"), params.get("arguments", {}))
            return {"result": {"content": [{"type": "text", "text": result}]}}
        except (ValueError, OSError, subprocess.SubprocessError) as e:
            return {"result": {"isError": True, "content": [{"type": "text", "text": str(e)}]}}
    if method == "ping":
        return {"result": {}}
    return {"error": {"code": -32601, "message": "Unknown method"}}


if __name__ == "__main__":
    for line in sys.stdin:
        try:
            msg = json.loads(line)
            result = reply(msg)
            if result is not None:
                print(json.dumps({"jsonrpc": "2.0", "id": msg.get("id") if isinstance(msg, dict) else None, **result}), flush=True)
        except (ValueError, TypeError, AttributeError):
            print(json.dumps({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Invalid JSON-RPC message"}}), flush=True)
