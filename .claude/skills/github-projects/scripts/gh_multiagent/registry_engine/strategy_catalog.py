#!/usr/bin/env python3
"""Unified SOTA Schema, Strategy Preset Expander, Complexity->Model Router & 4-View Board Cleaner (`strategy_catalog.py`).

`schemas/sota-taxonomy-and-strategies.json` is the single source of truth for labels. `project_schema.py` derives its
label families from it and `contract.py --self-check` proves `github-feature-contract.json` agrees with it:
  1. Unifies the 10 core labels and 14 tag families (`type-*`, `strategy-*`, `pyr-*`, `spec-*`, `role-*`, `tier-*`,
     `complexity-*`, `diff-*`, `risk-*`, `ponytail-*`, `stage-*`, `model-*`, `goal-*`, `group-*`), 149 enumerable
     tags in all, plus zero-code `.github/multiagent-extensions.json` extensions.
  2. Expands 1-tag SOTA strategies (e.g. `strategy-tdd-red-green`, `strategy-testing-pyramid`,
     `strategy-contract-first`, `strategy-ponytail-simplify`, `strategy-ddmin-scientific`) into complete
     role, test-pyramid, spec, model-tier, and `< 1.5 KB` thin-pointer checklists.
  3. Fixes Project #4 view clutter by classifying legacy 17-view `standard` boards (`D1..D11`, `P1..P6`) and
     per-goal copies as retirable plugin views, updating `/views/1` in place, and preserving custom user views.
  4. Generates schema-locked `.github/ISSUE_TEMPLATE/*.yml` forms so mobile/web tagging takes 2 taps.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_TAXONOMY_PATH = HERE.parent / "schemas" / "sota-taxonomy-and-strategies.json"
EXTENSION_REL_PATH = ".github/multiagent-extensions.json"
ISSUE_TEMPLATE_DIR = ".github/ISSUE_TEMPLATE"
THIN_CARD_LIMIT = 1536  # Bytes. The checklist stays a thin pointer; full context lives in Drive or SharePoint.
SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,44}$")
HEX_RE = re.compile(r"^[0-9A-Fa-f]{6}$")
PER_GOAL_VIEW_RE = re.compile(r"^(.+) · [\w.-]+/[\w.-]+$")

SIZE_ORDER = ("XS", "S", "M", "L", "XL")
TIER_ORDER = ("L1", "L2", "L3", "L4", "L5")

# Minimum tier required by size or difficulty so small models never drown in XL cones or race bugs
SIZE_MIN_TIER = {"XS": "L1", "S": "L1", "M": "L2", "L": "L2", "XL": "L3"}
DIFF_MIN_TIER = {
    "mechanical": "L1",
    "merge-conflict-entangled": "L2",
    "bloat-overengineered": "L2",
    "multi-group-contention": "L3",
    "wide-context": "L3",
    "concurrency-state": "L4",
    "adversarial-security": "L4",
    "ambiguous-fog": "L3",
    "combinatorial-graph": "L3",
    "performance-critical": "L3",
    "formal-proof": "L5",
    "cross-repo-coordination": "L3",
}
RISK_MIN_TIER = {"R0": "L1", "R1": "L2", "R2": "L2", "R3": "L3", "R4": "L5"}



_CACHE: dict = {}


def default_taxonomy() -> dict:
    """The packaged taxonomy, read once. Callers must not mutate it; use load_taxonomy() for a private copy."""
    if "doc" not in _CACHE:
        _CACHE["doc"] = load_taxonomy()
    return _CACHE["doc"]


def core_labels(doc: dict | None = None) -> dict[str, tuple[str, str]]:
    """The fixed (non-prefixed) labels as name -> (colour, description)."""
    return {name: (meta["color"], meta["description"]) for name, meta in (doc or default_taxonomy())["core_labels"].items()}


def load_taxonomy(
    path: Path | None = None,
    extension_path: Path | None = None,
    *,
    workspace: Path | None = None,
) -> dict:
    """Load canonical SOTA taxonomy JSON and merge optional `.github/multiagent-extensions.json`."""
    target = path or DEFAULT_TAXONOMY_PATH
    doc = json.loads(target.read_text(encoding="utf-8"))
    if extension_path is None and workspace is not None:
        extension_path = Path(workspace) / EXTENSION_REL_PATH
    if extension_path and extension_path.is_file():
        ext = json.loads(extension_path.read_text(encoding="utf-8"))
        merge_extensions(doc, ext)
    return doc


def merge_extensions(doc: dict, ext: dict) -> dict:
    """Safely merge user-defined types, strategies, roles, specs, or custom views into the schema."""
    allowed = set(doc["extensibility_contract"]["allowed_extension_namespaces"])
    unknown = set(ext) - allowed
    if unknown:
        raise ValueError(f"Unsupported extension namespaces {sorted(unknown)}; allowed: {sorted(allowed)}.")

    family_map = {
        "custom_types": "type-",
        "custom_roles": "role-",
        "custom_specs": "spec-",
    }
    for ns, prefix in family_map.items():
        for slug in ext.get(ns, []):
            if not SLUG_RE.fullmatch(slug) or len(prefix + slug) > 50:
                raise ValueError(f"Invalid extension tag slug {slug!r} in {ns}.")
            vals = doc["tag_families"][prefix]["values"]
            if slug not in vals:
                vals.append(slug)

    for view in ext.get("custom_views", []):
        if (not isinstance(view, dict) or not isinstance(view.get("name"), str) or not view["name"].strip()
                or view.get("layout") not in ("board", "table", "roadmap")):
            raise ValueError(f"Custom view {view!r} needs a name and a board, table or roadmap layout.")
        doc["lean_extendable_board_profile"].setdefault("custom_views", []).append(
            {"name": view["name"], "layout": view["layout"], "filter": view.get("filter", "")})

    for strat_id, spec in (ext.get("custom_strategies") or {}).items():
        if not SLUG_RE.fullmatch(strat_id) or len("strategy-" + strat_id) > 50:
            raise ValueError(f"Invalid custom strategy id {strat_id!r}.")
        for req_key in ("default_tier", "default_complexity", "steps", "exit_gate"):
            if req_key not in spec:
                raise ValueError(f"Custom strategy {strat_id!r} missing required field {req_key!r}.")
        if spec["default_tier"] not in TIER_ORDER or spec["default_complexity"] not in SIZE_ORDER:
            raise ValueError(f"Custom strategy {strat_id!r} uses invalid tier or complexity.")
        if strat_id not in doc["tag_families"]["strategy-"]["values"]:
            doc["tag_families"]["strategy-"]["values"].append(strat_id)
        doc["strategy_presets"][strat_id] = {
            "sota_foundation": spec.get("sota_foundation", "Project Custom Strategy"),
            "scope": spec.get("scope", "single-task"),
            "orchestration_topology": spec.get("orchestration_topology", "single-worktree"),
            "default_tier": spec["default_tier"],
            "default_complexity": spec["default_complexity"],
            "auto_tags": list(dict.fromkeys([f"strategy-{strat_id}", *spec.get("auto_tags", [])])),
            "steps": list(spec["steps"]),
            "exit_gate": spec["exit_gate"],
        }
    return doc


def validate_schema_tag(tag: str, doc: dict | None = None) -> tuple[str, str]:
    """Validate any label against the unified schema and return `(hex_color, description)`."""
    taxonomy = doc or default_taxonomy()
    if not isinstance(tag, str) or not tag or len(tag) > 50:
        raise ValueError(f"Tag {tag!r} must be 1..50 characters.")
    if tag in taxonomy["core_labels"]:
        meta = taxonomy["core_labels"][tag]
        return meta["color"], meta["description"]

    for prefix, spec in taxonomy["tag_families"].items():
        if not tag.startswith(prefix):
            continue
        suffix = tag[len(prefix):]
        if "pattern" in spec:
            if not re.fullmatch(spec["pattern"], tag):
                raise ValueError(f"Tag {tag!r} does not match pattern {spec['pattern']}.")
            color = spec["color"]
        else:
            if suffix not in spec["values"]:
                raise ValueError(f"Unknown {prefix}* value {suffix!r}; allowed: {spec['values']}.")
            color = spec["colors"][suffix] if "colors" in spec else spec["color"]
        if not HEX_RE.fullmatch(color):
            raise ValueError(f"Invalid hex color {color!r} for {tag!r}.")
        desc = spec["description_template"].format(value=suffix, VALUE=suffix.upper())
        return color.upper(), desc

    raise ValueError(f"Tag {tag!r} is outside the unified schema. Add it via `sota-taxonomy-and-strategies.json` or `.github/multiagent-extensions.json`.")


def all_contracted_labels(doc: dict | None = None) -> dict[str, dict[str, str]]:
    """Materialize every static and enumerable schema tag with its canonical color & description."""
    taxonomy = doc or default_taxonomy()
    catalog: dict[str, dict[str, str]] = {}
    for name, (color, desc) in core_labels(taxonomy).items():
        catalog[name] = {"color": color, "description": desc, "family": "core"}
    for prefix, spec in taxonomy["tag_families"].items():
        if "values" not in spec:
            continue
        for val in spec["values"]:
            tag = f"{prefix}{val}"
            color, desc = validate_schema_tag(tag, taxonomy)
            catalog[tag] = {"color": color, "description": desc, "family": prefix.rstrip("-")}
    return catalog


def _max_tier(tiers: list[str]) -> str:
    idxs = [TIER_ORDER.index(t) for t in tiers if t in TIER_ORDER]
    return TIER_ORDER[max(idxs)] if idxs else "L2"


def resolve_issue_execution_plan(
    labels: list[str],
    *,
    gdrive_url: str = "",
    sharepoint_url: str = "",
    doc: dict | None = None,
) -> dict:
    """Expand 1-or-more issue tags into a complete multi-agent execution plan, model route, and thin checklist."""
    taxonomy = doc or default_taxonomy()
    clean_input = [lbl.strip() for lbl in labels if lbl and lbl.strip()]
    for lbl in clean_input:
        validate_schema_tag(lbl, taxonomy)

    expanded = list(dict.fromkeys(clean_input))
    strategies = [lbl.removeprefix("strategy-") for lbl in expanded if lbl.startswith("strategy-")]
    active_presets = [taxonomy["strategy_presets"][s] for s in strategies if s in taxonomy["strategy_presets"]]

    for preset in active_presets:
        for auto_lbl in preset["auto_tags"]:
            if auto_lbl not in expanded:
                validate_schema_tag(auto_lbl, taxonomy)
                expanded.append(auto_lbl)

    # Determine complexity size (explicit tag > highest preset default > M)
    explicit_sizes = [lbl.removeprefix("complexity-").upper() for lbl in expanded if lbl.startswith("complexity-")]
    preset_sizes = [p["default_complexity"] for p in active_presets]
    if explicit_sizes:
        size = max(explicit_sizes, key=lambda s: SIZE_ORDER.index(s))
    elif preset_sizes:
        size = max(preset_sizes, key=lambda s: SIZE_ORDER.index(s))
    else:
        size = "M"
        expanded.append("complexity-m")

    if f"complexity-{size.lower()}" not in expanded:
        expanded.append(f"complexity-{size.lower()}")

    # Determine minimum safe reasoning tier across explicit tier, preset, size, difficulty, and risk
    candidate_tiers = [lbl.removeprefix("tier-").upper() for lbl in expanded if lbl.startswith("tier-")]
    candidate_tiers.extend(p["default_tier"] for p in active_presets)
    candidate_tiers.append(SIZE_MIN_TIER[size])
    for lbl in expanded:
        if lbl.startswith("diff-"):
            d_key = lbl.removeprefix("diff-")
            if d_key in DIFF_MIN_TIER:
                candidate_tiers.append(DIFF_MIN_TIER[d_key])
        elif lbl.startswith("risk-"):
            r_key = lbl.removeprefix("risk-").upper()
            if r_key in RISK_MIN_TIER:
                candidate_tiers.append(RISK_MIN_TIER[r_key])

    resolved_tier = _max_tier(candidate_tiers)
    expanded = [lbl for lbl in expanded if not lbl.startswith("tier-")] + [f"tier-{resolved_tier.lower()}"]

    # Ensure at least one Testing Pyramid gate is attached (default `pyr-unit` per Ponytail rule)
    pyramid_layers = [lbl.removeprefix("pyr-") for lbl in expanded if lbl.startswith("pyr-")]
    if not pyramid_layers:
        pyramid_layers = ["unit"]
        expanded.append("pyr-unit")

    roles = [lbl.removeprefix("role-") for lbl in expanded if lbl.startswith("role-")] or ["cone-builder"]
    specs = [lbl.removeprefix("spec-") for lbl in expanded if lbl.startswith("spec-")]
    route_info = taxonomy["complexity_model_matrix"][resolved_tier]

    topology = (
        "parallel-cones-worktree"
        if size in ("L", "XL") or "parallel-cones" in strategies
        else (active_presets[0]["orchestration_topology"] if active_presets else "single-worktree")
    )

    # Render < 1.5 KB Thin-Pointer Checklist for GitHub Issue Body
    lines = [
        f"### Orchestration Contract (`{resolved_tier}` · Size `{size}` · `{topology}`)",
        f"- **Qualified Models (`effort: {route_info['default_effort']}`):** `{', '.join(route_info['preferred_models'])}`",
        f"- **Specialist Roles:** `{', '.join(roles)}` | **Testing Pyramid Gates:** `{', '.join('pyr-' + p for p in pyramid_layers)}`",
    ]
    if specs:
        lines.append(f"- **Spec Contracts:** `{', '.join('spec-' + s for s in specs)}`")
    if gdrive_url or sharepoint_url:
        ptrs = []
        if gdrive_url:
            ptrs.append(f"[Google Drive Spec]({gdrive_url})")
        if sharepoint_url:
            ptrs.append(f"[SharePoint Spec]({sharepoint_url})")
        lines.append(f"- **Off-Board Full Context:** {' · '.join(ptrs)}")
    for s_id in strategies:
        p = taxonomy["strategy_presets"][s_id]
        lines.append(f"\n**Strategy `{s_id}` ({p['sota_foundation']}):**")
        lines.extend(f"- [ ] {step}" for step in p["steps"])
        lines.append(f"- **Exit Gate:** {p['exit_gate']}")
    checklist_md = "\n".join(lines)

    return {
        "resolved_tier": resolved_tier,
        "resolved_complexity": size,
        "effort": route_info["default_effort"],
        "preferred_models": list(route_info["preferred_models"]),
        "requires_human_merge": bool(route_info.get("requires_human_merge", False)),
        "orchestration_topology": topology,
        "roles": roles,
        "strategies": strategies,
        "testing_pyramid_layers": pyramid_layers,
        "spec_contracts": specs,
        "expanded_labels": sorted(set(expanded)),
        "thin_issue_checklist_md": checklist_md,
        "thin_card_bytes": len(checklist_md.encode("utf-8")),
    }


def plan_lean_project_views(live_views: list[dict], doc: dict | None = None) -> list[dict]:
    """Reconcile live Project #4 views down to the 4 `lean-extendable` views while preserving custom user views.

    Crucially updates View #1 (`/views/1`) in place whenever compatible and retires all 17 legacy `standard`
    plugin views (`D1..D11`, `P1..P6`) and per-goal `* · repo/goal` copies that previously cluttered Project #4.
    """
    taxonomy = doc or default_taxonomy()
    board_cfg = taxonomy["lean_extendable_board_profile"]
    target_specs = board_cfg["views"]
    retirable_names = set(board_cfg["retirable_legacy_plugin_views"]) | {
        r for spec in target_specs for r in spec.get("replaces", [])
    }

    actions: list[dict] = []
    used_numbers: set[int] = set()

    for idx, spec in enumerate(target_specs):
        free = [v for v in live_views if v["number"] not in used_numbers]
        exact = [v for v in free if v["name"] == spec["name"] and v["layout"] == spec["layout"]]
        replaced = [v for v in free if v["name"] in spec.get("replaces", []) and v["layout"] == spec["layout"]]
        # For V1 (`01 · Active Milestone & Wave Flow`), prefer View #1 if it is a board so `/views/1` is clean!
        view1 = [v for v in free if idx == 0 and v["number"] == 1 and v["layout"] == spec["layout"] and (
            v["name"] in retirable_names or PER_GOAL_VIEW_RE.fullmatch(v["name"]) is not None
        )]

        chosen = (
            min(exact, key=lambda v: v["number"]) if exact
            else (view1[0] if view1 else (min(replaced, key=lambda v: v["number"]) if replaced else None))
        )
        if chosen is None:
            actions.append({
                "action": "create",
                "id": spec["id"],
                "name": spec["name"],
                "layout": spec["layout"],
                "filter": spec["filter"],
            })
            continue

        used_numbers.add(chosen["number"])
        same = (
            chosen["name"] == spec["name"]
            and chosen["layout"] == spec["layout"]
            and (chosen.get("filter") or "") == spec["filter"]
        )
        actions.append({
            "action": "keep" if same else "update",
            "id": spec["id"],
            "view": chosen["number"],
            "view_id": chosen.get("id"),
            "name": spec["name"],
            "from_name": chosen["name"],
            "layout": spec["layout"],
            "filter": spec["filter"],
        })

    for v in sorted(live_views, key=lambda x: x["number"]):
        if v["number"] in used_numbers:
            continue
        vname = v.get("name") or ""
        per_goal = PER_GOAL_VIEW_RE.fullmatch(vname)
        is_plugin_owned = (
            vname in retirable_names
            or (per_goal is not None and per_goal.group(1) in (retirable_names | {s["name"] for s in target_specs}))
            or re.fullmatch(r"L[1-5] · .+", vname) is not None
        )
        if is_plugin_owned and v["number"] != 1:
            actions.append({
                "action": "retire",
                "view": v["number"],
                "view_id": v.get("id"),
                "name": vname,
                "reason": "Legacy or per-goal plugin view retired by lean-extendable 4-view profile.",
            })
        else:
            actions.append({
                "action": "preserve_custom",
                "view": v["number"],
                "view_id": v.get("id"),
                "name": vname,
                "reason": "User-owned custom/extension view preserved untouched.",
            })
    return actions


def render_github_issue_forms(doc: dict | None = None) -> dict[str, str]:
    """Generate schema-locked `.github/ISSUE_TEMPLATE/*.yml` files from the unified taxonomy."""
    taxonomy = doc or default_taxonomy()
    strategies = taxonomy["tag_families"]["strategy-"]["values"]
    tiers = [f"tier-{t}" for t in taxonomy["tag_families"]["tier-"]["values"]]
    sizes = [f"complexity-{c}" for c in taxonomy["tag_families"]["complexity-"]["values"]]
    pyramids = [f"pyr-{p}" for p in taxonomy["tag_families"]["pyr-"]["values"]]

    files: dict[str, str] = {}
    for tmpl in taxonomy["issue_form_templates"]:
        fname = f".github/ISSUE_TEMPLATE/{tmpl['filename']}"
        labels_json = json.dumps(tmpl["default_labels"])
        strat_opts = "\n".join(f"        - strategy-{s}" for s in strategies)
        tier_opts = "\n".join(f"        - {t}" for t in tiers)
        size_opts = "\n".join(f"        - {s}" for s in sizes)
        pyr_opts = "\n".join(f"        - {p}" for p in pyramids)

        files[fname] = f"""name: "{tmpl['name']}"
description: "{tmpl['description']}"
labels: {labels_json}
body:
  - type: input
    id: outcome
    attributes:
      label: "Measurable Outcome & Acceptance Command"
      description: "One clear deliverable + exact test command (e.g. `python3 -m unittest tests/test_x.py -v`)."
      placeholder: "Run python3 -m unittest ..."
    validations:
      required: true
  - type: dropdown
    id: strategy
    attributes:
      label: "SOTA Execution Strategy (`strategy-*`)"
      options:
{strat_opts}
    validations:
      required: true
  - type: dropdown
    id: tier
    attributes:
      label: "Minimum Model Tier (`tier-l1` Fast .. `tier-l5` Formal)"
      options:
{tier_opts}
    validations:
      required: true
  - type: dropdown
    id: complexity
    attributes:
      label: "Write-Cone Complexity (`complexity-xs` <=2 files .. `complexity-xl`)"
      options:
{size_opts}
    validations:
      required: true
  - type: dropdown
    id: pyramid
    attributes:
      label: "Testing Pyramid Gates (`pyr-*`)"
      multiple: true
      options:
{pyr_opts}
  - type: input
    id: cloud_context
    attributes:
      label: "Off-Board Full Context Pointer (Google Drive / SharePoint Online URL)"
      description: "Keep this GitHub card < 2 KB; link full specs, RFCs, or .aspx/HTML atlases here."
      placeholder: "https://docs.google.com/document/d/... or https://.../SitePages/..."
  - type: textarea
    id: write_cone
    attributes:
      label: "Disjoint File / Package Write-Cone (`paths`)"
      description: "List concrete files/directories owned by this task so parallel subagents never collide."
"""
    return files


def list_strategies(doc: dict | None = None) -> list[dict]:
    """One row per strategy preset: its tag, default route and exit gate."""
    taxonomy = doc or default_taxonomy()
    rows = []
    for s_id, preset in taxonomy["strategy_presets"].items():
        route = taxonomy["complexity_model_matrix"][preset["default_tier"]]
        rows.append({"tag": f"strategy-{s_id}", "sota_foundation": preset["sota_foundation"], "scope": preset["scope"],
                     "default_tier": preset["default_tier"], "default_complexity": preset["default_complexity"],
                     "effort": route["default_effort"], "auto_tags": list(preset["auto_tags"]), "exit_gate": preset["exit_gate"]})
    return rows


def write_issue_forms(workspace: Path, *, apply: bool = False, doc: dict | None = None) -> dict:
    """Compare or write the generated issue forms under WORKSPACE/.github/ISSUE_TEMPLATE. Other templates stay."""
    root = Path(workspace).resolve()
    drift, written = [], []
    for rel, content in sorted(render_github_issue_forms(doc).items()):
        dest = root / rel
        if dest.is_symlink():
            raise ValueError(f"Refusing to write through symlink {rel}.")
        current = dest.read_text(encoding="utf-8") if dest.is_file() else None
        if current == content:
            continue
        drift.append({"path": rel, "state": "missing" if current is None else "different"})
        if apply:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(content, encoding="utf-8")
            written.append(rel)
    return {"issue_forms": len(render_github_issue_forms(doc)), "drift": drift, "written": written,
            "clean": not drift or len(written) == len(drift)}


def label_sync_plan(existing: list[dict], doc: dict | None = None) -> dict:
    """Which contracted labels a repository lacks or has with another colour or description. Pure."""
    by_name = {label["name"]: label for label in existing}
    create, update, ok = [], [], 0
    for name, meta in all_contracted_labels(doc).items():
        label = by_name.get(name)
        want = {"name": name, "color": meta["color"], "description": meta["description"]}
        if label is None:
            create.append(want)
        elif (label.get("color") or "").upper() != meta["color"].upper() or (label.get("description") or "") != meta["description"]:
            update.append(want)
        else:
            ok += 1
    return {"create": create, "update": update, "unchanged": ok}


def sync_labels(repo, *, apply: bool = False, doc: dict | None = None) -> dict:
    """Create or correct every contracted label in a repository. The repository's own labels are never touched."""
    plan = label_sync_plan(list(repo.pages("/labels")), doc)
    if apply:
        from ..integrations.github import APIError

        for label in plan["create"]:
            try:
                repo.api("/labels", "POST", label)
            except APIError as race:
                if race.status != 422:
                    raise
                repo.api("/labels/" + label["name"], "PATCH", {k: label[k] for k in ("color", "description")})
        for label in plan["update"]:
            repo.api("/labels/" + label["name"], "PATCH", {k: label[k] for k in ("color", "description")})
    return {"repository": repo.name, "mode": "apply" if apply else "dry-run",
            "create": [l["name"] for l in plan["create"]], "update": [l["name"] for l in plan["update"]],
            "unchanged": plan["unchanged"], "total": len(plan["create"]) + len(plan["update"]) + plan["unchanged"]}


CHECKLIST_START, CHECKLIST_END = "<!-- github-multiagent-preset -->", "<!-- /github-multiagent-preset -->"


def apply_preset(labels: list[str], *, repo=None, issue: int | None = None, apply: bool = False,
                 gdrive_url: str = "", sharepoint_url: str = "", doc: dict | None = None) -> dict:
    """Expand strategy tags. With a repository, issue and apply: label the issue and set its preset checklist."""
    plan = resolve_issue_execution_plan(labels, gdrive_url=gdrive_url, sharepoint_url=sharepoint_url, doc=doc)
    if plan["thin_card_bytes"] >= THIN_CARD_LIMIT:
        raise ValueError(f"The checklist is {plan['thin_card_bytes']} bytes; keep it under {THIN_CARD_LIMIT}. Apply fewer strategies.")
    result = {"plan": plan, "mode": "dry-run"}
    if repo is None or issue is None:
        return result
    if apply:
        from ..integrations.project_views import ensure_labels

        ensure_labels(repo, plan["expanded_labels"])
        current = repo.api(f"/issues/{issue}")
        names = {label["name"] for label in current.get("labels", [])}
        keep = [n for n in names if not n.startswith("tier-")]  # One resolved tier only.
        body = current.get("body") or ""
        block = f"{CHECKLIST_START}\n{plan['thin_issue_checklist_md']}\n{CHECKLIST_END}"
        if CHECKLIST_START in body and CHECKLIST_END in body:
            body = body[:body.index(CHECKLIST_START)] + block + body[body.index(CHECKLIST_END) + len(CHECKLIST_END):]
        else:
            body = (body.rstrip() + "\n\n" if body.strip() else "") + block
        repo.api(f"/issues/{issue}", "PATCH", {"labels": sorted(set(keep) | set(plan["expanded_labels"])), "body": body})
        result.update(mode="apply", issue=issue, url=f"https://github.com/{repo.name}/issues/{issue}")
    return result


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Unified SOTA Tag, Strategy & 4-View Lean Board Engine.")
    parser.add_argument("--self-check", action="store_true", help="Validate taxonomy, presets, and issue forms")
    parser.add_argument("--list-tags", action="store_true", help="Print full JSON catalog of schema-validated tags")
    parser.add_argument("--list-strategies", action="store_true", help="Print all 20 SOTA strategy presets")
    parser.add_argument("--resolve-labels", metavar="CSV", help="Expand comma-separated tags into model & checklist plan")
    parser.add_argument("--render-issue-forms", type=Path, metavar="WORKSPACE", help="Write .github/ISSUE_TEMPLATE/*.yml")
    args = parser.parse_args(argv)

    doc = load_taxonomy()
    if args.list_tags:
        print(json.dumps(all_contracted_labels(doc), indent=2))
        return 0
    if args.list_strategies:
        print(json.dumps(doc["strategy_presets"], indent=2))
        return 0
    if args.resolve_labels:
        tags = [t.strip() for t in args.resolve_labels.split(",") if t.strip()]
        print(json.dumps(resolve_issue_execution_plan(tags, doc=doc), indent=2))
        return 0
    if args.render_issue_forms:
        forms = render_github_issue_forms(doc)
        for rel, content in forms.items():
            dest = args.render_issue_forms.resolve() / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(content, encoding="utf-8")
        print(json.dumps({"ok": True, "written": sorted(forms)}, indent=2))
        return 0

    # Default / --self-check
    labels = all_contracted_labels(doc)
    for preset_id, preset in doc["strategy_presets"].items():
        plan = resolve_issue_execution_plan([f"strategy-{preset_id}"], doc=doc)
        if plan["thin_card_bytes"] >= THIN_CARD_LIMIT:
            raise ValueError(f"Preset {preset_id} exceeded the {THIN_CARD_LIMIT}-byte thin-card budget.")
        for form_label in plan["expanded_labels"]:
            validate_schema_tag(form_label, doc)
    for tmpl in doc["issue_form_templates"]:
        for form_label in tmpl["default_labels"]:
            validate_schema_tag(form_label, doc)
    forms = render_github_issue_forms(doc)
    print(json.dumps({
        "ok": True,
        "contract_version": doc["contract_version"],
        "total_enumerable_tags": len(labels),
        "tag_families": len(doc["tag_families"]),
        "sota_strategies": len(doc["strategy_presets"]),
        "lean_views": len(doc["lean_extendable_board_profile"]["views"]),
        "issue_forms": len(forms),
    }, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
