"""Resolve GitHub issue dependencies in one read-through snapshot of the queues."""
import re
from dataclasses import dataclass
from graphlib import CycleError, TopologicalSorter

from ..integrations.github import APIError, Repository
from ..integrations.source import REPO

TASK_MARKER = re.compile(r"^<!-- github-multiagent ([a-z0-9][a-z0-9-]{0,59})/([a-z0-9][a-z0-9-]{0,59}) -->$", re.M)


@dataclass(frozen=True, order=True)
class IssueRef:
    repository: str
    number: int

    @property
    def url(self):
        return f"https://github.com/{self.repository}/issues/{self.number}"

    def link(self):
        return {"repository": self.repository, "issue": self.number, "url": self.url}


def issue_ref(value, repository=""):
    if type(value) is int and value > 0:
        return IssueRef(repository.casefold(), value)
    if isinstance(value, str):
        name, _, number = value.partition("#")
        if REPO.fullmatch(name) and name.split("/")[1] not in (".", "..") and re.fullmatch(r"[1-9][0-9]*", number):
            return IssueRef(name.casefold(), int(number))
    raise ValueError("Use a positive local issue number or OWNER/REPO#NUMBER for each prerequisite.")


def completed(issue):
    return issue.get("state") == "closed" and issue.get("state_reason") == "completed"


class Dependencies:
    def __init__(self, repo, load_plan):
        self.name = repo.name.casefold()
        self.repositories = {self.name: repo}
        self.issues = {}
        self.by_id = {}
        self.plans = {}
        self.incomplete = set()
        self.load_plan = load_plan

    def repository(self, name):
        if name not in self.repositories:
            self.repositories[name] = Repository(name, token=getattr(self.repositories[self.name], "token", None))
        return self.repositories[name]

    def issue(self, ref):
        if ref not in self.issues:
            issue = self.repository(ref.repository).api(f"/issues/{ref.number}")
            self.issues[ref] = issue
            if "id" in issue:
                self.by_id[issue["id"]] = ref
        return self.issues[ref]

    def native_ref(self, item):
        # A blocked_by response describes the prerequisite's repository, which may
        # differ from the repository whose dependency endpoint we are reading.
        for field, pattern in (("repository_url", r"https://api\.github\.com/repos/([^/]+/[^/]+)"),
                               ("html_url", r"https://github\.com/([^/]+/[^/]+)/issues/[0-9]+")):
            match = re.fullmatch(pattern, item.get(field) or "")
            if match and type(item.get("number")) is int:
                return issue_ref(f"{match[1]}#{item['number']}")
        return self.by_id.get(item.get("id"))

    def blocked_by(self, ref):
        try:
            yield from self.repository(ref.repository).pages(f"/issues/{ref.number}/dependencies/blocked_by")
        except APIError as error:
            if error.status not in (403, 404):
                raise
            self.incomplete.add(ref)

    def prerequisites(self, ref, row, tasks):
        declared = [issue_ref(n, ref.repository) for n in row.get("depends_on_issues", ())]
        refs = [issue_ref(tasks[key]["issue"], ref.repository) for key in row.get("depends_on", ())] + declared
        native = set()
        summary = self.issue(ref).get("issue_dependencies_summary") or {}
        total = summary.get("total_blocked_by")
        if total != 0:
            for item in self.blocked_by(ref):
                dep = self.native_ref(item)
                if dep is None:
                    # Resolve an ID-only edge against the task IDs and declared issues.
                    for candidate in declared:
                        try:
                            self.issue(candidate)
                        except APIError as error:
                            if error.status not in (403, 404):
                                raise
                    dep = self.by_id.get(item.get("id"))
                if dep is None:
                    self.incomplete.add(ref)
                    continue
                if "state" in item and "body" in item:
                    self.issues.setdefault(dep, item)
                native.add(dep)
        if type(total) is int and len(native) < total:
            self.incomplete.add(ref)
        return list(dict.fromkeys(refs + sorted(native)))

    def queue(self, name, plan_id):
        key = name, plan_id
        if key not in self.plans:
            repo = self.repository(name)
            try:
                state, _ = self.load_plan(repo, plan_id)
            except APIError as error:
                if error.status != 404:
                    raise
                state = None
            self.plans[key] = state
            if state:
                self.index_ids(name, state["tasks"])
        return self.plans[key]

    def index_ids(self, name, tasks):
        for row in tasks.values():
            if "issue_id" in row:
                self.by_id[row["issue_id"]] = issue_ref(row["issue"], name)

    def evidence(self, ref, local):
        """Return a completion verdict, or a closed manual row whose own gates need checking."""
        if ref in local:
            row, tasks = local[ref]
        else:
            issue = self.issue(ref)
            if not completed(issue):
                return False
            match = TASK_MARKER.search(issue.get("body") or "")
            if not match:
                return True
            state = self.queue(ref.repository, match[1])
            if state is None:
                return True  # A published coordinator issue may have no dispatched queue.
            tasks = state["tasks"]
            row = tasks.get(match[2], {})
            if row.get("issue") != ref.number:
                return False
        if row.get("execution") == "manual":
            return (row, tasks) if completed(self.issue(ref)) else False
        return row["state"] == "accepted"

    def satisfied(self, direct, local):
        # Follow only completed manual prerequisites. Agent acceptance comes from its
        # queue, and each external issue or earlier queue is read at most once here.
        accepted, checked, manual = set(), set(), {}
        pending = list(dict.fromkeys(dep for deps in direct.values() for dep in deps))
        while pending:
            ref = pending.pop()
            if ref in checked:
                continue
            checked.add(ref)
            try:
                evidence = self.evidence(ref, local)
                if evidence is True:
                    accepted.add(ref)
                elif evidence:
                    row, siblings = evidence
                    deps = direct[ref] if ref in direct else self.prerequisites(ref, row, siblings)
                    if ref not in self.incomplete:
                        manual[ref] = deps
                        pending.extend(deps)
            except APIError as error:
                if error.status not in (403, 404):
                    raise
                # A deleted or inaccessible prerequisite supplies no completion evidence.

        order = TopologicalSorter(manual)
        try:
            order.prepare()
        except CycleError:
            pass  # get_ready still yields all independent nodes. The cycle stays blocked.
        while order.is_active():
            ready = order.get_ready()
            for ref in ready:
                if ref in manual and all(dep in accepted for dep in manual[ref]):
                    accepted.add(ref)
            order.done(*ready)

        return accepted

    def refresh(self, state, key=None):
        tasks = state["tasks"]
        self.plans[self.name, state["id"]] = state
        self.index_ids(self.name, tasks)
        local = {issue_ref(row["issue"], self.name): (row, tasks) for row in tasks.values()}
        targets = {issue_ref(row["issue"], self.name): row for task, row in tasks.items()
                   if (key is None or key == task) and (row.get("execution") == "manual" or row["state"] in ("ready", "blocked"))}
        direct = {ref: self.prerequisites(ref, row, tasks) for ref, row in targets.items()}

        accepted = self.satisfied(direct, local)
        changed = False
        for ref, row in targets.items():
            blockers = [dep.link() for dep in direct[ref] if dep not in accepted]
            stage = "ready"
            if blockers or ref in self.incomplete:
                stage = "blocked"
            elif row.get("execution") == "manual":
                stage = "accepted" if completed(self.issue(ref)) else "manual"
            values = {"state": stage, "blockers": blockers}
            if ref in self.incomplete:
                values["dependency_note"] = f"GitHub did not return every prerequisite of {ref.url}. Check its blocked-by issues."
            elif row.pop("dependency_note", None):
                changed = True
            if row.get("depends_on_issues"):
                values["waiting_issues"] = [n for n in row["depends_on_issues"] if issue_ref(n, self.name) not in accepted]
            if any(row.get(k) != v for k, v in values.items()):
                row.update(values)
                changed = True
        return changed
