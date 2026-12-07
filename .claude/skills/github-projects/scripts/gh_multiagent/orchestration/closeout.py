"""Check repository-wide work and the prerequisites of a pinned release."""
import json
import re
from urllib.parse import quote

from ..core.dependencies import completed
from ..integrations.source import SHA


def checkpoint(tasks, issues=(), pulls=()):
    prerequisites = {key for task in tasks for key in task.get("depends_on", ())}
    return {"command": "/cr", "depends_on": [t["key"] for t in tasks if t["key"] not in prerequisites],
            "issues": sorted(issues), "pull_requests": sorted(pulls)}


def plan_checkpoint(plan):
    expected = checkpoint(plan["tasks"])
    if "closeout" not in plan:
        return expected
    recorded = plan["closeout"]
    if (plan.get("schema_version") != 2 or not isinstance(recorded, dict)
            or set(recorded) != set(expected) or recorded["command"] != "/cr"):
        raise ValueError("A v2 closeout needs /cr, depends_on, issues and pull_requests.")
    keys = {task["key"] for task in plan["tasks"]}
    deps = recorded["depends_on"]
    if (not isinstance(deps, list) or any(not isinstance(key, str) or key not in keys for key in deps)
            or len(set(deps)) != len(deps) or not set(expected["depends_on"]) <= set(deps)):
        raise ValueError("The /cr prerequisites must cover every terminal task using distinct task keys.")
    for field in ("issues", "pull_requests"):
        numbers = recorded[field]
        if (not isinstance(numbers, list) or any(type(n) is not int or n < 1 for n in numbers)
                or len(set(numbers)) != len(numbers)):
            raise ValueError(f"Use distinct positive repository numbers for closeout.{field}.")
    if set(recorded["issues"]) & set(recorded["pull_requests"]):
        raise ValueError("A GitHub number can identify only one issue or pull request.")
    return recorded


def work_report(issues, pulls, unfinished):
    return {"command": "/cr", "action": "resolve-work" if issues or pulls or unfinished else "clear",
            "issues": sorted(issues), "pull_requests": sorted(pulls), "unfinished_tasks": unfinished}


def planning_check(inventory):
    unfinished = []
    for wave in inventory.get("waves", ()):
        if not isinstance(wave, dict):
            continue
        if wave.get("dispatch") == "setup":
            unfinished.append({"plan": wave["id"], "state": "setup"})
        elif wave.get("dispatch") == "ready":
            unfinished.extend({"plan": wave["id"], "key": t["key"], "issue": t["issue"], "state": t["queue_state"]}
                              for t in wave["tasks"] if t["queue_state"] != "accepted")
    return work_report([i["number"] for i in inventory.get("open_issues", ())],
                       [p["number"] for p in inventory.get("pull_requests", ()) if p["state"] == "open"], unfinished)


def repository_work(repo, states):
    from .queue import refresh_gates

    unfinished = []
    for state in states:
        if state["phase"] == "setup":
            unfinished.append({"plan": state["id"], "state": "setup"})
            continue
        refresh_gates(repo, state)
        unfinished.extend({"plan": state["id"], "key": k, "state": t["state"], "issue": t["issue"]}
                          for k, t in state["tasks"].items() if t["state"] != "accepted")
    issues, pulls = [], []
    for item in repo.pages("/issues", state="open"):
        (pulls if "pull_request" in item else issues).append(item["number"])
    return work_report(issues, pulls, unfinished)


# A closed manual issue whose last comment shows a failing settings check still needs its owner.
DRIFT = re.compile(r'"clean"\s*:\s*false|\bexit(?: code| status)? 1\b', re.I)


def _item(kind, actor, command, reason, **where):
    return {"kind": kind, **where, "next_actor": actor, "command": command, "reason": reason}


def undispatched_plans(repo, states):
    """Manifests published on the default branch that no queue state ever dispatched.

    Plans dispatched before the per-plan queue layout have no state here, but dispatch created their
    milestone, so an existing milestone with the manifest's title also counts as dispatched.
    """
    from ..integrations.github import APIError

    dispatched = {state["id"] for state in states} | {state["manifest"] for state in states}
    base_sha, paths = repo.plan_files(repo.base)
    candidates = []
    for path in paths:
        try:
            plan = json.loads(repo.read_file(path, base_sha)[0])
        except (APIError, ValueError):
            continue  # Not a readable manifest. The planner validates manifests, this report does not.
        if (isinstance(plan, dict) and isinstance(plan.get("tasks"), list) and isinstance(plan.get("id"), str)
                and plan["id"] not in dispatched and path not in dispatched):
            candidates.append((plan, path))
    if not candidates:
        return []
    titles = {m["title"] for m in repo.pages("/milestones", state="all")}
    return [(plan["id"], path, base_sha) for plan, path in candidates if plan.get("milestone") not in titles]


def open_items(repo, states, report):
    """Name the next actor and command for every item that keeps the repository or a plan open. Read-only.

    The list is advisory. It does not change the report's action, because a release plan's own milestone
    stays open until publication closes it.
    """
    from ..integrations.publication import _find_release

    name, items, linked = repo.name, [], set()
    for state in states:
        plan = state["id"]
        if state["phase"] == "setup":
            items.append(_item("dispatch-setup", "owner",
                               f"gh-multiagent dispatch {state['manifest']} --repo {name} --ref {state['revision']} --session PLANNER",
                               "Dispatch stopped during setup. Retry with the same revision and planner session.", plan=plan))
            continue
        rows = state["tasks"]
        if state.get("parent"):
            linked.add(state["parent"]["issue"])  # The plan parent issue closes with its last accepted task.
        for key, row in sorted(rows.items()):
            where = {"plan": plan, "key": key, "issue": row["issue"]}
            linked.add(row["issue"])
            if row.get("pr"):
                linked.add(row["pr"])
            status = row["state"]
            if status == "ready":
                items.append(_item("ready", "worker", f"gh-multiagent prompt {plan} --repo {name} --short",
                                   "Ready to claim. Paste the printed /ep handoff into a worker session.", **where))
            elif status == "doing":
                items.append(_item("claimed", "worker", f"gh-multiagent ep --repo {name} --plan {plan} --session {row.get('owner')}",
                                   f"Claimed by {row.get('owner')}. That session resumes it, or releases the claim.", **where))
            elif status == "blocked":
                items.append(_item("blocked", "worker", f"gh-multiagent status {plan} --repo {name}",
                                   "Waits for its prerequisites. Their own items name who acts next.", **where))
            elif status == "manual":
                items.append(_item("manual", "owner", f"https://github.com/{name}/issues/{row['issue']}",
                                   f"Human task for @{row.get('manual_owner')}. Follow its acceptance and close it as completed.", **where))
            elif status == "review":
                pr = repo.api(f"/pulls/{row['pr']}")
                if pr.get("merged_at"):
                    items.append(_item("merged-not-accepted", "reviewer",
                                       f"gh-multiagent accept {plan} {key} --repo {name} --session REVIEWER --head {pr['head']['sha']}",
                                       f"PR #{row['pr']} is merged but the task is not accepted. The independent reviewer records it.",
                                       pr=row["pr"], **where))
                else:
                    items.append(_item("review", "reviewer", f"gh-multiagent prompt {plan} --repo {name} --review",
                                       f"PR #{row['pr']} at {row['head']} waits for an independent reviewer. The owner authorizes "
                                       "that session once for the plan.", pr=row["pr"], **where))
            if row.get("execution") == "manual" and status == "accepted":
                comments = list(repo.pages(f"/issues/{row['issue']}/comments"))
                if comments and DRIFT.search(comments[-1].get("body") or ""):
                    items.append(_item("manual-drift", "owner", f"https://github.com/{name}/issues/{row['issue']}",
                                       "The manual issue is closed but its last recorded check still fails. Apply the remaining "
                                       "settings, rerun the check and record a clean result.", **where))
        if rows and all(row["state"] == "accepted" for row in rows.values()):
            items.extend(_finished_plan(repo, state, _find_release))
    for plan, path, sha in undispatched_plans(repo, states):
        items.append(_item("undispatched", "owner", f"gh-multiagent dispatch {path} --repo {name} --ref {sha} --session PLANNER",
                           "Published on the default branch but never dispatched. Dispatch it, or supersede it in the next "
                           "/cp design.", plan=plan, manifest=path))
    for number in report.get("issues", ()):
        if number not in linked:
            items.append(_item("unplanned-issue", "owner", f"/cp --repo {name}",
                               "Open issue outside every plan. /cp lists it under orphan_triage with a suggestion.", issue=number))
    for number in report.get("pull_requests", ()):
        if number not in linked:
            items.append(_item("unplanned-pr", "owner", f"https://github.com/{name}/pull/{number}",
                               "Open pull request that no plan task submitted. Review, link or close it.", pr=number))
    return items


def advisory_items(repo, states, report):
    """open_items that can never stop /cr. A failure becomes one item naming the error."""
    from ..integrations.github import APIError

    try:
        return open_items(repo, states, report)
    except (APIError, ValueError, KeyError, TypeError) as error:
        return [_item("open-items-unavailable", "owner", f"gh-multiagent cr --repo {repo.name} --preview",
                      f"Could not list the open items: {error}. The rest of the report is complete.")]


def _finished_plan(repo, state, find_release):
    """Milestone and release follow-ups for a plan whose tasks are all accepted."""
    name, plan, number = repo.name, state["id"], state["milestone"]
    milestone = repo.api(f"/milestones/{number}")
    tag = (state.get("delivery") or {}).get("release_tag")
    if tag:
        manifest = json.loads(repo.read_file(state["manifest"], state["revision"])[0])
        tag = (manifest.get("delivery") or {}).get("release_tag")
    if tag:
        release = find_release(repo, tag)
        if not release or release["draft"] or milestone["state"] == "open":
            return [_item("release-unpublished" if not release or release["draft"] else "release-unfinished", "owner",
                          f"gh-multiagent cr --repo {name} --plan {plan} --ref FULL_TESTED_SHA --asset PATH",
                          f"Every task is accepted and {tag} is authorized. Test the default-branch head, build the planned assets "
                          "and publish from a session that may write releases, which then closes the milestone.",
                          plan=plan, tag=tag, milestone=number)]
        return []
    if milestone["state"] == "open":
        return [_item("open-milestone", "owner", f"gh api -X PATCH repos/{name}/milestones/{number} -f state=closed",
                      f"Every task of {plan} is accepted and the plan requests no release. Close the milestone.",
                      plan=plan, milestone=number)]
    return []


def check_prerequisites(repo, manifest, revision):
    from ..core.formal import formal_change, human_signoff
    from .planning import dispatched_waves
    from ..integrations.publication import _includes

    record = plan_checkpoint(manifest)
    for number in record["issues"]:
        issue = repo.api(f"/issues/{number}")
        if "pull_request" in issue or not completed(issue):
            raise ValueError(f"The plan requires issue #{number} to be closed as completed.")
    # A previously open PR may belong to a different wave with its own named lead.
    pinned = {}
    if record["pull_requests"]:
        for wave in dispatched_waves(repo)[1]:
            matching = {key: row["pr"] for key, row in wave.get("tasks", {}).items()
                        if row.get("pr") in record["pull_requests"]}
            if matching:
                plan = json.loads(repo.read_file(wave["manifest"], wave["revision"])[0])
                for task in plan["tasks"]:
                    if task["key"] in matching:
                        pinned.setdefault(matching[task["key"]], []).append(task)
    for number in record["pull_requests"]:
        pr = repo.api(f"/pulls/{number}")
        merge = pr.get("merge_commit_sha") or ""
        if not pr.get("merged_at") or not SHA.fullmatch(merge):
            raise ValueError(f"The plan requires PR #{number} to be merged.")
        for task in pinned.get(number, [{}]):
            if formal_change(repo, number, pr, task):
                human_signoff(repo, number, pr, task)
        _includes(repo, merge, revision)


def default_head(repo):
    return repo.api("/commits/" + quote(repo.base, safe=""))["sha"]


def require_clear(repo, manifest, revision, *, require_tip=True):
    from .planning import dispatched_waves

    check_prerequisites(repo, manifest, revision)
    work = repository_work(repo, dispatched_waves(repo)[1])
    if work["action"] != "clear":
        raise ValueError("Repository work remains: " + json.dumps(work, sort_keys=True))
    if require_tip and default_head(repo) != revision:
        raise ValueError(f"Test the current {repo.base} head before publishing.")


def check_release(repo, plan_id=None, revision=None, assets=(), *, preview=False):
    from .planning import dispatched_waves
    from ..integrations.publication import (_delivery_evidence, _find_release, _match_tag, _requested_assets, _tag_commit, _verify_owned_draft, _verify_release_assets, publish_release, validate_delivery)

    if revision is not None and not SHA.fullmatch(revision):
        raise ValueError("Use the full tested default-branch commit SHA for --ref.")
    if assets and not revision:
        raise ValueError("Supply the tested --ref with release assets.")
    _, states = dispatched_waves(repo)
    report = {"repository": repo.name, **repository_work(repo, states)}
    if not revision or preview:  # Publication reports its receipt. The check lists who acts next.
        report["open_items"] = advisory_items(repo, states, report)
    if not plan_id and report["action"] != "clear":
        return report
    candidates, previous = [], []
    for state in states:
        if plan_id and state["id"] != plan_id:
            continue
        manifest = json.loads(repo.read_file(state["manifest"], state["revision"])[0])
        policy = manifest.get("delivery") or {}
        if not policy.get("release_tag"):
            continue
        tag = validate_delivery(policy)["release_tag"]
        entry = (state, manifest, tag)
        if state["phase"] == "setup" or repo.api(f"/milestones/{state['milestone']}")["state"] == "open":
            candidates.append(entry)
        else:
            previous.append(entry)
    if plan_id and not (candidates or previous):
        raise ValueError(f"No dispatched release plan named {plan_id}.")
    if report["action"] != "clear":
        return report
    tip = default_head(repo)
    if not candidates:
        candidates = [entry for entry in previous if plan_id or _tag_commit(repo, entry[2]) == tip]
    if len(candidates) != 1:
        return {**report, "action": "choose-release" if candidates else "plan-release",
                "plans": [state["id"] for state, _, _ in candidates], "default_revision": tip}
    state, manifest, tag = candidates[0]
    plan_id = state["id"]
    result = {**report, "plan": plan_id, "tag": tag, "default_revision": tip, "closeout": plan_checkpoint(manifest)}
    release = _find_release(repo, tag)
    published = release and not release["draft"]
    if published:
        tagged = _tag_commit(repo, tag)
        if not tagged:
            raise ValueError(f"Published release {tag} has no Git tag.")
        if revision:
            _match_tag(tag, tagged, revision)
        if SHA.fullmatch(release.get("target_commitish") or ""):
            _match_tag(tag, tagged, release["target_commitish"])
        tested = tagged
    else:
        tested = revision or tip
        if tested != tip:
            raise ValueError(f"Test the current {repo.base} head before publishing.")
        if release:
            _verify_owned_draft(repo, state, release, tag, tested)
    if revision and not preview:
        if published:
            check_prerequisites(repo, manifest, tested)
        receipt = publish_release(repo, plan_id, revision, assets, repository_wide=True)
        return {**result, **receipt, "action": receipt.get("action", "released")}
    if not published:
        tagged = _tag_commit(repo, tag)
        if tagged is not None:
            _match_tag(tag, tagged, tested)
    _delivery_evidence(repo, plan_id, tested)
    check_prerequisites(repo, manifest, tested)
    if published:
        digests = _requested_assets(release)
        _verify_release_assets(repo, release, {name: (None, digest) for name, digest in digests.items()})
        finalized = repo.api(f"/milestones/{state['milestone']}")["state"] == "closed"
        return {**result, "action": "released" if finalized else "finish-release", "revision": tested,
                "url": release["html_url"], "assets": sorted(digests)}
    return {**result, "action": "verify-release", "revision": tested}
