"""Version 1 of everything github-multiagent adds to GitHub, and the checks that keep it consistent.

One declaration covers the Project kinds and their standard view sets, the Project fields and option order,
the label families with colours and descriptions, the issue types, the milestone and marker rules, and the
names of the variables and credentials the CLI reads. Validators return structured errors instead of
raising, so a planner can show every problem at once. check() compares a live repository and its Projects
with the declaration and marks what only the owner can change as manual. Everything here is offline except
check(), which only reads.
"""
import re
import shlex

from ..registry_engine import strategy_catalog
from ..runtime.routing import SIZES, STAGES
from ..runtime.tiers import TIERS

SCHEMA_VERSION = 1
NAME = "github-projects"

# Project kinds. A repository's plans use one delivery Project and may add a planning Project.
PROJECT_KINDS = {
    "delivery": "Every task issue and work PR. Workers start here: the /ep handoff names its Delivery board.",
    "planning": "Plan parent issues and design, research, replan and manual tasks. Analysis, decisions and roadmaps.",
}

STATUS_OPTIONS = ("Backlog", "Todo", "In Progress", "In review", "Done")
ISSUE_TYPES = {
    "Epic": "Plan parent issue that contains a plan's task issues as sub-issues.",
    "Task": "Task issue dispatched from a plan.",
    "Bug": "Defect found during delivery or review.",
    "Probe": "Time-boxed research or spike whose result is evidence or a decision.",
}

# Fields. owner_only: the hosted Projects tools cannot create the field or its options, so the owner adds them
# in the Project settings and check() reports them as manual. fallback: what the plugin uses until then.
FIELDS = (
    {"name": "Status", "type": "single_select", "options": STATUS_OPTIONS, "kinds": ("delivery", "planning"),
     "owner_only": True, "required_options": ("Todo", "In Progress", "Done"),
     "fallback": "Todo, In Progress and Done with the agent-review and agent-blocked labels"},
    {"name": "Tier", "type": "single_select", "options": tuple(TIERS), "kinds": ("delivery", "planning"),
     "owner_only": True, "fallback": "tier-l1 to tier-l5 labels"},
    {"name": "Size", "type": "single_select", "options": SIZES, "kinds": ("delivery", "planning"),
     "owner_only": True, "fallback": "complexity-s to complexity-xl labels"},
    {"name": "Stage", "type": "single_select", "options": tuple(sorted(STAGES)), "kinds": ("delivery", "planning"),
     "owner_only": True, "fallback": "stage- labels"},
    {"name": "Sprint", "type": "iteration", "options": (), "kinds": ("delivery",), "owner_only": False,
     "fallback": "milestones"},
    {"name": "Start date", "type": "date", "options": (), "kinds": ("planning",), "owner_only": True,
     "fallback": "milestone due dates as roadmap markers"},
    {"name": "Target date", "type": "date", "options": (), "kinds": ("planning",), "owner_only": True,
     "fallback": "milestone due dates as roadmap markers"},
)

# Owner-only settings that no API used by the plugin can read or change.
OWNER_ONLY = (
    "Project built-in workflows: Item closed and Pull request merged set Status to Done, and Auto-add sub-issues to project.",
    "Account issue types Epic, Task, Bug and Probe, where the account offers issue types.",
    "Goal roadmap on the planning Project: choose Start date and Target date as its dates and show milestone markers.",
    "Group-by, sort and column choices of each view. The plugin never overwrites them.",
)

# Labels come from schemas/sota-taxonomy-and-strategies.json, the single source of truth shared with contract.py.
# "values" limits the suffix; None means the family's pattern decides (goal-, group-).
TAXONOMY = strategy_catalog.default_taxonomy()
LABEL_FAMILIES = {
    prefix.rstrip("-"): {"colour": spec.get("color"), "values": tuple(spec["values"]) if "values" in spec else None,
                         "description": spec["description_template"]}
    for prefix, spec in TAXONOMY["tag_families"].items()
}
TIER_COLOURS = dict(TAXONOMY["tag_families"]["tier-"]["colors"])
FIXED_LABELS = {name: (meta["color"], meta["description"]) for name, meta in TAXONOMY["core_labels"].items() if meta["provisioned"]}

# Labels a view filter may name although the plugin does not create them (the contract owns needs-human).
EXTENSION_LABELS = {name: (meta["color"], meta["description"]) for name, meta in TAXONOMY["core_labels"].items()
                    if not meta["provisioned"]}

# View filters may use only these qualifiers. A leading "-" negates label filters.
QUALIFIERS = {
    "is": {"issue", "pr", "open", "closed", "draft"},
    "no": {"parent-issue", "assignee", "label", "milestone"},
    "label": None,  # Checked against the label families.
    "status": set(STATUS_OPTIONS),
    "milestone": None,
    "repo": None,
}

# The standard profile from docs/project-structure.md. "replaces" lists earlier names a view can be reused from.
VIEW_FIELDS_HIERARCHY = ("Title", "Parent issue", "Sub-issues progress", "Status", "Milestone", "Labels")
PROFILES = {"standard": {
    "delivery": (
        {"id": "D1", "name": "Delivery board", "layout": "board", "filter": ""},
        {"id": "D2", "name": "Ready to pull", "layout": "board", "replaces": ("Ready to claim",),
         "filter": "is:issue is:open status:Todo label:agent-task -label:agent-blocked -label:agent-manual"},
        {"id": "D3", "name": "Waiting on dependencies", "layout": "board", "filter": "is:issue is:open label:agent-blocked"},
        {"id": "D4", "name": "Peer review", "layout": "board", "filter": "is:issue is:open label:agent-review"},
        {"id": "D5", "name": "Pull request reviews", "layout": "table", "filter": "is:pr"},
        {"id": "D6", "name": "Human decisions", "layout": "table", "replaces": ("Manual handoffs",),
         "filter": "is:issue is:open label:agent-manual,human-setup"},
        {"id": "D7", "name": "Plan hierarchy", "layout": "table", "filter": "is:issue label:agent-plan,agent-task",
         "fields": VIEW_FIELDS_HIERARCHY},
        {"id": "D8", "name": "Orphan triage", "layout": "table", "filter": "is:issue is:open no:parent-issue -label:agent-plan",
         "fields": ("Title", "Status", "Labels", "Milestone", "Repository")},
        {"id": "D9", "name": "Agent assignments", "layout": "table", "filter": "is:issue label:agent-task"},
        {"id": "D10", "name": "Milestones", "layout": "table", "filter": ""},
        {"id": "D11", "name": "Release readiness", "layout": "board", "filter": "is:issue label:type-readiness,stage-release"},
    ),
    "planning": (
        {"id": "P1", "name": "Goals and plans", "layout": "table", "replaces": ("Goal and design",),
         "filter": "is:issue label:agent-plan", "fields": ("Title", "Sub-issues progress", "Milestone", "Status", "Labels")},
        {"id": "P2", "name": "Design decisions", "layout": "board", "filter": "label:stage-design"},
        {"id": "P3", "name": "Research evidence", "layout": "table", "filter": "is:issue label:stage-research"},
        {"id": "P4", "name": "Goal roadmap", "layout": "roadmap", "filter": "is:issue label:agent-plan"},
        {"id": "P5", "name": "Next-wave planning", "layout": "board", "filter": "label:stage-replan"},
        {"id": "P6", "name": "Complexity and models", "layout": "table", "filter": "is:issue is:open label:agent-task"},
    ),
},
    # Four reusable, goal-agnostic views from the taxonomy's lean_extendable_board_profile. V1 takes over /views/1 in
    # place, so the Project's default URL opens the active milestone. No per-goal copies: 46 of GitHub's 50 view
    # slots stay free. Names carry no "/" after " · ", so PER_GOAL never mistakes them for per-goal copies.
    "lean-extendable": {kind: tuple(
        {"id": v["id"], "name": v["name"], "layout": v["layout"], "filter": v["filter"], "replaces": tuple(v["replaces"]),
         **({"fields": tuple(v["fields"])} if "fields" in v and v["layout"] != "roadmap" else {})}
        for v in TAXONOMY["lean_extendable_board_profile"]["views"] if v["kind"] == kind) for kind in ("delivery", "planning")},
}
LAYOUTS = ("board", "table", "roadmap")
PER_GOAL = re.compile(r"(.+) · [\w.-]+/[\w.-]+")  # Views earlier dispatches copied per goal: "NAME · repo/goal".

# Planning-Project membership: the plan parent issue and these stages or manual tasks. Delivery takes every task.
PLANNING_STAGES = ("design", "research", "replan")

MILESTONE = {
    "title": "The manifest's milestone, one line of 1 to 255 characters. A release plan includes its tag, e.g. 'Typed planning graph v0.5.0'.",
    "description": "Starts with 'Published plan: ' and the commit-pinned manifest URL.",
    "due_on": "Optional: the manifest's target_date (YYYY-MM-DD). It adds a marker to the Goal roadmap.",
}
MARKERS = {
    "task": "<!-- github-multiagent {plan}/{key} -->",
    "parent": "<!-- github-multiagent-plan {plan} -->",
}

# Names only. Values belong in the provider settings or the environment, never in the repository.
VARIABLES = {
    "credentials": {
        "GITHUB_CLASSIC_TOKEN": "GitHub token for the Projects tools when the GitHub CLI is not signed in.",
        "GEMINI_API_KEY": "Source chat with the gemini profile.",
        "LITELLM_API_KEY": "Source chat through a LiteLLM gateway.",
        "ZILLIZ_TOKEN": "Hosted vector store for source chat.",
    },
    "settings": {
        "GH_MULTIAGENT_GIT_CACHE": "Directory of the git cache used for queue writes and base-update proofs.",
        "XDG_CACHE_HOME": "Parent of the default git cache.",
        "LITELLM_BASE_URL": "LiteLLM gateway URL.",
        "LITELLM_SEND_DIMENSIONS": "Send embedding dimensions to the gateway (true or false).",
        "ZILLIZ_URI": "Hosted vector store endpoint.",
        "EMBED_PROVIDER": "Embedding provider override.",
        "EMBED_MODEL": "Embedding model override.",
        "EMBED_DIM": "Embedding dimension override.",
        "VECTOR_STORE": "Vector store override.",
        "CHAT_PROVIDER": "Chat provider override.",
        "CHAT_MODEL": "Chat model override.",
    },
}

HEX = re.compile(r"[0-9A-Fa-f]{6}")
DATE = re.compile(r"\d{4}-\d{2}-\d{2}")
TAG = re.compile(r"v\d+\.\d+\.\d+(?:[-+][\w.-]+)?")


def describe():
    """The whole schema as JSON-ready data for `gh-multiagent schema --show`."""
    return {
        "schema": NAME, "schema_version": SCHEMA_VERSION, "project_kinds": PROJECT_KINDS,
        "fields": [dict(f, options=list(f["options"]), kinds=list(f["kinds"]),
                        **({"required_options": list(f["required_options"])} if "required_options" in f else {}))
                   for f in FIELDS],
        "owner_only": list(OWNER_ONLY), "issue_types": ISSUE_TYPES,
        "labels": {"fixed": {name: {"colour": c, "description": d} for name, (c, d) in FIXED_LABELS.items()},
                   "families": {f"{name}-": {"colour": spec["colour"] or TIER_COLOURS,
                                             "values": list(spec["values"]) if spec["values"] else "any slug",
                                             "description": spec["description"]} for name, spec in LABEL_FAMILIES.items()}},
        "filter_qualifiers": {q: sorted(v) if v else "checked value" for q, v in QUALIFIERS.items()},
        "profiles": {name: {kind: [dict(v, **{k: list(v[k]) for k in ("replaces", "fields") if k in v}) for v in views]
                            for kind, views in kinds.items()} for name, kinds in PROFILES.items()},
        "planning_membership": {"parent_issue": True, "stages": list(PLANNING_STAGES), "manual_tasks": True},
        "milestone": MILESTONE, "markers": MARKERS, "variables": VARIABLES,
    }


def error(element, name, field, message, severity="error"):
    return {"element": element, "name": name, "field": field, "severity": severity, "error": message}


def label_spec(name):
    """Return (colour, description) for a label the plugin may create, or None for an unknown label."""
    try:
        return strategy_catalog.validate_schema_tag(name, TAXONOMY)
    except ValueError:
        return None


def validate_label(name, colour=None, description=None):
    if not isinstance(name, str) or label_spec(name) is None:
        families = ", ".join(f"{f}-" for f in LABEL_FAMILIES)
        return [error("label", name, "name", f"Not a plugin label. Use {', '.join(FIXED_LABELS)} or a family: {families}.")]
    wanted, text = label_spec(name)
    problems = []
    if colour is not None and (not HEX.fullmatch(colour) or colour.upper() != wanted.upper()):
        problems.append(error("label", name, "colour", f"Use colour {wanted}, not {colour}."))
    if description is not None and description != text:
        problems.append(error("label", name, "description", f"Use the description {text!r}.", "warning"))
    return problems


def filter_terms(text):
    try:
        return shlex.split(text or "")
    except ValueError as problem:
        raise ValueError(f"Unbalanced quotes in filter {text!r}: {problem}") from None


def validate_filter(text, name=None):
    try:
        terms = filter_terms(text)
    except ValueError as problem:
        return [error("view", name, "filter", str(problem))]
    problems = []
    for term in terms:
        negated = term.startswith("-")
        qualifier, colon, value = term.lstrip("-").partition(":")
        if not colon or qualifier not in QUALIFIERS or not value:
            problems.append(error("view", name, "filter", f"{term!r} uses an unsupported qualifier. Use: "
                                  + ", ".join(f"{q}:" for q in QUALIFIERS) + "."))
            continue
        if negated and qualifier not in ("label", "status"):
            problems.append(error("view", name, "filter", f"{term!r}: only label and status filters can be negated."))
        allowed = QUALIFIERS[qualifier]
        values = value.split(",")
        if qualifier == "label":
            problems += [error("view", name, "filter", f"{term!r} names {v!r}, which is not a plugin label.")
                         for v in values if label_spec(v) is None]
        elif qualifier == "repo":
            if not all(re.fullmatch(r"[\w.-]+/[\w.-]+", v) for v in values):  # GitHub accepts repo:A/B,C/D.
                problems.append(error("view", name, "filter", f"{term!r}: use repo:OWNER/REPO[,OWNER/REPO...]."))
        elif allowed is not None:
            problems += [error("view", name, "filter", f"{term!r}: {v!r} is not one of {', '.join(sorted(allowed))}.")
                         for v in values if v not in allowed]
    return problems


def validate_view(view, kind=None):
    """A planned view needs a name, a known layout and a filter that uses only schema qualifiers and labels."""
    name = view.get("name")
    problems = []
    if not isinstance(name, str) or not name.strip() or len(name) > 255 or name != name.strip():
        problems.append(error("view", name, "name", "Use a one-line view name of 1 to 255 characters."))
    if view.get("layout") not in LAYOUTS:
        problems.append(error("view", name, "layout", f"Use one of {', '.join(LAYOUTS)}."))
    problems += validate_filter(view.get("filter") or "", name)
    known = {f["name"] for f in FIELDS} | {"Title", "Assignees", "Labels", "Linked pull requests", "Milestone",
                                           "Repository", "Reviewers", "Parent issue", "Sub-issues progress", "Type"}
    problems += [error("view", name, "fields", f"{field!r} is not a schema or built-in Project field.")
                 for field in view.get("fields", ()) if field not in known]
    if view.get("layout") == "roadmap" and view.get("fields"):
        problems.append(error("view", name, "fields", "A roadmap view takes no visible field list."))
    if kind is not None:
        if kind not in PROJECT_KINDS:
            problems.append(error("view", name, "kind", f"Use a Project kind: {', '.join(PROJECT_KINDS)}."))
        elif not any(name in (v["name"], *v.get("replaces", ())) for p in PROFILES.values() for v in p[kind]):
            problems.append(error("view", name, "name", f"Not a view of the standard {kind} profile. Use a goal-agnostic "
                                  "view from docs/project-schema.md instead of a per-goal copy.", "warning"))
    return problems


def option_name(option):
    """Project tools return options as names or as objects whose name may carry raw and html forms."""
    if isinstance(option, str):
        return option
    name = option.get("name")
    return name.get("raw") if isinstance(name, dict) else name


def validate_field(field, kind="delivery"):
    """Compare one live or planned field with the schema. Extra options are allowed. Missing ones are reported."""
    name = field.get("name")
    spec = next((f for f in FIELDS if f["name"] == name), None)
    if spec is None:
        return [error("field", name, "name", "Not a schema field. The plugin neither creates nor reads it.", "warning")]
    problems = []
    kind_of = field.get("data_type") or field.get("type")
    if kind_of and kind_of.lower() != spec["type"]:
        problems.append(error("field", name, "type", f"Use a {spec['type']} field, not {kind_of}."))
    options = [option_name(o) for o in field.get("options", ())]
    missing = [o for o in spec["options"] if o not in options]
    if missing:
        problems.append(error("field", name, "options", "Missing options: " + ", ".join(missing) + ".",
                              "error" if set(missing) & set(spec.get("required_options", ())) else "warning"))
    present = [o for o in spec["options"] if o in options]
    if present != [o for o in options if o in spec["options"]]:
        problems.append(error("field", name, "options", "Order the options " + ", ".join(spec["options"]) + ".", "warning"))
    if kind not in spec["kinds"]:
        problems.append(error("field", name, "kind", f"The schema uses {name} on the {' and '.join(spec['kinds'])} Project.",
                              "warning"))
    return problems


def validate_milestone(title, description=None, due_on=None, release_tag=None):
    problems = []
    if not isinstance(title, str) or not title.strip() or "\n" in title or len(title) > 255 or title != title.strip():
        problems.append(error("milestone", title, "title", "Use a one-line milestone title of 1 to 255 characters."))
    elif release_tag and release_tag not in title:
        problems.append(error("milestone", title, "title", f"Include the release tag {release_tag} in the title.", "warning"))
    if release_tag is not None and not TAG.fullmatch(release_tag):
        # Tag validity belongs to the delivery policy, which accepts any valid Git ref such as 2.0.0.
        problems.append(error("milestone", title, "release_tag", "A version tag such as v1.2.3 sorts and reads best.", "warning"))
    if description is not None and not description.startswith("Published plan: https://github.com/"):
        problems.append(error("milestone", title, "description", "Start the description with 'Published plan: ' and the "
                              "commit-pinned manifest URL.", "warning"))
    if due_on is not None and not DATE.fullmatch(str(due_on)[:10]):
        problems.append(error("milestone", title, "due_on", "Use the manifest target_date as YYYY-MM-DD."))
    return problems


def validate_project(title, kind, views=()):
    """A new Project: a one-line title, a schema kind and, if given, views that belong to its profile."""
    problems = []
    if not isinstance(title, str) or not title.strip() or "\n" in title or len(title) > 255:
        problems.append(error("project", title, "title", "Use a one-line Project title of 1 to 255 characters."))
    if kind not in PROJECT_KINDS:
        problems.append(error("project", title, "kind", f"Use a Project kind: {', '.join(PROJECT_KINDS)}."))
        return problems
    for view in views:
        problems += validate_view(view, kind)
    return problems


def profile_view(kind, name, profile="standard"):
    return next((v for v in PROFILES[profile][kind] if name in (v["name"], *v.get("replaces", ()))), None)


# Views earlier plugin versions created under fixed names, and the tier tables a dispatch adds when it cannot
# create the Tier field. They are the plugin's own, so the board command may retire them.
# The taxonomy lists every title the 17-view standard profile (D1..D11, P1..P6), the per-goal VIEW_TYPES boards and earlier
# releases used, so a lean board retires them instead of treating them as the owner's own ("foreign") views.
LEGACY_VIEWS = tuple(dict.fromkeys(("Owner setup", "Release roadmap", "Integration and merge", "Wave 2 work", "Wave 2 evidence",
                                    *TAXONOMY["lean_extendable_board_profile"]["retirable_legacy_plugin_views"])))
TIER_VIEWS = tuple(f"{tier} · {row[0]}" for tier, row in TIERS.items())


def plugin_titles():
    """Titles the plugin has given views: the profile names and every per-goal board type title."""
    from .project_views import VIEW_TYPES  # Imported here: project_views imports this module.
    return {v["name"] for kinds in PROFILES.values() for views in kinds.values() for v in views} | {v.title for v in VIEW_TYPES.values()}


def view_origin(kind, name, profile="standard"):
    """Classify a live view: profile (or a source it replaces), copy (per-goal), legacy, or foreign.

    Only plugin-made views may be reused or retired. A foreign view belongs to the owner and is left alone.
    """
    spec = profile_view(kind, name or "", profile)
    if spec is not None:
        return ("profile" if name == spec["name"] else "replaced"), spec
    copy = PER_GOAL.fullmatch(name or "")
    if copy and copy.group(1) in plugin_titles():
        return "copy", profile_view(kind, copy.group(1), profile)
    if (name in LEGACY_VIEWS or name in TIER_VIEWS or name in plugin_titles()
            or profile_view(_other(kind), name or "", profile) is not None
            or any(profile_view(k, name or "", p) for p in PROFILES for k in PROJECT_KINDS)):
        return "legacy", None  # Also any view of another profile: switching profiles retires the old set.
    return "foreign", None


def _other(kind):
    return next(k for k in PROJECT_KINDS if k != kind)


def check(repo, projects=None, *, client=None, profile="standard"):
    """Read the repository and its Projects and report drift from the schema. Never writes.

    projects maps a Project number to its kind. drift lists what the plugin can repair (labels, views,
    the Sprint iteration field). manual lists what only the owner can change. invalid lists live views
    whose filters break the schema rules.
    """
    report = {"schema": NAME, "schema_version": SCHEMA_VERSION, "repository": repo.name, "profile": profile,
              "drift": [], "manual": [], "invalid": []}
    labels = {label["name"]: label for label in repo.pages("/labels")}
    for name, (colour, description) in FIXED_LABELS.items():
        if name == "human-setup" and name not in labels:
            continue  # Created by the owner for solution setup tasks, not by dispatch.
        if name not in labels:
            report["drift"].append({"element": "label", "name": name, "state": "missing", "severity": "error", "colour": colour})
    for name, label in sorted(labels.items()):
        if label_spec(name) is None:
            continue  # Not a plugin label. Repositories keep their own labels.
        for problem in validate_label(name, label.get("color"), label.get("description") or ""):
            report["drift"].append({"element": "label", "name": name, "state": "different", "field": problem["field"],
                                    "severity": problem["severity"], "error": problem["error"]})
    if projects:
        client = client or repo.personal_projects()
        for number, kind in sorted(projects.items()):
            args = {"owner": repo.owner, "owner_type": "user", "project_number": number}
            fields = list(client.rows("list_project_fields", "fields", **args))
            views = list(client.rows("list_project_views", "views", **args))
            report.update({f"project_{number}": {"kind": kind, "fields": len(fields), "views": len(views)}})
            _check_fields(report, number, kind, fields)
            _check_views(report, number, kind, views, profile)
    report["manual"] += [{"element": "owner-only", "name": text, "state": "not checked"} for text in OWNER_ONLY]
    # Warnings (descriptions, option order, views to retire) are listed but do not make the check fail.
    report["clean"] = not report["invalid"] and not any(d.get("severity", "error") == "error" for d in report["drift"])
    return report


def _check_fields(report, number, kind, fields):
    by_name = {f["name"]: f for f in fields}
    for spec in FIELDS:
        if kind not in spec["kinds"]:
            continue
        target = report["manual"] if spec["owner_only"] else report["drift"]
        field = by_name.get(spec["name"])
        if field is None:
            target.append({"element": "field", "project": number, "name": spec["name"], "state": "missing",
                           "type": spec["type"], "options": list(spec["options"]), "until_then": spec["fallback"]})
            continue
        for problem in validate_field(field, kind):
            target.append({"element": "field", "project": number, "name": spec["name"], "state": "different",
                           "severity": problem["severity"], "error": problem["error"]})


def _check_views(report, number, kind, views, profile):
    seen = set()
    for view in views:
        origin, spec = view_origin(kind, view.get("name"), profile)
        if origin == "foreign":
            continue  # The owner's own view. The schema neither judges nor retires it.
        live = {"name": view.get("name"), "layout": view.get("layout"), "filter": view.get("filter") or ""}
        invalid = [p for p in validate_view(live) if p["severity"] == "error"]
        if invalid:
            report["invalid"].append({"element": "view", "project": number, "view": view.get("number"),
                                      "name": live["name"], "errors": [p["error"] for p in invalid]})
        if origin in ("copy", "legacy"):
            report["drift"].append({"element": "view", "project": number, "view": view.get("number"), "name": live["name"],
                                    "state": "extra", "severity": "warning",
                                    **({"copy_of": spec["id"]} if spec else {}),
                                    "error": "A plugin view outside the profile. Retire it with the board command."})
            continue
        seen.add(spec["id"])
        if (live["name"], live["layout"], live["filter"]) != (spec["name"], spec["layout"], spec["filter"]):
            report["drift"].append({"element": "view", "project": number, "view": view.get("number"), "name": live["name"],
                                    "state": "different", "severity": "error",
                                    "expected": {k: spec[k] for k in ("name", "layout", "filter")}})
    for spec in PROFILES[profile][kind]:
        if spec["id"] not in seen:
            copies = [d["view"] for d in report["drift"] if d.get("project") == number and d.get("copy_of") == spec["id"]]
            report["drift"].append({"element": "view", "project": number, "name": spec["name"], "state": "missing",
                                    "severity": "error", "expected": {k: spec[k] for k in ("id", "layout", "filter")},
                                    **({"reuse_candidates": copies} if copies else {})})


def superset_contract_summary(contract_doc=None):
    """Summarize the v2.4.0 superset contract while keeping SCHEMA_VERSION=1 declarations intact."""
    from ..core import contract

    doc = contract.CONTRACT if contract_doc is None else contract_doc
    consistency = contract.verify_schema_self_consistency(doc)
    master = doc.get("master_board_architecture") or {}
    ponytail = (doc.get("sota_foundations") or {}).get("ponytail_simplicity_ladder") or {}
    adapters = (doc.get("host_orchestration_adapters") or {}).get("hosts") or {}
    labels = doc.get("labels") or {}
    views = (doc.get("project_boards") or {}).get("views") or {}
    return {
        "schema": NAME,
        "schema_version": SCHEMA_VERSION,
        "contract_version": doc.get("contract_version"),
        "schema_revision": doc.get("schema_revision"),
        "max_projects": master.get("max_projects"),
        "master_fields": list((master.get("fields") or {}).keys()),
        "views_count": len(views),
        "static_labels_count": len(labels.get("static") or {}),
        "prefixed_label_families_count": len(labels.get("prefixed") or {}),
        "host_adapters": sorted(adapters.keys()),
        "ponytail_default_mode": ponytail.get("default_mode"),
        **consistency,
    }

