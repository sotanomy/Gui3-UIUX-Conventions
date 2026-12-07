"""Pinned plan dispatch, optimistic task ownership and recoverable Project mirroring."""
import base64
import copy
import json
import re
from datetime import date
from pathlib import PurePosixPath

from ..core import contract
from .closeout import plan_checkpoint
from ..core.dependencies import Dependencies, issue_ref
from ..core.formal import formal_change, human_lead, human_signoff, protected_change
from ..integrations.github import APIError
from ..core.hierarchy import close_duplicate, close_when_accepted, ensure_parent, link_tasks, place_parent
from ..integrations import project_schema
from ..integrations.project_views import (ensure_labels as _ensure_project_labels, provision_views, schema_errors, validate_board_types)
from ..integrations.publication import validate_delivery
from ..runtime.routing import KEY, SESSION, difficulties, project_numbers, selection, validate_metadata
from ..registry_engine.schemes import validate_schemes
from ..integrations.source import SHA
from ..runtime.tiers import TIERS

BRANCH = "multiagent-state"
STATUS = {"ready": "Todo", "blocked": "Todo", "manual": "Todo", "doing": "In Progress", "review": "In Progress", "accepted": "Done"}
if STATUS != contract.CONTRACT["project_boards"]["fields"]["Status"]["queue_state_map"]:
    raise ValueError("queue.STATUS drifted from github-feature-contract.json queue_state_map.")


def check_plan(plan):
    if not isinstance(plan, dict) or not isinstance(plan.get("id"), str) or not KEY.fullmatch(plan["id"]) or not isinstance(plan.get("tasks"), list):
        raise ValueError("Plan needs a lowercase id and a tasks array.")
    if not isinstance(plan.get("milestone"), str) or not plan["milestone"].strip() or not plan["tasks"]:
        raise ValueError("Plan needs a milestone title and at least one task.")
    tasks = {}
    for task in plan["tasks"]:
        if not isinstance(task, dict):
            raise ValueError("Each task must be an object.")
        key = task.get("key", "")
        if not isinstance(key, str) or not KEY.fullmatch(key) or key in tasks or not isinstance(task.get("title"), str) or not task["title"].strip():
            raise ValueError(f"Invalid or duplicate task key or missing title: {key!r}.")
        manual = plan.get("schema_version") == 2 and task.get("execution") == "manual"
        scope, deps = task.get("paths", []), task.get("depends_on", [])
        if not isinstance(scope, list) or (not scope and not manual) or any(not isinstance(p, str) or not p.strip() or PurePosixPath(p).is_absolute() or ".." in PurePosixPath(p).parts for p in scope):
            raise ValueError(f"Task {key} needs repository-relative paths.")
        if not isinstance(deps, list) or not all(isinstance(x, str) for x in deps) or len(deps) != len(set(deps)):
            raise ValueError(f"Invalid dependencies for {key}.")
        tasks[key] = deps
    done = set()
    while len(done) < len(tasks):
        layer = {k for k, deps in tasks.items() if k not in done and set(deps) <= done}
        if not layer:
            raise ValueError("Task dependencies contain a cycle or an unknown key.")
        done.update(layer)
    validate_metadata(plan)
    validate_schemes(plan)
    if "closeout" in plan:
        plan_checkpoint(plan)
    validate_board_types(plan)
    if "parent_issue" in plan and (plan.get("schema_version") != 2 or not isinstance(plan["parent_issue"], bool)):
        raise ValueError("parent_issue is a true or false option of a v2 plan.")
    if "target_date" in plan:
        try:
            if plan.get("schema_version") != 2 or date.fromisoformat(plan["target_date"]).isoformat() != plan["target_date"]:
                raise ValueError
        except (TypeError, ValueError):
            raise ValueError("target_date is an optional YYYY-MM-DD date of a v2 plan.") from None
    schema_errors(project_schema.validate_milestone(plan["milestone"], due_on=plan.get("target_date"),
                                                    release_tag=(plan.get("delivery") or {}).get("release_tag")))
    if "delivery" in plan or "worker_scope" in plan:
        if plan.get("schema_version") != 2:
            raise ValueError("Delivery policy and worker scope require an estimated v2 plan.")
        if "worker_scope" in plan and plan["worker_scope"] not in ("project", "view"):
            raise ValueError("Choose project or view for worker_scope.")
        if "delivery" in plan:
            validate_delivery(plan["delivery"])
    return plan


def path_for(plan_id):
    if not KEY.fullmatch(plan_id):
        raise ValueError("Invalid plan id.")
    return f"plans/{plan_id}.json"


def load(repo, plan_id):
    body, blob = repo.read_file(path_for(plan_id), BRANCH)
    state = json.loads(body)
    hydrate_tiers(repo, state)
    return state, blob


def hydrate_tiers(repo, state):
    # Old dispatchers accepted extra manifest keys without copying them into the queue.
    if state.get("schema_version") == 2 and state.get("phase") == "ready" and not state.get("tier_metadata"):
        if not hasattr(repo, "_pinned_tiers"):
            repo._pinned_tiers = {}
        pin = (state["manifest"], state["revision"])
        if pin not in repo._pinned_tiers:
            manifest = json.loads(repo.read_file(*pin)[0])
            repo._pinned_tiers[pin] = {t["key"]: {k: t[k] for k in ("tier", "human_lead") if k in t}
                                       for t in manifest["tasks"] if "tier" in t or "human_lead" in t}
        for key, metadata in repo._pinned_tiers[pin].items():
            state["tasks"][key].update(metadata)


def put_state_file(repo, path, value, old_sha, message):
    body = {"branch": BRANCH, "message": message,
            "content": base64.b64encode((json.dumps(value, indent=2) + "\n").encode()).decode()}
    if old_sha:
        body["sha"] = old_sha
    return repo.api("/contents/" + path, "PUT", body)["content"]["sha"]


def save(repo, state, old_sha, message):
    return put_state_file(repo, path_for(state["id"]), state, old_sha, message)


def provision_goal_views(repo, state, plan):
    # Concurrent waves can share a goal and native view names. Reserve their creation on the queue branch.
    goal = plan["goal"]["id"]
    path = f"views/{goal}.json"
    owner = {"plan": plan["id"], "session": state["planner"], "revision": state["revision"]}
    for _ in range(5):
        try:
            raw, blob = repo.read_file(path, BRANCH)
            active = json.loads(raw)["active"]
        except APIError as error:
            if error.status != 404:
                raise
            active, blob = None, None
        if active == owner:
            break
        if active:
            raise ValueError(f"Goal {goal} views are being prepared by plan {active['plan']} in session {active['session']}. "
                             "Resume that dispatch, then retry this wave.")
        try:
            blob = put_state_file(repo, path, {"active": owner}, blob, "Reserve Project views for " + plan["id"])
            break
        except APIError as race:
            if race.status not in (409, 422):
                raise
    else:
        raise ValueError("The goal view reservation changed repeatedly. Retry this dispatch.")
    try:
        return provision_views(repo, plan)
    finally:
        put_state_file(repo, path, {"active": None}, blob, "Finish Project view setup for " + plan["id"])


def marker(plan_id, key):
    return f"<!-- github-multiagent {plan_id}/{key} -->"


def unique(rows, label):
    if len(rows) > 1:
        raise ValueError(f"Multiple {label} match this plan. Resolve the duplicate records before resuming.")
    return rows[0] if rows else None


def task_labels(plan, task):
    """The plugin labels of one task issue with their schema colours."""
    names = ["agent-task"]
    if plan.get("schema_version") == 2:
        names += ["goal-" + plan["goal"]["id"], "stage-" + task["stage"], "complexity-" + task["complexity"].lower()]
        names += ["model-" + m for m in task.get("recommended_models", [])]
        if task.get("tier"):
            names.append("tier-" + task["tier"].lower())
        if task.get("task_type"):
            names.append("type-" + task["task_type"])
        if task.get("execution") == "manual":
            names.append("agent-manual")
    labels = {}
    for name in names:
        colour = (project_schema.label_spec(name) or ("", ""))[0]
        checked = contract.validate_label(name, colour or None)
        labels[name] = colour or checked["color"]
    return labels


def ensure_labels(repo, names):
    """Validate and reconcile workflow and Quorum labels against the canonical contract."""
    names = list(dict.fromkeys(names))
    for name in names:
        contract.validate_label(name)
    standard_names = [name for name in names if project_schema.label_spec(name) is not None]
    quorum_names = [name for name in names if project_schema.label_spec(name) is None]
    if standard_names:
        _ensure_project_labels(repo, standard_names)
    if not quorum_names:
        return
    existing = {label["name"]: label for label in repo.pages("/labels")}
    for name in quorum_names:
        spec = contract.CONTRACT["labels"]["static"][name]
        colour, description = spec["color"], spec["description"]
        label = existing.get(name)
        if label is None:
            try:
                repo.api("/labels", "POST", {"name": name, "color": colour, "description": description})
                continue
            except APIError as race:
                if race.status != 422:
                    raise
                label = repo.api("/labels/" + name)
        if (label.get("color") or "").upper() != colour.upper() or (label.get("description") or "") != description:
            repo.api("/labels/" + name, "PATCH", {"color": colour, "description": description})


def seed(repo, state, plan, link):
    prior = {}
    if plan.get("schema_version") == 2:
        observed = Dependencies(repo, load)
        local_markers = {marker(plan["id"], t["key"]) for t in plan["tasks"]}
        for task in plan["tasks"]:
            for value in task.get("depends_on_issues", ()):
                ref = issue_ref(value, repo.name)
                if ref in prior:
                    continue
                issue = observed.issue(ref)
                if "pull_request" in issue:
                    raise ValueError(f"A prerequisite must be an issue. {ref.url} is a pull request.")
                if ref.repository == repo.name.casefold() and local_markers.intersection((issue.get("body") or "").splitlines()):
                    raise ValueError(f"Use a task key for dependencies in this wave ({ref.url}).")
                prior[ref] = issue["id"]
    wanted = ["agent-blocked"] + (["agent-review"] if plan.get("schema_version") == 2 else [])
    for task in plan["tasks"]:
        wanted += task_labels(plan, task)
    ensure_labels(repo, wanted)
    milestones = list(repo.pages("/milestones", state="all"))
    matches = [m for m in milestones if m["title"] == plan["milestone"]]
    due = {"due_on": plan["target_date"] + "T23:59:59Z"} if plan.get("target_date") else {}
    milestone = unique(matches, "milestones") or repo.api("/milestones", "POST",
                                        {"title": plan["milestone"], "description": f"Published plan: {link}", **due})
    if due and not milestone.get("due_on") and milestone["state"] == "open":
        milestone = repo.api(f"/milestones/{milestone['number']}", "PATCH", due)  # A reused milestone gains its date.
    if milestone["state"] != "open":
        raise ValueError("A new dispatch needs an open milestone.")
    issues = [i for i in repo.pages("/issues", state="all") if "pull_request" not in i]
    tasks = {}
    for task in plan["tasks"]:
        key = task["key"]
        tag = marker(plan["id"], key)
        issue = unique([i for i in issues if tag in (i["body"] or "").splitlines()], "issues")
        manual = plan.get("schema_version") == 2 and task.get("execution") == "manual"
        assignee = task.get("manual_owner") or repo.name.split("/")[0]
        if issue is None:
            paths = "\n".join("- " + p for p in task.get("paths", []))
            body = tag + f"\n\n[Published plan]({link})\n\n{task.get('instructions', task['title'])}"
            if plan.get("schema_version") == 2:
                body += f"\n\n**Goal** {plan['goal']['outcome']}\n\n**Stage** {task['stage']} · **Complexity** {task['complexity']}"
                if task.get("tier"):
                    body += f" · **Tier** {task['tier']} {TIERS[task['tier']][0]}"
                if task.get("human_lead"):
                    body += f"\n\n**Formal review and merge** @{task['human_lead']}"
                if manual:
                    body += f"\n\n**Human owner** @{assignee}. Record the result and close this issue as completed."
                else:
                    body += "\n\n**Required tools** " + ", ".join(task["requires"]) + "\n\n**Recommended models** " + ", ".join(task["recommended_models"])
                body += "\n\n**Acceptance** " + task["acceptance"]
            if paths:
                body += "\n\nAssigned paths\n\n" + paths
            if not manual:
                body += "\n\nUse a work PR with a closing link to this issue."
            issue = repo.api("/issues", "POST", {"title": task["title"], "body": body, "milestone": milestone["number"],
                                                "labels": list(task_labels(plan, task)), **({"assignees": [assignee]} if manual else {})})
        if not issue.get("milestone") or issue["milestone"]["number"] != milestone["number"]:
            raise ValueError(f"Issue #{issue['number']} has moved to another milestone. Reconcile it before resuming.")
        tasks[key] = {"issue": issue["number"], "issue_id": issue["id"], "depends_on": task.get("depends_on", []),
                      "state": "ready", "owner": None, "authors": [], "pr": None, "head": None}
        if plan.get("schema_version") == 2:
            tasks[key].update({k: task[k] for k in ("tier", "human_lead") if k in task})
            tasks[key].update({k: task[k] for k in ("title", "stage", "complexity", "acceptance")})
            tasks[key].update({k: task.get(k, []) for k in ("requires", "recommended_models", "paths")})
            if task.get("task_type"):
                tasks[key]["task_type"] = task["task_type"]
            if manual:
                tasks[key].update(execution="manual", manual_owner=assignee, state="manual")
            if task.get("depends_on_issues"):
                tasks[key]["depends_on_issues"] = task["depends_on_issues"]
    for row in tasks.values():
        needed = [tasks[d]["issue_id"] for d in row["depends_on"]]
        needed.extend(prior[issue_ref(n, repo.name)] for n in row.get("depends_on_issues", ()))
        if not needed:
            continue
        row["state"] = "blocked"
        route = f"/issues/{row['issue']}/dependencies/blocked_by"
        linked = {i["id"] for i in repo.pages(route)}
        for issue_id in dict.fromkeys(needed):
            if issue_id not in linked:
                try:
                    repo.api(route, "POST", {"issue_id": issue_id})
                except APIError as race:
                    if race.status not in (409, 422) or not any(i["id"] == issue_id for i in repo.pages(route)):
                        raise
    if plan.get("schema_version") == 2:
        state["tier_metadata"] = True
    state.update(phase="ready", milestone=milestone["number"], tasks=tasks)


def destinations(state):
    return state.get("projects", [state["project"]] if state.get("project") else [])


def card_projects(state, row):
    """Every destination takes every task, except a Project the plan names as its planning Project.

    That Project takes only planning work (the schema's membership rule): design, research and replan tasks
    and manual tasks. Plans without explicit project_roles keep every destination as a delivery board.
    """
    projects = destinations(state)
    roles = state.get("project_roles") or {}
    planning = roles.get("planning")
    if planning is None or planning not in projects or planning == roles.get("delivery"):
        return projects  # One Project holding both roles shows all work.
    if row.get("stage") in project_schema.PLANNING_STAGES or row.get("execution") == "manual":
        return projects
    return [number for number in projects if number != planning]


def has_gates(state):
    return any(t.get("execution") == "manual" or t.get("depends_on_issues") for t in state["tasks"].values())


def refresh_gates(repo, state, key=None):
    """Observe declared and live GitHub prerequisites before offering work."""
    hydrate_tiers(repo, state)  # Project-wide selection can start from a queue snapshot.
    for name, row in state["tasks"].items():
        if row["state"] != "review" or (key is not None and key != name):
            continue
        pr = repo.api(f"/pulls/{row['pr']}")
        if pr["head"]["sha"] != row["head"]:
            row["review_stale"] = True
            continue
        row.pop("review_stale", None)
        tier = effective_review_tier(repo, row["pr"], pr, row)
        if tier:
            row["review_tier"] = tier
        else:
            row.pop("review_tier", None)
    return Dependencies(repo, load).refresh(state, key)


def effective_review_tier(repo, number, pr, task):
    return "L5" if formal_change(repo, number, pr, task) else task.get("tier")


def current(repo, plan_id):
    state, sha = load(repo, plan_id)
    refresh_gates(repo, state)
    return state, sha


def dispatch(repo, file, sha, project, session, *, require_estimates=False):
    if not SHA.fullmatch(sha) or not SESSION.fullmatch(session):
        raise ValueError("Dispatch requires the full planning commit and a stable session ID.")
    if file.startswith("/") or ".." in PurePosixPath(file).parts:
        raise ValueError("Use a repository-relative manifest path.")
    history = repo.api(f"/compare/{sha}...{repo.base}")
    if history["status"] not in ("ahead", "identical"):
        raise ValueError("Merge the planning commit into the default branch before dispatch.")
    raw, _ = repo.read_file(file, sha)
    plan = check_plan(json.loads(raw))
    if require_estimates and plan.get("schema_version") != 2:
        raise ValueError("Solo execution needs a v2 manifest with estimated tasks and delivery Projects.")
    requested = project if isinstance(project, list) else [project] if project is not None else []
    if requested:
        project_numbers(requested)
    projects = plan.get("projects", requested) if plan.get("schema_version") == 2 else requested
    if requested and requested != projects:
        raise ValueError("The requested Projects differ from the published manifest.")
    repo.ensure_branch(BRANCH)
    try:
        state, blob = load(repo, plan["id"])
    except APIError as e:
        if e.status != 404:
            raise
        state = {"id": plan["id"], "phase": "setup", "planner": session, "revision": sha,
                 "manifest": file, "project": projects[0] if projects else None, "projects": projects, "tasks": {}}
        if plan.get("schema_version") == 2:
            state.update(schema_version=2, goal=plan["goal"], strategy=plan["strategy"])
            state.update(worker_scope=plan.get("worker_scope", "view"), delivery=plan.get("delivery"))
            if plan.get("parent_issue", True):
                state["parent_issue"] = True
            if plan.get("target_date"):
                state["target_date"] = plan["target_date"]
            if plan.get("project_roles"):
                state.update(project_roles=plan["project_roles"], board_profile=plan.get("board_profile", "standard"))
            if plan.get("planning_schemes"):
                state["planning_schemes"] = plan["planning_schemes"]
        try:
            blob = save(repo, state, None, "Reserve dispatch for " + plan["id"])
        except APIError as race:
            if race.status not in (409, 422):
                raise
            state, blob = load(repo, plan["id"])
    if (state["revision"], state["manifest"], destinations(state)) != (sha, file, projects):
        raise ValueError("This plan id is already pinned to a different manifest, SHA or Project.")
    if state["phase"] != "ready":
        if state["planner"] != session:
            raise ValueError("Dispatch is reserved. Resume with planning session " + state["planner"])
        from urllib.parse import quote
        seed(repo, state, plan, f"https://github.com/{repo.name}/blob/{sha}/{quote(file, safe='/')}")
        if plan.get("board_types"):
            state["boards"] = provision_goal_views(repo, state, plan)
        refresh_gates(repo, state)
        save(repo, state, blob, "Publish issues for " + plan["id"])
    sync(repo, plan["id"])
    return current(repo, plan["id"])[0]


def update(state, action, key, session, pr=None, head=None, worker=None):
    if not SESSION.fullmatch(session):
        raise ValueError("Specify a stable alphanumeric session ID.")
    if state["phase"] != "ready" or key not in state["tasks"]:
        raise ValueError("Task is missing or dispatch is incomplete.")
    row = state["tasks"][key]
    if row.get("execution") == "manual":
        raise ValueError(f"Human action on #{row['issue']} belongs to {row['manual_owner']}.")
    formal_review = action == "accept" and row.get("review_tier") == "L5"
    if action in ("claim", "accept") and (state.get("schema_version") == 2 or formal_review):
        # A legacy formal PR has no size estimate. Its review still requires the L5 route.
        reasons = difficulties({"complexity": "S", "requires": [], **row}, worker, review=action == "accept")
        if reasons:
            raise ValueError(" ".join(reasons))
    if action == "claim":
        if row["state"] == "doing" and row["owner"] == session:
            return
        if row["state"] != "ready":
            links = ", ".join(b["url"] for b in row.get("blockers", ()))
            reason = f" Waiting for {links}." if links else ""
            if row.get("dependency_note"):
                reason += " " + row["dependency_note"]
            raise ValueError(f"Task {key} is {row['state']}, owner {row['owner']}.{reason}")
        if state.get("schema_version") == 2 and any(t["state"] == "doing" and t["owner"] == session for t in state["tasks"].values()):
            raise ValueError("Resume or hand off the session's active task first.")
        row.update(state="doing", owner=session)
        row.pop("claimed_from", None)
        if session not in row["authors"]:
            row["authors"].append(session)
    elif action == "release":
        if row["state"] != "doing" or row["owner"] != session:
            raise ValueError("Only the current worker can release an active claim.")
        row.update(state="ready", owner=None)
        row.pop("claimed_from", None)
    elif action == "submit":
        if row["owner"] != session or row["state"] not in ("doing", "review"):
            raise ValueError("Only the current worker can submit its work PR.")
        row.update(state="review", pr=pr, head=head)
        row.pop("merged_head", None)  # A new submission needs a new review and base update.
    elif action == "accept":
        heads = {row["head"], row.get("merged_head") or row["head"]}
        if row["state"] == "accepted" and row.get("reviewer") == session and head in heads:
            return
        if row["state"] != "review" or session in row["authors"] or head not in heads:
            raise ValueError("Acceptance requires an independent session and the submitted PR head.")
        row.update(state="accepted", reviewer=session)


def verified_pr(repo, row, action, pr_number, head):
    number = pr_number if action == "submit" else row["pr"]
    if not number:
        raise ValueError("No submitted PR to verify.")
    pr = repo.api(f"/pulls/{number}")
    closing = re.compile(r"\b(?:close[sd]?|fix(?:es|ed)?|resolve[sd]?)\s+(?:" + re.escape(repo.name) + r")?#" + str(row["issue"]) + r"\b", re.I)
    if pr["base"]["repo"]["full_name"].lower() != repo.name.lower() or pr["base"]["ref"] != repo.base or not closing.search(pr.get("body") or ""):
        raise ValueError("The PR must target the default branch and include a closing reference to this task issue.")
    sha = pr["head"]["sha"]
    if action == "submit" and pr["state"] != "open":
        raise ValueError("Submit the work PR while it is open.")
    # A verified base update merges as merged_head. Accept names either the reviewed or the merged head.
    merged = row.get("merged_head") or row["head"]
    if action == "accept" and (not pr.get("merged_at") or sha != merged or head not in (row["head"], merged)):
        raise ValueError("The merged head must be the reviewed head or its verified base update.")
    return number, pr


def merge_reviewed(repo, plan_id, key, session, head, worker, wait=600):
    """The only automated work-PR merge operation. GitHub enforces checks on the exact head.

    Under a strict required-check rule a reviewed PR that is behind its base cannot merge. The reviewer's
    command then updates the branch, proves the new head adds only the base and merges that head, so the
    worker does not need to resubmit and the reviewer does not need to review the same change again.
    """
    state, _ = current(repo, plan_id)
    manifest = json.loads(repo.read_file(state["manifest"], state["revision"])[0])
    merge_mode = (manifest.get("delivery") or {}).get("merge")
    if merge_mode not in ("after-review", "quorum-auto"):
        raise ValueError("The pinned plan must authorize an after-review or quorum-auto merge.")
    row = state["tasks"][key]
    if not SESSION.fullmatch(session) or row["state"] != "review" or session in row["authors"] or row["head"] != head:
        raise ValueError("Merge requires an independent reviewer of the submitted head.")
    task = next(t for t in manifest["tasks"] if t["key"] == key)
    number = row["pr"]
    _, pr = verified_pr(repo, row, "submit", number, head)
    # A head that differs from the reviewed one is acceptable only as an earlier, unfinished base update.
    updating = pr["head"]["sha"] != head or pr.get("mergeable_state") == "behind"
    if formal_change(repo, number, pr, task):
        return {"action": "await-human-merge", "pr": number, "head": head, "human_lead": human_lead(repo, task)}
    if merge_mode == "quorum-auto" and protected_change(repo, number, pr, task):
        return {"action": "await-human-merge", "pr": number, "head": head, "human_lead": human_lead(repo, task)}
    if state.get("schema_version") == 2:
        reasons = difficulties({**row, **task}, worker, review=True)
        if reasons:
            raise ValueError(" ".join(reasons))
    settings = repo.api("")
    method = next((m for m, flag in (("squash", "allow_squash_merge"), ("merge", "allow_merge_commit"),
                                     ("rebase", "allow_rebase_merge")) if settings.get(flag)), None)
    if method is None:
        raise ValueError("No repository merge method is available.")
    if not updating:
        try:
            return {"action": repo.merge_head(number, head, method), "pr": number, "head": head}
        except APIError as refused:
            if refused.status not in (405, 422):
                raise
            mergeable = repo.api(f"/pulls/{number}").get("mergeable_state")
            if mergeable in (None, "unknown"):
                raise APIError(f"{refused} GitHub has not yet computed whether #{number} is behind {repo.base}. "
                               "Run the same merge-reviewed command again in a minute.", refused.status) from None
            if mergeable != "behind":
                raise
    merged_head = repo.update_reviewed_head(number, head, wait)
    record_merged_head(repo, plan_id, key, head, merged_head)
    return {"action": repo.merge_head(number, merged_head, method), "pr": number, "head": head, "merged_head": merged_head}


def record_merged_head(repo, plan_id, key, head, merged_head):
    """Remember the verified base update so accept can match the head GitHub merges."""
    for _ in range(5):
        state, blob = load(repo, plan_id)
        row = state["tasks"][key]
        if row["head"] != head or row["state"] != "review":
            raise ValueError("The task changed while its branch was updated. Read status and review the current head.")
        if row.get("merged_head") == merged_head:
            return
        row["merged_head"] = merged_head
        try:
            save(repo, state, blob, f"record base update of {plan_id}/{key}")
            return
        except APIError as error:
            if error.status != 409:
                raise
    raise ValueError("The queue changed repeatedly. Run the same merge-reviewed command again.")


def transition(repo, plan_id, action, key, session, pr=None, head=None, worker=None):
    for _ in range(5):
        state, blob = load(repo, plan_id)
        gates_changed = refresh_gates(repo, state, key if action == "claim" else None)
        if key not in state["tasks"]:
            raise ValueError(f"Unknown task {key}.")
        row = state["tasks"][key]
        before = copy.deepcopy(state)
        if action in ("submit", "accept"):
            verified = row
            if action == "accept":
                manifest = json.loads(repo.read_file(state["manifest"], state["revision"])[0])
                task = next(t for t in manifest["tasks"] if t["key"] == key)
                verified = {**row, **{k: task[k] for k in ("tier", "human_lead") if k in task}}
            number, pull = verified_pr(repo, verified, action, pr, head)
            head = pull["head"]["sha"]
            tier = effective_review_tier(repo, number, pull, verified)
            row.pop("review_stale", None)
            if tier:
                row["review_tier"] = tier
            else:
                row.pop("review_tier", None)
            if action == "accept" and tier == "L5":
                human_signoff(repo, number, pull, verified)
        update(state, action, key, session, pr, head, worker)
        if state != before:
            try:
                save(repo, state, blob, f"{action} {plan_id}/{key} by {session}")
            except APIError as e:
                if e.status == 409:
                    continue
                raise
        sync(repo, plan_id, None if gates_changed or action == "accept" else key)
        return state["tasks"][key]
    raise ValueError("The queue changed repeatedly. Read status and retry the same command.")


def take(repo, plan_id, session, worker, board_items=None):
    for _ in range(5):
        visible = board_items() if board_items is not None else None
        state, blob = load(repo, plan_id)
        gates_changed = refresh_gates(repo, state)
        choice = selection(state, session, worker, visible)
        if choice["action"] == "resume":
            sync(repo, plan_id, choice["key"])
        if choice["action"] != "claim":
            return choice
        key = choice["key"]
        # Board membership and native edges both live outside the queue blob.
        # Recheck the winning issue after the potentially long scan of its peers.
        if board_items is not None:
            visible = board_items()
            if not visible.includes(state["tasks"][key], session):
                continue
        refresh_gates(repo, state, key)
        if state["tasks"][key]["state"] != "ready":
            continue
        update(state, "claim", key, session, worker=worker)
        if visible is not None:
            state["tasks"][key]["claimed_from"] = visible.url
        try:
            save(repo, state, blob, f"claim {plan_id}/{key} by {session}")
        except APIError as e:
            if e.status == 409:
                continue
            raise
        sync(repo, plan_id, None if gates_changed else key)
        return {**choice, "action": "claimed", "owner": session}
    raise ValueError("The queue changed repeatedly. Retry take to select from current work.")


def remove_label(repo, route, name):
    try:
        repo.api(route + "/labels/" + name, "DELETE")
    except APIError as error:
        if error.status != 404 or any(label["name"] == name for label in repo.api(route)["labels"]):
            raise


def sync_tier_label(repo, number, existing, tier):
    target = "tier-" + tier.lower()
    route = f"/issues/{number}/labels"
    if target not in existing:
        repo.api(route, "POST", {"labels": [target]})
    for other in existing.intersection("tier-" + t.lower() for t in TIERS) - {target}:
        remove_label(repo, f"/issues/{number}", other)


def sync(repo, plan_id, key=None):
    created = None
    for _ in range(4):
        state, sha = load(repo, plan_id)
        if state["phase"] != "ready":
            raise ValueError("Resume the reserved dispatch before syncing.")
        observed = Dependencies(repo, load)
        if state.get("parent_issue"):
            if created and state.get("parent") and state["parent"]["issue"] != created:
                close_duplicate(repo, created, state["parent"]["issue"])  # Another session recorded its parent first.
                created = None
            if not state.get("parent"):
                created = ensure_parent(repo, state)
                try:
                    sha = save(repo, state, sha, "Record the parent issue of " + plan_id)
                except APIError as race:
                    if race.status == 409:
                        continue
                    raise
                created = None
            issue = lambda number: observed.issue(issue_ref(number, repo.name))
            link_tasks(repo, state, issue)
        migrated = any("tier" in row or "human_lead" in row for row in state["tasks"].values()) and not state.get("tier_metadata")
        if migrated:
            state["tier_metadata"] = True
            ensure_labels(repo, ["tier-" + r["tier"].lower() for r in state["tasks"].values() if r.get("tier")])
        if observed.refresh(state) or migrated:
            try:
                sha = save(repo, state, sha, "Refresh prerequisites for " + plan_id)
            except APIError as race:
                if race.status == 409:
                    continue
                raise
            key = None
        if has_gates(state):
            key = None
        rows = [state["tasks"][key]] if key else state["tasks"].values()
        for row in rows:
            route = f"/issues/{row['issue']}"
            issue = observed.issue(issue_ref(row["issue"], repo.name))
            labels = {label["name"] for label in issue["labels"]}
            if row["state"] == "blocked" and "agent-blocked" not in labels:
                repo.api(route + "/labels", "POST", {"labels": ["agent-blocked"]})
            elif row["state"] != "blocked" and "agent-blocked" in labels:
                remove_label(repo, route, "agent-blocked")
            if state.get("schema_version") == 2:
                if row["state"] == "review" and "agent-review" not in labels:
                    repo.api(route + "/labels", "POST", {"labels": ["agent-review"]})
                elif row["state"] != "review" and "agent-review" in labels:
                    remove_label(repo, route, "agent-review")
            if row["state"] == "accepted" and issue["state"] == "open" and row.get("execution") != "manual":
                repo.api(route, "PATCH", {"state": "closed", "state_reason": "completed"})
            pr = repo.api(f"/pulls/{row['pr']}") if row["pr"] and state.get("schema_version") == 2 else None
            tier = row.get("tier")
            if tier:
                sync_tier_label(repo, row["issue"], labels, tier)
            pr_tier = effective_review_tier(repo, row["pr"], pr, row) if pr else None
            if pr_tier:
                if pr_tier != tier:
                    ensure_labels(repo, ["tier-" + pr_tier.lower()])
                sync_tier_label(repo, row["pr"], {label["name"] for label in pr["labels"]}, pr_tier)
            options = {"tier": tier} if tier else {}
            for project in card_projects(state, row):
                repo.project_status(project, row["issue"], STATUS[row["state"]], **options)
                if pr and project != (state.get("project_roles") or {}).get("planning"):
                    repo.project_status(project, row["pr"], "Done" if pr.get("merged_at") else "In Progress", is_pr=True,
                                        **({"tier": pr_tier} if pr_tier else {}))
        if state.get("parent"):
            place_parent(repo, state)
            close_when_accepted(repo, state, lambda number: observed.issue(issue_ref(number, repo.name)))
        if load(repo, plan_id)[1] == sha:
            return
    raise ValueError("Queue changed during Project sync. Repeat sync to reconcile the latest state.")
