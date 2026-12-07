"""Compile a registry blueprint into `.github/project-settings.schema.json` (v0.14.0, split from registry_loader).

`registry_loader` owns discovery and validation of the drop-in primitives; this module turns a resolved blueprint
into the Project Status options, the ready-queue filter, labels, managed views and the enforcer entry.
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

from .registry_loader import (TIERS, SIZES, CATEGORY_COLORS, READY_QUEUE_NAME, READY_QUEUE_SUFFIX, TIER_ROUTING, plugin_version, autodiscover_registry, resolve_blueprint)


def ready_queue_filter(workflow: dict) -> str:
    """The `02 · Parallel Ready Queue` filter, pointed at the workflow's first `todo` state."""
    todo = next(st["name"] for st in workflow["states"] if st["category"] == "todo")
    quoted = f'"{todo}"' if re.search(r"[\s,:\"]", todo) else todo
    return f"is:issue is:open status:{quoted} {READY_QUEUE_SUFFIX}"


def project_status_plan(workflow: dict) -> dict:
    """Project `Status` single-select options (in workflow order) plus the semantic category of each option."""
    return {
        "options": [st["name"] for st in workflow["states"]],
        "categories": {st["name"]: st["category"] for st in workflow["states"]},
        "ready_queue": {"name": READY_QUEUE_NAME, "filter": ready_queue_filter(workflow)},
    }


def _missing_refs(bp: dict, reg: dict) -> list[str]:
    missing = []
    for key in ("types", "roles", "artifacts", "strategies"):
        missing += [f"{key}/{ref}" for ref in bp.get(key, []) if ref not in reg[key]]
    missing += [f"actions/{ref}" for ref in bp.get("recommended_action_packs", []) if ref not in reg.get("actions", {})]
    return missing


def compile_from_registry(registry_root: str | Path | None, blueprint_id: str, *, project_number: int = 4,
                          version: str | None = None) -> dict:
    """Compile a registry blueprint into the `.github/project-settings.schema.json` document."""
    reg = autodiscover_registry(registry_root)
    bp = resolve_blueprint(reg, blueprint_id)
    missing = _missing_refs(bp, reg)
    if missing:
        raise ValueError(f"Blueprint {blueprint_id!r} references unknown primitives: {missing}.")
    wf_id = bp.get("state_workflow", "standard-kanban")
    if wf_id not in reg["states"]:
        raise ValueError(f"Blueprint {blueprint_id!r}: state workflow {wf_id!r} not found in registry/states.")
    workflow = reg["states"][wf_id]
    types = {tid: reg["types"][tid] for tid in bp.get("types", [])}
    roles = {rid: reg["roles"][rid] for rid in bp.get("roles", [])}
    artifacts = {aid: reg["artifacts"][aid] for aid in bp.get("artifacts", [])}
    strategies = {sid: reg["strategies"][sid] for sid in bp.get("strategies", [])}
    status = project_status_plan(workflow)
    gates = sorted({g for tr in workflow.get("transitions", []) for g in tr.get("gates", []) if g.startswith("gate-")}
                   | {g for s in strategies.values() for g in s["gates"] if g.startswith("gate-")})

    labels: dict[str, dict[str, str]] = {}
    for st in workflow["states"]:
        labels[f"state-{st['slug']}"] = {"color": st.get("color", CATEGORY_COLORS[st["category"]]), "family": "state",
                                         "description": f"Workflow state: {st['name']} ({st['category']})."[:100]}
    for tid, spec in types.items():
        labels[f"type-{tid}"] = {"color": spec.get("color", "39735D"), "family": "type", "description": spec["description"][:100]}
    for rid, spec in roles.items():
        labels[f"role-{rid}"] = {"color": "006B75", "family": "role", "description": spec["title"][:100]}
    for aid, spec in artifacts.items():
        labels[f"artifact-{aid}"] = {"color": "0052CC", "family": "artifact", "description": spec["description"][:100]}
    for sid, spec in strategies.items():
        labels[f"strategy-{sid}"] = {"color": "0E8A16", "family": "strategy", "description": spec["origin"][:100]}
    for gate in gates:
        labels[gate] = {"color": "B60205", "family": "gate", "description": f"Transition gate {gate}."}
    for tier, meta in TIER_ROUTING.items():
        labels[f"tier-{tier.lower()}"] = {"color": meta["color"], "family": "tier", "description": meta["name"]}
    for size in SIZES:
        labels[f"complexity-{size.lower()}"] = {"color": "8B673B", "family": "complexity", "description": f"Size {size}."}

    min_tier = min((r["min_tier"] for r in roles.values() if not r["read_only"]), default="L2", key=TIERS.index)
    first_type = next(iter(types), "")
    first_strategy = next(iter(strategies), "")
    enforcer_entry = {
        "id": bp["id"],
        "default_item_type": f"type-{first_type}" if first_type else "",
        "default_strategy": f"strategy-{first_strategy}" if first_strategy else "",
        "min_tier": bp.get("min_tier", min_tier),
        "labels": {"type": [f"type-{t}" for t in types], "role": [f"role-{r}" for r in roles],
                   "artifact": [f"artifact-{a}" for a in artifacts], "gate": gates},
        "required_artifacts": bp.get("required_artifacts", []),
        "accepted_test_runners": bp.get("accepted_test_runners", ["python3 -m unittest"]),
        "drive_url": bp.get("drive_url", ""), "sharepoint_url": bp.get("sharepoint_url", ""),
    }
    if "commit_conventions" in bp:
        enforcer_entry["commit_conventions"] = bp["commit_conventions"]

    compiled = {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "kind": "GitHubProjectSettingsSchema",
        "schema_version": "1.1.0",
        "plugin_version": version or plugin_version(),
        "blueprint_id": bp["id"],
        "title": bp["title"],
        "domain": bp.get("domain", bp["id"]),
        "extends": bp.get("extends", ""),
        "target_project_number": project_number,
        "state_workflow_id": wf_id,
        "state_machine": workflow,
        "project_board_settings": {
            "fields": [
                {"name": "Status", "type": "single_select", "options": status["options"],
                 "categories": status["categories"]},
                {"name": "Tier", "type": "single_select", "options": list(TIERS)},
                {"name": "Size", "type": "single_select", "options": list(SIZES)},
                {"name": "Role", "type": "single_select", "options": sorted(roles)},
            ],
            "managed_views": [
                {"id": "V1", "name": "01 · Active Milestone & Wave Flow", "layout": "board", "filter": "is:open"},
                {"id": "V2", "name": READY_QUEUE_NAME, "layout": "table", "filter": status["ready_queue"]["filter"]},
                {"id": "V3", "name": "03 · Upcoming Milestones & Roadmap", "layout": "roadmap", "filter": "is:issue"},
                {"id": "V4", "name": "04 · Ideas, Backlog & Human Vault", "layout": "table", "filter": "is:open"},
                *bp.get("domain_views", []),
            ],
        },
        "item_types": types,
        "roles": roles,
        "artifacts": artifacts,
        "strategies": strategies,
        "domain_invariants": bp.get("domain_invariants", []),
        "accepted_test_runners": enforcer_entry["accepted_test_runners"],
        "complexity_to_model_routing": TIER_ROUTING,
        "labels": labels,
        "default_blueprint": bp["id"],
        "blueprints": {bp["id"]: enforcer_entry},
    }
    if bp.get("recommended_action_packs"):
        compiled["recommended_action_packs"] = list(bp["recommended_action_packs"])
    compiled["compiled_schema_sha256_16"] = hashlib.sha256(
        json.dumps(compiled, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:16]
    return compiled


def write_compiled(compiled: dict, out: str | Path) -> Path:
    target = Path(out)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(compiled, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return target
