#!/usr/bin/env python3
"""Run the repository's hybrid search in private GitHub Actions using gh."""

import base64
from functools import lru_cache
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import quote

if __package__:
    from .rag_chunks import chunks
    from .rag_search_refs import COMMIT_PATTERN, HIT_MARKER, STATE_MARKER
else:
    from rag_chunks import chunks
    from rag_search_refs import COMMIT_PATTERN, HIT_MARKER, STATE_MARKER

REPOSITORY = "duongtu-codex/Gui3-UIUX-Conventions"
WORKFLOW = "search-rag.yml"
ROOT = Path(__file__).resolve().parents[1]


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


def read_blob(commit, path):
    try:
        blob = subprocess.run(["git", "cat-file", "blob", commit + ":" + path], cwd=ROOT,
                              stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        if blob.returncode == 0:
            return blob.stdout
    except FileNotFoundError:
        pass
    # A shallow or stale checkout can still read this specific committed file.
    response = gh(["api", "--hostname", "github.com",
                   f"repos/{REPOSITORY}/contents/{quote(path, safe='/')}?ref={commit}"],
                  capture=True, failure=None)
    if response:
        data = json.loads(response)
        if isinstance(data, dict) and data.get("encoding") == "base64":
            return base64.b64decode(data["content"])
    return None


def resolve_results(log, url):
    state, refs = {}, []
    for line in log.splitlines():
        # gh prefixes each log line with the job, step and UTC timestamp.
        message = re.sub(r"^\d{4}-\d\d-\d\dT[\d:.]+Z ", "", line.rsplit("\t", 1)[-1].lstrip("\ufeff"))
        if message.startswith(STATE_MARKER):
            state = json.loads(message[len(STATE_MARKER):])
        elif message.startswith(HIT_MARKER):
            refs.append(json.loads(message[len(HIT_MARKER):]))
    commits = state.get("commits")
    if (not isinstance(commits, list) or not commits or state.get("count") != len(refs)
            or not all(isinstance(c, str) and re.fullmatch(COMMIT_PATTERN, c) for c in commits)):
        raise SystemExit(f"GitHub returned incomplete search references. See {url}")

    @lru_cache(maxsize=16)
    def rows_at(commit, path):
        blob = read_blob(commit, path)
        if blob is None or b"\0" in blob:
            return {}
        try:
            source = blob.decode("utf-8")
        except UnicodeDecodeError:
            return {}
        return {row["id"]: row for row in chunks(path, source)}

    hits = []
    for path, key in refs:
        if (not isinstance(path, str) or any(p in ("", ".", "..") for p in path.split("/"))
                or not re.fullmatch(r"[a-f0-9]{32}", key)):
            raise SystemExit(f"GitHub returned an invalid source reference. See {url}")
        for commit in commits:
            row = rows_at(commit, path).get(key)
            if row:
                hits.append({field: row[field] for field in ("file_path", "start_line", "end_line", "text")})
                break
        else:
            raise SystemExit(f"Could not verify an indexed chunk against its Git source. See {url}")
    if state.get("initializing"):
        print("The first index build is in progress. Results cover chunks stored so far.", file=sys.stderr)
    return hits


def search_on_github(query, directory, k):
    visibility = gh(["api", "--hostname", "github.com", f"repos/{REPOSITORY}", "--jq", ".visibility"],
                    capture=True, failure=f"Could not verify private access to {REPOSITORY}.")
    if visibility.strip() != "private":
        raise SystemExit("Hosted code search requires this repository to be private.")
    inputs = {"query": query, "limit": str(k)}
    if directory is not None:
        inputs["directory"] = directory
    response = gh(
        ["api", "--hostname", "github.com", "--method", "POST", f"repos/{REPOSITORY}/actions/workflows/{WORKFLOW}/dispatches",
         "--input", "-"],
        payload={"ref": "main", "inputs": inputs, "return_run_details": True}, capture=True,
        failure=f"Could not start the search. Check gh authentication and Actions access to {REPOSITORY}.",
    )
    try:
        run_id = int(json.loads(response)["workflow_run_id"])
    except (KeyError, TypeError, ValueError):
        raise SystemExit("GitHub did not return the ID of the dispatched search.") from None
    url = f"https://github.com/{REPOSITORY}/actions/runs/{run_id}"
    gh(["run", "watch", str(run_id), "--repo", f"github.com/{REPOSITORY}", "--interval", "3", "--exit-status"],
       failure=f"GitHub search did not complete successfully. See {url}")
    log = gh(["run", "view", str(run_id), "--repo", f"github.com/{REPOSITORY}", "--log"], capture=True,
             failure=f"Could not read the private search references from {url}")
    try:
        return resolve_results(log, url)
    except (KeyError, TypeError, ValueError):
        raise SystemExit(f"Could not validate the private search references from {url}") from None


if __name__ == "__main__":
    from rag_search import parse_args

    _, args = parse_args()
    print(json.dumps(search_on_github(args.query, args.directory, args.k), ensure_ascii=False, indent=2))
