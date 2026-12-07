"""Native Project views selected by a goal's published plan, and the schema-checked labels and views they use."""
from dataclasses import dataclass

from ..core import contract
from . import project_schema
from .source import REPO


@dataclass(frozen=True)
class ViewType:
    title: str
    role: str
    layout: str
    label: str = ""
    qualifiers: str = ""


VIEW_TYPES = {
    "delivery": ViewType("All goal work", "delivery", "board"),
    "architecture": ViewType("Architecture", "delivery", "board", "type-architecture"),
    "decisions": ViewType("Decisions", "planning", "table", "stage-design"),
    "research": ViewType("Research evidence", "planning", "table", "stage-research"),
    "implementation": ViewType("Implementation", "delivery", "board", "stage-build"),
    "integration": ViewType("Integration", "delivery", "board", "stage-integrate"),
    "peer-review": ViewType("Peer review", "delivery", "board", "agent-review"),
    "release-roadmap": ViewType("Release roadmap", "planning", "roadmap", "stage-release"),
    "discovery": ViewType("Product discovery", "planning", "table", "type-discovery"),
    "defects": ViewType("Defect triage", "delivery", "board", "type-defect"),
    "verification": ViewType("Verification", "delivery", "board", "type-verification"),
    "migration": ViewType("Migration batches", "delivery", "board", "type-migration"),
    "benchmarks": ViewType("Performance benchmarks", "planning", "table", "type-benchmark"),
    "readiness": ViewType("Release readiness", "delivery", "board", "type-readiness"),
    "sprint-scope": ViewType("Sprint scope", "planning", "table", "type-sprint"),
    "retrospective": ViewType("Retrospective", "planning", "table", "stage-replan"),
    "ready": ViewType("Ready to pull", "delivery", "board", qualifiers="is:open status:Todo -label:agent-blocked -label:agent-manual"),
    "blocked": ViewType("Waiting on dependencies", "delivery", "board", "agent-blocked"),
    "human-gates": ViewType("Human decisions", "planning", "table", "agent-manual"),
    "quorum-escalations": ViewType("Quorum escalations", "planning", "table", "needs-human"),
    "preflight-sweep": ViewType(
        "00a · Pre-Flight Conflict Sweep & Intent Beacons",
        "delivery",
        "board",
        qualifiers="is:open label:intent-active,type-sweep,ai-fix",
    ),
    "ponytail-cuts": ViewType(
        "02b · Ponytail Audit, Shortcut Debt & Cuts",
        "planning",
        "table",
        qualifiers="is:open label:type-debt,type-simplify",
    ),
}
TASK_TYPES = set(contract.CONTRACT["labels"]["prefixed"]["type-"]["values"]) | {
    v.label.removeprefix("type-") for v in VIEW_TYPES.values() if v.label.startswith("type-")
}


ROLES = ("delivery", "planning")


def parse_roles(entries):
    """Read repeated --board ROLE=PROJECT options. One Project may hold both roles."""
    roles = {}
    for entry in entries or ():
        role, sep, number = str(entry).partition("=")
        if not sep or role not in ROLES or role in roles or not number.isdigit() or int(number) < 1:
            raise ValueError("Use --board delivery=NUMBER and optionally --board planning=NUMBER, each once.")
        roles[role] = int(number)
    if roles and "delivery" not in roles:
        raise ValueError("Name the delivery Project with --board delivery=NUMBER.")
    return roles


def role_projects(roles):
    """Destination order: delivery first, then a separate planning Project."""
    return list(dict.fromkeys([roles["delivery"], roles.get("planning", roles["delivery"])]))


def validate_board_types(plan):
    if "project_roles" in plan or "board_profile" in plan:
        roles, profile = plan.get("project_roles"), plan.get("board_profile", "standard")
        if (plan.get("schema_version") != 2 or not isinstance(roles, dict) or set(roles) - set(ROLES) or "delivery" not in roles
                or any(type(n) is not int or n < 1 for n in roles.values())):
            raise ValueError("project_roles names a delivery and optionally a planning Project number in a v2 plan.")
        if profile not in project_schema.PROFILES:
            raise ValueError("board_profile must be one of: " + ", ".join(project_schema.PROFILES))
        if plan.get("projects") != role_projects(roles):
            raise ValueError("projects must list the delivery Project and then a separate planning Project, as project_roles does.")
        if "board_types" in plan:
            raise ValueError("A plan with project_roles uses its board_profile's views. Remove board_types.")
    if "board_types" in plan:
        types = plan["board_types"]
        if (plan.get("schema_version") != 2 or not isinstance(types, list) or "delivery" not in types
                or any(not isinstance(t, str) or t not in VIEW_TYPES for t in types) or len(set(types)) != len(types)):
            raise ValueError("board_types must be a distinct list of supported v2 views including delivery.")
    for task in plan["tasks"]:
        if "task_type" in task and (plan.get("schema_version") != 2 or not isinstance(task["task_type"], str)
                                    or task["task_type"] not in TASK_TYPES):
            raise ValueError(f"Task {task['key']} needs a supported v2 task_type: " + ", ".join(sorted(TASK_TYPES)))


def view_recipe(key):
    if key not in VIEW_TYPES:
        contract.validate_view_spec(key, "")
    view = VIEW_TYPES[key]
    contract.validate_view_spec(key, view.layout)
    return {"type": key, "title": view.title, "role": view.role, "layout": view.layout, "label": view.label, "qualifiers": view.qualifiers}


def profile_specs(roles, profile="standard"):
    """The profile's views with the Project each one belongs on. D1 is the workers' delivery entry."""
    specs = []
    for role in ROLES:
        if role in roles:
            for view in project_schema.PROFILES[profile][role]:
                specs.append({**view, "role": role, "project": roles[role],
                              "type": "delivery" if view["id"] in ("D1", "V1") else view["id"]})
    return specs


def planned_views(plan, repository):
    """Render deterministic names, destinations and filters without contacting GitHub."""
    if not REPO.fullmatch(repository):
        raise ValueError("Specify OWNER/REPO.")
    if plan.get("project_roles"):
        return [{"type": v["type"], "project": v["project"], "name": v["name"], "layout": v["layout"], "filter": v["filter"]}
                for v in profile_specs(plan["project_roles"], plan.get("board_profile", "standard"))]
    repository = repository.lower()
    views = []
    for key in plan.get("board_types", []):
        if key not in VIEW_TYPES:
            contract.validate_view_spec(key, "")
        view = VIEW_TYPES[key]
        contract.validate_view_spec(key, view.layout)
        projects = plan["projects"]
        project = projects[1] if view.role == "planning" and len(projects) > 1 else projects[0]
        goal = plan["goal"]["id"]
        scope = repository.split("/")[1] + "/" + goal
        query = f"repo:{repository} is:issue label:goal-{goal}"
        if view.label:
            query += " label:" + view.label
        if view.qualifiers:
            query += " " + view.qualifiers
        views.append({"type": key, "project": project, "name": f"{view.title} · {scope}",
                      "layout": view.layout, "filter": query})
    return views


def schema_errors(problems):
    """Raise the schema's errors, joined, before any GitHub write. Warnings do not block."""
    errors = [p for p in problems if p["severity"] == "error"]
    if errors:
        raise ValueError("Schema check failed: " + " ".join(f"{p['element']} {p['name']!r}: {p['error']}" for p in errors))


def _contract_label_spec(name):
    try:
        checked = contract.validate_label(name)
    except ValueError:
        return None
    spec = project_schema.label_spec(name)
    if spec is not None:
        return spec
    static = contract.CONTRACT["labels"]["static"]
    if name in static:
        meta = static[name]
        return meta["color"], meta["description"]
    return checked["color"], f"Contract {checked['kind']} label: {name}."


def _filter_view_problems(problems, query):
    if not problems or not query:
        return problems
    allowed_errors = set()
    try:
        terms = project_schema.filter_terms(query)
    except ValueError:
        return problems
    for term in terms:
        qualifier, colon, value = term.lstrip("-").partition(":")
        if not colon or qualifier != "label" or not value:
            continue
        values = value.split(",")
        try:
            for v in values:
                contract.validate_label(v)
        except ValueError:
            continue
        for v in values:
            if project_schema.label_spec(v) is None:
                allowed_errors.add(f"{term!r} names {v!r}, which is not a plugin label.")
    return [p for p in problems if not (p["field"] == "filter" and p["error"] in allowed_errors)]


def ensure_labels(repo, names):
    """Create or correct plugin labels from the schema. A label that already matches is reused without a write.

    Every name is validated first, so an unknown label stops the call before anything changes. Only labels the
    schema owns are created or corrected. The repository's own labels are never touched.
    """
    from .github import APIError

    names = list(dict.fromkeys(names))
    specs = {}
    for name in names:
        spec = _contract_label_spec(name)
        if spec is None:
            schema_errors(project_schema.validate_label(name))
            contract.validate_label(name)
        colour, description = spec
        contract.validate_label(name, colour)
        specs[name] = (colour, description)
    existing = {label["name"]: label for label in repo.pages("/labels")}
    for name in names:
        colour, description = specs[name]
        label = existing.get(name)
        if label is None:
            try:
                repo.api("/labels", "POST", {"name": name, "color": colour, "description": description})
                continue
            except APIError as race:
                if race.status != 422:
                    raise
                label = repo.api("/labels/" + name)  # Another session created it first.
        if (label.get("color") or "").upper() != colour.upper() or (label.get("description") or "") != description:
            repo.api("/labels/" + name, "PATCH", {"color": colour, "description": description})


def ensure_view(repo, project, name, layout, query, *, view_type=None):
    """Reuse a matching name and settings, and preserve all existing view customizations."""
    if view_type is not None:
        contract.validate_view_spec(view_type, layout)
    problems = project_schema.validate_view({"name": name, "layout": layout, "filter": query or ""})
    schema_errors(_filter_view_problems(problems, query))
    if layout not in contract.CONTRACT["project_boards"]["layouts"]:
        raise ValueError(f"Invalid Project view layout {layout!r}.")
    for term in project_schema.filter_terms(query or ""):
        qualifier, colon, value = term.lstrip("-").partition(":")
        if colon and qualifier == "label" and value:
            for v in value.split(","):
                contract.validate_label(v)
    client = repo.personal_projects()
    args = {"owner": repo.owner, "owner_type": "user", "project_number": project}
    matches = [v for v in client.rows("list_project_views", "views", **args) if v["name"] == name]
    if len(matches) > 1:
        raise ValueError(f"Project #{project} has several views named {name!r}. Resolve the duplicate views before retrying.")
    if matches:
        view = matches[0]
        if view["layout"] != layout or (query is not None and (view.get("filter") or "") != query):
            raise ValueError(f"Project #{project} already has a different view named {name!r}. Choose its current settings or a distinct name.")
    else:
        settings = {"filter": query} if query else {}
        view = client.write("create_project_view", name=name, layout=layout, **settings, **args)
    return {"project": project, "view": view["number"], "name": name, "layout": layout, "filter": view.get("filter") or "",
            "url": f"https://github.com/users/{repo.owner}/projects/{project}/views/{view['number']}", "created_view": not matches}


def provision_views(repo, plan):
    if plan.get("project_roles"):
        # Shared goal-agnostic views: reuse or update, never per-goal copies, never retire during dispatch.
        report = profile_board(repo, plan["project_roles"], plan.get("board_profile", "standard"), apply=True)
        return report["receipts"]
    receipts = []
    for spec in planned_views(plan, repo.name):
        contract.validate_view_spec(spec["type"], spec["layout"])
        receipt = ensure_view(repo, spec["project"], spec["name"], spec["layout"], spec["filter"])
        receipt.pop("created_view")
        receipts.append({"type": spec["type"], **receipt})
    return receipts


def plan_profile(roles, live, profile="standard", active=frozenset()):
    """Decide, without writing, what each Project's views need to match the profile.

    live maps a Project number to its views. active holds (project, view number) pairs that are an open
    plan's handoff boards. Returns one action per view: keep (already matches), update (same layout,
    renamed source or per-goal copy, or different filter), create, retire (a plugin view outside the
    profile) and leave (foreign views, and active plugin views that would otherwise change).
    """
    actions, used = [], set()
    in_place = project_schema.TAXONOMY["lean_extendable_board_profile"].get("update_view_number_in_place")
    for spec in profile_specs(roles, profile):
        number, views = spec["project"], live.get(spec["project"], [])
        free = [v for v in views if (number, v["number"]) not in used]
        same = [v for v in free if v["name"] == spec["name"]]
        if same:
            view = min(same, key=lambda v: v["number"])
            source, why = view, "same name"
        else:
            replaced = [v for v in free if v["name"] in spec.get("replaces", ()) and v["layout"] == spec["layout"]]
            copies = [v for v in free if project_schema.view_origin(spec["role"], v["name"])[0] == "copy"
                      and project_schema.PER_GOAL.fullmatch(v["name"]).group(1) == spec["name"]
                      and v["layout"] == spec["layout"] and (number, v["number"]) not in active]
            # The lean profile's V1 takes over /views/1 in place when that view is the plugin's own (never the owner's).
            first = [v for v in free if spec["id"] == "V1" and v["number"] == in_place and v["layout"] == spec["layout"]
                     and (number, v["number"]) not in active
                     and project_schema.view_origin(spec["role"], v["name"], profile)[0] != "foreign"]
            # Prefer the renamed generic view, then the oldest per-goal copy: its URL has existed longest.
            source = (first[0] if first else min(replaced, key=lambda v: v["number"]) if replaced
                      else min(copies, key=lambda v: v["number"]) if copies else None)
            why = ("view 1 in place" if first else "earlier name" if replaced
                   else "oldest per-goal copy" if copies else None)
        base = {"project": number, "id": spec["id"], "name": spec["name"], "layout": spec["layout"], "filter": spec["filter"],
                "fields": list(spec.get("fields", ())), "type": spec["type"]}
        if source is None:
            actions.append({**base, "action": "create"})
            continue
        used.add((number, source["number"]))
        matches = source["name"] == spec["name"] and source["layout"] == spec["layout"] and (source.get("filter") or "") == spec["filter"]
        if matches:
            actions.append({**base, "action": "keep", "view": source["number"], "view_id": source.get("id")})
        elif (number, source["number"]) in active:
            actions.append({**base, "action": "leave", "view": source["number"], "from": source["name"],
                            "reason": "An open plan's handoff uses this view. Run again when that plan is complete."})
        elif source["layout"] != spec["layout"]:
            actions.append({**base, "action": "create", "reason": f"View {source['number']} has another layout."})
            used.discard((number, source["number"]))
        else:
            actions.append({**base, "action": "update", "view": source["number"], "view_id": source.get("id"),
                            "from": {"name": source["name"], "filter": source.get("filter") or ""}, "reason": why})
    kinds = {}
    for role in ROLES:
        if role in roles:
            kinds.setdefault(roles[role], []).append(role)
    for number, views in sorted(live.items()):
        for view in sorted(views, key=lambda v: v["number"]):
            if (number, view["number"]) in used:
                continue
            origins = {project_schema.view_origin(kind, view["name"], profile)[0] for kind in kinds.get(number, ("delivery",))}
            if origins == {"foreign"}:
                continue  # The owner's own views are not ours to list or retire.
            entry = {"project": number, "view": view["number"], "view_id": view.get("id"), "name": view["name"]}
            if (number, view["number"]) in active:
                actions.append({**entry, "action": "leave", "reason": "An open plan's handoff uses this view."})
            else:
                actions.append({**entry, "action": "retire", "reason": "A plugin view outside the profile."})
    return actions


VIEW_LIMIT = 50  # GitHub allows at most 50 views per Project.
VIEW_HEADROOM = 10  # The GC keeps a Project at or below VIEW_LIMIT - VIEW_HEADROOM views (40).


def view_gc_plan(live_views, profile, *, active=frozenset(), limit=VIEW_LIMIT, headroom=VIEW_HEADROOM, creates=0,
                 kinds=ROLES):
    """Pure pre-flight View-GC for one Project: which plugin-owned views to retire to stay below the view limit.

    live_views are the Project's views (number, name, optional id). active holds view numbers an open plan's
    handoff uses. creates is how many views the caller is about to add. Retires only as many as needed to reach
    limit - headroom, oldest first, per-goal copies before other legacy views. Never returns foreign views, views
    in the profile (or renamed from it), or active views, so it may return fewer than needed.
    """
    target = limit - headroom
    needed = len(live_views) + creates - target
    if needed <= 0:
        return []
    ranked = []
    for view in live_views:
        origins = {project_schema.view_origin(kind, view["name"], profile)[0] for kind in kinds}
        if view["number"] in active or not origins <= {"copy", "legacy"}:
            continue
        ranked.append((0 if "copy" in origins else 1, view["number"], view))
    return [{"view": v["number"], "view_id": v.get("id"), "name": v["name"],
             "reason": "Obsolete per-goal copy." if rank == 0 else "Obsolete legacy view."}
            for rank, _, v in sorted(ranked, key=lambda r: r[:2])[:needed]]


def active_handoff_views(repo):
    """(project, view) pairs that open plans in this repository record as their boards."""
    from ..orchestration.planning import dispatched_waves  # planning imports this module.

    pairs = set()
    for state in dispatched_waves(repo)[1]:
        if state.get("phase") == "ready" and any(row["state"] != "accepted" for row in state["tasks"].values()):
            pairs |= {(b["project"], b["view"]) for b in state.get("boards", []) if "view" in b}
    return pairs


def profile_board(repo, roles, profile="standard", *, apply=False, retire=False, active=None):
    """Show or apply the board profile on the named Projects. A dry run writes nothing.

    With apply it creates and updates views. With retire as well it deletes the plugin views listed as retire.
    """
    if retire and not apply:
        raise ValueError("--retire deletes views, so it needs --apply.")
    if profile not in project_schema.PROFILES:
        raise ValueError("Unknown board profile. Use one of: " + ", ".join(project_schema.PROFILES))
    for spec in profile_specs(roles, profile):
        schema_errors(project_schema.validate_view(spec, spec["role"]))
    client = repo.personal_projects()
    args = lambda number: {"owner": repo.owner, "owner_type": "user", "project_number": number}
    projects = sorted(set(roles.values()))
    live = {n: list(client.rows("list_project_views", "views", **args(n))) for n in projects}
    active = active_handoff_views(repo) if active is None else set(active)
    actions = plan_profile(roles, live, profile, active)
    url = lambda number, view: f"https://github.com/users/{repo.owner}/projects/{number}/views/{view}"
    receipts = []
    if apply and retire:
        for item in actions:
            if item["action"] == "retire":
                client.write("delete_project_view", view_id=item["view_id"], **args(item["project"]))
                item["done"] = True
    # Pre-flight View-GC: stay below the view limit before anything is created. Views the plan reuses stay.
    protected = {(a["project"], a["view"]) for a in actions if a["action"] != "retire" and a.get("view")} | set(active)
    gone = {(a["project"], a["view"]) for a in actions if a["action"] == "retire" and a.get("done")}
    gc = []
    for number in projects:
        kinds = tuple(r for r in ROLES if roles.get(r) == number)
        kept = [v for v in live[number] if (number, v["number"]) not in gone]
        creates = sum(1 for a in actions if a["project"] == number and a["action"] == "create")
        for hit in view_gc_plan(kept, profile, active={v for p, v in protected if p == number}, creates=creates, kinds=kinds):
            gc.append({"project": number, **hit})
    if apply:
        for hit in gc:
            client.write("delete_project_view", view_id=hit["view_id"], **args(hit["project"]))
            for item in actions:
                if item["action"] == "retire" and (item["project"], item["view"]) == (hit["project"], hit["view"]):
                    item["done"] = True
    for item in actions:
        number = item["project"]
        if apply and item["action"] == "create":
            settings = {"filter": item["filter"]} if item["filter"] else {}
            fields = {"visible_field_names": item["fields"]} if item["fields"] and item["layout"] != "roadmap" else {}
            created = client.write("create_project_view", name=item["name"], layout=item["layout"], **settings, **fields, **args(number))
            item.update(view=created["number"], done=True)
        elif apply and item["action"] == "update":
            fields = {"visible_field_names": item["fields"]} if item["fields"] and item["layout"] != "roadmap" else {}
            client.write("update_project_view", view_id=item["view_id"], name=item["name"], filter=item["filter"] or None,
                         **fields, **args(number))
            item["done"] = True
        if "id" in item and item.get("view") and item["action"] != "leave":
            receipts.append({"type": item["type"], "project": number, "view": item["view"], "name": item["name"],
                             "layout": item["layout"], "filter": item["filter"], "url": url(number, item["view"])})
    summary = {action: sum(1 for a in actions if a["action"] == action) for action in ("keep", "update", "create", "retire", "leave")}
    return {"profile": profile, "projects": {n: [r for r in ROLES if roles.get(r) == n] for n in projects},
            "mode": "retire" if retire else "apply" if apply else "dry-run", "summary": summary,
            "views": [{k: v for k, v in a.items() if k not in ("view_id", "fields", "type")} for a in actions],
            "receipts": receipts, "gc": [{k: v for k, v in h.items() if k != "view_id"} for h in gc]}
