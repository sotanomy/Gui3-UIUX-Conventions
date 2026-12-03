#!/usr/bin/env python3
"""Claim a research card on a GitHub queue branch using a conditional file update."""

import argparse
import base64
from collections import Counter
import json
from pathlib import Path, PurePosixPath
import re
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


def validate_manifest(manifest):
    """Return the card records in dispatch order, checking the shared write boundaries."""
    if not isinstance(manifest, dict) or type(manifest.get("schema")) is not int or manifest["schema"] != 1:
        raise ValueError("Expected a schema 1 pool manifest.")
    if not re.fullmatch(r"queue/[A-Za-z0-9][A-Za-z0-9/_-]*", str(manifest.get("board_branch", ""))):
        raise ValueError("The board needs a dedicated queue/ branch.")
    workers, curator = manifest.get("workers"), manifest.get("curator")
    if not isinstance(workers, list) or not workers:
        raise ValueError("Declare at least one research worker.")
    slots = [curator, *workers]
    if any(slot not in ("01", "02", "03", "04") for slot in slots) or len(set(slots)) != len(slots):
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
        if (len(path.parts) != 6 or path.parts[:3] != ("ideas", "refs", "apps")
                or path.parts[-2:] != ("containers", key.split("/")[1]) or ".." in path.parts
                or path.as_posix() != directory or any(c in directory for c in "\\*?[]")
                or directory in directories):
            raise ValueError(f"Invalid or overlapping evidence directory for {key}: {directory}")
        directories.add(directory)
        cards[key] = card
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
    return json.loads(response.stdout)


class Card(NamedTuple):
    issue: int
    state: str = "Ready"
    slot: str = ""
    session: str = ""
    pr: int = 0
    merge: str = ""
    generation: int = 0


def render(pin, rows, cards):
    counts = Counter(row.state for row in rows.values())
    lines = ["# Research pool", "", f"Planning revision [{pin}]({WEB}/commit/{pin}).", "",
             " · ".join(f"{state} {counts[state]}" for state in STATES) + f" · Total {len(rows)}", "",
             "| Card and Issue | State | Slot | Session | Work PR | Merged evidence | Generation |",
             "| --- | --- | --- | --- | --- | --- | --- |"]
    for key, row in rows.items():
        pr = f"[#{row.pr}]({WEB}/pull/{row.pr})" if row.pr else "-"
        readme = quote(cards[key]["directory"] + "/README.md", safe="/")
        evidence = f"[{row.merge}]({WEB}/blob/{row.merge}/{readme})" if row.merge else "-"
        lines.append(f"| [{key}]({WEB}/issues/{row.issue}) | {row.state} | {row.slot or '-'} | "
                     f"{row.session or '-'} | {pr} | {evidence} | {row.generation} |")
    return "\n".join(lines) + "\n"


def parse_board(text, manifest, cards):
    pin = re.search(rf"^Planning revision \[({SHA})\]", text, re.MULTILINE)
    rows = {}
    for line in text.splitlines():
        if line.startswith("| ["):
            link, state, slot, session, pr, merge, generation = line[2:-2].split(" | ")
            issue_link = re.fullmatch(r"\[([^\]]+)\]\(.+/issues/([1-9]\d*)\)", link)
            pr_link = re.fullmatch(r"\[#([1-9]\d*)\]\(.+\)", pr)
            evidence_link = re.fullmatch(rf"\[({SHA})\]\(.+\)", merge)
            if not issue_link or state not in STATES or not generation.isdecimal():
                raise ValueError("Invalid board row.")
            ready = state == "Ready"
            if (ready and (slot, session) != ("-", "-")
                    or not ready and (slot not in manifest["workers"] or not re.fullmatch(SESSION, session))
                    or (state in ("Review", "Accepted")) != bool(pr_link)
                    or (not evidence_link if state == "Accepted" else merge != "-")):
                raise ValueError(f"Inconsistent ownership or evidence for {issue_link[1]}.")
            rows[issue_link[1]] = Card(int(issue_link[2]), state, "" if ready else slot, "" if ready else session,
                                       int(pr_link[1]) if pr_link else 0, evidence_link[1] if evidence_link else "",
                                       int(generation))
    active = [r.slot for r in rows.values() if r.state == "Doing"]
    if (not pin or list(rows) != list(cards) or len(set(active)) != len(active)
            or len({r.issue for r in rows.values()}) != len(rows) or render(pin[1], rows, cards) != text):
        raise ValueError("The board differs from its manifest or canonical Markdown. Inspect the queue branch.")
    return pin[1], rows


def transition(rows, key, action, slot, session, pr, workers):
    row = rows[key]
    if action == "accept":
        if row.state not in ("Review", "Accepted") or row.pr != pr:
            raise ValueError(f"{key} must be submitted for this PR before acceptance.")
        return row._replace(state="Accepted")
    if slot not in workers or not re.fullmatch(SESSION, session or ""):
        raise ValueError("Use an assigned research slot and a unique session ID of letters, digits, dots, dashes or underscores.")
    mine = (slot, session) == (row.slot, row.session)
    if action == "claim":
        if mine and row.state == "Doing":
            return row
        if row.state != "Ready":
            raise ValueError(f"{key} is {row.state} for slot {row.slot}. Read status and choose a Ready card.")
        if any(r.state == "Doing" and r.slot == slot for r in rows.values()):
            raise ValueError(f"Slot {slot} already holds a Doing card.")
        if any(r.session == session for r in rows.values()):
            raise ValueError("Use a fresh session ID for this card.")
        return row._replace(state="Doing", slot=slot, session=session)
    if action == "release" and row.state == "Ready":
        return row
    if action == "submit" and mine and row.state in ("Review", "Accepted") and row.pr == pr:
        return row
    if not mine or row.state != "Doing":
        raise ValueError(f"This slot and session do not own {key} in Doing.")
    if action == "release":
        return Card(row.issue, generation=row.generation)
    if action == "submit" and type(pr) is int and pr > 0:
        return row._replace(state="Review", pr=pr)
    raise ValueError("Supply a positive work PR number for submission.")


class Pool:
    def __init__(self, folder, manifest, request=api):
        self.cards = validate_manifest(manifest)
        self.manifest, self.folder, self.api = manifest, folder, request
        self.branch = manifest["board_branch"]
        self.board_path = f"contents/{quote(folder, safe='/')}/board.md"

    def contents(self, route, ref):
        blob = self.api(f"{route}?ref={quote(ref, safe='')}")
        if blob.get("type") != "file" or blob.get("encoding") != "base64":
            raise ValueError(f"Expected a regular text file at {route}.")
        return blob["sha"], base64.b64decode(blob["content"]).decode("utf-8")

    def check_manifest(self, pin):
        _, text = self.contents(f"contents/{quote(self.folder, safe='/')}/pool.json", pin)
        if json.loads(text) != self.manifest:
            raise ValueError(f"Use the manifest from the published planning revision {pin}.")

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

    def put(self, pin, rows, message, expected=None):
        payload = {"branch": self.branch, "message": message,
                   "content": base64.b64encode(render(pin, rows, self.cards).encode()).decode("ascii")}
        if expected:
            payload["sha"] = expected
        return self.api(self.board_path, "PUT", payload)["commit"]["sha"]

    def initialize(self, pin, issues):
        if not re.fullmatch(SHA, pin) or not isinstance(issues, dict) or set(issues) != set(self.cards):
            raise ValueError("Supply the full planning SHA and one Issue per manifest key.")
        if any(type(n) is not int or n < 1 for n in issues.values()) or len(set(issues.values())) != len(issues):
            raise ValueError("Each card needs a distinct positive Issue number.")
        self.check_manifest(pin)
        if self.api(f"compare/{pin}...main")["merge_base_commit"]["sha"] != pin:
            raise ValueError("The planning revision is outside main.")
        for key, number in issues.items():
            self.card_issue(key, number)
        initial = {key: Card(issues[key]) for key in self.cards}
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

    def evidence(self, key, pr, require_merge):
        pull = self.api(f"pulls/{pr}")
        merge = pull.get("merge_commit_sha") or ""
        base = pull["base"]
        if base["ref"] != "main" or base["repo"]["full_name"] != REPO:
            raise ValueError(f"PR #{pr} must target {REPO} main.")
        if require_merge and (not pull.get("merged") or not re.fullmatch(SHA, merge)):
            raise ValueError(f"PR #{pr} must be merged into {REPO} main.")
        if not pull.get("merged") and pull.get("state") != "open":
            raise ValueError(f"PR #{pr} is closed without a merge.")
        path = self.cards[key]["directory"] + "/README.md"
        page = 1
        while True:
            files = self.api(f"pulls/{pr}/files?per_page=100&page={page}")
            if any(f["filename"] == path and f["status"] != "removed" for f in files):
                break
            if len(files) < 100:
                raise ValueError(f"PR #{pr} has no change delivering {path}.")
            page += 1
        if require_merge:
            item = self.api(f"contents/{quote(path, safe='/')}?ref={merge}")
            if item.get("type") != "file":
                raise ValueError(f"Missing evidence file {path} at {merge}.")
            return merge
        return ""

    def run(self, action, key=None, slot=None, session=None, pr=None):
        first = None
        verified_merge = None
        for _ in range(6):
            head = self.head()
            blob, text = self.contents(self.board_path, head)
            pin, rows = parse_board(text, self.manifest, self.cards)
            if first is None:
                self.check_manifest(pin)
            if action == "status":
                return text
            if key not in rows:
                raise ValueError(f"Unknown card {key!r}.")
            row = rows[key]
            updated = transition(rows, key, action, slot, session, pr, self.manifest["workers"])
            if updated != row:
                if first is not None and row.generation != first:
                    raise ValueError(f"{key} changed during this request. Read status before starting another attempt.")
                first = row.generation
                if action == "accept":
                    self.card_issue(key, row.issue)
                if action in ("submit", "accept") and verified_merge is None:
                    verified_merge = self.evidence(key, pr, require_merge=action == "accept")
                if action == "accept":
                    updated = updated._replace(merge=verified_merge)
                rows[key] = updated._replace(generation=row.generation + 1)
                try:
                    head = self.put(pin, rows, f"{action.capitalize()} research card {key}", blob)
                except ApiError as error:
                    if error.status not in (409, 422):
                        raise
                    continue
            result = rows[key]
            fields = [f"{key} {result.state}", f"generation {result.generation}", self.cards[key]["directory"]]
            if result.slot:
                fields.extend((f"slot {result.slot}", f"session {result.session}"))
            if result.pr:
                fields.append(f"{WEB}/pull/{result.pr}")
            fields.append(f"{WEB}/commit/{head}")
            receipt = " · ".join(fields)
            if action == "accept":
                issue = f"issues/{row.issue}"
                try:
                    if self.card_issue(key, row.issue)["state"] != "closed":
                        self.api(issue, "PATCH", {"state": "closed", "state_reason": "completed"})
                except (ApiError, ValueError) as error:
                    raise ValueError(f"{receipt}. {error} Repeat accept with PR #{pr} to reconcile Issue #{row.issue}.") from error
            return receipt
        raise ValueError("The queue kept changing. Read status and retry with the same session.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("iteration", help="Repository-relative directory containing pool.json")
    commands = parser.add_subparsers(dest="action", required=True)
    init = commands.add_parser("init")
    init.add_argument("--pin", required=True)
    init.add_argument("--issues", type=Path, required=True)
    commands.add_parser("status")
    for action in ("claim", "release", "submit", "accept"):
        command = commands.add_parser(action)
        command.add_argument("key")
        if action != "accept":
            command.add_argument("--slot", required=True)
            command.add_argument("--session", required=True)
        if action in ("submit", "accept"):
            command.add_argument("--pr", type=int, required=True)
    args = vars(parser.parse_args())
    folder = PurePosixPath(args.pop("iteration"))
    if folder.is_absolute() or ".." in folder.parts:
        parser.error("Use the repository-relative iteration directory.")
    root = Path(__file__).resolve().parents[2]
    pool = Pool(str(folder), json.loads((root / folder / "pool.json").read_text(encoding="utf-8")))
    if args["action"] == "init":
        issues = json.loads(args["issues"].read_text(encoding="utf-8"))
        print(f"{WEB}/commit/{pool.initialize(args['pin'], issues)}")
    else:
        print(pool.run(**args).rstrip())


if __name__ == "__main__":
    try:
        main()
    except (ApiError, OSError, ValueError) as error:
        sys.exit(str(error))
