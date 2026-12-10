#!/usr/bin/env python3
"""Find executable work, handoffs and waiting events in a published tooling milestone."""

import argparse
from functools import cache
import json
import os
from pathlib import Path
import re
from runpy import run_path
import sys
from urllib.parse import quote, unquote, urlencode


ROOT = Path(__file__).resolve().parents[2]
TRACK = run_path(str(Path(__file__).with_name("iteration-tracking.py")))
TrackingError = TRACK["TrackingError"]
REPO = "duongtu-codex/Gui3-UIUX-Conventions"
WEB = f"https://github.com/{REPO}"
SHA = re.compile(r"[0-9a-f]{40}")
SESSION = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,127}")
MARKER = "GUI3 workflow branch claim v1\n"
HANDOFF_MARKER = "GUI3 workflow branch handoff v1\n"
ACTIONABLE = {"ready", "resume", "review_pr", "fix_pr", "reconcile", "publish_plan", "recover_plan"}


def missing(error):
    return re.search(r"\b404\b|\bNot Found\b", str(error), re.I) is not None


def outcome(state, action, **fields):
    return {"state": state, "action": action, **fields}


def same_repo_main(pull):
    base = pull.get("base") or {}
    return base.get("ref") == "main" and (base.get("repo") or {}).get("full_name") == REPO


def ref_name(name):
    return (isinstance(name, str) and re.fullmatch(r"[a-zA-Z0-9_/-][a-zA-Z0-9._/-]*", name)
            and ".." not in name and all(p and not p.startswith(".") and not p.endswith((".", ".lock")) for p in name.split("/")))


def declares_issue(text, number):
    return bool(re.search(rf"{re.escape(WEB)}/issues/{number}(?![0-9])|(?<![A-Za-z0-9_/])#{number}\b",
                          TRACK["strip_fences"](text or "")))


def exact_status(output):
    lines = TRACK["strip_fences"](output).splitlines()
    statuses = [line for line in lines if re.match(r"^ {0,3}(?:\*\*)?Status[:*]", line, re.I)]
    if len(statuses) == 1:
        match = re.fullmatch(r"\*\*Status:\*\* (Pending|Blocked|Complete)\.", statuses[0])
        if match:
            return match[1].lower()
    return "invalid" if output else "missing"


def filed_delivery(prompt, output, pull, github, pin):
    """Match the pinned acceptance IDs to verified returns and the immutable delivery."""
    content = TRACK["strip_fences"](output)
    deliveries = [line for line in content.splitlines() if line.startswith("**Delivery.** ")]
    immutable = re.escape(WEB) + r"/(?:(?:commit|tree|blob)/|pull/[1-9]\d*/commits/)([0-9a-f]{40})(?=[/#?\s)>]|$)"
    if len(deliveries) != 1:
        return False
    revisions = set(re.findall(immutable, deliveries[0])) - {pin}
    links = set(re.findall(re.escape(WEB) + r"/pull/([1-9]\d*)\b", deliveries[0]))
    if not revisions or (links and str(pull["number"]) not in links):
        return False
    section = TRACK["strip_fences"](prompt).partition("**Acceptance.**")[2]
    section = re.split(r"^(?:\*\*|#)", section, flags=re.M)[0]
    required = re.findall(r"^- (A[1-9]\d*) · \S", section, re.M)
    table = re.split(r"^\|\s*Check\s*\|\s*Result\s*\|\s*Receipt\s*\|[ \t]*$", content, flags=re.M)
    if len(table) != 2:
        return False
    rows = []
    for line in table[1].strip().splitlines()[1:]:
        if not line.startswith("|"):
            break
        cells = [cell.strip() for cell in re.split(r"(?<!\\)\|", line.strip()[1:-1])]
        if len(cells) != 3:
            return False
        rows.append(cells)
    if (not required or len(set(required)) != len(required) or sorted(required) != sorted(r[0] for r in rows)
            or any(result.strip().partition(" · ")[0] != "Verified" or not re.search(r"https://[\w.-]+/[^\s<>()\[\]]+", receipt)
                   for _, result, receipt in rows)):
        return False
    if pull["merge_commit_sha"] in revisions:
        return True
    return any(commit["sha"] in revisions for commit in github._pages(f"pulls/{pull['number']}/commits"))


def validate_manifest(data):
    if (not isinstance(data, dict) or data.get("repository") != REPO or type(data.get("milestone")) is not int
            or data["milestone"] < 1 or not isinstance(data.get("tasks"), list)):
        raise TrackingError("The main dispatch manifest needs this repository, a positive milestone and a task list.")
    seen_issues, seen_slots, seen_branches = set(), set(), set()
    for task in data["tasks"]:
        if not isinstance(task, dict):
            raise TrackingError("Invalid dispatch task.")
        number, slot, branch, plan = (task.get(k) for k in ("issue", "slot", "branch", "plan_pr"))
        if (type(number) is not int or number < 1 or type(plan) is not int or plan < 1
                or not isinstance(slot, str) or not re.fullmatch(r"0[1-9]|[1-9][0-9]", slot)
                or not ref_name(branch) or not branch.startswith("work/")
                or number in seen_issues or slot in seen_slots or branch in seen_branches):
            raise TrackingError("Every dispatch task needs a distinct Issue, numbered slot, work/ branch and planning PR.")
        seen_issues.add(number)
        seen_slots.add(slot)
        seen_branches.add(branch)
    return data


def marker(target, task, pin, base, session):
    data = {"scope": target.scope, "issue": task["issue"], "slot": task["slot"], "branch": task["branch"],
            "plan": pin, "main": base, "session": session}
    return MARKER + json.dumps(data, sort_keys=True, separators=(",", ":"))


def handoff_marker(target, task, pin, head, previous, session):
    data = {"scope": target.scope, "issue": task["issue"], "slot": task["slot"], "branch": task["branch"],
            "plan": pin, "head": head, "from": previous, "session": session}
    return HANDOFF_MARKER + json.dumps(data, sort_keys=True, separators=(",", ":"))


class GitHub(TRACK["GhClient"]):
    def __init__(self):
        super().__init__(REPO)

    def api(self, route, method="GET", body=None):
        args = ["api", "--method", method, f"repos/{self.repo}/{route}"]
        if body is None:
            return self._json(args)
        return self._json([*args, "--input", "-"], json.dumps(body))

    def optional(self, route):
        try:
            return self.api(route)
        except TrackingError as error:
            if missing(error):
                return None
            raise

    def branch(self, name):
        result = self.optional("git/ref/heads/" + quote(name, safe="/"))
        if result is None:
            return None
        obj = result["object"]
        if obj.get("type") != "commit" or not SHA.fullmatch(obj.get("sha") or ""):
            raise TrackingError(f"Invalid commit reference for {name}.")
        return obj["sha"]

    @cache
    def file_at(self, sha, path):
        return super().read_file(sha, path)

    @cache
    def git_commit(self, sha):
        return self.api(f"git/commits/{sha}")

    def compare(self, base, head, page=1, limit=100):
        return self.api(f"compare/{base}...{head}?per_page={limit}&page={page}")

    @cache
    def ancestor(self, base, head):
        return base == head or self.compare(base, head, limit=1)["merge_base_commit"]["sha"] == base

    def work_prs(self, branch):
        query = urlencode({"state": "all", "base": "main", "head": self.repo.split("/")[0] + ":" + branch})
        return [pr for pr in self._pages("pulls?" + query) if same_repo_main(pr) and pr["head"]["ref"] == branch
                and (pr["head"].get("repo") or {}).get("full_name") == REPO]

    def owner(self, target, task, pin, main, head):
        """Recognize the original empty, single-parent claim and any verified fast-forward handoff chain."""
        claims, handoffs, page = [], [], 1
        while True:
            chunk = self.compare(pin, head, page)
            if chunk["merge_base_commit"]["sha"] != pin:
                return None
            for commit in chunk["commits"]:
                if len(commit.get("parents", ())) != 1:
                    continue
                meta = commit["commit"]
                message = meta.get("message", "")
                parent = commit["parents"][0]["sha"]
                if message.startswith(MARKER):
                    try:
                        session = json.loads(message[len(MARKER):])["session"]
                    except (KeyError, ValueError, TypeError):
                        continue
                    if (isinstance(session, str) and SESSION.fullmatch(session)
                            and message == marker(target, task, pin, parent, session)
                            and self.ancestor(pin, parent) and self.ancestor(parent, main)
                            and self.git_commit(parent)["tree"]["sha"] == meta["tree"]["sha"]):
                        claims.append((commit["sha"], session))
                elif message.startswith(HANDOFF_MARKER):
                    try:
                        payload = json.loads(message[len(HANDOFF_MARKER):])
                        previous, session = payload["from"], payload["session"]
                    except (KeyError, ValueError, TypeError):
                        continue
                    if (isinstance(previous, str) and isinstance(session, str) and previous != session
                            and SESSION.fullmatch(previous) and SESSION.fullmatch(session)
                            and message == handoff_marker(target, task, pin, parent, previous, session)
                            and self.git_commit(parent)["tree"]["sha"] == meta["tree"]["sha"]):
                        handoffs.append((commit["sha"], parent, previous, session))
            if len(chunk["commits"]) < 100:
                break
            page += 1
        if len(claims) != 1:
            return None
        anchor, current = claims[0]
        for sha, parent, previous, session in handoffs:
            if previous != current or not self.ancestor(anchor, parent):
                return None
            anchor, current = sha, session
        return current

    def claim(self, target, task, pin, main, session):
        commit = self.api("git/commits", "POST", {"message": marker(target, task, pin, main, session),
                                                 "parents": [main], "tree": self.git_commit(main)["tree"]["sha"]})
        try:
            self.api("git/refs", "POST", {"ref": "refs/heads/" + task["branch"], "sha": commit["sha"]})
        except TrackingError:
            # Also recover a lost success response. An existing ref is always preserved.
            head = self.branch(task["branch"])
            if not head:
                raise
            return self.owner(target, task, pin, main, head) == session
        return True

    def completed_handoff(self, target, task, pin, main, head, expect_head, previous, session):
        """Confirm that head is the direct fast-forward handoff commit from expect_head to session."""
        if head == expect_head or self.owner(target, task, pin, main, head) != session:
            return False
        try:
            chunk = self.compare(expect_head, head, limit=2)
        except (TrackingError, KeyError):
            return False
        if chunk.get("merge_base_commit", {}).get("sha") != expect_head or len(chunk.get("commits", ())) != 1:
            return False
        commit = chunk["commits"][0]
        meta = commit["commit"]
        return (commit.get("sha") == head and len(commit.get("parents", ())) == 1
                and commit["parents"][0]["sha"] == expect_head
                and meta.get("message") == handoff_marker(target, task, pin, expect_head, previous, session)
                and self.git_commit(expect_head)["tree"]["sha"] == meta["tree"]["sha"])

    def transfer(self, target, task, pin, main, expect_head, previous, session):
        commit = self.api("git/commits", "POST", {
            "message": handoff_marker(target, task, pin, expect_head, previous, session),
            "parents": [expect_head],
            "tree": self.git_commit(expect_head)["tree"]["sha"],
        })
        try:
            self.api("git/refs/heads/" + quote(task["branch"], safe="/"), "PATCH",
                     {"sha": commit["sha"], "force": False})
        except TrackingError:
            head = self.branch(task["branch"])
            if head and self.completed_handoff(target, task, pin, main, head, expect_head, previous, session):
                return head
            raise TrackingError(f"Could not fast-forward {task['branch']} from {expect_head}; rescan its current head and owner.")
        return commit["sha"]

    def checks(self, head, branch):
        path = ROOT / "tools/workflows/skills/gui3-plan-and-dispatch/merge_gate.py"
        if not path.is_file():
            raise TrackingError("Update this checkout to the tooling revision with the exact-head Repository checks reader.")
        return run_path(str(path))["repository_checks"](self.api, head, branch)

    def planning_handoff(self, target, issue, main):
        """Look for a planning branch or PR actually tied to this unregistered card."""
        number = issue["number"]
        text = "\n".join([issue.get("body") or "", *(c.get("body") or "" for c in self._pages(f"issues/{number}/comments"))])
        main_plan = self.file_at(main, target.path("plan.md"))
        for n in dict.fromkeys(re.findall(re.escape(WEB) + r"/pull/([1-9]\d*)", text)):
            pr = self.optional(f"pulls/{n}")
            if pr and same_repo_main(pr) and pr.get("state") == "open":
                plan = self.file_at(pr["head"]["sha"], target.path("plan.md"))
                if plan != main_plan and declares_issue(plan, number):
                    return outcome("recover_plan", f"Review and publish planning PR #{n}, then file its dispatch on main.", pr=pr["html_url"])
        sources = re.findall(re.escape(WEB) + r"/tree/([^\s)>#]+)|\x60((?:plan/|ccr-)[^\x60\s]+)\x60", text)
        for candidate in dict.fromkeys(unquote(url or name) for url, name in sources):
            if ref_name(candidate):
                sha = self.branch(candidate)
                draft = self.file_at(sha, target.path("plan.md")) if sha else None
                if draft != main_plan and declares_issue(draft, number) and not self.ancestor(sha, main):
                    return outcome("recover_plan", f"Open or recover the planning PR from {candidate} and publish its dispatch.",
                                   branch=candidate, branch_url=f"{WEB}/tree/{sha}")
        return outcome("publish_plan", "Publish this Issue's plan, pinned prompt, initial output and dispatch entry on main.")


def repo_issue(dependency):
    return dependency.get("repository_url") == f"https://api.github.com/repos/{REPO}" or (
        (dependency.get("html_url") or "").startswith(WEB + "/issues/"))


class Board:
    def __init__(self, target, github):
        self.target, self.github = target, github

    def assignment(self, task, issue, main, plans):
        number, slot, plan_pr = task["issue"], task["slot"], task["plan_pr"]
        if plan_pr not in plans:
            plans[plan_pr] = self.github.optional(f"pulls/{plan_pr}")
        pull = plans[plan_pr]
        pr_url = f"{WEB}/pull/{plan_pr}"
        if not pull or not same_repo_main(pull) or not pull.get("merged_at"):
            return None, outcome("recover_plan", f"Publish the planning PR to this repository's main before execution.", plan_pr=pr_url)
        pin = pull.get("merge_commit_sha") or ""
        if not SHA.fullmatch(pin) or not self.github.ancestor(pin, main):
            return None, outcome("recover_plan", "Reconcile the planning merge with the current main history.", plan_pr=pr_url)
        files = [self.target.path("plan.md"), self.target.path("prompts", slot + ".md"), self.target.path("outputs", slot + ".md")]
        plan, prompt, initial = (self.github.file_at(pin, path) for path in files)
        body = TRACK["strip_fences"](issue.get("body") or "")
        key = self.target.key(slot)
        if TRACK["issue_keys"](body) != [key]:
            return None, outcome("recover_plan", f"File the canonical assignment key {key} on this Issue.", plan_pr=pr_url)
        linked = [re.compile(rf"\]\((?:\./)?{role}/{slot}\.md(?:#[^)]*)?\)") for role in ("prompts", "outputs")]
        plan = TRACK["strip_fences"](plan)
        slot_cells = [line.split("|")[1] for line in plan.splitlines() if line.startswith("|") and all(link.search(line) for link in linked)]
        assignments = [cell for cell in slot_cells if re.search(r"#\d+|/issues/\d+", cell)]
        assigned = (any(declares_issue(cell, number) for cell in assignments) if assignments else
                    any(declares_issue(line, number) for line in TRACK["strip_fences"](prompt).splitlines()
                        if line.startswith(("**Assignment.", "**Dispatch."))))
        if not (prompt and assigned and exact_status(initial) in ("pending", "complete") and all(link.search(plan) for link in linked)):
            return None, outcome("recover_plan", "Recover the linked plan, slot prompt and initial status at the planning merge.", plan_pr=pr_url)
        links = [f"{WEB}/blob/{pin}/{path}" for path in files]
        if not all(link in body for link in links):
            return None, outcome("recover_plan", "File the three immutable assignment links on the Issue.", plan_pr=pr_url)
        # A planning record alone grants no write. Closed historical returns can still be verified.
        if issue.get("state") == "open" and f"<!-- gui3-execution-dispatch: {key} -->" not in body.splitlines():
            return None, outcome("await_dispatch", "Obtain the execution dispatch from the coordinator.", plan_pr=pr_url)
        return pin, {"plan_pr": pr_url, "plan_number": plan_pr, "pin": pin, "prompt": links[1], "output": f"{WEB}/blob/{main}/{files[2]}"}

    def pr_action(self, pull, branch):
        pr, head = pull["number"], pull["head"]["sha"]
        check = self.github.checks(head, branch)
        fields = dict(pr=pull["html_url"], head=head, check_run=check.get("run_url"), checks=check.get("holds", []))
        codes = {h["code"] for h in check["holds"]}
        if pull.get("mergeable") is False or "checks-failed" in codes:
            return outcome("fix_pr", f"Repair the conflict or failed Repository checks on PR #{pr}, then recheck its new head.", **fields)
        if codes:
            if ("checks-missing" in codes and check.get("run_id") and "checks-pending" not in codes
                    and self.github.api(f"actions/runs/{check['run_id']}")["status"] == "completed"):
                return outcome("fix_pr", f"Inspect missing required jobs and rerun the check workflow for PR #{pr}.", **fields)
            return outcome("wait_ci", f"Wait for the exact-head Repository checks on PR #{pr}, then rescan.", **fields)
        if pull.get("draft"):
            return outcome("fix_pr", f"Finish the draft return on PR #{pr} and request review.", **fields)
        if pull.get("mergeable") is None:
            return outcome("wait_pr", f"Wait for GitHub to calculate mergeability for PR #{pr}, then rescan.", **fields)
        return outcome("review_pr", f"Review the verified head of PR #{pr} and integrate through the assigned reviewer.", **fields)

    def inspect(self, task, issue, main, session, plans):
        gh, number = self.github, issue["number"]
        if issue.get("state_reason") == "not_planned":
            return outcome("cancelled", "Resolve or explicitly record this cancelled scope with the coordinator.")
        pin, info = self.assignment(task, issue, main, plans)
        if not pin:
            return info
        output = gh.file_at(main, self.target.path("outputs", task["slot"] + ".md"))
        status = exact_status(output)
        info.update(output_status=status, branch=task["branch"])
        pulls = gh.work_prs(task["branch"])
        opened = [p for p in pulls if p["state"] == "open"]
        merged = [p for p in pulls if p.get("merged_at") and declares_issue(p.get("body"), number)
                  and SHA.fullmatch(p.get("merge_commit_sha") or "") and gh.ancestor(p["merge_commit_sha"], main)]
        if len(opened) > 1:
            return {**info, **outcome("reconcile", "Resolve the multiple open PRs on this assignment branch.")}
        if opened:
            pull = gh.pull(opened[0]["number"])
            if (pull["state"] != "open" or not same_repo_main(pull) or pull["head"]["ref"] != task["branch"]
                    or (pull["head"].get("repo") or {}).get("full_name") != REPO):
                return {**info, **outcome("reconcile", "Rescan the changed work PR and verify its canonical branch.", pr=pull["html_url"])}
            if not declares_issue(pull.get("body"), number):
                return {**info, **outcome("reconcile", "Link the open work PR to its canonical Issue.", pr=pull["html_url"])}
            branch_head = gh.branch(task["branch"])
            if branch_head:
                info.update(owner=gh.owner(self.target, task, pin, main, branch_head),
                            branch_url=f"{WEB}/tree/{branch_head}")
            return {**info, **self.pr_action(pull, task["branch"])}
        if merged:
            pr = max(merged, key=lambda p: p["merged_at"])
            info.update(pr=pr["html_url"], merge=pr["merge_commit_sha"])
            if issue["state"] == "closed" and issue.get("state_reason") == "completed" and status == "complete" and filed_delivery(
                    gh.file_at(pin, self.target.path("prompts", task["slot"] + ".md")), output, pr, gh, pin):
                return {**info, **outcome("complete", "Verified merged work, completed closure and the filed handoff on main.")}
            return {**info, **outcome("reconcile", "Verify the merged return, file its Complete output on main and reconcile Issue closure.")}
        if issue["state"] != "open" or status == "complete" or pulls:
            return {**info, **outcome("reconcile", "Recover the Issue-linked merged work PR or reopen the scoped return.")}
        if status != "pending":
            return {**info, **outcome("blocked" if status == "blocked" else "missing",
                                      "Recover the current slot output or resolve its filed blocker before execution.")}
        head = gh.branch(task["branch"])
        if head:
            owner = gh.owner(self.target, task, pin, main, head)
            mine = session is not None and owner == session
            return {**info, **outcome("resume" if mine else "active",
                                      "Resume your claimed work and open its PR." if mine else "Follow the existing work branch to its PR or owner handoff.",
                                      owner=owner, head=head, branch_url=f"{WEB}/tree/{head}")}
        return {**info, **outcome("ready", "Claim the scoped work branch and execute its pinned prompt.")}

    def proven_dependencies(self, main, rows, dependencies, plans, manifest):
        """Verify local predecessor returns at the same main, including tasks in other milestones."""
        graph, facts = dict(dependencies), {n: dict(row) for n, row in rows.items()}
        candidates = {n for n, row in rows.items() if row["state"] == "complete"}
        seen, scopes, errors = set(rows), {self.target.scope: manifest}, {}
        pending = [d for deps in graph.values() for d in deps]
        while pending:
            edge = pending.pop()
            number = edge["number"]
            if not repo_issue(edge) or number in seen or edge.get("state_reason") == "not_planned":
                continue
            seen.add(number)
            try:
                issue = self.github.optional(f"issues/{number}")
                keys = TRACK["issue_keys"]((issue or {}).get("body") or "")
                if len(keys) != 1 or issue["state"] != edge.get("state") or "pull_request" in issue:
                    continue
                scope, slot = keys[0].rsplit("/", 1)
                other = Board(TRACK["Target"].parse(scope), self.github)
                if scope not in scopes:
                    raw = self.github.file_at(main, other.target.path("dispatch.json"))
                    scopes[scope] = validate_manifest(json.loads(raw)) if raw else None
                dispatch = scopes[scope]
                if not dispatch or dispatch["milestone"] != (issue.get("milestone") or {}).get("number"):
                    continue
                task = next((t for t in dispatch["tasks"] if (t["issue"], t["slot"]) == (number, slot)), None)
                if task:
                    fact = other.inspect(task, issue, main, None, plans)
                    graph[number] = self.github.prerequisites(number)
                    facts[number] = {**fact, "issue": number, "url": issue["html_url"]}
                    if fact["state"] == "complete":
                        candidates.add(number)
                    pending.extend(graph[number])
            except (TrackingError, OSError, ValueError, KeyError, TypeError) as error:
                errors[number] = str(error)

        # Accept verified leaves first. No cycle, cancelled Issue or unknown local return can release work.
        verified = set()
        def released(d):
            return (d.get("html_url") and d.get("state") == "closed" and d.get("state_reason") == "completed"
                    and (not repo_issue(d) or d["number"] in verified))
        while new := {n for n in candidates - verified if all(released(d) for d in graph.get(n, []))}:
            verified.update(new)
        waiting = outcome("blocked", "Wait for verified completion of the listed prerequisite Issues, then rescan.")
        held_states = {"ready", "resume", "complete", "review_pr"}
        for n, fact in facts.items():
            if fact["state"] in held_states and any(not released(d) for d in graph.get(n, [])):
                fact.update(waiting)

        # Connect a waiting card to an actual work/CI event, also through nested predecessors.
        in_flight = {"wait_ci", "wait_pr", "active"}
        can_start = {"ready", "resume", "fix_pr", "review_pr"}
        activity = {n: n for n, row in facts.items() if row["state"] in in_flight
                    or row["state"] in can_start and all(released(d) for d in graph.get(n, []))}
        while True:
            reached = {n: activity[d["number"]] for n, deps in graph.items() if n not in activity
                       for d in deps if repo_issue(d) and not released(d) and d["number"] in activity}
            if not reached:
                break
            activity.update(reached)

        for number, deps in dependencies.items():
            if not deps:
                continue
            row = rows[number]
            def describe(d):
                result = dict(issue=d["number"], state=d.get("state"), reason=d.get("state_reason"),
                              url=d.get("html_url"), external=not repo_issue(d))
                if repo_issue(d) and d["number"] in errors:
                    result["error"] = errors[d["number"]]
                return result
            row["prerequisites"] = [describe(d) for d in deps]
            blockers = []
            for d in deps:
                if released(d):
                    continue
                blocker = describe(d)
                if repo_issue(d) and d["number"] in facts:
                    origin = activity.get(d["number"], d["number"])
                    upstream = facts[origin]
                    blocker["upstream"] = {k: upstream[k] for k in ("issue", "state", "action", "url", "pr", "branch_url", "check_run") if upstream.get(k)}
                    blocker["work_in_progress"] = d["number"] in activity
                blockers.append(blocker)
            if blockers:
                row["blockers"] = blockers
                if row["state"] in held_states:
                    row.update(waiting)

    def scan(self, session=None):
        gh, directory = self.github, self.target.directory
        main = gh.branch("main")
        if not main:
            raise TrackingError("The authoritative main branch is unavailable.")
        data = gh.file_at(main, self.target.path("dispatch.json"))
        if data is None:
            # A known milestone can already carry original planning branches before dispatch exists.
            plan_link = f"{WEB}/blob/main/{self.target.path('plan.md')}"
            matched = [m for m in gh.milestones() if TRACK["milestone_matches"](m, self.target)
                       or plan_link in (m.get("description") or "")]
            if len(matched) != 1:
                return {"directory": directory, "main": main, "milestone": None, "state": "publish_plan", "complete": False,
                        "tasks": [], "next": "Recover or publish a planning PR and its dispatch manifest on main before claiming work."}
            milestone = matched[0]
            manifest = {"milestone": milestone["number"], "tasks": []}
        else:
            manifest = validate_manifest(json.loads(data))
            milestone = gh.milestone(manifest["milestone"])
        issues = {i["number"]: i for i in gh.milestone_issues(milestone["number"])}
        tasks = {t["issue"]: t for t in manifest["tasks"]}
        rows, plans, dependencies = {}, {}, {}
        for number in sorted(set(issues) | set(tasks)):
            issue, task = issues.get(number), tasks.get(number)
            row = {"issue": number, "url": f"{WEB}/issues/{number}"}
            if task:
                row["slot"] = task["slot"]
            try:
                if issue is None or (issue.get("milestone") or {}).get("number") != manifest["milestone"]:
                    result = outcome("missing", "Reconcile the manifest Issue with its canonical milestone.")
                elif not task:
                    result = (outcome("cancelled", "Record this cancellation with the coordinator.")
                              if issue.get("state_reason") == "not_planned" else gh.planning_handoff(self.target, issue, main))
                else:
                    result = self.inspect(task, issue, main, session, plans)
                    dependencies[number] = gh.prerequisites(number)
                if issue:
                    row["title"] = issue.get("title", "")
            except (TrackingError, OSError, KeyError, TypeError, ValueError) as error:
                result = outcome("external", f"Restore the authoritative GitHub read for Issue #{number} and rescan.", error=str(error))
            row.update(result)
            rows[number] = row
        self.proven_dependencies(main, rows, dependencies, plans, manifest)
        states = {r["state"] for r in rows.values()}
        complete = states == {"complete"}
        if complete:
            state = "complete"
        elif states & ACTIONABLE:
            state = "actionable"
        elif states & {"wait_pr", "wait_ci", "active"} or any(b.get("work_in_progress") for row in rows.values() for b in row.get("blockers", [])):
            state = "waiting"
        else:
            state = "attention"
        return {"directory": directory, "main": main, "milestone": milestone["number"], "url": milestone["html_url"],
                "state": state, "complete": complete, "tasks": list(rows.values())}

    def next(self, session=None, claim=False):
        if (session is not None and not SESSION.fullmatch(session)) or (claim and not session):
            raise TrackingError("Use a stable 1–128 character --session ID (or GUI3_BOARD_SESSION) for a claim.")
        # At most one successful branch per call. A losing worker may choose another Ready Issue.
        report = self.scan(session)
        if not claim:
            return report
        for _ in range(len(report["tasks"]) + 2):
            mine = next((r for r in report["tasks"]
                         if r["state"] == "resume" or (r["state"] == "fix_pr" and r.get("owner") == session)),
                        None)
            if mine:
                report["selection"] = mine
                return report
            ready = next((r for r in report["tasks"] if r["state"] == "ready"), None)
            if ready is None:
                return report
            # Confirm that the open assignment and its verified dependencies still match the observation.
            gh, number = self.github, ready["issue"]
            task = {k: ready[k] for k in ("issue", "slot", "branch")}
            issue = gh.optional(f"issues/{number}")
            deps = gh.prerequisites(number)
            previous = {(d["url"], d["state"], d["reason"]) for d in ready.get("prerequisites", [])}
            fresh = {(d.get("html_url"), d.get("state"), d.get("state_reason")) for d in deps}
            confirmed = dict(ready)
            if deps and previous == fresh:
                dispatch = validate_manifest(json.loads(gh.file_at(report["main"], self.target.path("dispatch.json"))))
                self.proven_dependencies(report["main"], {number: confirmed}, {number: deps}, {}, dispatch)
            if (issue and issue.get("state") == "open" and (issue.get("milestone") or {}).get("number") == report["milestone"]
                    and self.assignment(task | {"plan_pr": ready["plan_number"]}, issue, report["main"], {})[0] == ready["pin"]
                    and fresh == previous and confirmed["state"] == "ready"
                    and gh.branch("main") == report["main"] and gh.branch(ready["branch"]) is None):
                created = gh.claim(self.target, task, ready["pin"], report["main"], session)
                report = self.scan(session)
                observed = next((r for r in report["tasks"] if r["issue"] == number), None)
                if created or observed and observed.get("owner") == session:
                    # Only the reference create is atomic. A later block preserves the branch without granting execution.
                    if observed and observed["state"] == "resume" and observed.get("owner") == session:
                        report["selection"] = observed
                    else:
                        report["claim_receipt"] = {"issue": number, "branch": task["branch"], "url": ready["url"],
                                                   "state": observed["state"] if observed else "missing",
                                                   "action": observed["action"] if observed else "Reconcile the missing Issue before execution."}
                    return report
            else:
                report = self.scan(session)
        raise TrackingError("The milestone changed during claim. Rescan with the same session ID.")

    def handoff(self, number, session, to_session, expect_head):
        if (type(number) is not int or number < 1
                or not isinstance(session, str) or not SESSION.fullmatch(session)
                or not isinstance(to_session, str) or not SESSION.fullmatch(to_session)
                or session == to_session
                or not isinstance(expect_head, str) or not SHA.fullmatch(expect_head)):
            raise TrackingError("Supply a positive Issue number, distinct valid --session and --to IDs, and a 40-hex --expect-head SHA.")
        gh = self.github
        main = gh.branch("main")
        if not main:
            raise TrackingError("The authoritative main branch is unavailable.")
        raw = gh.file_at(main, self.target.path("dispatch.json"))
        if raw is None:
            raise TrackingError("Publish the iteration dispatch manifest on main before transferring a branch.")
        manifest = validate_manifest(json.loads(raw))
        task = next((t for t in manifest["tasks"] if t["issue"] == number), None)
        if task is None:
            raise TrackingError(f"Issue #{number} is not registered in {self.target.path('dispatch.json')}.")
        issue = gh.optional(f"issues/{number}")
        if (issue is None or issue.get("state") != "open" or issue.get("state_reason") == "not_planned"
                or (issue.get("milestone") or {}).get("number") != manifest["milestone"]):
            raise TrackingError(f"Issue #{number} must be open in milestone #{manifest['milestone']} to transfer its branch.")
        pin, _ = self.assignment(task, issue, main, {})
        if not pin:
            raise TrackingError(f"Issue #{number} does not have a verified execution dispatch on main.")
        if exact_status(gh.file_at(main, self.target.path("outputs", task["slot"] + ".md"))) != "pending":
            raise TrackingError(f"Slot {task['slot']} output is not Pending on main.")
        pulls = gh.work_prs(task["branch"])
        opened = [p for p in pulls if p["state"] == "open"]
        if any(p.get("merged_at") for p in pulls) or (pulls and not opened):
            raise TrackingError(f"Recover or reopen the work PR on {task['branch']} before transferring ownership.")
        if len(opened) > 1:
            raise TrackingError(f"Resolve the multiple open PRs on {task['branch']} before transferring ownership.")
        pr_url, pr_number = None, None
        if opened:
            pull = gh.pull(opened[0]["number"])
            if (pull["state"] != "open" or not same_repo_main(pull) or pull["head"]["ref"] != task["branch"]
                    or (pull["head"].get("repo") or {}).get("full_name") != REPO
                    or not declares_issue(pull.get("body"), number)):
                raise TrackingError(f"Reconcile open PR #{pull['number']} with Issue #{number} and {task['branch']} before handoff.")
            pr_url, pr_number = pull["html_url"], pull["number"]
        current_head = gh.branch(task["branch"])
        if not current_head:
            raise TrackingError(f"Work branch {task['branch']} has not been claimed.")
        if current_head != expect_head:
            if gh.completed_handoff(self.target, task, pin, main, current_head, expect_head, session, to_session):
                new_head = current_head
            else:
                raise TrackingError(f"Branch {task['branch']} is at {current_head}, expected {expect_head}.")
        else:
            current_owner = gh.owner(self.target, task, pin, main, current_head)
            if current_owner != session:
                raise TrackingError(f"Session {session} does not own {task['branch']} at {expect_head}.")
            new_head = gh.transfer(self.target, task, pin, main, expect_head, session, to_session)
        report = self.scan(session)
        receipt = {"issue": number, "slot": task["slot"], "branch": task["branch"], "url": f"{WEB}/issues/{number}",
                   "from": session, "owner": to_session, "previous_head": expect_head, "head": new_head,
                   "branch_url": f"{WEB}/tree/{new_head}"}
        if pr_url:
            receipt.update(pr=pr_url, pr_number=pr_number)
        report["handoff"] = receipt
        return report


def render(report):
    lines = [f"{report['directory']} on main {report['main']} · {report['state']}"]
    if report.get("url"):
        lines.append(report["url"])
    if report.get("next"):
        lines.append(report["next"])
    for row in report["tasks"]:
        details = [row[k] for k in ("pr", "check_run", "branch_url") if row.get(k)]
        if row["state"] in ("ready", "resume") and row.get("prompt"):
            details.append(row["prompt"])
        if row["state"] in ("recover_plan", "await_dispatch") and row.get("plan_pr"):
            details.append(row["plan_pr"])
        details.extend(d.get("url") for d in row.get("blockers", []) if d.get("url"))
        lines.append(f"#{row['issue']} {row['state']} · {row['action']} {row['url']}" + (" · " + " · ".join(details) if details else ""))
        for blocker in row.get("blockers", []):
            if upstream := blocker.get("upstream"):
                links = " · ".join(upstream[k] for k in ("url", "pr", "check_run", "branch_url") if upstream.get(k))
                lines.append(f"  Upstream #{upstream['issue']} {upstream['state']} · {upstream['action']} {links}")
        if row.get("error"):
            lines.append("  " + row["error"])
    if handoff := report.get("handoff"):
        details = [handoff["branch_url"], *([handoff["pr"]] if handoff.get("pr") else [])]
        lines.append(f"Transferred #{handoff['issue']} ({handoff['branch']}) from {handoff['from']} to {handoff['owner']} "
                     f"at {handoff['head']} · " + " · ".join(details))
    if receipt := report.get("claim_receipt"):
        lines.append(f"Branch {receipt['branch']} was reserved for #{receipt['issue']}. {receipt['action']} {receipt['url']}")
    if report.get("selection"):
        row = report["selection"]
        lines.append(f"Your assignment: #{row['issue']} · {row.get('branch', 'verify branch')} · {row.get('prompt', row['url'])}")
    return "\n".join(lines)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("iteration")
    parser.add_argument("--session", default=os.environ.get("GUI3_BOARD_SESSION"))
    parser.add_argument("--claim", action="store_true", help="Create or resume one canonical work branch")
    parser.add_argument("--handoff", type=int, metavar="ISSUE", help="Transfer this Issue's work branch to --to at --expect-head")
    parser.add_argument("--to", metavar="SESSION", help="Recipient session ID for --handoff")
    parser.add_argument("--expect-head", metavar="SHA", help="Expected 40-hex branch tip SHA for --handoff")
    parser.add_argument("--json", action="store_true", help="Print the full report as JSON")
    args = parser.parse_args(argv)
    try:
        handoff_flags = (args.handoff is not None, args.to is not None, args.expect_head is not None)
        if any(handoff_flags):
            if args.claim or not all(handoff_flags) or not args.session:
                raise TrackingError("Use --session, --handoff ISSUE, --to SESSION and --expect-head SHA together without --claim.")
            report = Board(TRACK["Target"].parse(args.iteration), GitHub()).handoff(
                args.handoff, args.session, args.to, args.expect_head
            )
        else:
            report = Board(TRACK["Target"].parse(args.iteration), GitHub()).next(args.session, args.claim)
    except (TrackingError, OSError, KeyError, TypeError, ValueError) as error:
        print(f"Could not verify this board: {error}", file=sys.stderr)
        return 1
    print(json.dumps(report, indent=2) if args.json else render(report))
    return 0


if __name__ == "__main__":
    sys.exit(main())
