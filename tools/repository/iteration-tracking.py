#!/usr/bin/env python3
"""Preview or apply GitHub tracking for a published GUI3 iteration or named follow-up.

Give the iteration directory (`control/iterations/0022`) or its key (`0022`,
`0021/repository-operations`). The command reads the slots from `plan.md` at the
planning PR's merge SHA, then reads every milestone and Issue (open and closed, all
pages) and matches:

* the milestone by `gui3-iteration: control/iterations/<id>` in its description,
  bounded so a similarly named follow-up never matches;
* each slot Issue by its full assignment key (`NNNN/SS` or `NNNN/<follow-up>/SS`) in
  the bold metadata line (`**Assignment key:** `KEY``), the native Issue-form heading
  (`### Assignment key` followed by the answer) or the
  `<!-- gui3-slot: iteration=… followup=… slot=… -->` marker.

Existing records are reused, so a second run, or a retry after a partial run, reports
the same milestone and Issue numbers and creates nothing new. Two Issues with the same
key, an Issue that declares two different keys, an Issue in another milestone or an
unmarked milestone with the planned title are reported with their URLs; `--apply`
then refuses to write anything. For each Issue the report lists the PRs that close it,
their merge SHAs and the slot output path with its status on main.

For a read-only planning snapshot of a native GitHub milestone, use
`milestone NUMBER [--repo OWNER/NAME] [--json FILE]`. It reports open Issues with
visible outstanding prerequisites, open Issues that have none, and closed Issues.

Preview is the default and sends GET requests and GraphQL queries only. `--apply`
creates the missing milestone, creates missing Issues with the `agent-task` label and
attaches the milestone to matched Issues that have none.

Exit status 0 means the records are consistent (preview may still list planned
creations), 1 means an input or GitHub call failed, 2 means duplicate or conflicting
records were found and 3 means `--check` found records that would be created or updated.
"""

import argparse
import base64
import json
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import urllib.parse

WEB = "https://github.com"
ROOT_FOLLOWUP = "root"
LABEL = "agent-task"
FENCE = re.compile(r"^[ \t]{0,3}(`{3,}|~{3,})")
SLOT_LINK = re.compile(r"\]\((?:\./)?prompts/([0-9]{2})\.md(?:#[^)]*)?\)")
KEY_SHAPE = re.compile(r"[0-9]{4}(?:/[A-Za-z0-9][A-Za-z0-9._-]*)?/[0-9]{2}")
TARGET_SHAPE = re.compile(r"(?:control/iterations/)?([0-9]{4})(?:/([A-Za-z0-9][A-Za-z0-9._-]*))?/?")
BOLD_KEY = re.compile(r"\*\*Assignment key:?\*\*:?[ \t]*`?([^`\s]+)`?")
FORM_KEY = re.compile(r"^#{1,6}[ \t]+Assignment key[ \t]*\n(?:[ \t]*\n)*[ \t]*`?([^`\s]+)`?[ \t]*$",
                      re.MULTILINE)
MARKER = re.compile(r"<!--\s*gui3-slot:\s*iteration=([0-9]{4})\s+followup=(\S+)\s+slot=([0-9]{2})\s*-->")
STATUS = re.compile(r"^\*\*Status:\*\*\s*([A-Za-z]+)", re.MULTILINE)
HEADING = re.compile(r"^#[ \t]+(.+?)[ \t]*$", re.MULTILINE)
SLOT_TITLE = re.compile(r"Slot ([0-9]{2})\s*·\s*(.+)")


class TrackingError(Exception):
    """An input or GitHub request that prevents a reliable report."""


# ---------------------------------------------------------------------------
# Targets, records and keys


class Target:
    def __init__(self, iteration, followup=None):
        self.iteration = iteration
        self.followup = followup or None

    @classmethod
    def parse(cls, value):
        match = TARGET_SHAPE.fullmatch(value.strip().replace("\\", "/"))
        if not match or match[2] in ("prompts", "outputs"):
            raise TrackingError(f"Expected control/iterations/NNNN[/<follow-up>] or NNNN[/<follow-up>], got {value!r}")
        return cls(match[1], match[2])

    @property
    def scope(self):
        return f"{self.iteration}/{self.followup}" if self.followup else self.iteration

    @property
    def directory(self):
        return f"control/iterations/{self.scope}"

    @property
    def marker(self):
        return f"gui3-iteration: {self.directory}"

    def key(self, slot):
        return f"{self.scope}/{slot}"

    def path(self, *parts):
        return str(PurePosixPath(self.directory, *parts))


def strip_fences(text):
    """Remove Markdown fenced code blocks so examples never count as declarations."""
    kept, marker = [], None
    for line in (text or "").replace("\r\n", "\n").splitlines():
        hit = FENCE.match(line)
        if marker is None:
            if hit:
                marker = hit[1]
            else:
                kept.append(line)
        elif hit and hit[1][0] == marker[0] and len(hit[1]) >= len(marker) and not line[hit.end():].strip():
            marker = None
    return "\n".join(kept)


def issue_keys(body):
    """Every assignment key an Issue declares, in the order found."""
    body = strip_fences(body)
    keys = []
    for value in BOLD_KEY.findall(body) + FORM_KEY.findall(body):
        if KEY_SHAPE.fullmatch(value) and value not in keys:
            keys.append(value)
    for iteration, followup, slot in MARKER.findall(body):
        value = f"{iteration}/{slot}" if followup == ROOT_FOLLOWUP else f"{iteration}/{followup}/{slot}"
        if value not in keys:
            keys.append(value)
    return keys


def milestone_matches(milestone, target):
    pattern = re.escape(target.marker) + r"(?![A-Za-z0-9._/-])"
    return re.search(pattern, milestone.get("description") or "") is not None


def read_slots(plan, prompt_reader):
    """Slots linked from the plan, with the title given in each prompt heading."""
    slots = []
    for slot in sorted(set(SLOT_LINK.findall(strip_fences(plan)))):
        prompt = strip_fences(prompt_reader(slot) or "")
        heading = HEADING.search(prompt)
        title = heading[1] if heading else ""
        named = SLOT_TITLE.search(title)
        slots.append({"slot": slot, "title": named[2].strip() if named else title})
    if not slots:
        raise TrackingError("The plan links no prompts/SS.md assignments")
    return slots


def output_status(text):
    if text is None:
        return None
    match = STATUS.search(strip_fences(text))
    return match[1] if match else "Unrecorded"


# ---------------------------------------------------------------------------
# Record readers


class GitRecords:
    """Read files from Git objects without touching the index or working tree."""

    allow_remote_fallback = True

    def __init__(self, cwd="."):
        self.cwd = cwd

    def git(self, *args):
        result = subprocess.run(["git", *args], cwd=self.cwd, capture_output=True, text=True, encoding="utf-8")
        return result.stdout if result.returncode == 0 else None

    def read(self, ref, path):
        return self.git("show", f"{ref}:{path}")

    def resolve(self, ref):
        value = self.git("rev-parse", "--verify", "--quiet", f"{ref}^{{commit}}")
        return value.strip() if value else None

    def is_shallow_commit(self, sha):
        shown = self.git("rev-list", "--parents", "-n", "1", sha)
        raw = self.git("cat-file", "commit", sha)
        if not shown or not raw:
            return True
        raw_parents = [line for line in raw.split("\n\n", 1)[0].splitlines() if line.startswith("parent ")]
        return len(shown.split()) - 1 < len(raw_parents)

    def first_commit(self, ref, path):
        value = self.git("log", "--diff-filter=A", "--format=%H", ref, "--", path)
        commits = value.split() if value else []
        if not commits or self.is_shallow_commit(commits[-1]):
            return None
        return commits[-1]


class DirectoryRecords:
    """Read a checkout or fixture directory; every ref names the same files."""

    allow_remote_fallback = False

    def __init__(self, root):
        self.root = Path(root)

    def read(self, ref, path):
        file = self.root / path
        return file.read_text(encoding="utf-8") if file.is_file() else None

    def resolve(self, ref):
        return ref

    def first_commit(self, ref, path):
        return None


# ---------------------------------------------------------------------------
# GitHub clients


def pr_record(pull):
    return {"number": pull["number"], "url": pull.get("url", ""), "state": str(pull.get("state", "")).lower(),
            "merged": bool(pull.get("merged")), "head": pull.get("headRefName"),
            "merge_sha": (pull.get("mergeCommit") or {}).get("oid")}


class GhClient:
    """GitHub REST and GraphQL through the authenticated `gh` CLI."""

    def __init__(self, repo, runner=None, per_page=100):
        self.repo = repo
        self.per_page = per_page
        self.runner = runner or self._run

    @staticmethod
    def _run(args, stdin=None):
        result = subprocess.run(["gh", *args], input=stdin, capture_output=True, text=True, encoding="utf-8")
        if result.returncode != 0:
            raise TrackingError(f"gh {' '.join(args[:3])} failed: {result.stderr.strip() or result.stdout.strip()}")
        return result.stdout

    def _json(self, args, stdin=None):
        output = self.runner(args, stdin)
        return json.loads(output) if output.strip() else None

    def _pages(self, path):
        records, page = [], 1
        separator = "&" if "?" in path else "?"
        while True:
            batch = self._json(["api", f"repos/{self.repo}/{path}{separator}per_page={self.per_page}&page={page}"])
            if not isinstance(batch, list):
                raise TrackingError(f"Unexpected response for {path}")
            records.extend(batch)
            if len(batch) < self.per_page:
                return records
            page += 1

    def milestones(self):
        return self._pages("milestones?state=all")

    def issues(self):
        return [item for item in self._pages("issues?state=all") if "pull_request" not in item]

    def milestone(self, number):
        return self._json(["api", f"repos/{self.repo}/milestones/{number}"])

    def milestone_issues(self, number):
        return [item for item in self._pages(f"issues?milestone={number}&state=all") if "pull_request" not in item]

    def prerequisites(self, issue):
        return self._pages(f"issues/{issue}/dependencies/blocked_by")

    def linked_prs(self, numbers):
        """PRs that close each Issue, then other same-repository PRs that mention it."""
        owner, name = self.repo.split("/", 1)
        pr_fields = "number url state merged headRefName mergeCommit { oid }"
        found = {}
        numbers = sorted(set(numbers))
        for start in range(0, len(numbers), 20):
            chunk = numbers[start:start + 20]
            fields = " ".join(
                f"i{n}: issue(number: {n}) {{ "
                f"closedByPullRequestsReferences(first: 20, includeClosedPrs: true) {{ nodes {{ {pr_fields} }} }} "
                f"timelineItems(first: 100, itemTypes: [CROSS_REFERENCED_EVENT]) {{ nodes {{ "
                f"... on CrossReferencedEvent {{ isCrossRepository source {{ ... on PullRequest {{ {pr_fields} }} }} }}"
                f" }} }} }}" for n in chunk)
            query = f"query {{ repository(owner: {json.dumps(owner)}, name: {json.dumps(name)}) {{ {fields} }} }}"
            data = self._json(["api", "graphql", "-f", f"query={query}"])
            repository = (data or {}).get("data", {}).get("repository") or {}
            for n in chunk:
                issue = repository.get(f"i{n}") or {}
                closing = (issue.get("closedByPullRequestsReferences") or {}).get("nodes") or []
                events = (issue.get("timelineItems") or {}).get("nodes") or []
                mentions = [e["source"] for e in events
                            if not e.get("isCrossRepository") and (e.get("source") or {}).get("number")]
                found[n] = {"closing": [pr_record(p) for p in closing],
                            "referencing": [pr_record(p) for p in mentions]}
        return found

    @staticmethod
    def _remote_ref(ref):
        for prefix in ("refs/remotes/origin/", "origin/", "refs/heads/"):
            if ref.startswith(prefix):
                return ref[len(prefix):]
        return ref

    def first_commit(self, ref, path):
        sha = urllib.parse.quote(self._remote_ref(ref), safe="")
        quoted_path = urllib.parse.quote(path, safe="")
        commits = self._pages(f"commits?sha={sha}&path={quoted_path}")
        return commits[-1]["sha"] if commits else None

    def read_file(self, ref, path):
        quoted_ref = urllib.parse.quote(self._remote_ref(ref), safe="")
        quoted_path = urllib.parse.quote(path, safe="/")
        try:
            item = self._json(["api", f"repos/{self.repo}/contents/{quoted_path}?ref={quoted_ref}"])
        except TrackingError as error:
            if "404" in str(error) or "Not Found" in str(error):
                return None
            raise
        if not isinstance(item, dict) or item.get("encoding") != "base64":
            return None
        return base64.b64decode(item["content"]).decode("utf-8")

    def pulls_for_commit(self, sha):
        return self._json(["api", f"repos/{self.repo}/commits/{sha}/pulls"]) or []

    def pull(self, number):
        return self._json(["api", f"repos/{self.repo}/pulls/{number}"])

    def create_milestone(self, title, description):
        payload = json.dumps({"title": title, "description": description})
        return self._json(["api", "--method", "POST", f"repos/{self.repo}/milestones", "--input", "-"], payload)

    def create_issue(self, title, body, milestone, labels):
        payload = json.dumps({"title": title, "body": body, "milestone": milestone, "labels": labels})
        return self._json(["api", "--method", "POST", f"repos/{self.repo}/issues", "--input", "-"], payload)

    def set_milestone(self, number, milestone):
        payload = json.dumps({"milestone": milestone})
        return self._json(["api", "--method", "PATCH", f"repos/{self.repo}/issues/{number}", "--input", "-"], payload)


class FixtureClient:
    """An in-memory repository loaded from JSON, used for offline previews and tests."""

    def __init__(self, data=None, repo="example/repository"):
        data = data or {}
        self.repo = data.get("repo", repo)
        self.milestone_list = [dict(m) for m in data.get("milestones", [])]
        self.issue_list = [dict(i) for i in data.get("issues", [])]
        self.links = {int(k): v for k, v in data.get("linked_prs", {}).items()}
        self.commit_pulls = data.get("commit_pulls", {})
        self.pull_list = {int(k): v for k, v in data.get("pulls", {}).items()}
        self.path_commits = dict(data.get("path_commits", {}))
        self.remote_files = dict(data.get("files", {}))
        self.writes = []

    def _next_number(self):
        numbers = [i["number"] for i in self.issue_list] + list(self.pull_list)
        return max(numbers, default=0) + 1

    def milestones(self):
        return [dict(m) for m in self.milestone_list]

    def issues(self):
        return [dict(i) for i in self.issue_list if "pull_request" not in i]

    def linked_prs(self, numbers):
        found = {}
        for n in numbers:
            links = self.links.get(n, {})
            found[n] = {role: [pr_record(p) for p in links.get(role, [])] for role in ("closing", "referencing")}
        return found

    def first_commit(self, ref, path):
        return self.path_commits.get(path)

    def read_file(self, ref, path):
        return self.remote_files.get(f"{ref}:{path}") or self.remote_files.get(path)

    def pulls_for_commit(self, sha):
        return list(self.commit_pulls.get(sha, []))

    def pull(self, number):
        return self.pull_list.get(number)

    def create_milestone(self, title, description):
        number = max((m["number"] for m in self.milestone_list), default=0) + 1
        record = {"number": number, "title": title, "description": description, "state": "open",
                  "html_url": f"{WEB}/{self.repo}/milestone/{number}"}
        self.milestone_list.append(record)
        self.writes.append(("milestone", number))
        return dict(record)

    def create_issue(self, title, body, milestone, labels):
        number = self._next_number()
        found = next((m for m in self.milestone_list if m["number"] == milestone), None)
        record = {"number": number, "title": title, "body": body, "state": "open", "milestone": found,
                  "labels": [{"name": n} for n in labels], "html_url": f"{WEB}/{self.repo}/issues/{number}"}
        self.issue_list.append(record)
        self.writes.append(("issue", number))
        return dict(record)

    def set_milestone(self, number, milestone):
        record = next(i for i in self.issue_list if i["number"] == number)
        record["milestone"] = next(m for m in self.milestone_list if m["number"] == milestone)
        self.writes.append(("milestone-link", number))
        return dict(record)


# ---------------------------------------------------------------------------
# Planning revision


def resolve_planning(github, records, target, main_ref, planning_pr=None, planning_sha=None):
    """Return the planning PR number and merge SHA that pin the plan."""
    if planning_pr is not None:
        pull = github.pull(planning_pr)
        if not pull or not pull.get("merge_commit_sha") or not pull.get("merged_at", True):
            raise TrackingError(f"Planning PR #{planning_pr} is not merged")
        return {"pr": planning_pr, "sha": pull["merge_commit_sha"]}
    if planning_sha:
        return {"pr": None, "sha": records.resolve(planning_sha) or planning_sha}
    added = records.first_commit(main_ref, target.path("plan.md"))
    if not added and getattr(records, "allow_remote_fallback", False):
        added = github.first_commit(main_ref, target.path("plan.md"))
    if not added:
        raise TrackingError(f"Cannot find the commit that added {target.path('plan.md')} on {main_ref}; "
                            "fetch main or pass --planning-pr")
    merged = [p for p in github.pulls_for_commit(added)
              if p.get("merged_at") and p.get("merge_commit_sha") and (p.get("base") or {}).get("ref", "main") == "main"]
    if not merged:
        raise TrackingError(f"No merged PR to main contains {added}; pass --planning-pr")
    first = min(merged, key=lambda p: p["merged_at"])
    return {"pr": first["number"], "sha": first["merge_commit_sha"]}


# ---------------------------------------------------------------------------
# Reconciliation


def short_issue(issue):
    milestone = issue.get("milestone") or {}
    return {"number": issue["number"], "title": issue.get("title", ""), "state": issue.get("state", "open"),
            "url": issue.get("html_url", ""), "milestone": milestone.get("number")}


def short_milestone(milestone):
    return {"number": milestone["number"], "title": milestone.get("title", ""),
            "state": milestone.get("state", "open"), "url": milestone.get("html_url", "")}


def issue_body(target, slot, planning, repo):
    blob = f"{WEB}/{repo}/blob"
    pinned = planning["sha"]
    pr = f"#{planning['pr']}, merged" if planning.get("pr") else "Planning revision"
    followup = target.followup or ROOT_FOLLOWUP
    return "\n".join([
        f"<!-- gui3-slot: iteration={target.iteration} followup={followup} slot={slot['slot']} -->",
        f"- **Assignment key:** `{target.key(slot['slot'])}`",
        f"- **Owner:** Agent {slot['slot']}",
        f"- **Planning PR:** {pr} to `main` at `{pinned}`.",
        f"- [Published plan]({blob}/{pinned}/{target.path('plan.md')})"
        f" · [Pinned prompt]({blob}/{pinned}/{target.path('prompts', slot['slot'] + '.md')})"
        f" · [Pinned pending output]({blob}/{pinned}/{target.path('outputs', slot['slot'] + '.md')})"
        f" · [Current output on main]({blob}/main/{target.path('outputs', slot['slot'] + '.md')})",
        "",
    ])


def issue_title(target, slot):
    title = f"[{target.scope} · Slot {slot['slot']}]"
    return f"{title} {slot['title']}" if slot["title"] else title


def reconcile(target, slots, milestones, issues, milestone_title):
    """Match records to the planned milestone and slots without writing anything."""
    conflicts, warnings = [], []
    matched_milestones = [m for m in milestones if milestone_matches(m, target)]
    milestone = None
    if len(matched_milestones) > 1:
        conflicts.append({"kind": "duplicate-milestone", "key": target.scope,
                          "detail": f"{len(matched_milestones)} milestones carry `{target.marker}`",
                          "urls": [m.get("html_url", "") for m in matched_milestones]})
    elif matched_milestones:
        milestone = matched_milestones[0]
    else:
        same_title = [m for m in milestones if m.get("title") == milestone_title]
        if same_title:
            conflicts.append({"kind": "unmarked-milestone", "key": target.scope,
                              "detail": f"Milestone `{milestone_title}` exists without `{target.marker}`",
                              "urls": [m.get("html_url", "") for m in same_title]})

    planned = {s["slot"]: s for s in slots}
    by_key = {}
    for issue in issues:
        keys = issue_keys(issue.get("body"))
        in_scope = [k for k in keys if k.rsplit("/", 1)[0] == target.scope]
        if not in_scope:
            continue
        if len(keys) > 1:
            conflicts.append({"kind": "conflicting-keys", "key": ", ".join(keys),
                              "detail": f"Issue #{issue['number']} declares {len(keys)} different assignment keys",
                              "urls": [issue.get("html_url", "")]})
            continue
        by_key.setdefault(in_scope[0], []).append(issue)

    for key, found in sorted(by_key.items()):
        slot = key.rsplit("/", 1)[1]
        if slot not in planned:
            warnings.append({"kind": "unplanned-slot", "key": key,
                             "detail": f"The plan has no prompts/{slot}.md",
                             "urls": [i.get("html_url", "") for i in found]})
        if len(found) > 1:
            conflicts.append({"kind": "duplicate-key", "key": key,
                              "detail": f"{len(found)} Issues declare `{key}`",
                              "urls": [i.get("html_url", "") for i in sorted(found, key=lambda i: i["number"])]})

    results = []
    for slot in slots:
        key = target.key(slot["slot"])
        found = by_key.get(key, [])
        entry = {"slot": slot["slot"], "key": key, "title": slot["title"], "issue": None, "action": "create"}
        if len(found) == 1:
            issue = found[0]
            entry["issue"] = short_issue(issue)
            attached = (issue.get("milestone") or {}).get("number")
            if milestone and attached == milestone["number"]:
                entry["action"] = "reuse"
            elif attached is None:
                entry["action"] = "attach-milestone"
            else:
                entry["action"] = "reuse"
                conflicts.append({"kind": "milestone-mismatch", "key": key,
                                  "detail": f"Issue #{issue['number']} is in milestone {attached}, expected "
                                            + (f"{milestone['number']}" if milestone else f"new `{milestone_title}`"),
                                  "urls": [issue.get("html_url", "")]})
        elif len(found) > 1:
            entry["action"] = "duplicate"
        results.append(entry)
    return milestone, results, conflicts, warnings


def track(target, github, records, main_ref="origin/main", planning_pr=None, planning_sha=None,
          apply=False, links=True):
    """Build the tracking report and, with apply=True, create what is missing."""
    def read_record(ref, path):
        text = records.read(ref, path)
        if text is None and getattr(records, "allow_remote_fallback", False):
            text = github.read_file(ref, path)
        return text

    planning = resolve_planning(github, records, target, main_ref, planning_pr, planning_sha)
    plan = read_record(planning["sha"], target.path("plan.md"))
    if plan is None:
        raise TrackingError(f"{target.path('plan.md')} is missing at {planning['sha']}; fetch the planning merge")
    slots = read_slots(plan, lambda slot: read_record(planning["sha"], target.path("prompts", f"{slot}.md")))
    heading = HEADING.search(strip_fences(plan))
    milestone_title = heading[1] if heading else f"Iteration {target.scope}"

    milestone, results, conflicts, warnings = reconcile(target, slots, github.milestones(), github.issues(),
                                                        milestone_title)
    report = {
        "target": target.scope, "directory": target.directory, "repo": github.repo,
        "mode": "apply" if apply else "preview",
        "planning": {"pr": planning["pr"], "sha": planning["sha"]},
        "milestone": short_milestone(milestone) if milestone else None,
        "milestone_action": "reuse" if milestone else "create",
        "milestone_title": milestone["title"] if milestone else milestone_title,
        "slots": results, "conflicts": conflicts, "warnings": warnings,
        "created": {"milestones": 0, "issues": 0}, "updated": {"issues": 0},
    }
    pending = report["milestone_action"] == "create" or any(r["action"] in ("create", "attach-milestone")
                                                            for r in results)
    report["pending_changes"] = pending

    if apply and conflicts:
        report["refused"] = "Resolve the conflicts before applying; nothing was written."
    elif apply and pending:
        if milestone is None:
            description = f"{target.marker}\n\n{len(slots)} assignments published"
            description += f" in planning PR #{planning['pr']}" if planning["pr"] else ""
            description += f" at {planning['sha']}."
            milestone = github.create_milestone(milestone_title, description)
            report["created"]["milestones"] += 1
            report["milestone"] = short_milestone(milestone)
        for slot, entry in zip(slots, results):
            if entry["action"] == "create":
                issue = github.create_issue(issue_title(target, slot), issue_body(target, slot, planning, github.repo),
                                            milestone["number"], [LABEL])
                entry["issue"] = short_issue(issue)
                report["created"]["issues"] += 1
            elif entry["action"] == "attach-milestone":
                issue = github.set_milestone(entry["issue"]["number"], milestone["number"])
                entry["issue"] = short_issue(issue)
                report["updated"]["issues"] += 1
        report["pending_changes"] = False

    numbers = [r["issue"]["number"] for r in results if r["issue"]]
    linked = github.linked_prs(numbers) if links and numbers else {}
    for entry in results:
        output_path = target.path("outputs", f"{entry['slot']}.md")
        entry["output"] = {"path": output_path, "status": output_status(read_record(main_ref, output_path))}
        found = linked.get(entry["issue"]["number"], {}) if entry["issue"] else {}
        prs, seen = [], {planning["pr"]}
        for relation, role in (("closes", "closing"), ("refs", "referencing")):
            for pull in found.get(role, []):
                if pull["number"] not in seen:
                    seen.add(pull["number"])
                    prs.append({**pull, "relation": relation})
        entry["prs"] = prs
    return report


# ---------------------------------------------------------------------------
# Presentation and command line


def render(report):
    lines = []
    planning = report["planning"]
    pr = f"PR #{planning['pr']}" if planning["pr"] else "planning revision"
    lines.append(f"{report['mode'].capitalize()} · {report['directory']} · {report['repo']}")
    lines.append(f"Plan pinned by {pr} at {planning['sha']}")
    milestone = report["milestone"]
    if milestone:
        lines.append(f"Milestone #{milestone['number']} · {milestone['title']} · {milestone['state']} · {milestone['url']}")
    else:
        lines.append(f"Milestone · would create `{report['milestone_title']}`")
    lines.append("")
    lines.append("| Key | Action | Issue | State | Linked PRs (relation, state, merge SHA) | Output on main |")
    lines.append("| --- | --- | --- | --- | --- | --- |")
    for entry in report["slots"]:
        issue = entry["issue"]
        prs = ", ".join(f"#{p['number']} {p['relation']} {p['state']}" + (f" {p['merge_sha']}" if p.get("merge_sha") else "")
                        for p in entry["prs"]) or "—"
        status = entry["output"]["status"] or "missing"
        lines.append(f"| `{entry['key']}` | {entry['action']} | "
                     + (f"#{issue['number']} {issue['url']}" if issue else "—") + " | "
                     + (issue["state"] if issue else "—") + f" | {prs} | `{entry['output']['path']}` · {status} |")
    for title, items in (("Conflicts", report["conflicts"]), ("Warnings", report["warnings"])):
        if items:
            lines.append("")
            lines.append(f"{title}:")
            for item in items:
                lines.append(f"- {item['kind']} · {item['key']} · {item['detail']} · " + " ".join(item["urls"]))
    lines.append("")
    created, updated = report["created"], report["updated"]
    lines.append(f"Created {created['milestones']} milestone(s) and {created['issues']} Issue(s); "
                 f"updated {updated['issues']} Issue(s).")
    if report.get("refused"):
        lines.append(report["refused"])
    elif report["mode"] == "preview" and report["pending_changes"]:
        lines.append("Preview only: rerun with --apply to create the missing records.")
    return "\n".join(lines)


def default_repo():
    result = subprocess.run(["gh", "repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner"],
                            capture_output=True, text=True, encoding="utf-8")
    if result.returncode != 0 or not result.stdout.strip():
        raise TrackingError("Pass --repo OWNER/NAME; `gh repo view` could not resolve the repository")
    return result.stdout.strip()


def parse_args(argv):
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0],
                                     epilog="Read a native milestone with: iteration-tracking.py milestone NUMBER")
    parser.add_argument("target", help="control/iterations/NNNN[/<follow-up>] or NNNN[/<follow-up>]")
    parser.add_argument("--apply", action="store_true", help="create missing records (default: preview)")
    parser.add_argument("--check", action="store_true", help="exit 3 when a preview would create or update records")
    parser.add_argument("--json", metavar="FILE", help="write the JSON report to FILE ('-' for stdout)")
    parser.add_argument("--repo", help="OWNER/NAME (default: the checkout's GitHub repository)")
    parser.add_argument("--main-ref", default="origin/main", help="Git ref that holds main (default: origin/main)")
    parser.add_argument("--planning-pr", type=int, help="planning PR number (default: the PR that added plan.md)")
    parser.add_argument("--planning-sha", help="pinned planning revision when no planning PR exists")
    parser.add_argument("--records", metavar="DIR", help="read records from a directory instead of Git")
    parser.add_argument("--fixture", metavar="FILE", help="use a JSON repository fixture instead of GitHub")
    parser.add_argument("--no-links", action="store_true", help="skip the linked PR query")
    args = parser.parse_args(argv)
    if args.apply and args.check:
        parser.error("--check is a preview option")
    return args


def output_report(report, json_file, out, formatter):
    if json_file == "-":
        json.dump(report, out, indent=2)
        out.write("\n")
    else:
        print(formatter(report), file=out)
        if json_file:
            Path(json_file).write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")


def milestone_overview(github, number):
    milestone = short_milestone(github.milestone(number))
    counts = {"unblocked": 0, "waiting": 0, "closed": 0}
    rows = []
    for issue in sorted(github.milestone_issues(number), key=lambda item: item["number"]):
        status = issue["state"]
        if status not in ("open", "closed"):
            raise TrackingError(f"Unexpected state for Issue #{issue['number']}: {status}")
        outstanding = []
        if status == "open":
            for parent in github.prerequisites(issue["number"]):
                if parent.get("state") not in ("open", "closed"):
                    raise TrackingError(f"Could not determine a prerequisite state for Issue #{issue['number']}")
                if parent["state"] == "open":
                    outstanding.append(short_issue(parent))
            summary = issue.get("issue_dependencies_summary") or {}
            if summary.get("blocked_by", 0) > len(outstanding):
                raise TrackingError(f"GitHub reports more open prerequisites for Issue #{issue['number']} "
                                    "than this account can currently read. Check access and retry.")
            status = "waiting" if outstanding else "unblocked"
        counts[status] += 1
        rows.append({**short_issue(issue), "planning_status": status, "open_prerequisites": outstanding})
    return {"repo": github.repo, "milestone": milestone, "counts": counts, "issues": rows}


def render_milestone(report):
    milestone = report["milestone"]
    totals = " · ".join(f"{name.capitalize()} {count}" for name, count in report["counts"].items())
    lines = [f"Milestone #{milestone['number']} · {milestone['title']} · {milestone['url']}", totals]
    for issue in report["issues"]:
        lines.append(f"{issue['planning_status'].capitalize()} · #{issue['number']} {issue['title']} · {issue['url']}")
        for parent in issue["open_prerequisites"]:
            lines.append(f"  Waiting for {parent['title']} · {parent['url']}")
    return "\n".join(lines)


def milestone_command(argv, out, err):
    parser = argparse.ArgumentParser(prog="iteration-tracking.py milestone",
                                     description="Read one milestone and its native Issue prerequisites.")
    parser.add_argument("number", type=int, help="Repository milestone number")
    parser.add_argument("--repo", help="OWNER/NAME (default: the checkout's GitHub repository)")
    parser.add_argument("--json", metavar="FILE", help="write the JSON report to FILE ('-' for stdout)")
    args = parser.parse_args(argv)
    if args.number < 1:
        parser.error("Choose a positive milestone number")
    try:
        repo = args.repo or default_repo()
        if not re.fullmatch(r"[a-zA-Z0-9-]+/[a-zA-Z0-9._-]+", repo) or repo.split("/")[1] in (".", ".."):
            raise TrackingError("Use OWNER/NAME for the repository")
        report = milestone_overview(GhClient(repo), args.number)
        output_report(report, args.json, out, render_milestone)
    except (TrackingError, OSError, ValueError) as error:
        print(f"iteration-tracking: {error}", file=err)
        return 1
    return 0


def main(argv=None, out=sys.stdout, err=sys.stderr):
    argv = sys.argv[1:] if argv is None else argv
    if argv[:1] == ["milestone"]:
        return milestone_command(argv[1:], out, err)
    args = parse_args(argv)
    try:
        target = Target.parse(args.target)
        if args.fixture:
            data = json.loads(Path(args.fixture).read_text(encoding="utf-8"))
            github = FixtureClient(data, repo=args.repo or data.get("repo", "example/repository"))
        else:
            github = GhClient(args.repo or default_repo())
        records = DirectoryRecords(args.records) if args.records else GitRecords()
        report = track(target, github, records, main_ref=args.main_ref, planning_pr=args.planning_pr,
                       planning_sha=args.planning_sha, apply=args.apply, links=not args.no_links)
    except (TrackingError, OSError, ValueError) as error:
        print(f"iteration-tracking: {error}", file=err)
        return 1
    output_report(report, args.json, out, render)
    if report["conflicts"]:
        return 2
    if args.check and report["pending_changes"]:
        return 3
    return 0


if __name__ == "__main__":
    sys.exit(main())
