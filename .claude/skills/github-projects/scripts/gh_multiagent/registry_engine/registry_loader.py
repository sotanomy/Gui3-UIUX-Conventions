#!/usr/bin/env python3
"""Drop-in 1-file-per-primitive registry (v0.13.0; `actions` packs since v0.15.0).

`plugins/github-multiagent/registry/{states,types,roles,artifacts,strategies,blueprints,actions}/<id>.json` holds one
primitive per file. Adding a workflow state machine, item type, role, artifact contract, strategy, blueprint or
GitHub Actions pack is one new JSON file (or `gh-multiagent new <kind> <id>`): no Python edits and no shared dictionary to conflict on.

`compile_from_registry` resolves a blueprint (with `extends` inheritance) into the
`.github/project-settings.schema.json` document: Project `Status` options from the blueprint's state workflow,
the `02 · Parallel Ready Queue` filter pointed at the workflow's `todo` state, `state-*`/`type-*`/`role-*`/
`artifact-*`/`strategy-*` labels, and a `blueprints` entry that `blueprint_enforcer` reads directly.
"""
from __future__ import annotations

import argparse
import copy
import json
import os
import re
import sys
from pathlib import Path

SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,38}$")
GATE_RE = re.compile(r"^(gate-[a-z0-9][a-z0-9-]{0,38}|needs-human)$")
HEX_RE = re.compile(r"^[0-9A-Fa-f]{6}$")
TIERS = ("L1", "L2", "L3", "L4", "L5")
SIZES = ("XS", "S", "M", "L", "XL")
NATIVE_TYPES = ("Epic", "Task", "Bug", "Probe")
STATE_CATEGORIES = ("backlog", "todo", "in_progress", "review", "blocked", "done")
CATEGORY_COLORS = {"backlog": "6E7781", "todo": "1D76DB", "in_progress": "0E8A16", "review": "8250DF",
                   "blocked": "A36B28", "done": "246BCE"}
REGISTRY_KINDS = ("states", "types", "roles", "artifacts", "strategies", "blueprints", "actions")
WORKFLOW_PATH_RE = re.compile(r"^\.github/workflows/[A-Za-z0-9][A-Za-z0-9._-]*\.ya?ml$")
SUPPORT_PATH_RE = re.compile(r"^(?!/)(?!.*(?:^|/)\.\.(?:/|$))[A-Za-z0-9._/-]+$")
SECRET_RE = re.compile(r"^[A-Z][A-Z0-9_]{1,63}$")
KIND_ALIASES = {
    "state": "states", "states": "states", "workflow": "states",
    "type": "types", "types": "types",
    "role": "roles", "roles": "roles",
    "artifact": "artifacts", "artifacts": "artifacts",
    "strategy": "strategies", "strategies": "strategies", "scheme": "strategies",
    "blueprint": "blueprints", "blueprints": "blueprints",
    "action": "actions", "actions": "actions", "action-pack": "actions",
}
REQUIRED_KEYS = {
    "states": ("id", "title", "initial_state", "states", "transitions"),
    "types": ("id", "native_github_type", "default_tier", "default_size", "description"),
    "roles": ("id", "title", "min_tier", "read_only", "duty"),
    "artifacts": ("id", "storage", "required_sections", "description"),
    "strategies": ("id", "origin", "default_tier", "default_size", "gates", "steps"),
    "blueprints": ("id", "title"),
    "actions": ("id", "title", "description", "workflows"),
}
READY_QUEUE_NAME = "02 · Parallel Ready Queue"
READY_QUEUE_SUFFIX = "-label:agent-blocked -label:agent-manual"
SCHEMA_PATH = ".github/project-settings.schema.json"
ENV_REGISTRY = "GH_MULTIAGENT_REGISTRY"
TIER_ROUTING = {
    "L1": {"name": "Routine", "effort": "low", "color": "9BD6AE", "models": ["claude-haiku-5-5", "gpt-6-luna", "gemini-3.8-flash"]},
    "L2": {"name": "Builder", "effort": "medium", "color": "64B5CD", "models": ["claude-sonnet-5-5", "gpt-6.1-sol", "gemini-4-argon"]},
    "L3": {"name": "Architect", "effort": "high", "color": "5A83D1", "models": ["claude-opus-5-5", "gpt-6.2-sol", "gemini-4-carbon"]},
    "L4": {"name": "Deep-Verify", "effort": "xhigh", "color": "9A77C9", "models": ["claude-fable-5-2", "gpt-6.2-astra", "gemini-4-neon"]},
    "L5": {"name": "Formal-Core", "effort": "xhigh", "color": "CA6B69", "requires_human_merge": True,
           "models": ["claude-fable-5-2", "gpt-6.2-astra"]},
}


def plugin_version() -> str:
    try:
        from ..core import contract  # type: ignore[import-not-found]
    except ImportError:  # loaded by file path (tools/build) rather than as part of the package
        here = Path(__file__).resolve().parents[1] / "schemas/github-feature-contract.json"
        return json.loads(here.read_text(encoding="utf-8"))["plugin_version"]
    return contract.CONTRACT["plugin_version"]


def slugify(raw: str) -> str:
    """'In Code Review / QA!' -> 'in-code-review-qa' (at most 39 characters)."""
    s = re.sub(r"[^a-z0-9]+", "-", (raw or "").strip().lower()).strip("-")
    return s[:39].rstrip("-") or "custom-item"


def default_registry_root(start: str | Path | None = None) -> Path:
    """$GH_MULTIAGENT_REGISTRY, else `plugins/github-multiagent/registry` under `start`, else the plugin's own registry
    (or, in an installed wheel, the packaged `gh_multiagent/registry_data`)."""
    if os.environ.get(ENV_REGISTRY):
        return Path(os.environ[ENV_REGISTRY])
    if start is not None:
        candidate = Path(start) / "plugins/github-multiagent/registry"
        if candidate.is_dir():
            return candidate
    here = Path(__file__).resolve()
    plugin = here.parents[3] if len(here.parents) > 3 else None  # registry_engine -> gh_multiagent -> src -> plugin
    if plugin is not None and (plugin / "registry").is_dir() and (plugin / "skills").is_dir():
        return plugin / "registry"
    return here.parents[1] / "registry_data"  # installed wheel or skill copy (registry/ is packaged here)


def kind_folder(kind: str) -> str:
    if kind not in KIND_ALIASES:
        raise ValueError(f"Unknown primitive kind {kind!r}; choose from state, type, role, artifact, strategy, blueprint, action.")
    return KIND_ALIASES[kind]


# ----------------------------------------------------------------------------------------------- validation

def _tier(value, where: str) -> None:
    if value not in TIERS:
        raise ValueError(f"{where}: tier {value!r} must be one of {TIERS}.")


def validate_state_workflow(wf: dict) -> dict:
    """Every state maps to a semantic category, names and slugs are unique, transitions name known states and gates."""
    where = f"state workflow {wf.get('id')!r}"
    states = wf.get("states")
    if not isinstance(states, list) or not states:
        raise ValueError(f"{where}: states must be a nonempty list.")
    names, slugs = set(), set()
    for st in states:
        if not isinstance(st, dict) or not st.get("name") or not SLUG_RE.fullmatch(st.get("slug") or ""):
            raise ValueError(f"{where}: each state needs a name and a slug matching {SLUG_RE.pattern}.")
        if st.get("category") not in STATE_CATEGORIES:
            raise ValueError(f"{where}: state {st['name']!r} has category {st.get('category')!r}; allowed: {STATE_CATEGORIES}.")
        if "color" in st and not HEX_RE.fullmatch(str(st["color"])):
            raise ValueError(f"{where}: state {st['name']!r} color must be 6 hex digits.")
        if st["name"] in names or st["slug"] in slugs:
            raise ValueError(f"{where}: duplicate state {st['name']!r}.")
        names.add(st["name"])
        slugs.add(st["slug"])
    if wf.get("initial_state") not in names:
        raise ValueError(f"{where}: initial_state {wf.get('initial_state')!r} is not one of its states.")
    if not any(st["category"] == "todo" for st in states):
        raise ValueError(f"{where}: needs a state in the 'todo' category for the Parallel Ready Queue.")
    if not any(st["category"] == "done" for st in states):
        raise ValueError(f"{where}: needs a state in the 'done' category.")
    for tr in wf.get("transitions") or []:
        if tr.get("from") not in names or tr.get("to") not in names:
            raise ValueError(f"{where}: transition {tr.get('from')!r} -> {tr.get('to')!r} names an unknown state.")
        for gate in tr.get("gates") or []:
            if not GATE_RE.fullmatch(gate):
                raise ValueError(f"{where}: gate {gate!r} must match {GATE_RE.pattern}.")
    return wf


def validate_action_pack(doc: dict) -> dict:
    """An action pack lists unique `.github/workflows/*.yml` files, each with a contracted `workflow_type` slug."""
    where = f"actions/{doc.get('id')}"
    workflows = doc.get("workflows")
    if not isinstance(workflows, list) or not workflows:
        raise ValueError(f"{where}: workflows must be a nonempty list.")
    seen: set[str] = set()
    for wf in workflows:
        if not isinstance(wf, dict) or not WORKFLOW_PATH_RE.fullmatch(str(wf.get("path") or "")):
            raise ValueError(f"{where}: each workflow needs a path matching {WORKFLOW_PATH_RE.pattern}.")
        if not SLUG_RE.fullmatch(str(wf.get("workflow_type") or "")):
            raise ValueError(f"{where}: workflow {wf['path']!r} needs a workflow_type slug.")
        if wf["path"] in seen:
            raise ValueError(f"{where}: duplicate workflow path {wf['path']!r}.")
        seen.add(wf["path"])
    for rel in doc.get("support_files", []):
        if not isinstance(rel, str) or not SUPPORT_PATH_RE.fullmatch(rel) or rel in seen:
            raise ValueError(f"{where}: support file {rel!r} must be a unique relative path without '..'.")
        seen.add(rel)
    for key in ("required_secrets", "optional_secrets"):
        for name in doc.get(key, []):
            if not isinstance(name, str) or not SECRET_RE.fullmatch(name):
                raise ValueError(f"{where}: {key} entry {name!r} must match {SECRET_RE.pattern}.")
    for alias in doc.get("aliases", []):
        if not isinstance(alias, str) or not SLUG_RE.fullmatch(alias):
            raise ValueError(f"{where}: alias {alias!r} must match {SLUG_RE.pattern}.")
    if not isinstance(doc.get("claude_md_bridge", False), bool):
        raise ValueError(f"{where}: claude_md_bridge must be true or false.")
    return doc


def validate_primitive(kind: str, doc: dict) -> dict:
    folder = kind_folder(kind)
    if not isinstance(doc, dict):
        raise ValueError(f"{folder} primitive must be a JSON object.")
    missing = [k for k in REQUIRED_KEYS[folder] if k not in doc]
    if folder == "blueprints" and "extends" not in doc and "state_workflow" not in doc:
        missing.append("state_workflow (or extends)")
    if missing:
        raise ValueError(f"{folder}/{doc.get('id')}: missing keys {missing}.")
    if not SLUG_RE.fullmatch(str(doc["id"])):
        raise ValueError(f"{folder}: id {doc['id']!r} must match {SLUG_RE.pattern}.")
    where = f"{folder}/{doc['id']}"
    if folder == "states":
        validate_state_workflow(doc)
    elif folder == "types":
        if doc["native_github_type"] not in NATIVE_TYPES:
            raise ValueError(f"{where}: native_github_type must be one of {NATIVE_TYPES}.")
        _tier(doc["default_tier"], where)
        if doc["default_size"] not in SIZES:
            raise ValueError(f"{where}: default_size must be one of {SIZES}.")
    elif folder == "roles":
        _tier(doc["min_tier"], where)
        if not isinstance(doc["read_only"], bool):
            raise ValueError(f"{where}: read_only must be true or false.")
        if doc.get("isolation", "worktree" if not doc["read_only"] else "none") not in ("worktree", "none"):
            raise ValueError(f"{where}: isolation must be worktree or none.")
    elif folder == "actions":
        validate_action_pack(doc)
    elif folder == "blueprints":
        packs = doc.get("recommended_action_packs", [])
        if not isinstance(packs, list) or not all(isinstance(p, str) and SLUG_RE.fullmatch(p) for p in packs):
            raise ValueError(f"{where}: recommended_action_packs must be a list of action pack ids.")
    elif folder == "strategies":
        _tier(doc["default_tier"], where)
        for gate in doc["gates"]:
            if not GATE_RE.fullmatch(gate):
                raise ValueError(f"{where}: gate {gate!r} must match {GATE_RE.pattern}.")
    return doc


# ----------------------------------------------------------------------------------------------- discovery

def autodiscover_registry(registry_root: str | Path | None = None) -> dict[str, dict[str, dict]]:
    """Every `<kind>/*.json` file (names starting with `_` are skipped). The file stem must equal its `id`."""
    root = Path(registry_root) if registry_root else default_registry_root()
    reg: dict[str, dict[str, dict]] = {k: {} for k in REGISTRY_KINDS}
    for kind in REGISTRY_KINDS:
        folder = root / kind
        if not folder.is_dir():
            continue
        for fp in sorted(folder.glob("*.json")):
            if fp.name.startswith("_"):
                continue
            try:
                data = json.loads(fp.read_text(encoding="utf-8"))
            except json.JSONDecodeError as error:
                raise ValueError(f"{fp}: invalid JSON ({error}).") from error
            if not isinstance(data, dict):
                raise ValueError(f"{fp}: must hold a JSON object.")
            data.setdefault("id", fp.stem)
            if data["id"] != fp.stem:
                raise ValueError(f"{fp}: id {data['id']!r} must equal the file name {fp.stem!r}.")
            validate_primitive(kind, data)
            reg[kind][data["id"]] = data
    return reg


def action_pack_index(reg: dict) -> dict[str, str]:
    """Map every action pack id and alias to its canonical id (`polyglot-sidecar` -> `polyglot-zero-block-sidecar`)."""
    index: dict[str, str] = {}
    for pid, pack in sorted(reg.get("actions", {}).items()):
        for name in (pid, *pack.get("aliases", [])):
            if index.get(name, pid) != pid:
                raise ValueError(f"Action pack name {name!r} is claimed by both {index[name]!r} and {pid!r}.")
            index[name] = pid
    return index


def _union(first: list, second: list) -> list:
    """Ordered union that also dedupes unhashable items such as `domain_views` objects."""
    seen, out = set(), []
    for item in [*first, *second]:
        key = json.dumps(item, sort_keys=True) if isinstance(item, (dict, list)) else (type(item).__name__, item)
        if key not in seen:
            seen.add(key)
            out.append(item)
    return out


def resolve_blueprint(reg: dict, blueprint_id: str) -> dict:
    """Merge a blueprint over its `extends` chain: list fields are unioned in order, scalars are overridden."""
    seen: list[str] = []

    def _resolve(bid: str) -> dict:
        if bid in seen:
            raise ValueError(f"Blueprint extends cycle: {' -> '.join([*seen, bid])}.")
        if bid not in reg["blueprints"]:
            raise ValueError(f"Blueprint {bid!r} not found; known: {sorted(reg['blueprints'])}.")
        seen.append(bid)
        raw = copy.deepcopy(reg["blueprints"][bid])
        parent_id = raw.pop("extends", None)
        if not parent_id:
            return raw
        merged = _resolve(parent_id)
        for key, value in raw.items():
            if isinstance(value, list) and isinstance(merged.get(key), list):
                merged[key] = _union(merged[key], value)
            else:
                merged[key] = value
        merged["extends"] = parent_id
        return merged

    return _resolve(blueprint_id)


# ----------------------------------------------------------------------------------------------- scaffolding

def primitive_template(kind: str, item_id: str, title: str = "") -> dict:
    """A schema-valid starting document for `gh-multiagent new <kind> <id>`."""
    folder = kind_folder(kind)
    slug = slugify(item_id)
    human = title or slug.replace("-", " ").title()
    templates = {
        "states": {
            "id": slug, "title": human, "initial_state": "Todo",
            "states": [
                {"name": "Backlog", "slug": "backlog", "category": "backlog", "color": "6E7781"},
                {"name": "Todo", "slug": "todo", "category": "todo", "color": "1D76DB"},
                {"name": "In Progress", "slug": "in-progress", "category": "in_progress", "color": "0E8A16"},
                {"name": "Blocked", "slug": "blocked", "category": "blocked", "color": "A36B28"},
                {"name": "In review", "slug": "in-review", "category": "review", "color": "8250DF"},
                {"name": "Done", "slug": "done", "category": "done", "color": "246BCE"},
            ],
            "transitions": [
                {"from": "Backlog", "to": "Todo", "trigger": "plan-dispatched", "gates": []},
                {"from": "Todo", "to": "In Progress", "trigger": "agent-claim", "gates": []},
                {"from": "In Progress", "to": "Blocked", "trigger": "dependency-wait", "gates": []},
                {"from": "Blocked", "to": "In Progress", "trigger": "dependency-ready", "gates": []},
                {"from": "In Progress", "to": "In review", "trigger": "pr-opened", "gates": ["gate-unit"]},
                {"from": "In review", "to": "Done", "trigger": "pr-merged", "gates": ["gate-unit"]},
            ],
        },
        "types": {"id": slug, "native_github_type": "Task", "default_tier": "L2", "default_size": "M",
                  "color": "39735D", "description": human},
        "roles": {"id": slug, "title": human, "min_tier": "L2", "read_only": False, "isolation": "worktree",
                  "duty": f"Execute the {human} responsibilities inside the assigned path cone."},
        "artifacts": {"id": slug, "storage": "gdrive-or-sharepoint", "required_sections": ["Summary", "Verification"],
                      "description": human},
        "strategies": {"id": slug, "origin": human, "default_tier": "L2", "default_size": "M", "gates": ["gate-unit"],
                       "steps": ["Define the check", "Implement the minimal change", "Verify the gate"]},
        "blueprints": {"id": slug, "extends": "base-software", "title": human, "domain": slug},
        "actions": {"id": slug, "title": human, "description": f"{human} GitHub Actions pack.", "aliases": [],
                    "workflows": [{"path": f".github/workflows/{slug}.yml", "workflow_type": "polyglot-sidecar",
                                   "summary": f"{human} workflow."}],
                    "support_files": [], "required_secrets": [], "optional_secrets": [], "claude_md_bridge": False},
    }
    return copy.deepcopy(templates[folder])


def scaffold_new_primitive(registry_root: str | Path | None, *, kind: str, item_id: str, title: str = "",
                           extra: dict | None = None, force: bool = False, dry_run: bool = False) -> Path | dict:
    """Write `<registry>/<kind>/<id>.json`; refuse to overwrite unless `force`. `dry_run` returns the document."""
    folder = kind_folder(kind)
    doc = primitive_template(kind, item_id, title)
    if extra:
        doc.update(copy.deepcopy(extra))
        doc["id"] = slugify(item_id)
    if folder == "roles" and doc.get("read_only") is True:
        doc["isolation"] = "none"
    validate_primitive(folder, doc)
    if dry_run:
        return doc
    root = Path(registry_root) if registry_root else default_registry_root(Path.cwd())
    target = root / folder / f"{doc['id']}.json"
    if target.exists() and not force:
        raise FileExistsError(f"{target} already exists; pass --force to replace it.")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return target


# ----------------------------------------------------------------------------------------------- schema builder
# v0.14.0 moved compilation into `schema_builder`; these names stay importable from here (lazily, no import cycle).
_SCHEMA_BUILDER_NAMES = ("ready_queue_filter", "project_status_plan", "_missing_refs", "compile_from_registry", "write_compiled")


def _schema_builder():
    from . import schema_builder
    return schema_builder


def __getattr__(name: str):
    if name in _SCHEMA_BUILDER_NAMES:
        return getattr(_schema_builder(), name)
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")


# ----------------------------------------------------------------------------------------------- CLI

def _registry_arg(value: Path | None) -> Path:
    return value.resolve() if value else default_registry_root(Path.cwd())


def new_parser(prog: str = "gh-multiagent new") -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog=prog, description="Add one drop-in registry primitive (one JSON file, zero Python edits).")
    p.add_argument("kind", choices=sorted(KIND_ALIASES))
    p.add_argument("id", help="Primitive id; slugified to [a-z0-9-]")
    p.add_argument("--title", default="")
    p.add_argument("--set", action="append", default=[], metavar="KEY=JSON",
                   help="Override a key with a JSON value, e.g. --set read_only=true")
    p.add_argument("--registry", type=Path, help="Registry root (default: plugins/github-multiagent/registry)")
    p.add_argument("--force", action="store_true", help="Replace an existing file")
    p.add_argument("--dry-run", action="store_true", help="Print the document without writing it")
    return p


def run_new(argv: list[str] | None = None) -> int:
    args = new_parser().parse_args(argv)
    extra = {}
    for item in args.set:
        key, sep, raw = item.partition("=")
        if not sep or not key:
            raise SystemExit(f"--set expects KEY=JSON, got {item!r}")
        try:
            extra[key] = json.loads(raw)
        except json.JSONDecodeError:
            extra[key] = raw
    try:
        result = scaffold_new_primitive(None if args.dry_run else _registry_arg(args.registry), kind=args.kind,
                                        item_id=args.id, title=args.title, extra=extra, force=args.force,
                                        dry_run=args.dry_run)
    except (ValueError, FileExistsError) as error:
        print(json.dumps({"ok": False, "error": str(error)}), file=sys.stderr)
        return 1
    out = {"ok": True, "document": result} if args.dry_run else {"ok": True, "created": str(result)}
    print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="registry_loader", description=__doc__.splitlines()[0])
    sub = p.add_subparsers(dest="cmd", required=True)
    ls = sub.add_parser("list", help="List discovered primitives")
    ls.add_argument("--registry", type=Path)
    comp = sub.add_parser("compile", help="Compile a blueprint into project-settings.schema.json")
    comp.add_argument("--blueprint", required=True)
    comp.add_argument("--project", type=int, default=4)
    comp.add_argument("--registry", type=Path)
    comp.add_argument("--out", type=Path)
    sub.add_parser("new", add_help=False)
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv[:1] == ["new"]:
        return run_new(argv[1:])
    args = p.parse_args(argv)
    try:
        if args.cmd == "list":
            reg = autodiscover_registry(_registry_arg(args.registry))
            print(json.dumps({k: sorted(v) for k, v in reg.items()}, indent=2))
            return 0
        compiled = _schema_builder().compile_from_registry(_registry_arg(args.registry), args.blueprint, project_number=args.project)
    except ValueError as error:
        print(json.dumps({"ok": False, "error": str(error)}), file=sys.stderr)
        return 1
    if args.out:
        _schema_builder().write_compiled(compiled, args.out)
        print(json.dumps({"ok": True, "out": str(args.out), "blueprint_id": compiled["blueprint_id"]}))
    else:
        print(json.dumps(compiled, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
