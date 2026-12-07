"""Single source of truth for the v0.14.0 layered package layout.

`LEGACY_MODULES` maps every pre-0.14 flat module name (`gh_multiagent.<name>`) to its domain home. The package
`__init__` installs an import alias for each entry, `tools/dev/shim_gen.py` writes the legacy shim files from it and
`tools/dev/repo_doctor.py` checks both stay in parity.
"""
from __future__ import annotations

DOMAINS: dict[str, tuple[str, ...]] = {
    "core": ("contract", "graph", "hierarchy", "dependencies", "ponytail", "ledger", "formal"),
    "registry_engine": ("registry_loader", "schema_builder", "blueprint_enforcer", "strategy_catalog", "schemes"),
    "importers": (),
    "orchestration": ("orchestrate", "queue", "squad_sync", "scale_federation", "parallel_planner", "triage", "planning",
                      "solution", "closeout", "board_work", "progress", "project_completion", "prompt", "watch", "workflow"),
    "runtime": ("credit_router", "self_calibration", "ddmin_escalate", "pitcrew_sidecar", "tiers", "calibration", "routing",
                "providers", "polyglot_sidecar"),
    "integrations": ("github", "project_schema", "project_views", "context_fabric", "gitstore", "storage", "publication",
                     "source"),
    "scaffolders": ("host_scaffolder", "action_scaffolder", "fleet_ops", "workspace_tools"),
}

DOMAIN_SUMMARIES: dict[str, str] = {
    "core": "Contract validator, typed plan graph, hierarchy, dependencies, Ponytail ladder, ledger and formal gates.",
    "registry_engine": "Drop-in registry discovery, project-settings schema compiler, blueprint enforcer and strategy catalog.",
    "importers": "Jira Cloud JSON and OSWorkflow XML template translators.",
    "orchestration": "Planning, dispatch queue, squad sync, federation, triage, closeout and board execution.",
    "runtime": "Model tiers, routing, credit router, calibration, ddmin escalation, the pit-crew and polyglot sidecars.",
    "integrations": "GitHub REST/MCP client, Project schema and views, context fabric, git storage and publication.",
    "scaffolders": "Host agent and GitHub Actions scaffolders, multi-repo fleet operations and workspace dev-tool runners.",
}

LEGACY_MODULES: dict[str, str] = {name: f"{domain}.{name}" for domain, names in DOMAINS.items() for name in names}
