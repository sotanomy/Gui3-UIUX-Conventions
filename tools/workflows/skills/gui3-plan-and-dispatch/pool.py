#!/usr/bin/env python3
"""Claim a research card on a GitHub queue branch using a conditional file update."""

import argparse
import base64
from collections import Counter
from graphlib import CycleError, TopologicalSorter
import json
from pathlib import Path, PurePosixPath
import re
from runpy import run_path
import subprocess
import sys
from typing import NamedTuple
from urllib.parse import quote


REPO = "duongtu-codex/Gui3-UIUX-Conventions"
WEB = f"https://github.com/{REPO}"
SHA = r"[0-9a-f]{40}"
SLUG = r"[a-z0-9]+(?:-[a-z0-9]+)*"
SESSION = r"[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}"
STATES = ("Ready", "Doing", "Review", "Accepted")
REPAIR_REASONS = ("checks-failed", "changes-requested", "conflict")
SLOTS = tuple(f"{number:02}" for number in range(1, 9))


def validate_peers(manifest, workers):
    reviewers = manifest.get("reviewers")
    if (len(set(workers)) != len(workers) or "curator" in manifest or not isinstance(reviewers, dict)
            or set(reviewers) != set(workers)):
        raise ValueError("Give every distinct worker one preferred reviewer.")
    peers = workers if len(workers) > 1 else ["coordinator"]
    if any(reviewer not in peers or reviewer == owner for owner, reviewer in reviewers.items()):
        raise ValueError("Each reviewer must be independent of the producer. A solo roster uses coordinator.")
    dispatch = manifest.get("dispatch_slots", workers)
    if (not isinstance(dispatch, list) or not dispatch or any(slot not in workers for slot in dispatch)
            or len(set(dispatch)) != len(dispatch)):
        raise ValueError("Dispatch slots must be a nonempty, distinct subset of workers.")
    if "native_project" in manifest:
        project = manifest["native_project"]
        if (not isinstance(project, dict) or not isinstance(project.get("owner"), str)
                or not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9-]*", project["owner"])
                or type(project.get("number")) is not int or project["number"] < 1):
            raise ValueError("The native Project needs a GitHub owner and a positive Project number.")


def validate_dependencies(dependencies, cards):
    if not isinstance(dependencies, dict):
        raise ValueError("Dependencies must map task keys to lists of prerequisite task keys.")
    for key, parents in dependencies.items():
        if (key not in cards or not isinstance(parents, list) or any(not isinstance(p, str) or p not in cards for p in parents)
                or key in parents or len(set(parents)) != len(parents)):
            raise ValueError(f"Invalid, unknown or repeated prerequisite for task {key}.")
    try:
        tuple(TopologicalSorter(dependencies).static_order())
    except CycleError as error:
        raise ValueError("Cyclic task dependencies: " + " -> ".join(error.args[1])) from error


def validate_manifest(manifest):
    """Return the card records in dispatch order, checking the shared write boundaries."""
    if not isinstance(manifest, dict) or type(manifest.get("schema")) is not int or manifest["schema"] not in (1, 2):
        raise ValueError("Expected pool manifest schema 1 or 2.")
    if not re.fullmatch(r"queue/[A-Za-z0-9][A-Za-z0-9/_-]*", str(manifest.get("board_branch", ""))):
        raise ValueError("The board needs a dedicated queue/ branch.")
    workers, curator = manifest.get("workers"), manifest.get("curator")
    if not isinstance(workers, list) or not workers or any(slot not in SLOTS for slot in workers):
        raise ValueError("Declare at least one research worker.")
    if manifest["schema"] == 2:
        validate_peers(manifest, workers)
    elif (curator not in SLOTS[:4] or any(slot not in SLOTS[:4] for slot in workers)
          or curator in workers or len(set(workers)) != len(workers)):
        raise ValueError("Give the curator and workers distinct slots in 01–04.")
    if not isinstance(manifest.get("cards"), list) or not manifest["cards"]:
        raise ValueError("The pool needs at least one card.")
    cards, directories = {}, set()
    for card in manifest["cards"]:
        if not isinstance(card, dict) or any(not isinstance(card.get(k), str) or not card[k].strip()
                                             for k in ("key", "app", "surface", "group", "source", "boundary", "directory")):
            raise ValueError("Each card needs its key, app, surface, group, source, boundary and directory.")
        key, directory = card["key"], card["directory"]
        if not re.fullmatch(f"{SLUG}/{SLUG}", key) or key in cards:
            raise ValueError(f"Invalid or duplicate app/surface key {key!r}.")
        path = PurePosixPath(directory)
        app_slug, surface = key.split("/")
        if manifest["schema"] == 2 and (card["group"] == "Comparison" or app_slug == "comparison"):
            valid_path = (card["group"] == "Comparison" and app_slug == "comparison"
                          and path.parts == ("ideas", "refs", "comparisons", surface))
        else:
            valid_path = (len(path.parts) == 6 and path.parts[:3] == ("ideas", "refs", "apps")
                          and path.parts[-2:] == ("containers", surface))
        if (not valid_path or ".." in path.parts
                or path.as_posix() != directory or any(c in directory for c in "\\*?[]")
                or directory in directories):
            raise ValueError(f"Invalid or overlapping evidence directory for {key}: {directory}")
        directories.add(directory)
        cards[key] = card
    if manifest["schema"] == 2:
        validate_dependencies(manifest.get("dependencies", {}), cards)
    return cards


class ApiError(RuntimeError):
    def __init__(self, status, route):
        self.status = status
        super().__init__(f"GitHub API failed for {route} (HTTP {status or 'unavailable'}).")


def api(route, method="GET", payload=None):
    command = ["gh", "api", "--hostname", "github.com", "--method", method, f"repos/{REPO}/{route}"]
    if payload is not None:
        command.extend(("--input", "-"))
    response = subprocess.run(command, input=json.dumps(payload) if payload is not None else None,
                              capture_output=True, text=True, encoding="utf-8")
    if response.returncode:
        match = re.search(r"HTTP (\d{3})", response.stderr)
        raise ApiError(int(match[1]) if match else None, route)
    return json.loads(response.stdout) if response.stdout.strip() else None


class Card(NamedTuple):
    issue: int
    state: str = "Ready"
    slot: str = ""
    session: str = ""
    pr: int = 0
    merge: str = ""
    generation: int = 0
    # Released schema-2 attempts remain spent when other workers reclaim a card.
    released: tuple = ()
    accepted_by: str = ""

    @property
    def authors(self):
        return {self.slot, *(attempt.split("/", 1)[0] for attempt in self.released)}


def prerequisite_links(rows, parents):
    return ", ".join(f"[{parent}]({WEB}/issues/{rows[parent].issue}) ({rows[parent].state})" for parent in parents)


def totals(rows, dependencies):
    counts = Counter(row.state for row in rows.values())
    states = ("Ready", "Blocked", "Doing", "Review", "Accepted") if dependencies else STATES
    return " · ".join(f"{state} {counts[state]}" for state in states) + f" · Total {len(rows)}"


def render(pin, rows, cards, reviewers=None, dependencies=None):
    lines = ["# Research pool", "", f"Planning revision [{pin}]({WEB}/commit/{pin}).", "",
             totals(rows, dependencies), "",
             "| Card and Issue | State | Slot | Session | Work PR | Merged evidence | Generation |",
             "| --- | --- | --- | --- | --- | --- | --- |"]
    if reviewers:
        lines[-2] += " Peer reviewer | Released attempts |"
        lines[-1] += " --- | --- |"
    if dependencies:
        lines[-2] += " Prerequisites |"
        lines[-1] += " --- |"
    for key, row in rows.items():
        pr = f"[#{row.pr}]({WEB}/pull/{row.pr})" if row.pr else "-"
        readme = quote(cards[key]["directory"] + "/README.md", safe="/")
        evidence = f"[{row.merge}]({WEB}/blob/{row.merge}/{readme})" if row.merge else "-"
        lines.append(f"| [{key}]({WEB}/issues/{row.issue}) | {row.state} | {row.slot or '-'} | "
                     f"{row.session or '-'} | {pr} | {evidence} | {row.generation} |")
        if reviewers:
            lines[-1] += f" {row.accepted_by or reviewers.get(row.slot, '-')} | {', '.join(row.released) or '-'} |"
        if dependencies:
            lines[-1] += f" {prerequisite_links(rows, dependencies.get(key, ())) or '-'} |"
    return "\n".join(lines) + "\n"


def board_pin(text):
    pin = re.search(rf"^Planning revision \[({SHA})\]", text, re.MULTILINE)
    if not pin:
        raise ValueError("Missing immutable queue revision.")
    return pin[1]


def parse_board(text, manifest, cards):
    pin = board_pin(text)
    reviewers = manifest["reviewers"] if manifest["schema"] == 2 else None
    dependencies = manifest.get("dependencies") if reviewers else None
    rows = {}
    sessions = []
    for line in text.splitlines():
        if line.startswith("| ["):
            cells = line[2:-2].split(" | ")
            released, peer = (), ""
            if dependencies:
                if len(cells) != 10:
                    raise ValueError("Expected the task prerequisites in this queue.")
                cells.pop()  # Canonical rendering verifies the prerequisite links and their current states.
            if reviewers:
                if len(cells) != 9:
                    raise ValueError("Schema 2 board rows must include their reviewer and released attempts.")
                attempts = cells.pop()
                peer = cells.pop()
                released = tuple(attempts.split(", ")) if attempts != "-" else ()
                for lease in released:
                    owner, _, token = lease.partition("/")
                    if owner not in reviewers or not re.fullmatch(SESSION, token):
                        raise ValueError("Invalid released attempt in the queue.")
                    sessions.append(token)
            link, state, slot, session, pr, merge, generation = cells
            issue_link = re.fullmatch(r"\[([^\]]+)\]\(.+/issues/([1-9]\d*)\)", link)
            pr_link = re.fullmatch(r"\[#([1-9]\d*)\]\(.+\)", pr)
            evidence_link = re.fullmatch(rf"\[({SHA})\]\(.+\)", merge)
            if not issue_link or (state not in STATES and not (dependencies and state == "Blocked")) or not generation.isdecimal():
                raise ValueError("Invalid board row.")
            ready = state in ("Ready", "Blocked")
            if (ready and (slot, session) != ("-", "-")
                    or not ready and (slot not in manifest["workers"] or not re.fullmatch(SESSION, session))
                    or (reviewers and state == "Accepted" and (peer == slot or peer not in (*reviewers, "coordinator")))
                    or (state in ("Review", "Accepted") and not pr_link)
                    or (pr_link and (ready or (state == "Doing" and not reviewers)))
                    or (not evidence_link if state == "Accepted" else merge != "-")):
                raise ValueError(f"Inconsistent ownership or evidence for {issue_link[1]}.")
            rows[issue_link[1]] = Card(int(issue_link[2]), state, "" if ready else slot, "" if ready else session,
                                       int(pr_link[1]) if pr_link else 0, evidence_link[1] if evidence_link else "",
                                       int(generation), released, peer if reviewers and state == "Accepted" else "")
            if reviewers and not ready:
                sessions.append(session)
    active = [r.slot for r in rows.values() if r.state == "Doing"]
    if (list(rows) != list(cards) or len(set(active)) != len(active)
            or len(set(sessions)) != len(sessions) or len({r.issue for r in rows.values()}) != len(rows)
            or render(pin, rows, cards, reviewers, dependencies) != text):
        raise ValueError("The board differs from its manifest or canonical Markdown. Inspect the queue branch.")
    for key, parents in (dependencies or {}).items():
        waiting = any(rows[parent].state != "Accepted" for parent in parents)
        if (rows[key].state == "Blocked") != waiting:
            raise ValueError(f"The state of {key} disagrees with its accepted prerequisites.")
    if any(row.state == "Blocked" and not (dependencies or {}).get(key) for key, row in rows.items()):
        raise ValueError("A task without prerequisites cannot be Blocked.")
    return pin, rows


def check_session(slot, session, workers):
    if slot not in workers or not re.fullmatch(SESSION, session or ""):
        raise ValueError("Use an assigned research slot and a unique session ID of letters, digits, dots, dashes or underscores.")


def pull_target(rows, slot, session, workers):
    """Return the attempt already recorded, or choose the first Ready card in manifest order."""
    check_session(slot, session, workers)
    for key, row in rows.items():
        if row.session == session:
            if row.slot != slot:
                raise ValueError(f"This session belongs to slot {row.slot}.")
            return key, "resume"
        for lease in row.released:
            owner, token = lease.split("/")
            if token == session:
                if owner != slot:
                    raise ValueError(f"This session belongs to slot {owner}.")
                return key, "released"
    if any(row.slot == slot and row.state == "Doing" for row in rows.values()):
        raise ValueError(f"Slot {slot} already holds a Doing card. Use its original session.")
    return next((key for key, row in rows.items() if row.state == "Ready"), None), "claim"


def check_new_lease(rows, key, slot, session):
    if any(name != key and row.state == "Doing" and row.slot == slot for name, row in rows.items()):
        raise ValueError(f"Slot {slot} already holds a Doing card.")
    if any(row.session == session or any(lease.endswith("/" + session) for lease in row.released) for row in rows.values()):
        raise ValueError("Use a fresh session ID for this card.")


def repair_lease(rows, key, slot, session, pr, reason, takeover, expect_generation, workers):
    row = rows[key]
    check_session(slot, session, workers)
    if reason not in REPAIR_REASONS:
        raise ValueError("Choose a repair reason from " + ", ".join(REPAIR_REASONS) + ".")
    if row.state not in ("Review", "Doing") or not row.pr:
        raise ValueError(f"{key} is {row.state}. Repair needs a submitted Review card or an existing repair lease.")
    if type(pr) is not int or pr != row.pr:
        raise ValueError(f"Repair {key} with its original PR #{row.pr}.")
    if takeover != (expect_generation is not None):
        raise ValueError("Supply --takeover and --expect-generation together.")
    if expect_generation is not None and (type(expect_generation) is not int or expect_generation < 0):
        raise ValueError("--expect-generation must be a nonnegative integer.")
    owner = f"{key} is {row.state} for slot {row.slot} at generation {row.generation}"
    if row.state == "Doing" and (row.slot, row.session) == (slot, session):
        # The successful write advanced the generation named in the original request.
        if takeover and expect_generation not in (row.generation - 1, row.generation):
            raise ValueError(f"{owner}. Expected generation {expect_generation} is stale.")
        return row
    if (row.slot != slot or row.state == "Doing") and not takeover:
        raise ValueError(f"{owner}. To take over, supply --takeover --expect-generation {row.generation}.")
    if takeover and expect_generation != row.generation:
        raise ValueError(f"{owner}. Expected generation {expect_generation} is stale.")
    check_new_lease(rows, key, slot, session)
    return row._replace(state="Doing", slot=slot, session=session, released=(*row.released, f"{row.slot}/{row.session}"))


def transition(rows, key, action, slot, session, pr, workers, reviewers=None, cover_for=None):
    row = rows[key]
    if action == "accept":
        if row.state not in ("Review", "Accepted") or row.pr != pr:
            raise ValueError(f"{key} must be submitted for this PR before acceptance.")
        if reviewers:
            preferred = reviewers[row.slot]
            if slot in row.authors:
                raise ValueError(f"An author cannot accept {key}. Use an independent designated reviewer or cover for {preferred}.")
            covering = cover_for == preferred and slot in (*workers, "coordinator") and slot != row.slot
            if (slot != preferred or cover_for is not None) and not covering:
                raise ValueError(f"Use designated reviewer {preferred} or an independent reviewer with --cover-for {preferred}.")
            if row.state == "Accepted" and row.accepted_by != slot:
                raise ValueError(f"{key} was already accepted by {row.accepted_by}. Use sync to reconcile its Project.")
            return row._replace(state="Accepted", accepted_by=slot)
        return row._replace(state="Accepted")
    check_session(slot, session, workers)
    mine = (slot, session) == (row.slot, row.session)
    if action == "claim":
        if mine and row.state == "Doing":
            return row
        if row.state != "Ready":
            raise ValueError(f"{key} is {row.state} for slot {row.slot}. Read status and choose a Ready card.")
        check_new_lease(rows, key, slot, session)
        return row._replace(state="Doing", slot=slot, session=session)
    if action == "release" and row.state == "Ready":
        if reviewers and f"{slot}/{session}" not in row.released:
            raise ValueError("This attempt has no release recorded for this card.")
        return row
    if action == "submit" and mine and row.state in ("Review", "Accepted") and row.pr == pr:
        return row
    if not mine or row.state != "Doing":
        raise ValueError(f"This slot and session do not own {key} in Doing.")
    if action == "release":
        if row.pr:
            raise ValueError(f"Repair lease for PR #{row.pr} must be resubmitted or taken over.")
        released = (*row.released, f"{slot}/{session}") if reviewers else ()
        return Card(row.issue, generation=row.generation, released=released)
    if action == "submit" and type(pr) is int and pr > 0:
        if row.pr and pr != row.pr:
            raise ValueError(f"Resubmit {key} with its original PR #{row.pr}.")
        return row._replace(state="Review", pr=pr)
    raise ValueError("Supply a positive work PR number for submission.")


class Pool:
    board_pin = staticmethod(board_pin)

    def __init__(self, folder, manifest, request=api, project_sync=None):
        self.cards = validate_manifest(manifest)
        self.manifest, self.folder, self.api = manifest, folder, request
        self.branch = manifest["board_branch"]
        self.board_path = f"contents/{quote(folder, safe='/')}/board.md"
        self.reviewers = manifest["reviewers"] if manifest["schema"] == 2 else None
        self.dependencies = manifest.get("dependencies", {}) if self.reviewers else {}
        self.project_sync = project_sync

    def contents(self, route, ref):
        blob = self.api(f"{route}?ref={quote(ref, safe='')}")
        if blob.get("type") != "file" or blob.get("encoding") != "base64":
            raise ValueError(f"Expected a regular text file at {route}.")
        return blob["sha"], base64.b64decode(blob["content"]).decode("utf-8")

    def manifest_at(self, pin):
        _, text = self.contents(f"contents/{quote(self.folder, safe='/')}/pool.json", pin)
        return json.loads(text)

    def check_manifest(self, pin):
        if self.manifest_at(pin) != self.manifest:
            raise ValueError(f"Use the published planning revision {pin}. Update the queue tooling and manifest from main, "
                             "then retry with the same session token.")

    def card_issue(self, key, number):
        """Bind an Issue to its card using the exact, standalone assignment marker."""
        issue = self.api(f"issues/{number}")
        marker = f"<!-- gui3-container-card: {key} -->"
        markers = [line for line in (issue.get("body") or "").splitlines()
                   if line.lstrip().startswith("<!-- gui3-container-card:")]
        if "pull_request" in issue or issue.get("number") != number or markers != [marker]:
            raise ValueError(f"Expected Issue #{number} to identify only {key} with the exact line {marker}")
        return issue

    def head(self):
        return self.api(f"git/ref/heads/{quote(self.branch, safe='/')}")["object"]["sha"]

    def snapshot(self):
        head = self.head()
        blob, text = self.contents(self.board_path, head)
        self.check_manifest(self.board_pin(text))
        pin, rows = self.parse_rows(text)
        return head, blob, text, pin, rows

    def parse_rows(self, text):
        return parse_board(text, self.manifest, self.cards)

    def initial_card(self, key, number, rows):
        waiting = any(parent not in rows or rows[parent].state != "Accepted" for parent in self.dependencies.get(key, ()))
        return Card(number, "Blocked" if waiting else "Ready")

    def dependents(self, key):
        return [child for child, parents in self.dependencies.items() if key in parents]

    def read_state(self, key):
        """Re-read this card from a complete, immutable queue snapshot for a Project update."""
        _, _, _, pin, rows = self.snapshot()
        if key not in rows:
            raise ValueError(f"Unknown card {key!r}.")
        return pin, rows[key]

    def put(self, pin, rows, message, expected=None):
        payload = {"branch": self.branch, "message": message,
                   "content": base64.b64encode(render(pin, rows, self.cards, self.reviewers, self.dependencies).encode()).decode("ascii")}
        if expected:
            payload["sha"] = expected
        return self.api(self.board_path, "PUT", payload)["commit"]["sha"]

    def validate_issues(self, pin, issues, *, partial=False):
        if not isinstance(pin, str) or not re.fullmatch(SHA, pin) or not isinstance(issues, dict) or not issues:
            raise ValueError("Supply the full planning SHA and a mapping of task keys to Issues.")
        if not set(issues) <= set(self.cards) or not partial and set(issues) != set(self.cards):
            raise ValueError("The Issue map must cover the requested manifest keys.")
        if any(type(n) is not int or n < 1 for n in issues.values()) or len(set(issues.values())) != len(issues):
            raise ValueError("Each card needs a distinct positive Issue number.")

    def initialize(self, pin, issues):
        self.validate_issues(pin, issues)
        self.check_manifest(pin)
        if self.api(f"compare/{pin}...main")["merge_base_commit"]["sha"] != pin:
            raise ValueError("The planning revision is outside main.")
        for key, number in issues.items():
            self.card_issue(key, number)
        initial = {key: self.initial_card(key, issues[key], {}) for key in self.cards}
        for _ in range(5):
            try:
                head = self.head()
            except ApiError as error:
                if error.status != 404:
                    raise
                try:
                    self.api("git/refs", "POST", {"ref": f"refs/heads/{self.branch}", "sha": pin})
                except ApiError as race:
                    if race.status not in (409, 422):
                        raise
                continue
            try:
                _, text = self.contents(self.board_path, head)
            except ApiError as error:
                if error.status != 404:
                    raise
                if head != pin:
                    raise ValueError("The empty queue branch must start at the planning SHA.") from error
                try:
                    return self.put(pin, initial, f"Open the {self.folder} research pool")
                except ApiError as race:
                    if race.status not in (409, 422):
                        raise
                continue
            existing_pin, rows = parse_board(text, self.manifest, self.cards)
            if pin != existing_pin or {key: row.issue for key, row in rows.items()} != issues:
                raise ValueError("This queue already has a different planning pin or card/Issue mapping.")
            return head
        raise ValueError("The queue changed during initialization. Retry with the same pin and Issues.")

    def extend(self, pin, issues):
        extend_pool = run_path(str(Path(__file__).with_name("pool_extension.py")))["extend_pool"]
        return extend_pool(self, pin, issues)

    def main_pull(self, pr):
        pull = self.api(f"pulls/{pr}")
        base = pull["base"]
        if base["ref"] != "main" or base["repo"]["full_name"] != REPO:
            raise ValueError(f"PR #{pr} must target {REPO} main.")
        return pull

    def evidence(self, key, pr, require_merge, producer=None, *, authors=()):
        pull = self.main_pull(pr)
        merge = pull.get("merge_commit_sha") or ""
        if require_merge and (not pull.get("merged") or not re.fullmatch(SHA, merge)):
            raise ValueError(f"PR #{pr} must be merged into {REPO} main.")
        if not pull.get("merged") and pull.get("state") != "open":
            raise ValueError(f"PR #{pr} is closed without a merge.")
        prefix = self.cards[key]["directory"] + "/"
        path = prefix + "README.md"
        dispatch = self.manifest.get("dispatch_slots", self.manifest["workers"])
        outputs = {f"{self.folder}/outputs/{slot}.md" for slot in dispatch if slot == producer or slot in authors}
        delivered = False
        page = 1
        while True:
            files = self.api(f"pulls/{pr}/files?per_page=100&page={page}")
            for item in files:
                if self.reviewers:
                    names = [item["filename"]] + ([item["previous_filename"]] if "previous_filename" in item else [])
                    for name in names:
                        if not name.startswith(prefix) and name not in outputs:
                            raise ValueError(f"PR #{pr} changes {name} outside the scope of {key}.")
                if item["filename"] == path and item["status"] != "removed":
                    delivered = True
            if len(files) < 100 or (delivered and not self.reviewers):
                break
            page += 1
        if not delivered:
            raise ValueError(f"PR #{pr} has no change delivering {path}.")
        if require_merge:
            item = self.api(f"contents/{quote(path, safe='/')}?ref={merge}")
            if item.get("type") != "file":
                raise ValueError(f"Missing evidence file {path} at {merge}.")
            return merge
        return ""

    def receipt(self, key, row, head):
        fields = [f"{key} {row.state}", f"generation {row.generation}", self.cards[key]["directory"]]
        if row.slot:
            fields.extend((f"slot {row.slot}", f"session {row.session}"))
        if self.reviewers:
            fields.append(f"{WEB}/issues/{row.issue}")
            if row.slot:
                fields.append(f"reviewer {self.reviewers[row.slot]}")
            if row.accepted_by:
                fields.append(f"accepted by {row.accepted_by}")
        if row.pr:
            fields.append(f"{WEB}/pull/{row.pr}")
        fields.append(f"{WEB}/commit/{head}")
        return " · ".join(fields)

    def inbox(self, slot, rows, head):
        if not self.reviewers or slot not in self.reviewers:
            raise ValueError("Choose a worker from this pool for status --slot.")
        doing = [self.receipt(key, row, head) for key, row in rows.items()
                 if row.state == "Doing" and row.slot == slot]
        reviews = [self.receipt(key, row, head) for key, row in rows.items()
                   if row.state == "Review" and self.reviewers[row.slot] == slot]
        lines = [f"Slot {slot}", "Doing", *(doing or ["None"]), "", "Incoming Review", *(reviews or ["None"])]
        if self.dependencies:
            blocked = [f"{key} · {prerequisite_links(rows, self.dependencies[key])}"
                       for key, row in rows.items() if row.state == "Blocked"]
            lines.extend(("", "Blocked by prerequisites", *(blocked or ["None"])))
        return "\n".join(lines)

    def project_receipt(self, key, state, receipt, explicit=False):
        if not self.reviewers or "native_project" not in self.manifest:
            if explicit:
                raise ValueError("This pool has no native GitHub Project configured.")
            return receipt
        targets = [key, *(self.dependents(key) if state == "Accepted" else ())]
        failures = []
        for target in targets:
            try:
                if self.project_sync is None:
                    self.project_sync = run_path(str(Path(__file__).with_name("project_board.py")))["sync_card"]
                self.project_sync(self, target)
            except Exception as error:
                # A Project failure must never hide a committed queue receipt or select another card.
                reason = str(error) if isinstance(error, (RuntimeError, ValueError)) else type(error).__name__
                failures.append(f"{target}: {reason}")
        if failures:
            repair = (f"Project update pending ({', '.join(failures)}). "
                      f"Run python3 tools/workflows/skills/gui3-plan-and-dispatch/pool.py {self.folder} sync {key}")
            if explicit:
                raise ValueError(repair)
            return f"{receipt}\n{repair}"
        return f"Project synchronized for {key}.\n{receipt}" if explicit else receipt

    def run(self, action, key=None, slot=None, session=None, pr=None, cover_for=None, *,
            reason=None, takeover=False, expect_generation=None):
        first_generation = verified_merge = checked_pin = None
        # Leave room for every other worker to win one write in the same burst.
        for _ in range(max(6, len(self.manifest["workers"]) + 1)):
            head, blob, text, pin, rows = self.snapshot()
            if checked_pin is None:
                checked_pin = pin
            elif checked_pin != pin:
                raise ValueError("The queue was extended. Update the tooling and manifest from main, then retry with the same session token.")
            if action == "status":
                return text if slot is None else self.inbox(slot, rows, head)

            operation = action
            if action == "pull":
                if not self.reviewers:
                    raise ValueError("Use pull with a schema 2 peer pool.")
                key, operation = pull_target(rows, slot, session, self.manifest["workers"])
                if key is None:
                    return (f"No Ready cards. {totals(rows, self.dependencies)}. "
                            f"Run status --slot {slot} to check incoming reviews. {WEB}/commit/{head}")
            if key not in rows:
                raise ValueError(f"Unknown card {key!r}.")
            row = rows[key]
            if operation == "released":
                return (f"Attempt {slot}/{session} was released for {key}. No new assignment. "
                        f"{WEB}/issues/{row.issue} · {WEB}/commit/{head}")
            if operation in ("sync", "resume"):
                return self.project_receipt(key, row.state, self.receipt(key, row, head), explicit=operation == "sync")

            if operation == "claim" and row.state == "Blocked":
                parents = [p for p in self.dependencies[key] if rows[p].state != "Accepted"]
                raise ValueError(f"{key} is Blocked. Waiting for {prerequisite_links(rows, parents)}.")
            if operation == "repair":
                if not self.reviewers:
                    raise ValueError("Repair requires a schema 2 pool with recorded released attempts.")
                updated = repair_lease(rows, key, slot, session, pr, reason, takeover, expect_generation, self.manifest["workers"])
                pull = self.main_pull(pr)
                if pull.get("merged") is not False or pull.get("state") != "open":
                    raise ValueError(f"Repair requires PR #{pr} to be open and unmerged.")
            else:
                updated = transition(rows, key, operation, slot, session, pr, self.manifest["workers"], self.reviewers, cover_for)
            if updated != row:
                # A keyed operation fences the original generation. A pull chooses again on each conflict.
                if action != "pull" and first_generation is not None and row.generation != first_generation:
                    raise ValueError(f"{key} changed during this request. Read status before starting another attempt.")
                first_generation = row.generation
                if action == "accept":
                    self.card_issue(key, row.issue)
                if action in ("submit", "accept") and verified_merge is None:
                    verified_merge = self.evidence(key, pr, require_merge=action == "accept", authors=row.authors)
                if action == "accept":
                    updated = updated._replace(merge=verified_merge)
                rows[key] = updated._replace(generation=row.generation + 1)
                if action == "accept":
                    for child in self.dependents(key):
                        child_row = rows[child]
                        if child_row.state == "Blocked" and all(rows[p].state == "Accepted" for p in self.dependencies[child]):
                            rows[child] = child_row._replace(state="Ready", generation=child_row.generation + 1)
                try:
                    message = f"{action.capitalize()} research card {key}"
                    if action == "repair":
                        message += f" ({reason})"
                    head = self.put(pin, rows, message, blob)
                except ApiError as error:
                    if error.status not in (409, 422):
                        raise
                    continue
            receipt = self.receipt(key, rows[key], head)
            if action == "repair":
                receipt += f" · repair reason {reason}"
                if updated == row:
                    return receipt
            if action == "release" and self.reviewers:
                receipt += f" · released by slot {slot} · session {session}"
            if action == "accept":
                issue = f"issues/{row.issue}"
                try:
                    if self.card_issue(key, row.issue)["state"] != "closed":
                        self.api(issue, "PATCH", {"state": "closed", "state_reason": "completed"})
                except (ApiError, ValueError) as error:
                    raise ValueError(f"{receipt}. {error} Repeat accept with PR #{pr} to reconcile Issue #{row.issue}.") from error
            return self.project_receipt(key, rows[key].state, receipt)
        raise ValueError("The queue kept changing. Read status and retry with the same session.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("iteration", help="Repository-relative directory containing pool.json")
    commands = parser.add_subparsers(dest="action", required=True)
    for action in ("init", "extend"):
        command = commands.add_parser(action)
        command.add_argument("--pin", required=True)
        command.add_argument("--issues", type=Path, required=True)
    commands.add_parser("status").add_argument("--slot", help="Show this peer's Doing card and incoming reviews")
    commands.add_parser("sync").add_argument("key")
    for action in ("pull", "claim", "release", "submit", "accept", "repair"):
        command = commands.add_parser(action)
        if action != "pull":
            command.add_argument("key")
        command.add_argument("--slot", required=action != "accept")
        if action != "accept":
            command.add_argument("--session", required=True)
        if action in ("submit", "accept", "repair"):
            command.add_argument("--pr", type=int, required=True)
        if action == "accept":
            command.add_argument("--cover-for", metavar="DESIGNATED", help="Record an independent substitute for this reviewer")
        if action == "repair":
            command.add_argument("--reason", choices=REPAIR_REASONS, required=True)
            command.add_argument("--takeover", action="store_true")
            command.add_argument("--expect-generation", type=int)
    args = vars(parser.parse_args())
    folder = PurePosixPath(args.pop("iteration"))
    if folder.is_absolute() or ".." in folder.parts:
        parser.error("Use the repository-relative iteration directory.")
    root = Path(__file__).resolve().parents[4]
    pool = Pool(str(folder), json.loads((root / folder / "pool.json").read_text(encoding="utf-8")))
    if args["action"] in ("init", "extend"):
        issues = json.loads(args["issues"].read_text(encoding="utf-8"))
        change = pool.initialize if args["action"] == "init" else pool.extend
        print(f"{WEB}/commit/{change(args['pin'], issues)}")
    else:
        print(pool.run(**args).rstrip())


if __name__ == "__main__":
    try:
        main()
    except (ApiError, OSError, ValueError) as error:
        sys.exit(str(error))
