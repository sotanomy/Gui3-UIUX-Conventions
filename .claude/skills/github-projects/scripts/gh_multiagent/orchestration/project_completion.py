"""Completion evidence for a sweep of one personal GitHub Project."""
from collections import Counter, defaultdict

from ..integrations.github import APIError
from .queue import STATUS
from ..integrations.source import REPO


def item_reference(item):
    content = item.get("content") or {}
    name, kind, number = content.get("repository"), item.get("content_type"), content.get("number")
    if (kind in ("Issue", "PullRequest") and isinstance(name, str) and REPO.fullmatch(name)
            and type(number) is int and number > 0):
        return name.casefold(), kind, number
    return None


def project_cards(rows, project):
    cards = {}
    for index, item in enumerate(rows):
        content = item.get("content") or {}
        reference = item_reference(item)
        state = (content.get("state") or "unknown").casefold()
        if reference:
            name, kind, number = reference
            url = f"https://github.com/{name}/{'issues' if kind == 'Issue' else 'pull'}/{number}"
            card = {"kind": kind, "repository": name, "number": number, "url": url}
        else:
            kind = item.get("content_type") or "Unknown"
            repository = content.get("repository")
            name = repository.casefold() if isinstance(repository, str) and REPO.fullmatch(repository) else ""
            item_id = item.get("id")
            reference = (name, "ProjectItem", item_id or item.get("node_id") or ("row", index))
            url = f"{project}?pane=issue&itemId={item_id}" if item_id else project
            card = {"kind": kind, "repository": name or None, "url": url}
            if kind == "DraftIssue" and state == "unknown":
                status = next((f.get("value") for f in item.get("fields", []) if f.get("name") == "Status"), None)
                if isinstance(status, dict):
                    status = status.get("name")
                state = "closed" if isinstance(status, str) and status.casefold() == "done" else "open"
        cards[reference] = {**card, "title": content.get("title"), "state": state}
    return cards


def dependency_index(candidates):
    """Group the unresolved native edges already observed when refreshing the queues."""
    edges = defaultdict(dict)
    for repo, state, _ in candidates:
        for row in state["tasks"].values():
            if row["state"] == "accepted":
                continue
            for blocker in row.get("blockers", []):
                key = blocker["repository"].casefold(), blocker["issue"]
                edges[repo.name.casefold(), row["issue"]][key] = blocker
    return edges


def dependency_links(edges, cards, views, read_filtered):
    # A saved view is a filter over the same cards. Only GitHub can evaluate an
    # arbitrary saved filter. Query each distinct filter once, and only when a
    # reported blocker is on this Project.
    blockers = {(name, "Issue", issue) for group in edges.values() for name, issue in group}
    on_project = blockers & cards.keys()
    membership = {"": on_project}
    links = defaultdict(list)
    if on_project:
        for view in views:
            query = view["filter"]
            if query is None:
                continue
            if query not in membership:
                try:
                    membership[query] = on_project.intersection(item_reference(item) for item in read_filtered(query))
                except APIError:
                    membership[query] = None
            if membership[query] is None:
                view["blocker_membership"] = "unavailable"
                continue
            for name, _, issue in membership[query]:
                links[name, issue].append(view["url"])
    return [{"repository": name, "issue": issue, "url": f"https://github.com/{name}/issues/{issue}",
             "blockers": [{**blocker, "views": links[key]} for key, blocker in sorted(group.items())]}
            for (name, issue), group in sorted(edges.items())]


def report_project(result, *, project, views, cards, candidates, edges, read_filtered, pending, repository, plan_id):
    tracked, managed = {}, {}
    manual = {}
    chosen = (result.get("repository", "").casefold(), result.get("plan"), result.get("key"))
    parents = set()
    for repo, state, _ in candidates:
        name = repo.name.casefold()
        if state.get("parent"):
            parents.add((name, "Issue", state["parent"]["issue"]))  # The plan's own card, closed with its last task.
        for key, row in state["tasks"].items():
            issue, status = row["issue"], row["state"]
            if (name, state["id"], key) == chosen:
                if result["action"] in ("claimed", "resume"):
                    status = "doing"
                elif result["action"] == "review":
                    status = "review"
            if tracked.get((name, issue), "accepted") == "accepted":
                tracked[name, issue] = status
            managed[name, "Issue", issue] = (name, issue)
            if row.get("pr"):
                managed[name, "PullRequest", row["pr"]] = (name, issue)
            if status == "manual" or (row.get("execution") == "manual" and status != "accepted"):
                manual[name, issue] = {"repository": name, "issue": issue, "url": f"https://github.com/{name}/issues/{issue}",
                                       "owner": row.get("manual_owner"), "state": status}

    states = Counter(tracked.values())
    scoped = {key: card for key, card in cards.items()
              if (not repository or key[0] == repository) and (not plan_id or key in managed)}
    unmanaged = [card for key, card in scoped.items()
                 if key not in managed and key not in parents and card["state"] not in ("merged", "closed")]
    unreconciled = [card for key, card in scoped.items() if key in managed and tracked[managed[key]] == "accepted"
                    and card["state"] == "open"]
    on_project = {managed[key] for key in scoped if key in managed}
    missing = [{"repository": name, "issue": issue, "url": f"https://github.com/{name}/issues/{issue}", "state": status}
               for (name, issue), status in sorted(tracked.items()) if status != "accepted" and (name, issue) not in on_project]
    scoped_plan = bool(repository or plan_id)
    summary = {"scope": {"repository": repository, "plan": plan_id}, "card_count": len(scoped),
               "tracked_issue_count": len(tracked), "states": {key: states[key] for key in STATUS}, "views": views,
               "dependencies": dependency_links(edges, cards, views, read_filtered), "manual": list(manual.values()),
               "missing_cards": missing,
               "open_unmanaged": sorted(unmanaged, key=lambda card: card["url"]),
               "open_accepted_cards": sorted(unreconciled, key=lambda card: card["url"]), "pending_dispatch": pending}
    if result["action"] in ("no-work", "wave-complete"):
        if pending:
            result = {**result, "action": "wait", "reason": "Finish the pending plan dispatch."}
        elif unmanaged:
            result = {**result, "action": "wait", "reason": "Plan or resolve the outstanding unmanaged Project cards."}
        elif unreconciled:
            result = {**result, "action": "wait", "reason": "Reconcile the open GitHub cards for accepted tasks."}
        elif len(tracked) > states["accepted"]:
            result = {**result, "action": "wait", "reason": "Tracked issues in this scope are still unfinished."}
        elif not scoped:
            result = {**result, "action": "no-work", "reason": "No Project cards in the requested scope."}
        elif scoped_plan:
            result = {**result, "action": "wave-complete", "reason": "All tracked work in this scope is accepted and its other cards are closed."}
        else:
            result = {**result, "action": "project-complete", "reason": "All tracked work is accepted and all other Project cards are closed."}
    return {**result, "project": project, "project_summary": summary}
