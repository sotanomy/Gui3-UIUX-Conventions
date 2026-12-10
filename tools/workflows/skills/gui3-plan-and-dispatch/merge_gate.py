#!/usr/bin/env python3
"""Decide whether a pool PR can merge at its reviewed head, using only GitHub GETs."""

import argparse
from datetime import datetime
import json
from pathlib import Path, PurePosixPath
import re
from runpy import run_path
import sys
from urllib.parse import quote


TOOLS = Path(__file__).resolve().parent
POOL = run_path(str(TOOLS / "pool.py"))
REPO, WEB, SHA = POOL["REPO"], POOL["WEB"], POOL["SHA"]
JOBS = ("Source checks on ubuntu-latest", "Source checks on windows-latest",
        "Build and pack Tokens", "Release verifier and index tests")
SLOT = r"(?:[0-9]{2}|coordinator)"
RECEIPT = re.compile(rf"<!-- gui3-peer-review: key=(?P<key>{POOL['SLUG']}/{POOL['SLUG']}) "
                     rf"head=(?P<head>{SHA}) producer=(?P<producer>[0-9]{{2}}) reviewer=(?P<reviewer>{SLOT}) "
                     rf"verdict=(?P<verdict>approve|changes)(?: cover-for=(?P<cover_for>{SLOT}))? -->")


class EvidenceError(ValueError):
    """A complete, stable decision could not be read."""


def field(record, key, kind):
    if not isinstance(record, dict) or key not in record or type(record[key]) is not kind:
        raise EvidenceError(f"Missing or invalid GitHub field {key!r}.")
    return record[key]


def sha(record):
    value = field(record, "sha", str)
    if not re.fullmatch(SHA, value):
        raise EvidenceError("Invalid Git commit SHA.")
    return value


def pages(api, route, identity, *, collection=None, expected=None):
    """Detect missing/truncated pages and duplicate records during pagination."""
    records, seen = [], set()
    page = 1
    separator = "&" if "?" in route else "?"
    while True:
        data = api(f"{route}{separator}per_page=100&page={page}")
        if collection:
            total = field(data, "total_count", int)
            if total < 0 or (expected is not None and expected != total):
                raise EvidenceError(f"The result count changed for {route}. Retry the gate.")
            expected, entries = total, field(data, collection, list)
        else:
            entries = data
        if not isinstance(entries, list) or len(entries) > 100:
            raise EvidenceError(f"Invalid page for {route}.")
        for entry in entries:
            value = field(entry, identity, str if identity == "filename" else int)
            if value in seen:
                raise EvidenceError(f"Duplicate {identity} during pagination of {route}. Retry the gate.")
            seen.add(value)
        records.extend(entries)
        if len(entries) < 100:
            if expected is not None and len(records) != expected:
                raise EvidenceError(f"Incomplete listing for {route}: received {len(records)} of {expected}.")
            return records
        page += 1


def hold(code, detail):
    return {"code": code, "detail": detail}


def repository_checks(api, head, branch):
    """Read the required jobs of the latest matching PR workflow run for this commit and branch."""
    result = {"run_id": None, "run_attempt": None, "run_url": None, "jobs": [], "holds": []}
    runs = pages(api, f"actions/workflows/check.yml/runs?event=pull_request&head_sha={head}",
                 "id", collection="workflow_runs")
    matches = []
    for run in runs:
        if field(run, "head_sha", str) != head or field(run, "event", str) != "pull_request":
            raise EvidenceError("Workflow response disagrees with its event or commit filter.")
        if (field(run, "head_branch", str) == branch
                and field(field(run, "head_repository", dict), "full_name", str).casefold() == REPO.casefold()):
            matches.append(run)
    if not matches:
        result["holds"].append(hold("checks-missing", "No Repository checks PR run for this head and branch."))
        return result
    run = max(matches, key=lambda row: (field(row, "run_number", int), row["id"]))
    run_id = run["id"]
    result.update(run_id=run_id, run_attempt=field(run, "run_attempt", int), run_url=field(run, "html_url", str))
    if result["run_url"] != f"{WEB}/actions/runs/{run_id}":
        raise EvidenceError("Unexpected Repository checks run URL.")
    all_jobs = pages(api, f"actions/runs/{run_id}/jobs?filter=latest", "id", collection="jobs")
    jobs = {}
    for job in all_jobs:
        name = field(job, "name", str)
        if field(job, "run_id", int) != run_id or field(job, "head_sha", str) != head:
            raise EvidenceError("A job belongs to a different run or commit.")
        if name in JOBS:
            if name in jobs:
                raise EvidenceError(f"Ambiguous required job {name!r}.")
            jobs[name] = job
    for name in JOBS:
        if name not in jobs:
            result["holds"].append(hold("checks-missing", name))
            continue
        job = jobs[name]
        status = field(job, "status", str)
        if ("conclusion" not in job or (job["conclusion"] is not None and not isinstance(job["conclusion"], str))
                or (status == "completed" and not job["conclusion"])):
            raise EvidenceError(f"Missing or invalid conclusion for {name}.")
        result["jobs"].append({"name": name, "status": status, "conclusion": job["conclusion"]})
        if status != "completed":
            result["holds"].append(hold("checks-pending", name))
        elif job["conclusion"] != "success":
            result["holds"].append(hold("checks-failed", f"{name} ({job['conclusion']})"))
    if not result["holds"]:
        if field(run, "status", str) != "completed":
            result["holds"].append(hold("checks-pending", "Repository checks workflow run"))
        elif field(run, "conclusion", str) != "success":
            result["holds"].append(hold("checks-failed", "Repository checks workflow run"))
    return result


def format_receipt(key, head, producer, reviewer, verdict="approve", cover_for=None):
    cover = f" cover-for={cover_for}" if cover_for is not None else ""
    marker = (f"<!-- gui3-peer-review: key={key} head={head} producer={producer} "
              f"reviewer={reviewer} verdict={verdict}{cover} -->")
    if not RECEIPT.fullmatch(marker):
        raise ValueError("Invalid peer receipt fields.")
    return marker


def receipt_lines(body):
    fence = ""
    for line in body.splitlines():
        point = re.match(r"^ {0,3}(`{3,}|~{3,})(.*)$", line)
        if point:
            token, rest = point.groups()
            if not fence:
                fence = token
            elif token[0] == fence[0] and len(token) >= len(fence) and not rest.strip():
                fence = ""
            continue
        if not fence:
            match = RECEIPT.fullmatch(line)
            if match:
                yield match.groupdict()


def can_review(api, account, permissions):
    login = account.casefold()
    if not re.fullmatch(r"[a-z0-9_-]+(?:\[bot\])?", login):
        raise EvidenceError("Invalid GitHub login on a peer receipt.")
    if login == REPO.split("/")[0].casefold():  # This repository is owned by a personal account.
        return True
    if login not in permissions:
        entry = api(f"collaborators/{quote(account, safe='')}/permission")
        if field(field(entry, "user", dict), "login", str).casefold() != login:
            raise EvidenceError("Collaborator lookup returned a different account.")
        level = field(entry, "permission", str)
        if level not in ("none", "read", "triage", "write", "maintain", "admin"):
            raise EvidenceError("Unknown repository permission on a peer receipt.")
        permissions[login] = level in ("write", "maintain", "admin")
    return permissions[login]


def peer_reviews(pool, key, pr, row, authors, head, count):
    comments = pages(pool.api, f"issues/{pr}/comments", "id", expected=count)
    designated = pool.manifest["reviewers"].get(row.slot)
    latest, permissions, holds = {}, {}, []
    stale = self_review = ineligible = False
    for comment in comments:
        for entry in receipt_lines(field(comment, "body", str)):
            if entry["key"] != key or entry["producer"] != row.slot:
                continue
            if entry["head"] != head:
                stale = True
                continue
            reviewer, cover = entry["reviewer"], entry["cover_for"]
            if reviewer in authors:
                self_review = True
                continue
            if not ((reviewer == designated and cover is None)
                    or (reviewer != designated and cover == designated
                        and reviewer in (*pool.manifest["workers"], "coordinator"))):
                ineligible = True
                continue
            account = field(field(comment, "user", dict), "login", str)
            if not can_review(pool.api, account, permissions):
                ineligible = True
                continue
            updated = datetime.fromisoformat(field(comment, "updated_at", str).replace("Z", "+00:00"))
            if updated.tzinfo is None:
                raise EvidenceError("A receipt timestamp has no time zone.")
            url = field(comment, "html_url", str)
            if url not in (f"{WEB}/pull/{pr}#issuecomment-{comment['id']}", f"{WEB}/issues/{pr}#issuecomment-{comment['id']}"):
                raise EvidenceError("Receipt URL does not identify this PR comment.")
            # GitHub timestamps have one-second precision. A tied change request wins until a newer approval.
            order = (updated, entry["verdict"] == "changes", comment["id"])
            receipt = {"reviewer": reviewer, "account": account, "receipt_url": url, "verdict": entry["verdict"]}
            if reviewer not in latest or order > latest[reviewer][0]:
                latest[reviewer] = order, receipt
    effective = [item for _, item in sorted(latest.values(), key=lambda pair: pair[0], reverse=True)]
    changes = [r for r in effective if r["verdict"] == "changes"]
    for receipt in changes:
        holds.append(hold("changes-requested", f"Reviewer {receipt['reviewer']} requested changes: {receipt['receipt_url']}"))
    if not any(r["verdict"] == "approve" for r in effective):
        if not effective and ineligible:
            holds.append(hold("reviewer-not-eligible", "No independent eligible reviewer with repository write access approved."))
        elif not effective and self_review:
            holds.append(hold("self-review", "The current-head receipts come from authors of this card."))
        elif not effective and stale:
            holds.append(hold("stale-review", "The peer receipt applies to a different head."))
        else:
            holds.append(hold("no-review", "No eligible approval for the current head."))
    selected = (changes or effective or [{"receipt_url": None, "reviewer": None, "account": None}])[0]
    return {k: selected[k] for k in ("receipt_url", "reviewer", "account")}, effective, holds


def file_scope(pool, key, pr, authors, count):
    directory = pool.cards[key]["directory"]
    dispatch = pool.manifest.get("dispatch_slots", pool.manifest["workers"])
    outputs = {f"{pool.folder}/outputs/{slot}.md" for slot in authors if slot in dispatch}
    holds, evidence = [], False
    for entry in pages(pool.api, f"pulls/{pr}/files", "filename", expected=count):
        name, status = entry["filename"], field(entry, "status", str)
        if status not in ("added", "removed", "modified", "renamed", "copied", "changed", "unchanged"):
            raise EvidenceError(f"Unknown GitHub change type for {name!r}.")
        paths = [name]
        if status == "renamed" or "previous_filename" in entry:
            paths.append(field(entry, "previous_filename", str))
        for path in paths:
            parsed = PurePosixPath(path)
            if (not path or path != parsed.as_posix() or parsed.is_absolute() or ".." in parsed.parts
                    or "\\" in path or not (path.startswith(directory + "/") or path in outputs)):
                holds.append(hold("out-of-scope", path))
        if name == directory + "/README.md" and status in ("added", "modified"):
            evidence = True
    if not evidence:
        holds.append(hold("no-evidence", f"Expected an added or modified {directory}/README.md."))
    return holds


def pull_state(pool, pr):
    pull = pool.api(f"pulls/{pr}")
    if field(pull, "number", int) != pr:
        raise EvidenceError("Unexpected PR number.")
    holds = []
    tip, base = field(pull, "head", dict), field(pull, "base", dict)
    head, branch = sha(tip), field(tip, "ref", str)
    if not branch or field(pull, "state", str) not in ("open", "closed"):
        raise EvidenceError("Invalid PR head branch or state.")
    if pull["state"] == "closed":
        holds.append(hold("pr-not-open", "The pull request is closed."))
    if field(pull, "draft", bool):
        holds.append(hold("draft", "The pull request is a draft."))
    if (field(base, "ref", str) != "main" or any(field(field(ref, "repo", dict), "full_name", str).casefold()
                                                  != REPO.casefold() for ref in (tip, base))):
        holds.append(hold("wrong-base", f"Both refs must be in {REPO} and the base must be main."))
    if "mergeable" not in pull or (pull["mergeable"] is not None and type(pull["mergeable"]) is not bool):
        raise EvidenceError("Invalid or missing PR mergeability.")
    if pull["mergeable"] is not True:
        code = "conflict" if pull["mergeable"] is False else "mergeability-unknown"
        holds.append(hold(code, "GitHub reports a conflict." if pull["mergeable"] is False else "GitHub is calculating mergeability."))
    return {"head": head, "branch": branch, "changed_files": field(pull, "changed_files", int),
            "comments": field(pull, "comments", int)}, holds


def inspect(pool, key, pr):
    queue_head, _, _, _, rows = pool.snapshot()
    if key not in rows or pool.manifest.get("schema") != 2:
        raise EvidenceError("Supply a card from a published schema 2 peer pool.")
    if not isinstance(queue_head, str) or not re.fullmatch(SHA, queue_head):
        raise EvidenceError("Missing queue revision.")
    row = rows[key]
    authors = {row.slot, *(attempt.split("/", 1)[0] for attempt in row.released)} - {""}
    pull, holds = pull_state(pool, pr)
    head = pull["head"]
    if row.state != "Review" or row.pr != pr:
        holds.insert(0, hold("not-in-review", f"The card is {row.state}, with PR {row.pr or 'unassigned'}."))
    main = sha(field(pool.api("git/ref/heads/main"), "object", dict))
    comparison = pool.api(f"compare/{main}...{head}")
    behind = field(comparison, "behind_by", int)
    if behind < 0 or sha(field(comparison, "base_commit", dict)) != main:
        raise EvidenceError("The commit comparison does not match main.")
    if behind:
        holds.append(hold("behind-base", f"The head is {behind} commit(s) behind main."))
    holds.extend(file_scope(pool, key, pr, authors, pull["changed_files"]))
    checks = repository_checks(pool.api, head, pull["branch"])
    holds.extend(checks.pop("holds"))
    peer, receipts, peer_holds = peer_reviews(pool, key, pr, row, authors, head, pull["comments"])
    holds.extend(peer_holds)
    return {"permitted": not holds, "holds": holds, "key": key, "pr": pr, "queue_head": queue_head,
            **pull, "main": main, "producer": row.slot or None, **checks, **peer, "receipts": receipts,
            "merge_command": None if holds else f"gh pr merge {pr} --merge --match-head-commit {head}"}


def decide(pool, key, pr):
    if type(pr) is not int or pr < 1:
        raise EvidenceError("Supply a positive PR number.")
    result = inspect(pool, key, pr)
    if result["permitted"]:
        confirmed = inspect(pool, key, pr)
        final_pull, final_holds = pull_state(pool, pr)
        if (confirmed != result or final_holds or any(result[k] != value for k, value in final_pull.items())
                or sha(pool.api("git/ref/heads/main")["object"]) != result["main"] or pool.head() != result["queue_head"]):
            raise EvidenceError("The PR, queue, checks or reviews changed during verification. Run the gate again.")
    return result


def main(argv=None, *, pool=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("iteration")
    parser.add_argument("key")
    parser.add_argument("--pr", type=int, required=True)
    parser.add_argument("--json", choices=["-"], dest="json_output")
    args = parser.parse_args(argv)
    try:
        folder = PurePosixPath(args.iteration)
        if folder.is_absolute() or ".." in folder.parts:
            raise EvidenceError("Use a repository-relative iteration folder.")
        if pool is None:
            manifest = json.loads((TOOLS.parents[3] / folder / "pool.json").read_text(encoding="utf-8"))
            pool = POOL["Pool"](str(folder), manifest)
        result = decide(pool, args.key, args.pr)
    except (RuntimeError, OSError, ValueError, KeyError, TypeError) as error:
        message = f"Merge gate could not verify the evidence: {error}"
        print(message, file=sys.stderr)
        if args.json_output:
            print(json.dumps({"permitted": False, "error": message}))
        return 2
    if args.json_output:
        print(json.dumps(result, indent=2))
    elif result["permitted"]:
        print(result["merge_command"])
    else:
        for reason in result["holds"]:
            print(f"{reason['code']} · {reason['detail']}")
    return 0 if result["permitted"] else 3


if __name__ == "__main__":
    sys.exit(main())
