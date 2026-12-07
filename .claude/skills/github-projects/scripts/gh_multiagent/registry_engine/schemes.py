"""Ordered planning approaches for the consolidate-and-plan command."""
import json
import re
from pathlib import Path, PurePosixPath
from typing import NamedTuple

from ..orchestration.closeout import checkpoint, planning_check
from ..integrations.project_views import view_recipe
from ..runtime.routing import MODEL_LIMITS, SIZES, profile
from ..runtime.tiers import qualified_models, route, tier_catalog


class Scheme(NamedTuple):
    step: str
    boards: tuple[str, ...]


SCHEMES = {
    "top-down": Scheme("Define the goal, success criteria, interfaces and workstreams. Break them into milestones and issue-sized acceptance criteria.", ("decisions", "implementation")),
    "bottom-up": Scheme("Inspect the code and tests, identify the smallest verifiable changes and order their integration by dependencies.", ("implementation", "integration")),
    "research": Scheme("Frame the decision, gather primary evidence and compare alternatives before scheduling dependent implementation.", ("research", "decisions")),
    "architecture": Scheme("Map the system context, record an architectural decision and trace a representative flow through a component diagram.", ("architecture", "decisions")),
    "contract-first": Scheme("Agree on compatible fixtures before building the provider and consumer in parallel.", ("decisions", "implementation", "integration")),
    "risk-first": Scheme("Resolve the highest uncertainty with comparable evidence before committing to an implementation.", ("research", "decisions")),
    "rolling-release": Scheme("Ship small verified increments and plan again from each release receipt.", ("implementation", "release-roadmap")),
    "paired-delivery": Scheme("Deliver one scoped change and hand it to an independent reviewer.", ("implementation", "peer-review")),
    "parallel-delivery": Scheme("Give workers disjoint paths and place integration behind their accepted changes.", ("implementation", "integration")),
    "research-comparison": Scheme("Collect independent reports with a shared evaluation rule and a dependent synthesis.", ("research", "decisions")),
    "sprint-planning": Scheme("Set a time-boxed milestone, select a capacity-sized slice and compare accepted work against the sprint goal before carrying work forward.", ("sprint-scope", "implementation", "retrospective")),
    "kanban-flow": Scheme("Replenish a pull queue, limit concurrent work, resolve blockers and send completed changes to independent review.", ("ready", "blocked", "peer-review")),
    "product-discovery": Scheme("Gather evidence about a user problem, test competing explanations and select a measurable product outcome.", ("discovery", "decisions")),
    "bug-triage": Scheme("Classify user impact, reproduce a product defect, fix it and verify the original failure.", ("defects", "verification")),
    "test-driven": Scheme("Specify observable behavior with a failing check, implement it and exercise the contract through its public entry point.", ("verification", "implementation")),
    "incremental-migration": Scheme("Inventory compatibility constraints, migrate a reversible slice and validate cutover and rollback.", ("migration", "verification", "release-roadmap")),
    "performance-tuning": Scheme("Establish a repeatable baseline, change one bottleneck and measure improvement against the same workload.", ("benchmarks", "implementation", "verification")),
    "tiered-routing": Scheme("Assign reasoning tiers, then split architecture, implementation and formal verification by evidence.", ("ready", "implementation", "peer-review", "human-gates")),
    "release-readiness": Scheme("Collect release evidence, address blockers and record a release decision before verifying the published artifact.", ("readiness", "human-gates", "release-roadmap")),
    "preflight-sweep": Scheme("Broadcast group intent with a 20m TTL, rebase or update unclaimed behind/conflicting PRs onto main, pass checks and queue squash auto-merge before forking work.", ("preflight-sweep", "peer-review")),
    "multi-group-swarm": Scheme("Clear preflight conflicts first, decouple blocked dependencies with mock-stub seams, fan out disjoint worktree cones across agent groups and merge through Quorum.", ("preflight-sweep", "decisions", "implementation", "peer-review")),
    "board-development": Scheme("Evolve Master Board fields, saved views, board relationships and repository rulesets with contract tests and idempotent settings checks.", ("architecture", "verification")),
    "ponytail-simplify": Scheme("Trace callers, exports and tests, apply the lowest Ponytail rung (R0-yagni through R6-minimum-viable) to cut bloat with negative LOC delta and harvest shortcut markers.", ("ponytail-cuts", "implementation", "peer-review")),
    "work-stealing-harvest": Scheme("Skip live peer leases without waiting, steal expired idle leases, author decoupled mock stubs or red specs, and harvest shortcut debt.", ("preflight-sweep", "ponytail-cuts", "implementation")),
    "prr-plan": Scheme("Verify Risk_Class blast radius and rollback commands, enforce Ponytail 4-clause findings and completion footers, and pass adversarial checks into Quorum verdict sign-off.", ("peer-review", "ponytail-cuts", "quorum-escalations")),
    "full-auto-swarm": Scheme("Run Step-0 intent broadcast and conflict sweep, triage via Ponytail Rung 0..2, slice DAG and mock stubs, lock red specs, execute disjoint cones and auto-merge via Quorum.", ("preflight-sweep", "decisions", "verification", "implementation", "peer-review", "release-roadmap")),
    "gui3-paired-atlas": Scheme("Run GUI3's four slots as a wave DAG: Workbench and Engineering/GOV-COV-001 in parallel, different-vendor Chromium/Firefox visual QA, then offline freeze and paired-root sync.", ("implementation", "verification", "integration")),
    "gov-cov-001-gate": Scheme("Write convention-coverage checks, pass them on the real tree and fail them on a deliberate fault before recording the verdict.", ("verification", "implementation", "peer-review")),
    "cross-host-quad-swarm": Scheme("Dispatch four parallel wave-1 leaves, one per host, with disjoint write cones and a cross-vendor review ring before integration.", ("preflight-sweep", "implementation", "peer-review", "integration")),
}
DEFAULT_SCHEMES = ("top-down", "bottom-up")


def template_directory():
    # Wheels install the manifests beside this module. Plugin hosts keep the checkout layout.
    package = Path(__file__).resolve().parents[1]
    installed = package / "scheme_templates"
    if installed.is_dir():
        return installed
    from .._paths import plugin_root
    root = plugin_root() or package.parents[1]
    return root / "registry/strategies/schemes"


def suggested_boards(names):
    ordered = ["delivery"]
    for name in names:
        ordered.extend(SCHEMES[name].boards)
    return list(dict.fromkeys(ordered))


def catalog():
    return [{"id": name, "approach": scheme.step, "board_types": suggested_boards([name])}
            for name, scheme in SCHEMES.items()]


def parse_request(text, options=()):
    text = text.strip()
    specified = list(options)
    if text.startswith("["):
        match = re.match(r"^\[\s*(?:schemes?\s*:\s*)?([^\]]*)\]\s*", text, re.I)
        if not match:
            raise ValueError("Close the planning scheme list with ].")
        specified.append(match[1])
        text = text[match.end():]
    goal = re.sub(r"^goal\s*:\s*", "", text.strip(), count=1, flags=re.I).strip()
    if not goal and text.strip():
        raise ValueError("Supply an outcome, for example /cp [research, top-down] Goal: choose a storage provider.")
    ordered = []
    for item in specified:
        for word in item.split(","):
            name = re.sub(r"[\s_]+", "-", word.strip().lower())
            if name not in SCHEMES:
                raise ValueError(f"Unknown planning scheme {word.strip()!r}. Choose from " + ", ".join(SCHEMES) + ".")
            if name not in ordered:
                ordered.append(name)
    return goal or None, ordered or list(DEFAULT_SCHEMES)


def parse_model_pool(options=()):
    """Resolve an ordered pool of known variants without selecting an executor."""
    models = []
    for option in options:
        for value in option.split(","):
            label = value.strip()
            model = profile(label)["model"]
            if model is None and label.casefold() == "sol":
                model = "gpt-6.2-sol"  # Keep the original planning shorthand.
            if model is None and label.isalpha():
                matches = [name for name in MODEL_LIMITS if name.rsplit("-", 1)[-1] == label.lower()]
                if len(matches) == 1:
                    model = matches[0]
            if model is None:
                raise ValueError("Unknown planning model. Choose from " + ", ".join(MODEL_LIMITS) + ".")
            if model not in models:
                models.append(model)
    return models


def _size_fit(models):
    order = {size: index for index, size in enumerate(SIZES)}
    return {
        "pool": [{"model": model, "capacity": MODEL_LIMITS[model]} for model in models],
        "fits_by_complexity": {
            size: [model for model in models if order[MODEL_LIMITS[model]] >= order[size]]
            for size in SIZES
        },
    }


def model_coverage(tasks, models):
    """Preview model capacity only. Tools and ownership are worker checks."""
    report = _size_fit(models)
    fits_by_task, unestimated, settings = {}, [], {}
    for task in tasks:
        if task.get("execution") == "manual":
            continue
        size = task.get("complexity")
        if size not in report["fits_by_complexity"]:
            unestimated.append(task["key"])
            continue
        tier = task.get("tier")
        candidates = qualified_models(report["fits_by_complexity"][size], tier)
        fits_by_task[task["key"]] = candidates
        if tier:
            settings[task["key"]] = {model: route(model, tier) for model in candidates}
    return {**report, "fits_by_task": fits_by_task, **({"route_settings": settings} if settings else {}),
            "uncovered_tasks": [key for key, candidates in fits_by_task.items() if not candidates],
            "unestimated_tasks": unestimated}


def _plan_template_models(examples, models):
    report = _size_fit(models)
    uncovered, unestimated = [], []
    fits = report["fits_by_complexity"]
    for scheme, tasks in examples.items():
        for task in tasks:
            if task.get("execution") == "manual":
                continue
            size = task.get("complexity")
            ref = {"scheme": scheme, "task": task["key"]}
            if size not in fits:
                unestimated.append(ref)
                continue
            candidates = qualified_models(fits[size], task.get("tier"))
            if candidates:
                task["recommended_models"] = candidates
            else:
                # Preserve the template's qualified handoff for the published manifest.
                uncovered.append({**ref, "complexity": size})
    return {**report, "uncovered_templates": uncovered, "unestimated_templates": unestimated}


def worker_frontier(plan):
    """Describe which tasks can start at dispatch, keeping human and external gates explicit."""
    tasks = plan["tasks"]
    ready = [t for t in tasks if t.get("execution") != "manual" and not t.get("depends_on") and not t.get("depends_on_issues")]
    overlaps = []
    for index, left in enumerate(ready):
        for right in ready[index + 1:]:
            shared = set()
            for a in map(PurePosixPath, left["paths"]):
                for b in map(PurePosixPath, right["paths"]):
                    if a == b or a in b.parents:
                        shared.add(str(a))
                    elif b in a.parents:
                        shared.add(str(b))
            if shared:
                overlaps.append({"tasks": [left["key"], right["key"]], "paths": sorted(shared)})
    return {"ready": [t["key"] for t in ready], "shared_paths": overlaps,
            "manual": [t["key"] for t in tasks if t.get("execution") == "manual"],
            "dependencies": {t["key"]: {"tasks": t.get("depends_on", []), "issues": t.get("depends_on_issues", [])}
                             for t in tasks if t.get("depends_on") or t.get("depends_on_issues")}}


def planning_brief(inventory, goal, schemes, *, solo=False, delivery=None, worker_scope="project", models=(),
                   roles=None, profile="standard"):
    board_types = suggested_boards(schemes)
    release = bool(delivery and delivery.get("release_tag"))
    if delivery:
        flow_views = ["ready", "blocked", "peer-review", "human-gates"]
        if release:
            flow_views.extend(["readiness", "release-roadmap"])
        board_types = list(dict.fromkeys(board_types + flow_views))
    examples = {}
    directory = template_directory()
    template_names = list(schemes)
    if tuple(schemes) == DEFAULT_SCHEMES:
        template_names.append("tiered-routing")
    if release and "release-readiness" not in schemes:
        template_names.append("release-readiness")
    for name in template_names:
        path = directory / (name + ".json")
        if path.is_file():
            examples[name] = json.loads(path.read_text(encoding="utf-8"))["tasks"]
    if release:
        readiness = examples["release-readiness"]
        candidate = next(task for task in readiness if task["key"] == "candidate")
        candidate["stage"] = "release"
        if "release-readiness" not in schemes:
            examples["release-readiness"] = [candidate]
    brief = {"action": "plan", "scope": "supplied-goal" if goal else "existing-goals", "goal": goal,
             "planning_schemes": schemes, "steps": [SCHEMES[s].step for s in schemes], "inventory": inventory,
             "board_types": board_types, "board_plan": [view_recipe(key) for key in board_types], "task_templates": examples,
             "handoff": "Adapt the tasks and board_types to the goal. Publish and dispatch the checked plan, then return prompt --short --portable."}
    if roles:
        # Named Projects use the shared goal-agnostic views of a board profile instead of per-goal board types.
        from ..integrations.project_views import profile_specs, role_projects
        brief.pop("board_types")
        brief.update(project_roles=roles, board_profile=profile, projects=role_projects(roles),
                     board_plan=[{k: v[k] for k in ("id", "role", "project", "name", "layout", "filter")}
                                 for v in profile_specs(roles, profile)],
                     handoff="Adapt the tasks to the goal. Copy project_roles, board_profile and projects into the manifest "
                             "without board_types. Dispatch reuses the profile's views. Return prompt --short --portable.")
    opening = planning_check(inventory)
    brief["workflow"] = ["/cr", "/cp", "/ep", "/cr"]
    brief["tiers"] = tier_catalog()
    brief["opening_check"] = opening
    brief["closeout"] = checkpoint([], opening["issues"], opening["pull_requests"])
    brief["worker_scope"] = worker_scope
    if delivery:
        brief["delivery"] = delivery
    brief["worker_coordination"] = [
        "Set tier L1–L5 on every new task independently of S/M/L/XL. Select the least capable eligible model from the available pool.",
        "Use an L3 design issue to settle a shared interface, then give its scoped L2 changes distinct paths and acceptance checks.",
        "For L5, pin human_lead, require lean4 and name the proof evidence. The named person approves the submitted head and merges.",
        "Publish independently verifiable tasks with distinct owned paths as simultaneous starting issues.",
        "Use depends_on only for a required result. Assign human actions to their owners and block only the tasks that need them.",
        "Check the ready issues and shared paths in the plan preview. Give every session the same pinned /ep handoff.",
        ("Follow native prerequisites across the Project's saved views and repositories before waiting." if worker_scope == "project"
         else "Keep workers in the selected saved view and report prerequisite links that lead outside it."),
        "Record requested merge and release authority in the published plan. A peer merges the reviewed head after checks.",
        "Use the opening /cr inventory to assign each outstanding issue and PR. Copy closeout into the plan and "
        "set its depends_on to the terminal task keys shown by plan FILE. For a release, include a readiness task "
        "depending on the required delivery work. Run a fresh /cr after acceptance to check and publish the tested revision."
    ]
    if models:
        brief["model_plan"] = _plan_template_models(examples, models)
        brief["worker_coordination"].append(
            "Check planned sizes against the named model pool. Split uncovered work into verifiable tasks or record the coverage gap. "
            "Do not change estimates merely to fit a model. Recommendations do not restrict the actual worker."
        )
    if solo:
        brief["handoff"] = ("Use /cp to publish or reuse the GitHub plan. Run its generated /ep handoff "
                            "in this session with the scope recorded in the pinned manifest. Finish with a fresh /cr.")
    if goal is None:
        known = sorted({w["goal"]["id"] for w in inventory["waves"] if w.get("goal")})
        brief["existing_goal_ids"] = known
        if not known:
            brief.update(action="needs-goal", handoff="Supply the first outcome before creating planning resources.")
    return brief


def validate_schemes(plan):
    if "planning_schemes" not in plan:
        return
    names = plan["planning_schemes"]
    if plan.get("schema_version") != 2 or not isinstance(names, list) or not names or any(not isinstance(n, str) or n not in SCHEMES for n in names) or len(set(names)) != len(names):
        raise ValueError("planning_schemes must be an ordered list of distinct supported schemes in a v2 manifest.")
