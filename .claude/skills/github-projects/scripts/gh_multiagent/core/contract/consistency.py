"""Contract consistency: Schema self-consistency, taxonomy agreement and the Ponytail gate."""
from __future__ import annotations

import json
import re

from ._base import CONTRACT, SCHEMA_PATH
from .validators import validate_label


# ==============================================================================
# v0.7.0 Superset Extensions: Ponytail 7-Rung Gate, 18-Role / 15-Board Ontology,
# Step-0 Intent Broadcast + Conflict Sweep, & Lock-Free Multi-Agent-Group Sync
# ==============================================================================


def _routing_and_tiers():
    from ...runtime import routing, tiers
    return routing, tiers


def verify_schema_self_consistency(contract: dict = CONTRACT) -> dict:
    """Prove internal referential integrity across roles, boards, board_relationships, items, Ponytail ladder, multi-group hosts, and schemes."""
    roles = contract["agent_roles"]
    boards = contract["board_types"]
    items = contract["item_types"]
    tiers = contract["difficulty_taxonomy"]["reasoning_tiers"]
    sizes = contract["difficulty_taxonomy"]["cone_sizes"]
    field_roles = set(contract["master_board_architecture"]["fields"]["Role"]["options"])
    label_roles = set(contract["labels"]["prefixed"]["role-"]["values"])
    if set(roles) != field_roles or set(roles) != label_roles:
        raise ValueError("Role mismatch across agent_roles, Master Board Role field, and role-* labels.")

    # 1. Every role references valid tiers, sizes, boards, and item types
    for r_id, r_spec in roles.items():
        if r_spec["min_tier"] not in tiers or r_spec["min_size"] not in sizes:
            raise ValueError(f"Role {r_id!r} has invalid tier/size.")
        for b_id in r_spec["primary_boards"]:
            if b_id not in boards:
                raise ValueError(f"Role {r_id!r} references unknown board {b_id!r}.")
        for it_id in r_spec["allowed_item_types"]:
            if it_id not in items:
                raise ValueError(f"Role {r_id!r} references unknown item_type {it_id!r}.")

    # 2. Every board references valid layouts and owner_roles, and participates in board_relationships
    connected = set()
    for b_id, b_spec in boards.items():
        if b_spec["layout"] not in contract["project_boards"]["layouts"]:
            raise ValueError(f"Board {b_id!r} uses invalid layout {b_spec['layout']!r}.")
        for owner_r in b_spec["owner_roles"]:
            if owner_r not in roles:
                raise ValueError(f"Board {b_id!r} references unknown owner_role {owner_r!r}.")
    for edge in contract["board_relationships"]:
        src, dst = edge["from"], edge["to"]
        if src not in boards or dst not in boards:
            raise ValueError(f"Board relationship {src} -> {dst} references an unknown board.")
        connected.add(src)
        connected.add(dst)
    unconnected = set(boards) - connected
    if unconnected:
        raise ValueError(f"Unconnected orphan board(s) in topology: {sorted(unconnected)}.")

    # 3. Every item_type maps to a valid default_board and contracted label
    for it_id, it_spec in items.items():
        if it_spec["default_board"] not in boards:
            raise ValueError(f"Item type {it_id!r} points to unknown default_board {it_spec['default_board']!r}.")
        validate_label(it_spec["required_label"], contract=contract)

    # 4. Every scheme workflow phase references valid roles, boards, and stages
    valid_stages = set(contract["labels"]["prefixed"]["stage-"]["values"])
    for s_id, phases in contract["scheme_workflows"].items():
        if not phases:
            raise ValueError(f"Scheme {s_id!r} has empty phases.")
        for ph in phases:
            if ph["role"] not in roles:
                raise ValueError(f"Scheme {s_id!r} phase {ph['phase']!r} uses unknown role {ph['role']!r}.")
            if ph["board"] not in boards:
                raise ValueError(f"Scheme {s_id!r} phase {ph['phase']!r} uses unknown board {ph['board']!r}.")
            if ph["stage"] not in valid_stages:
                raise ValueError(f"Scheme {s_id!r} phase {ph['phase']!r} uses unknown stage {ph['stage']!r}.")

    # 5. Ponytail ladder ordering invariant (0..6 contiguous)
    rungs = contract["sota_foundations"]["ponytail_simplicity_ladder"]["rungs"]
    if [r["order"] for r in rungs] != list(range(len(rungs))):
        raise ValueError("Ponytail ladder rungs must be ordered contiguously starting at 0.")

    # 6. Labels agree with the unified SOTA taxonomy, the single source of truth (zero duplicate dictionaries drift).
    taxonomy_tags = verify_taxonomy_agreement(contract)

    return {
        "taxonomy_tags": taxonomy_tags,
        "roles": len(roles),
        "boards": len(boards),
        "board_edges": len(contract["board_relationships"]),
        "item_types": len(items),
        "item_edges": len(contract["item_relationships"]),
        "difficulty_kinds": len(contract["difficulty_taxonomy"]["difficulty_kinds"]),
        "ponytail_rungs": len(rungs),
        "multi_agent_hosts": len(contract["sota_foundations"]["lock_free_multi_group_coordination"]["supported_multi_agent_hosts"]),
        "schemes": len(contract["scheme_workflows"]),
    }


def load_taxonomy() -> dict:
    """The packaged `sota-taxonomy-and-strategies.json` next to this contract."""
    path = SCHEMA_PATH.parent / "sota-taxonomy-and-strategies.json"
    return json.loads(path.read_text(encoding="utf-8"))


def verify_taxonomy_agreement(contract: dict = CONTRACT, taxonomy: dict | None = None) -> int:
    """Prove `labels.prefixed` and `labels.static` match the taxonomy's tag families and core labels.

    Returns the number of enumerable taxonomy tags. Raises ValueError naming the first family or label that drifted.
    """
    taxonomy = taxonomy or load_taxonomy()
    prefixed = contract["labels"]["prefixed"]
    families = taxonomy["tag_families"]
    if set(prefixed) != set(families):
        raise ValueError(f"labels.prefixed families {sorted(prefixed)} differ from the taxonomy's {sorted(families)}.")
    for prefix, spec in families.items():
        live = prefixed[prefix]
        for key in ("values", "colors", "color", "pattern"):
            if spec.get(key) != live.get(key):
                raise ValueError(f"labels.prefixed[{prefix!r}].{key} drifted from sota-taxonomy-and-strategies.json.")
    static = contract["labels"]["static"]
    for name, meta in taxonomy["core_labels"].items():
        if name not in static or static[name]["color"].upper() != meta["color"].upper():
            raise ValueError(f"Core label {name!r} is missing from labels.static or uses another colour.")
        if not re.match(contract["labels"]["workflow_exclusion_regex"], name):
            raise ValueError(f"Core label {name!r} must match workflow_exclusion_regex.")
    return len(taxonomy["core_labels"]) + sum(len(spec.get("values", ())) for spec in families.values())


def validate_ponytail_gate(
    selected_rung: str,
    *,
    findings: list[dict] | None = None,
    completion_footer: str | None = None,
    contract: dict = CONTRACT,
) -> dict:
    """Validate Ponytail 7-Rung selection, 4-clause senior review findings, and mandatory 2-line Skip/Risk footer."""
    pt = contract["sota_foundations"]["ponytail_simplicity_ladder"]
    valid_rungs = {r["rung"]: r for r in pt["rungs"]}
    if selected_rung not in valid_rungs:
        raise ValueError(f"Unknown Ponytail rung {selected_rung!r}; choose from {list(valid_rungs)}.")
    req_clauses = pt["four_clause_review_schema"]["required_fields"]
    for idx, f in enumerate(findings or []):
        if not isinstance(f, dict):
            raise ValueError(f"Ponytail finding #{idx} must be a dictionary.")
        missing = [k for k in req_clauses if not isinstance(f.get(k), str) or not f[k].strip()]
        if missing:
            raise ValueError(f"Ponytail finding #{idx} missing required clauses: {missing}.")
    if completion_footer is not None:
        if not isinstance(completion_footer, str):
            raise ValueError("Completion footer must be a string.")
        for req_line in pt["mandatory_completion_footer"]["required_lines"]:
            if not re.search(rf"(?m)^{re.escape(req_line)}:", completion_footer):
                raise ValueError(f"Completion footer missing mandatory Ponytail line '{req_line}: ...'.")
    return {"rung": selected_rung, "order": valid_rungs[selected_rung]["order"], "findings_checked": len(findings or [])}


validate_ponytail_Gate = validate_ponytail_gate
