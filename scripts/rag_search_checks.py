"""Publish and read ranked source references using a private GitHub check run."""

import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from urllib.parse import urlencode

if __package__:
    from .rag_search_refs import COMMIT_PATTERN
else:
    from rag_search_refs import COMMIT_PATTERN

REPOSITORY = "duongtu-codex/Gui3-UIUX-Conventions"
BATCH = 50  # GitHub accepts up to 50 annotations per check-run write.


def gh(args, *, failure, payload=None, capture=False):
    try:
        result = subprocess.run(
            ["gh", *args], input=json.dumps(payload) if payload is not None else None,
            stdout=subprocess.PIPE if capture else subprocess.DEVNULL,
            stderr=subprocess.DEVNULL, text=True,
        )
    except FileNotFoundError:
        raise SystemExit("GitHub-backed search requires the authenticated GitHub CLI (gh).") from None
    if result.returncode:
        if failure is None:
            return None
        raise SystemExit(failure)
    return result.stdout


def api(route, *, method="GET", payload=None, optional=False):
    args = ["api", "--hostname", "github.com", "--method", method, f"repos/{REPOSITORY}/{route}"]
    if payload is not None:
        args.extend(["--input", "-"])
    raw = gh(args, payload=payload, capture=True,
             failure=None if optional else f"GitHub search report unavailable ({method} {route}).")
    return json.loads(raw) if raw is not None else None


def report_name(run_id, attempt):
    return f"GUI3 search results ({run_id}.{attempt})"


def publish_report(report, run_id, attempt, commit):
    matches = report["matches"]
    name = report_name(run_id, attempt)
    check_id = None
    for offset in range(0, max(1, len(matches)), BATCH):
        annotations = []
        for rank, match in enumerate(matches[offset:offset + BATCH], start=offset + 1):
            details = {"rank": rank, "id": match["id"]}
            if "group" in match:
                details["group"] = match["group"]
            annotations.append({
                "path": match["path"], "start_line": match["start_line"], "end_line": match["end_line"],
                "annotation_level": "notice", "title": f"Search match {rank}",
                "message": f"Indexed source chunk {match['id']}",
                "raw_details": json.dumps(details),
            })
        output = {"title": "Semantic search results", "summary": f"{len(matches)} matching source passages.",
                  "text": json.dumps(report["state"]), "annotations": annotations}
        final = offset + BATCH >= len(matches)
        data = {"output": output, "status": "completed" if final else "in_progress"}
        if final:
            data["conclusion"] = "success"
        if check_id is None:
            data.update(name=name, head_sha=commit, external_id=f"{run_id}.{attempt}",
                        details_url=f"https://github.com/{REPOSITORY}/actions/runs/{run_id}")
            check_id = api("check-runs", method="POST", payload=data)["id"]
        else:
            time.sleep(1)  # Pace consecutive mutations for large result sets.
            api(f"check-runs/{check_id}", method="PATCH", payload=data)


def read_report(run_id, limit):
    """Return (index state, ranked refs), or None for a client with log-only access."""
    run = api(f"actions/runs/{run_id}", optional=True)
    if run is None:
        return None
    commit, attempt = run["head_sha"], run["run_attempt"]
    if run["id"] != run_id or not re.fullmatch(COMMIT_PATTERN, commit) or type(attempt) is not int or attempt < 1:
        raise ValueError("Invalid GitHub run identity")
    name = report_name(run_id, attempt)
    query = urlencode({"check_name": name, "filter": "all"})
    listing = api(f"commits/{commit}/check-runs?{query}", optional=True)
    if listing is None:
        return None
    checks = [c for c in listing["check_runs"]
              if c["name"] == name and c["head_sha"] == commit and c["external_id"] == f"{run_id}.{attempt}"
              and c["app"]["slug"] == "github-actions"]
    if not checks:
        return None
    if len(checks) != 1 or checks[0]["status"] != "completed" or checks[0]["conclusion"] != "success":
        raise ValueError("Search report incomplete or ambiguous")
    check = checks[0]
    state = json.loads(check["output"]["text"])
    count = state["count"]
    if type(count) is not int or not 0 <= count <= limit or check["output"]["annotations_count"] != count:
        raise ValueError("Search report has an inconsistent match count")
    ordered = [None] * count
    for offset in range(0, count, 100):
        rows = api(f"check-runs/{check['id']}/annotations?per_page=100&page={offset // 100 + 1}")
        for row in rows:
            details = json.loads(row["raw_details"])
            rank = details["rank"]
            if type(rank) is not int or not 1 <= rank <= count or ordered[rank - 1] is not None:
                raise ValueError("Invalid search result rank")
            ref = (row["path"], details["id"])
            if state.get("version") == 2:
                ref += (details["group"], row["start_line"], row["end_line"])
            ordered[rank - 1] = ref
    if None in ordered:
        raise ValueError("Search report missing a ranked reference")
    return state, ordered


if __name__ == "__main__":
    report = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    publish_report(report, os.environ["GITHUB_RUN_ID"], os.environ["GITHUB_RUN_ATTEMPT"], os.environ["GITHUB_SHA"])
