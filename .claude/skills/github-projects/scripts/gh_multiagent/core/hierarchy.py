"""Native sub-issue hierarchy for a dispatched plan.

One parent issue per plan, in the plan's milestone and labelled with its goal, contains every
task issue as a sub-issue, so GitHub shows the wave's progress on the parent and in the
Project's Parent issue and Sub-issues progress fields. The parent is found again by a hidden marker, typed Epic and its tasks Task when the
account offers issue types, and closed as completed once every task is accepted.
"""
import sys

from . import contract
from ..integrations import project_schema
from ..integrations.github import APIError
from ..integrations.project_views import ensure_labels

LABEL = "agent-plan"
COLOR = project_schema.FIXED_LABELS[LABEL][0]
EPIC = contract.CONTRACT["issue_types"]["plan_parent_type"]
TASK = contract.CONTRACT["issue_types"]["plan_task_type"]
assert {EPIC, TASK} <= set(project_schema.ISSUE_TYPES)


def parent_marker(plan_id):
    return f"<!-- github-multiagent-plan {plan_id} -->"


def find_parents(repo, state):
    tag = parent_marker(state["id"])
    return sorted((i for i in repo.pages("/issues", state="all", milestone=state["milestone"], labels=LABEL)
                   if "pull_request" not in i and tag in (i.get("body") or "").splitlines()), key=lambda i: i["number"])


def create_parent(repo, state, *, issue_type=EPIC):
    contract.validate_issue_type(issue_type, child_count=len(state.get("tasks") or {}))
    goal = state.get("goal") or {}
    title = next((m["title"] for m in repo.pages("/milestones", state="all") if m["number"] == state["milestone"]), state["id"])
    link = f"https://github.com/{repo.name}/blob/{state['revision']}/{state['manifest']}"
    body = "\n\n".join(filter(None, [parent_marker(state["id"]), f"[Published plan]({link})",
                                     goal.get("outcome") and f"**Goal** {goal['outcome']}",
                                     "Workers claim the sub-issues. This issue closes when every task is accepted."]))
    wanted = [LABEL] + (["goal-" + goal["id"]] if goal.get("id") else [])
    ensure_labels(repo, wanted)
    payload = {"title": "Plan · " + title, "body": body, "milestone": state["milestone"], "labels": list(wanted)}
    if state.get("issue_types") != "unavailable":
        try:
            issue = repo.api("/issues", "POST", {**payload, "type": issue_type})
            state["issue_types"] = "available"
            return issue
        except APIError as error:
            if error.status not in (400, 403, 404, 422):
                raise
            state["issue_types"] = "unavailable"
    return repo.api("/issues", "POST", payload)


def ensure_parent(repo, state):
    """Record the plan's parent issue. Return the number of an issue created by this call."""
    if state.get("parent"):
        return None
    found = find_parents(repo, state)
    issue = found[0] if found else create_parent(repo, state)
    for duplicate in found[1:]:
        close_duplicate(repo, duplicate["number"], issue["number"])
    state["parent"] = {"issue": issue["number"], "issue_id": issue["id"]}
    return None if found else issue["number"]


def close_duplicate(repo, number, parent):
    repo.api(f"/issues/{number}", "PATCH", {"state": "closed", "state_reason": "not_planned",
                                            "body": f"Duplicate plan parent. The plan uses #{parent}."})


def link_tasks(repo, state, issue, *, parent_type=EPIC, task_type=TASK):
    """Attach every task issue to the parent. An issue with another parent is reported and left in place."""
    contract.validate_issue_type(parent_type, child_count=max(1, len(state.get("tasks") or {})))
    contract.validate_issue_type(task_type, child_count=0)
    parent = state["parent"]["issue"]
    route = f"/issues/{parent}/sub_issues"
    linked = {i["id"] for i in repo.pages(route)}
    skipped = []
    for key, row in state["tasks"].items():
        if row["issue_id"] in linked:
            continue
        current = issue(row["issue"])
        if current.get("parent_issue_url"):
            skipped.append(row["issue"])
            continue
        try:
            repo.api(route, "POST", {"sub_issue_id": row["issue_id"]})
        except APIError as error:
            if error.status != 422:
                raise
            # A concurrent sync may have linked it first. Otherwise GitHub refused this link.
            if row["issue_id"] not in {i["id"] for i in repo.pages(route)}:
                skipped.append(row["issue"])
            continue
        if state.get("issue_types") == "available" and not current.get("type"):
            try:
                repo.api(f"/issues/{row['issue']}", "PATCH", {"type": task_type})
            except APIError as error:
                if error.status not in (400, 403, 404, 422):
                    raise
    for number in skipped:
        print(f"Issue #{number} already has another parent issue. It stays there and is not a sub-issue of #{parent}.",
              file=sys.stderr)
    return skipped


def close_when_accepted(repo, state, issue):
    if state["tasks"] and all(row["state"] == "accepted" for row in state["tasks"].values()):
        parent = issue(state["parent"]["issue"])
        if parent["state"] == "open":
            repo.api(f"/issues/{state['parent']['issue']}", "PATCH", {"state": "closed", "state_reason": "completed"})
            return True
    return False


def place_parent(repo, state):
    """Put the plan parent issue on every destination Project and date it on the planning Project.

    The Target date comes from the manifest's target_date. It is written only when the owner has added
    that field, because the hosted tools cannot create date fields. Applies to plans with project_roles.
    """
    parent, roles = state.get("parent"), state.get("project_roles") or {}
    if not parent or not roles:
        # Only plans that name their Projects by role use the standard profile, whose views and completion
        # checks expect parent cards. Older plans keep their boards as they were.
        return
    done = all(row["state"] == "accepted" for row in state["tasks"].values())
    from ..orchestration.queue import destinations
    projects = destinations(state)
    for number in projects:
        repo.project_status(number, parent["issue"], "Done" if done else "In Progress")
    target, planning = state.get("target_date"), roles.get("planning")
    if not target or planning not in projects:
        return
    client = repo.personal_projects()
    args = {"owner": repo.owner, "owner_type": "user", "project_number": planning}
    known = repo.__dict__.setdefault("_target_date_fields", {})  # One field lookup per Project and command run.
    if planning not in known:
        known[planning] = any(f["name"] == "Target date" for f in client.rows("list_project_fields", "fields", **args))
    if not known[planning]:
        return
    item = client.write("add_project_item", item_type="issue", item_owner=repo.owner, item_repo=repo.name.split("/")[1],
                        issue_number=parent["issue"], **args)
    client.write("update_project_item", **args, item_id=item["item_id"], updated_field={"name": "Target date", "value": target})
