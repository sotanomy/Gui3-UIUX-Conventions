"""Planning inventory and reusable board views for successive goals."""
import json
import re

from ..integrations import project_schema
from ..integrations.project_views import ensure_view, schema_errors
from .queue import BRANCH, destinations, marker, refresh_gates, unique
from ..runtime.routing import KEY
from .triage import orphan_triage


def personal_project(repo, title, kind="delivery"):
    """Find an open personal Project by exact title or create it. The schema checks the title and kind first."""
    schema_errors(project_schema.validate_project(title, kind))
    client = repo.personal_projects()
    args = {"owner": repo.owner, "owner_type": "user"}
    projects = client.rows("list_projects", "projects", **args)
    # The hosted Projects API uses the zero timestamp for an open Project.
    opened = [p for p in projects if p["title"] == title and not p.get("closed") and p.get("state") != "closed"
              and (p.get("closed_at") or "").split("T")[0] in ("", "0001-01-01")]
    if len(opened) > 1:
        _, _, plans = published_waves(repo)
        pinned = {n for plan, state, _ in plans.values() for n in (destinations(state) if state else plan.get("projects", []))}
        used = [p for p in opened if p["number"] in pinned]
        if len(used) != 1:
            numbers = ", ".join(str(p["number"]) for p in opened)
            raise ValueError(f"Several open Projects are named {title!r}. Specify --project with one of {numbers}.")
        opened = used
    match = unique(opened, "open Projects with this title") or client.write("create_project", title=title, **args)
    return match["number"]


def board(repo, project, title, name, query, layout="board"):
    if not name.strip() or (title is not None and not title.strip()) or (project is not None and project < 1):
        raise ValueError("Provide a Project and a board name.")
    if title is not None:
        project = personal_project(repo, title)
    return ensure_view(repo, project, name, layout, query)


def dispatched_waves(repo):
    queue_sha, snapshots = repo.plan_files(BRANCH)
    states = []
    for path in snapshots:
        if path.count("/") != 1 or not KEY.fullmatch(path[6:-5]):
            continue
        state = json.loads(repo.read_file(path, queue_sha)[0])
        if isinstance(state, dict) and state.get("manifest") and state.get("phase") in ("setup", "ready"):
            states.append(state)
    return queue_sha, states


def published_waves(repo):
    base_sha, paths = repo.plan_files(repo.base)
    plans = {}
    for path in paths:
        data = json.loads(repo.read_file(path, base_sha)[0])
        if isinstance(data, dict) and isinstance(data.get("tasks"), list) and data.get("id"):
            plans[data["id"], path] = (data, None, base_sha)
    queue_sha, states = dispatched_waves(repo)
    for state in states:
        pinned = json.loads(repo.read_file(state["manifest"], state["revision"])[0])
        plans[pinned["id"], state["manifest"]] = (pinned, state, state["revision"])
    return base_sha, queue_sha, plans


def goal_inventory(repo, project=None):
    base_sha, queue_sha, plans = published_waves(repo)
    milestones = [{"number": m["number"], "title": m["title"], "state": m["state"]}
                  for m in repo.pages("/milestones", state="all")]
    issues = list(repo.pages("/issues", state="all"))
    claimed_issues = {}
    for issue in issues:
        if "pull_request" not in issue:
            for tag in re.findall(r"^<!-- github-multiagent [a-z0-9-]+/[a-z0-9-]+ -->$", issue.get("body") or "", re.M):
                claimed_issues.setdefault(tag, []).append(issue)
    by_number = {i["number"]: i for i in issues}
    waves, projects = [], {project} if project is not None else set()
    for (plan_id, path), (plan, state, revision) in sorted(plans.items()):
        if state:
            refresh_gates(repo, state)
        numbers = destinations(state) if state else plan.get("projects", [])
        projects.update(numbers)
        tasks = []
        for task in plan["tasks"]:
            key = task["key"]
            row = (state or {}).get("tasks", {}).get(key, {})
            issue = by_number.get(row.get("issue")) or unique(claimed_issues.get(marker(plan_id, key), []), "task issues")
            tasks.append({"key": key, "title": task["title"], "issue": issue["number"] if issue else None,
                          "issue_state": issue["state"] if issue else None, "queue_state": row.get("state"), "session": row.get("owner"),
                          "pr": row.get("pr"), "reviewed_head": row.get("head") if row.get("state") == "accepted" else None,
                          "stage": task.get("stage"), "task_type": task.get("task_type"),
                          "complexity": task.get("complexity"), "recommended_models": task.get("recommended_models", []),
                          "execution": task.get("execution", "agent"), "depends_on": task.get("depends_on", []),
                          "depends_on_issues": task.get("depends_on_issues", []), "paths": task.get("paths", [])})
        waves.append({"id": plan_id, "goal": plan.get("goal"), "manifest": path, "revision": revision,
                      "planning_schemes": plan.get("planning_schemes", []), "board_types": plan.get("board_types", []),
                      "boards": (state or {}).get("boards", []),
                      "dispatch": state["phase"] if state else "published", "milestone": plan["milestone"],
                      "projects": numbers, "tasks": tasks})
    def summary(i):
        return {"number": i["number"], "title": i["title"], "state": i["state"], "milestone": (i.get("milestone") or {}).get("title"),
                "labels": [l["name"] for l in i["labels"]], "assignees": [a["login"] for a in i.get("assignees", [])]}
    backlog = []
    for issue in issues:
        if "pull_request" in issue or issue["state"] != "open":
            continue
        deps = []
        if issue.get("issue_dependencies_summary", {}).get("total_blocked_by", 1):
            deps = [{"issue": d["number"], "state": d["state"], "url": d["html_url"]}
                    for d in repo.pages(f"/issues/{issue['number']}/dependencies/blocked_by")]
        backlog.append({**summary(issue), "blocked_by": deps})
    children = set()
    for issue in issues:
        if "pull_request" not in issue and (issue.get("sub_issues_summary") or {}).get("total"):
            children.update(c["number"] for c in repo.pages(f"/issues/{issue['number']}/sub_issues")
                            if c.get("repository_url", issue.get("repository_url")) == issue.get("repository_url"))
    views, fields = {}, {}
    for number in sorted(projects):
        client = repo.personal_projects()
        args = {"owner": repo.owner, "owner_type": "user", "project_number": number}
        views[number] = [{**{k: r.get(k) for k in ("number", "name", "layout", "filter")},
                          "url": f"https://github.com/users/{repo.owner}/projects/{number}/views/{r['number']}"}
                         for r in client.rows("list_project_views", "views", **args)]
        fields[number] = []
        for field in client.rows("list_project_fields", "fields", **args):
            entry = {k: field[k] for k in ("name", "data_type", "configuration") if k in field}
            if "options" in field:
                names = [option["name"] for option in field["options"]]
                entry["options"] = [n.get("raw") if isinstance(n, dict) else n for n in names]
            fields[number].append(entry)
    return {"repository": repo.name, "default_revision": base_sha, "queue_revision": queue_sha, "waves": waves,
            "milestones": milestones, "project_views": views, "project_fields": fields, "open_issues": backlog,
            "orphan_triage": orphan_triage(issues, waves, children),
            "closed_goal_issues": [{**summary(i), "resolution": i.get("state_reason")} for i in issues
                                  if "pull_request" not in i and i["state"] == "closed" and any(l["name"].startswith("goal-") for l in i["labels"])],
            "pull_requests": [{**summary(i), "merged_at": i["pull_request"].get("merged_at")} for i in issues if "pull_request" in i]}
