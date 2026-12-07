#!/usr/bin/env python3
"""Import a Jira template into the drop-in registry (`gh-multiagent import-jira`).

Jira Cloud project-template JSON or Jira Server/DC OSWorkflow XML becomes registry primitives (state workflow, issue
types, roles, artifacts, one blueprint extending `base-software`), GitHub issue forms, and a compiled
`project-settings.schema.json` via `registry_loader.compile_from_registry`.
"""
from __future__ import annotations

import argparse
import copy
import json
import re
import shutil
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

from ...registry_engine import registry_loader as rl

MARK_KEY = "imported_from"
FORM_MARK = "# imported-from-jira:"
TIERS = rl.TIERS
BASE = "base-software"

_DEFAULT_STATUSES = [
    {"name": "To Do", "statusCategory": "new"}, {"name": "In Progress", "statusCategory": "indeterminate"},
    {"name": "In Review", "statusCategory": "indeterminate"}, {"name": "Done", "statusCategory": "done"},
]
_CAT_MAP = {"new": "todo", "to do": "todo", "todo": "todo", "undefined": "backlog", "backlog": "backlog",
            "indeterminate": "in_progress", "in progress": "in_progress", "done": "done", "complete": "done"}
_UNIT = {"test", "tests", "ci", "build", "unit", "pipeline", "lint", "coverage"}
_SECURITY = {"sast", "dast", "sec", "security", "secure", "pentest", "appsec", "vulnerability", "vuln", "cve", "scan",
             "secops"}
_HUMAN = {"approval", "approve", "approved", "approver", "cab", "human", "signoff", "manual"}


# ----------------------------------------------------------------------------------------------- helpers

def _tokens(text: str) -> list[str]:
    text = re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1 \2", str(text))
    text = re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", text).lower()
    text = re.sub(r"pen[\s_-]*test(s|ing)?", "pentest", text)
    text = re.sub(r"sign[\s_-]*off", "signoff", text)
    return re.findall(r"[a-z0-9]+", text)


def _has(tokens: list[str], prefixes: tuple[str, ...]) -> bool:
    return any(t.startswith(p) for t in tokens for p in prefixes)


def infer_state_category(name: str, raw_category: str = "") -> str | None:
    """Jira status -> backlog|todo|in_progress|review|blocked|done (None when nothing says)."""
    tok = _tokens(name)
    cat = _CAT_MAP.get(raw_category.strip().lower(), "") if raw_category else ""
    if cat == "done":
        return "done"
    if _has(tok, ("block", "hold", "escalat", "imped")):
        return "blocked"
    if _has(tok, ("backlog", "icebox", "idea", "draft", "intake")):
        return "backlog"
    if _has(tok, ("review", "qa", "verif", "approv", "cab", "uat", "audit", "pentest")):
        return "review"
    if cat:
        return cat
    if _has(tok, ("done", "closed", "resolv", "releas", "deploy", "merged", "complete", "cancel")):
        return "done"
    if _has(tok, ("open", "todo", "ready", "new", "select")) or tok[:2] == ["to", "do"]:
        return "todo"
    if _has(tok, ("progress", "dev", "implement", "activ", "mitigat", "build", "cod", "work", "underway", "fix")):
        return "in_progress"
    return None


def map_issue_type(name: str, is_subtask: bool = False) -> tuple[str, str, str]:
    """Jira issue type -> (native GitHub type, tier, size); sub-tasks are one tier and size smaller."""
    tok = _tokens(name)
    is_subtask = is_subtask or _has(tok, ("subtask",)) or tok[:2] == ["sub", "task"]
    if _has(tok, ("epic", "initiative")):
        native, tier, size = "Epic", "L3", "L"
    elif _has(tok, ("bug", "defect", "incident", "vuln", "fault", "crash", "security", "race")):
        native, tier, size = "Bug", ("L4" if _has(tok, ("vuln", "security", "incident", "race")) else "L2"), "M"
    elif _has(tok, ("spike", "research", "idea", "discovery", "rfc")):
        native, tier, size = "Probe", "L3", "S"
    else:
        native, tier, size = "Task", "L2", "M"
    if is_subtask:
        tier = TIERS[max(0, TIERS.index(tier) - 1)]
        size = "XS" if size in ("S", "M") else "S"
    return native, tier, size


def gates_from_text(texts: list[str]) -> list[str]:
    tok = {t for text in texts for t in _tokens(text)}
    gates = []
    if tok & _UNIT:
        gates.append("gate-unit")
    if tok & _SECURITY:
        gates.append("gate-security")
    if tok & _HUMAN:
        gates.append("needs-human")
    return gates


def _is_read_only(role_name: str) -> bool:
    for t in _tokens(role_name):
        if t.startswith(("review", "audit", "approv", "secur", "observ", "cab", "qa", "pentest")) \
                or t in ("sec", "appsec", "secops") or t.endswith("sec"):
            return True
    return False


def _role_doc(name: str, description: str | None) -> dict:
    ro = _is_read_only(name)
    tok = _tokens(name)
    tier = "L4" if _has(tok, ("secur", "principal", "cab", "appsec")) or "sec" in tok else \
        ("L3" if ro or _has(tok, ("arch", "lead")) else "L2")
    return {"title": name, "min_tier": tier, "read_only": ro, "isolation": "none" if ro else "worktree",
            "duty": description or f"Imported Jira project role: {name}."}


def _unique(base: str, used: set[str]) -> str:
    cand, n = base, 2
    while cand in used:
        cand = f"{base[:36]}-{n}".rstrip("-")
        n += 1
    used.add(cand)
    return cand


def _name_of(item) -> str:
    return str(item.get("name") if isinstance(item, dict) else item).strip()


def _slug(raw: str) -> str:
    slug = rl.slugify(raw)
    if not rl.SLUG_RE.fullmatch(slug):
        raise ValueError(f"Slug {slug!r} must match {rl.SLUG_RE.pattern}.")
    return slug


def _wf_id(slug: str) -> str:
    return f"{slug[:29].rstrip('-')}-workflow"


def _state(name: str, cat: str, **extra) -> dict:
    return {"name": name, "slug": "", "category": cat, "color": rl.CATEGORY_COLORS[cat], **extra}


def _finish_states(states: list[dict]) -> list[dict]:
    used: set[str] = set()
    for st in states:
        st["slug"] = _unique(rl.slugify(st["name"]), used)
    if states and not any(s["category"] == "todo" for s in states):
        pick = next((s for s in states if s["category"] == "backlog"), states[0])
        pick["category"] = "todo"
        pick["color"] = rl.CATEGORY_COLORS["todo"]
    return states


# ----------------------------------------------------------------------------------------------- issue forms

def _field_spec(fld, type_slugs: dict[str, str]) -> dict:
    d = fld if isinstance(fld, dict) else {"name": fld}
    name = _name_of(d)
    kind = str(d.get("type") or "textarea").lower()
    opts = [str(o.get("value") if isinstance(o, dict) else o) for o in (d.get("options") or [])]
    only = d.get("issueTypes")
    return {"name": name, "slug": rl.slugify(name), "required": bool(d.get("required")), "kind": kind, "options": opts,
            "description": d.get("description") or "",
            "types": None if not only else [type_slugs.get(_name_of(t), rl.slugify(_name_of(t))) for t in only]}


def _q(value) -> str:
    return json.dumps(str(value), ensure_ascii=False)


def render_issue_form(slug: str, type_id: str, type_doc: dict, fields: list[dict]) -> str:
    lines = [f"{FORM_MARK} {slug}", f"name: {_q(type_doc['title'] if 'title' in type_doc else type_id)}",
             f"description: {_q(type_doc['description'])}", f"title: {_q('[' + type_doc.get('title', type_id) + '] ')}",
             f"labels: [{_q('type-' + type_id)}]", "body:"]
    used: set[str] = set()
    mine = [f for f in fields if f["types"] is None or type_id in f["types"] or type_doc.get("_orig") in (f["types"] or [])]
    if not mine:
        mine = [{"name": "Summary", "slug": "summary", "required": True, "kind": "textarea", "options": [],
                 "description": "What needs to be done and why.", "types": None}]
    for f in mine:
        fid = _unique(f["slug"].replace("-", "_") or "field", used)
        if f["options"]:
            kind = "dropdown"
        elif f["kind"] in ("string", "input", "number", "date", "url", "text-short", "short"):
            kind = "input"
        else:
            kind = "textarea"
        lines += [f"  - type: {kind}", f"    id: {fid}", "    attributes:", f"      label: {_q(f['name'])}"]
        if f["description"]:
            lines.append(f"      description: {_q(f['description'])}")
        if kind == "dropdown":
            lines.append("      options:")
            lines += [f"        - {_q(o)}" for o in f["options"]]
        lines += ["    validations:", f"      required: {'true' if f['required'] else 'false'}"]
    return "\n".join(lines) + "\n"


def _render_forms(slug: str, types: dict[str, dict], fields: list[dict]) -> dict[str, str]:
    return {f"{tid}.yml": render_issue_form(slug, tid, doc, fields) for tid, doc in types.items()}


# ----------------------------------------------------------------------------------------------- parsing

def _plan(slug: str, title: str, domain: str, wf: dict, types: dict, roles: dict, artifacts: dict,
          fields: list[dict]) -> dict:
    mark = f"jira:{slug}"
    wf = {**wf, MARK_KEY: mark}
    for group in (types, roles, artifacts):
        for doc in group.values():
            doc[MARK_KEY] = mark
    bp = {"id": slug, "extends": BASE, "title": title, "domain": domain, "state_workflow": wf["id"],
          "types": list(types), "roles": list(roles), "artifacts": list(artifacts), MARK_KEY: mark}
    plan = {"blueprint": bp, "states": wf, "types": types, "roles": roles, "artifacts": artifacts,
            "fields": fields, "issue_forms": {}}
    plan["issue_forms"] = _render_forms(slug, types, fields)
    return plan


def parse_jira_json(doc: dict, slug: str | None = None) -> dict:
    """Jira Cloud/DC project-template JSON -> in-memory import plan (no file IO)."""
    if not isinstance(doc, dict):
        raise ValueError("Jira template JSON must be an object.")
    slug = _slug(slug or doc.get("key") or doc.get("projectTemplateKey") or doc.get("name") or "jira-imported")
    title = str(doc.get("name") or doc.get("title") or f"Imported Jira Scheme ({slug})")
    wf_src = doc.get("workflow") or (doc.get("workflows") or [{}])[0] or {}
    states = []
    for st in wf_src.get("statuses") or doc.get("statuses") or _DEFAULT_STATUSES:
        name = _name_of(st)
        raw = ""
        if isinstance(st, dict):
            sc = st.get("statusCategory") or st.get("category") or ""
            raw = str(sc.get("key") or sc.get("name") or "") if isinstance(sc, dict) else str(sc)
        states.append(_state(name, infer_state_category(name, raw) or "todo"))
    _finish_states(states)
    names = {s["name"].lower(): s["name"] for s in states}
    transitions: list[dict] = []
    for tr in wf_src.get("transitions") or doc.get("transitions") or []:
        frm = tr.get("from")
        frms = [frm] if isinstance(frm, str) else list(frm or [])
        to = names.get(str(tr.get("to") or "").strip().lower())
        if any(str(f).strip() in ("*", "ANY", "any") for f in frms):
            frms = [s["name"] for s in states if s["name"] != to]
        texts = [str(v.get("name", v)) if isinstance(v, dict) else str(v)
                 for v in (tr.get("validators") or tr.get("rules") or [])]
        for f in frms:
            fn = names.get(str(f).strip().lower())
            if fn and to:
                transitions.append({"from": fn, "to": to, "trigger": rl.slugify(tr.get("name") or f"{fn}-to-{to}"),
                                    "gates": gates_from_text(texts)})
    initial = names.get(str(wf_src.get("initialStatus") or "").strip().lower()) or states[0]["name"]
    wf = {"id": _wf_id(slug), "title": f"{title} Workflow", "initial_state": initial, "states": states,
          "transitions": transitions}

    types: dict[str, dict] = {}
    type_slugs: dict[str, str] = {}
    for it in doc.get("issueTypes") or (doc.get("issueTypeScheme") or {}).get("issueTypes") or []:
        name = _name_of(it)
        sub = bool(isinstance(it, dict) and (it.get("subtask") or it.get("subTask")))
        native, tier, size = map_issue_type(name, sub)
        tid = _unique(rl.slugify(name), set(types))
        type_slugs[name] = tid
        desc = (it.get("description") if isinstance(it, dict) else None) or f"Imported Jira issue type: {name}."
        types[tid] = {"id": tid, "title": name, "native_github_type": native, "default_tier": tier,
                      "default_size": size, "color": {"Bug": "D93F0B", "Epic": "1D76DB"}.get(native, "39735D"),
                      "description": desc}
    roles: dict[str, dict] = {}
    for r in doc.get("projectRoles") or doc.get("roles") or []:
        name = _name_of(r)
        rid = _unique(rl.slugify(name), set(roles))
        roles[rid] = {"id": rid, **_role_doc(name, r.get("description") if isinstance(r, dict) else None)}
    fields, artifacts = [], {}
    for f in doc.get("screenFields") or doc.get("fields") or []:
        spec = _field_spec(f, type_slugs)
        spec["slug"] = _unique(spec["slug"], set(a["id"] for a in artifacts.values()))
        fields.append(spec)
        artifacts[spec["slug"]] = {
            "id": spec["slug"], "storage": "gdrive-or-sharepoint", "required_sections": [spec["name"]],
            "description": f"Imported Jira {'required ' if spec['required'] else ''}screen artifact: {spec['name']}."}
    return _plan(slug, title, str(doc.get("category") or slug), wf, types, roles, artifacts, fields)


def _reject_dtd(text: str) -> None:
    if re.search(r"<!\s*(DOCTYPE|ENTITY)", text, re.I):
        raise ValueError("XML DOCTYPE/ENTITY declarations are not allowed.")


def parse_osworkflow_xml(text: str, slug: str) -> dict:
    """Jira Server/DC OSWorkflow XML -> import plan with a resolved step graph (no file IO)."""
    slug = _slug(slug)
    _reject_dtd(text)
    try:
        root = ET.fromstring(text.strip())
    except ET.ParseError as error:
        raise ValueError(f"Invalid OSWorkflow XML: {error}.") from error
    steps = root.findall("./steps/step")
    if not steps:
        raise ValueError("OSWorkflow XML has no <steps><step> elements.")
    ids = {s.get("id", ""): s for s in steps}
    common = {a.get("id"): a for a in root.findall("./common-actions/action")}

    def targets(action) -> list[str]:
        return [r.get("step", "") for r in action.iter() if r.tag in ("unconditional-result", "result")]

    first_target = next((t for a in root.findall("./initial-actions/action") for t in targets(a) if t in ids), "")
    initial_id = first_target or steps[0].get("id", "")
    states, by_id = [], {}
    for s in steps:
        name = (s.get("name") or f"Step-{s.get('id')}").strip()
        extra = {}
        meta = next((m.text.strip() for m in s.findall("meta") if m.get("name") == "jira.status.id" and m.text), "")
        if meta:
            extra["jira_status_id"] = meta
        cat = infer_state_category(name) or ("todo" if s.get("id") == initial_id else "in_progress")
        st = _state(name, cat, **extra)
        states.append(st)
        by_id[s.get("id", "")] = st
    _finish_states(states)

    def action_gates(action) -> list[str]:
        texts = []
        for v in action.iter("validator"):
            texts += [v.get("name") or ""] + [(a.text or "") for a in v.findall("arg")]
        return gates_from_text(texts)

    seen: dict[tuple, dict] = {}

    def add(frm_id: str, action) -> None:
        for tgt in targets(action):
            if tgt in by_id and tgt != frm_id and frm_id in by_id:
                key = (by_id[frm_id]["name"], by_id[tgt]["name"], rl.slugify(action.get("name") or "transition"))
                tr = seen.setdefault(key, {"from": key[0], "to": key[1], "trigger": key[2], "gates": []})
                tr["gates"] = list(dict.fromkeys([*tr["gates"], *action_gates(action)]))

    for s in steps:
        for a in s.findall("./actions/action"):
            add(s.get("id", ""), a)
        for ref in s.findall("./actions/common-action"):
            if ref.get("id") in common:
                add(s.get("id", ""), common[ref.get("id")])
    for a in root.findall("./global-actions/action"):
        for s in steps:
            add(s.get("id", ""), a)
    wf = {"id": _wf_id(slug), "title": f"Imported Jira XML Workflow ({slug})",
          "initial_state": by_id[initial_id]["name"] if initial_id in by_id else states[0]["name"],
          "states": states, "transitions": list(seen.values())}
    return _plan(slug, f"Jira XML Imported Scheme ({slug})", slug, wf, {}, {}, {}, [])


# ----------------------------------------------------------------------------------------------- writing

def _dump(doc: dict) -> str:
    return json.dumps(doc, indent=2, ensure_ascii=False) + "\n"


def _strip(doc: dict) -> dict:
    return {k: v for k, v in doc.items() if k != MARK_KEY}


def _bootstrap(root: Path) -> list[str]:
    """Make `extends: base-software` resolvable by copying it and everything it references from the default registry."""
    if (root / "blueprints" / f"{BASE}.json").is_file():
        return []
    src = rl.default_registry_root()
    if src.resolve() == root.resolve():
        raise ValueError(f"{root} lacks blueprints/{BASE}.json and is the default registry itself.")
    base_fp = src / "blueprints" / f"{BASE}.json"
    if not base_fp.is_file():
        raise ValueError(f"Cannot bootstrap: {base_fp} not found.")
    base = json.loads(base_fp.read_text(encoding="utf-8"))
    wanted = [("blueprints", BASE), ("states", base.get("state_workflow", "standard-kanban"))]
    for kind in ("types", "roles", "artifacts", "strategies"):
        wanted += [(kind, ref) for ref in base.get(kind, [])]
    copied = []
    for kind, item in wanted:
        s, d = src / kind / f"{item}.json", root / kind / f"{item}.json"
        if s.is_file() and not d.exists():
            d.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(s, d)
            copied.append(f"{kind}/{item}.json")
    return copied


def _place(root: Path, kind: str, doc: dict, mark: str, slug: str, written: list[str], rename: bool) -> str:
    """Write one primitive; return its final id. Different pre-existing content with another owner is never clobbered."""
    iid = doc["id"]
    fp = root / kind / f"{iid}.json"
    if fp.exists():
        old = json.loads(fp.read_text(encoding="utf-8"))
        if _strip(old) == _strip(doc):
            return iid
        if old.get(MARK_KEY) != mark:
            if not rename:
                raise ValueError(f"{kind}/{iid}.json already exists and is not owned by import {mark!r}.")
            iid = f"{slug}-{iid}"[:39].rstrip("-")
            doc = {**doc, "id": iid}
            fp = root / kind / f"{iid}.json"
            if fp.exists():
                old = json.loads(fp.read_text(encoding="utf-8"))
                if _strip(old) == _strip(doc):
                    return iid
                if old.get(MARK_KEY) != mark:
                    raise ValueError(f"{kind}/{iid}.json already exists and is not owned by import {mark!r}.")
    rl.validate_primitive(kind, doc)
    fp.parent.mkdir(parents=True, exist_ok=True)
    fp.write_text(_dump(doc), encoding="utf-8")
    written.append(f"{kind}/{iid}.json")
    return iid


def _apply(root: Path, plan: dict) -> tuple[list[str], dict]:
    """Write the plan into `root`; return (relative written paths, report extras incl. final forms)."""
    plan = copy.deepcopy(plan)
    bp = plan["blueprint"]
    slug, mark = bp["id"], bp[MARK_KEY]
    written = _bootstrap(root)
    renamed: dict[str, str] = {}
    final = {"types": {}, "roles": {}, "artifacts": {}}
    for kind in ("types", "roles", "artifacts"):
        for old_id, doc in plan[kind].items():
            doc = {k: v for k, v in doc.items() if k != "title" or kind == "roles"}
            new_id = _place(root, kind, doc, mark, slug, written, rename=True)
            if new_id != old_id:
                renamed[f"{kind}/{old_id}"] = new_id
            final[kind][new_id] = {**plan[kind][old_id], "id": new_id}
    wf = plan["states"]
    _place(root, "states", wf, mark, slug, written, rename=False)
    bp.update({"types": list(final["types"]), "roles": list(final["roles"]), "artifacts": list(final["artifacts"])})
    _place(root, "blueprints", bp, mark, slug, written, rename=False)
    fields = plan["fields"]
    types_for_forms = {}
    for tid, doc in final["types"].items():
        orig = next((k.split("/", 1)[1] for k, v in renamed.items() if k.startswith("types/") and v == tid), tid)
        types_for_forms[tid] = {**doc, "_orig": orig}
    forms = {f"{tid}.yml": render_issue_form(slug, tid, doc, fields) for tid, doc in types_for_forms.items()}
    return written, {"renamed": renamed, "issue_forms": forms}


def _write_forms(forms_dir: Path, forms: dict[str, str], slug: str) -> tuple[list[str], list[str]]:
    written, skipped = [], []
    for name, text in forms.items():
        fp = forms_dir / name
        if fp.exists():
            old = fp.read_text(encoding="utf-8")
            if old == text:
                continue
            if not old.startswith(f"{FORM_MARK} {slug}"):
                skipped.append(str(fp))
                continue
        forms_dir.mkdir(parents=True, exist_ok=True)
        fp.write_text(text, encoding="utf-8")
        written.append(str(fp))
    return written, skipped


def _load_source(source, slug: str | None) -> tuple[dict, str | None]:
    """Return (plan, detected format); detection is by content, not extension."""
    default_slug = slug
    if isinstance(source, dict):
        return parse_jira_json(source, slug), "json"
    text = str(source)
    if not text.lstrip().startswith(("<", "{")):
        path = Path(source)
        text = path.read_text(encoding="utf-8")
        default_slug = slug or path.stem
    if text.lstrip().startswith("<"):
        return parse_osworkflow_xml(text, default_slug or "jira-xml-project"), "xml"
    try:
        return parse_jira_json(json.loads(text), slug), "json"
    except json.JSONDecodeError as error:
        raise ValueError(f"Input is neither XML nor valid JSON ({error}).") from error


def import_jira(source: str | Path | dict, *, registry_root, slug=None, project_number=4, out=None, forms_dir=None,
                dry_run=False) -> dict:
    """Import a Jira template; the registry is only touched after a full dry run in a temp copy compiled cleanly."""
    root = Path(registry_root)
    if isinstance(source, Path):
        source = str(source)
    plan, fmt = _load_source(source, rl.slugify(slug) if slug else None)
    bid = plan["blueprint"]["id"]
    with tempfile.TemporaryDirectory(prefix="jira-import-") as tmp:
        trial = Path(tmp) / "registry"
        if root.is_dir():
            shutil.copytree(root, trial)
        trial.mkdir(exist_ok=True)
        rel, extra = _apply(trial, plan)
        compiled = rl.compile_from_registry(trial, bid, project_number=project_number)
    paths = [str(root / r) for r in rel]
    report = {"ok": True, "format": fmt, "blueprint_id": bid, "dry_run": dry_run, "written": [], "would_write": paths,
              "renamed": extra["renamed"], "issue_forms": sorted(extra["issue_forms"]), "forms_written": [],
              "forms_skipped": [], "out": None, "compiled": compiled}
    if dry_run:
        return report
    _apply(root, plan)
    compiled = rl.compile_from_registry(root, bid, project_number=project_number)
    report.update(written=paths, would_write=[], compiled=compiled)
    if forms_dir:
        report["forms_written"], report["forms_skipped"] = _write_forms(Path(forms_dir), extra["issue_forms"], bid)
    if out:
        report["out"] = str(rl.write_compiled(compiled, out))
    return report


# ----------------------------------------------------------------------------------------------- CLI

def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="gh-multiagent import-jira",
                                description="Import a Jira Cloud template JSON or Jira Server/DC OSWorkflow XML.")
    p.add_argument("--input", required=True, type=Path)
    p.add_argument("--slug")
    p.add_argument("--project", type=int, default=4)
    p.add_argument("--out", type=Path, help="Write the compiled schema here (e.g. .github/project-settings.schema.json)")
    p.add_argument("--registry", type=Path)
    p.add_argument("--forms-dir", type=Path, help="Issue form directory (default: .github/ISSUE_TEMPLATE)")
    p.add_argument("--dry-run", action="store_true")
    args = p.parse_args(argv)
    try:
        registry = args.registry or rl.default_registry_root(Path.cwd())
        report = import_jira(args.input, registry_root=registry, slug=args.slug, project_number=args.project,
                             out=args.out, forms_dir=args.forms_dir or Path.cwd() / ".github/ISSUE_TEMPLATE",
                             dry_run=args.dry_run)
    except (ValueError, OSError) as error:
        print(json.dumps({"ok": False, "error": str(error)}), file=sys.stderr)
        return 1
    c = report.pop("compiled")
    report["summary"] = {"status_options": [s["name"] for s in c["state_machine"]["states"]],
                         "transitions": len(c["state_machine"]["transitions"]), "types": sorted(c["item_types"]),
                         "roles": sorted(c["roles"]), "schema_sha256_16": c["compiled_schema_sha256_16"]}
    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
