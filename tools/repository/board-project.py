#!/usr/bin/env python3
"""Preview or reconcile native GitHub Project Status for a published tooling milestone."""

import argparse
import json
import os
from pathlib import Path
import re
from runpy import run_path
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[2]
NEXT = run_path(str(Path(__file__).with_name("board-next.py")))
TRACK = NEXT["TRACK"]
PROJECT = run_path(str(ROOT / "tools/workflows/skills/gui3-plan-and-dispatch/project_board.py"))
Board = NEXT["Board"]
GitHub = NEXT["GitHub"]
TrackingError = NEXT["TrackingError"]
OWNER = re.compile(r"[A-Za-z0-9][A-Za-z0-9-]*")

EXPECTED_STATUS = {
    "ready": "Todo",
    "blocked": "Todo",
    "await_dispatch": "Todo",
    "publish_plan": "Todo",
    "recover_plan": "Todo",
    "active": "In Progress",
    "resume": "In Progress",
    "review_pr": "In Progress",
    "fix_pr": "In Progress",
    "wait_ci": "In Progress",
    "wait_pr": "In Progress",
    "reconcile": "In Progress",
    "complete": "Done",
}


def expected_status(state):
    """Map a verified board-next task state to its native Project Status, or None to hold."""
    return EXPECTED_STATUS.get(state)


def parse_native_project(raw_manifest):
    if not raw_manifest:
        raise TrackingError("The active dispatch manifest is missing on main.")
    try:
        manifest = NEXT["validate_manifest"](json.loads(raw_manifest))
    except (ValueError, TypeError) as error:
        raise TrackingError(f"Invalid dispatch manifest: {error}") from error
    config = manifest.get("native_project")
    if (not isinstance(config, dict) or not isinstance(config.get("owner"), str)
            or not OWNER.fullmatch(config["owner"])
            or type(config.get("number")) is not int or config["number"] < 1):
        raise TrackingError("The trusted dispatch manifest needs native_project.owner and a positive number.")
    return {"owner": config["owner"], "number": config["number"]}, manifest


def read_cli_project_status(client, issue):
    cursor = None
    while True:
        data = client.graphql(PROJECT["ITEMS_QUERY"], {"issue": issue["node_id"], "cursor": cursor})
        if not data.get("node"):
            raise PROJECT["missing_item"](issue)
        rows = data["node"]["projectItems"]
        for item in rows["nodes"]:
            project = item["project"]
            if (project["number"] != client.project["number"]
                    or project["owner"]["login"].casefold() != client.project["owner"].casefold()):
                continue
            return (item.get("fieldValueByName") or {}).get("name")
        if not rows["pageInfo"]["hasNextPage"]:
            raise PROJECT["missing_item"](issue)
        next_cursor = rows["pageInfo"]["endCursor"]
        if not next_cursor or next_cursor == cursor:
            raise RuntimeError("GitHub GraphQL did not advance its item cursor. Retry the Project sync.")
        cursor = next_cursor


def read_mcp_project_status(client, issue):
    item = client.find(issue)
    if item is None:
        raise PROJECT["missing_item"](issue)
    value = next((field.get("value") for field in item.get("fields", []) if field.get("name") == "Status"), None)
    return (value or {}).get("name") if isinstance(value, dict) else value


class ProjectAdapter:
    """Uniform read/apply adapter over project_board.py clients and offline test doubles."""

    def __init__(self, client):
        self.client = client

    def read_status(self, issue):
        if hasattr(self.client, "read_status"):
            return self.client.read_status(issue)
        if hasattr(self.client, "find"):
            return read_mcp_project_status(self.client, issue)
        if hasattr(self.client, "graphql"):
            return read_cli_project_status(self.client, issue)
        raise TrackingError("Unsupported native Project client; provide read_status/ensure_status.")

    def ensure_status(self, issue, expected):
        return self.client.ensure_status(issue, expected)


def milestone_issue(github, number, milestone):
    issue = github.optional(f"issues/{number}")
    if not issue or "pull_request" in issue:
        raise TrackingError(f"Issue #{number} is unavailable on GitHub.")
    if (issue.get("milestone") or {}).get("number") != milestone:
        raise TrackingError(f"Issue #{number} is outside milestone #{milestone}.")
    if not isinstance(issue.get("node_id"), str) or not issue["node_id"]:
        raise TrackingError(f"Issue #{number} is missing its GraphQL node_id.")
    return issue


def reconcile_project(iteration, *, github=None, project=None, project_factory=None,
                      session=None, apply=False, board_reader=None):
    target = TRACK["Target"].parse(iteration)
    gh = github or GitHub()
    report = board_reader(session) if board_reader else Board(target, gh).next(session, claim=False)
    milestone = report.get("milestone")
    if type(milestone) is not int or milestone < 1:
        raise TrackingError("The tooling milestone has no published dispatch manifest on main yet.")
    config, manifest = parse_native_project(gh.file_at(report["main"], target.path("dispatch.json")))
    if manifest["milestone"] != milestone:
        raise TrackingError(f"Manifest milestone #{manifest['milestone']} disagrees with board milestone #{milestone}.")

    errors = []
    adapter = None
    if project is not None:
        adapter = ProjectAdapter(project)
    else:
        opener = project_factory or PROJECT["open_project"]
        try:
            adapter = ProjectAdapter(opener(config))
        except (TrackingError, RuntimeError, ValueError, OSError, subprocess.TimeoutExpired) as error:
            errors.append({"issue": None, "detail": str(error)})

    counts = {"in_sync": 0, "would_update": 0, "updated": 0, "held": 0, "errors": len(errors)}
    tasks = []
    for row in report["tasks"]:
        number = row["issue"]
        state = row["state"]
        desired = expected_status(state)
        entry = {
            "issue": number,
            "url": row["url"],
            "board_state": state,
            "current_status": None,
            "expected_status": desired,
        }
        for key in ("slot", "title", "branch", "pr"):
            if row.get(key):
                entry[key] = row[key]

        if adapter is None:
            entry["action"] = "error"
            entry["error"] = errors[0]["detail"]
            tasks.append(entry)
            continue

        try:
            issue = milestone_issue(gh, number, milestone)
            current = adapter.read_status(issue)
            entry["current_status"] = current
            if desired is None:
                entry["action"] = "hold"
                counts["held"] += 1
            elif current == desired:
                entry["action"] = "in_sync"
                counts["in_sync"] += 1
            elif not apply:
                entry["action"] = "would_update"
                counts["would_update"] += 1
            else:
                adapter.ensure_status(issue, desired)
                entry["current_status"] = desired
                entry["action"] = "updated"
                counts["updated"] += 1
        except (TrackingError, RuntimeError, ValueError, KeyError, IndexError, TypeError,
                OSError, subprocess.TimeoutExpired) as error:
            detail = str(error) if isinstance(error, (TrackingError, RuntimeError, ValueError)) else (
                "Could not complete the GitHub Project request. Check Project access and retry."
            )
            entry["action"] = "error"
            entry["error"] = detail
            counts["errors"] += 1
            errors.append({"issue": number, "detail": detail})
        tasks.append(entry)

    return {
        "directory": report["directory"],
        "main": report["main"],
        "milestone": milestone,
        "url": report.get("url"),
        "mode": "apply" if apply else "preview",
        "project": config,
        "board_state": report["state"],
        "complete": report["complete"],
        "counts": counts,
        "tasks": tasks,
        "errors": errors,
    }


def render(result):
    proj = result["project"]
    counts = result["counts"]
    summary = " · ".join(f"{key} {counts[key]}" for key in ("in_sync", "would_update", "updated", "held", "errors"))
    lines = [
        f"{result['mode'].capitalize()} · {result['directory']} · milestone #{result['milestone']} "
        f"· Project {proj['owner']}/#{proj['number']} · {summary}"
    ]
    if result.get("url"):
        lines.append(result["url"])
    for row in result["tasks"]:
        current = row["current_status"] if row["current_status"] is not None else "unset"
        expected = row["expected_status"] if row["expected_status"] is not None else f"hold ({row['board_state']})"
        line = (f"#{row['issue']} {row['board_state']} · {row['action']} · "
                f"current {current} -> expected {expected} · {row['url']}")
        if row.get("error"):
            line += f" · {row['error']}"
        lines.append(line)
    return "\n".join(lines)


def main(argv=None, out=sys.stdout, err=sys.stderr):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("iteration", help="control/iterations/NNNN[/<follow-up>] or NNNN[/<follow-up>]")
    parser.add_argument("--session", default=os.environ.get("GUI3_BOARD_SESSION"),
                        help="Optional worker session ID passed to the read-only board report")
    parser.add_argument("--apply", action="store_true",
                        help="Update out-of-sync Project items in the current milestone (default: preview)")
    parser.add_argument("--json", action="store_true", help="Print the full report as JSON")
    args = parser.parse_args(argv)
    try:
        result = reconcile_project(args.iteration, session=args.session, apply=args.apply)
    except (TrackingError, OSError, ValueError) as error:
        print(f"board-project: {error}", file=err)
        return 1
    print(json.dumps(result, indent=2) if args.json else render(result), file=out)
    return 1 if result["errors"] else 0


if __name__ == "__main__":
    sys.exit(main())
