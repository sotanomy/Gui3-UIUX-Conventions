#!/usr/bin/env python3
"""Run the repository's hybrid search in private GitHub Actions using gh."""

import json
from pathlib import Path
import subprocess
import tempfile

REPOSITORY = "duongtu-codex/Gui3-UIUX-Conventions"
WORKFLOW = "search-rag.yml"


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
        raise SystemExit(failure)
    return result.stdout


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
    with tempfile.TemporaryDirectory(prefix="gui3-rag-") as tmp:
        gh(["run", "download", str(run_id), "--repo", f"github.com/{REPOSITORY}", "--name", "rag-results", "--dir", tmp],
           failure=f"Could not download the private result from {url}")
        try:
            hits = json.loads((Path(tmp) / "hits.json").read_text(encoding="utf-8"))
            if not isinstance(hits, list):
                raise ValueError
            return hits
        except (OSError, ValueError):
            raise SystemExit(f"Could not read the search result from {url}") from None


if __name__ == "__main__":
    from rag_search import parse_args

    _, args = parse_args()
    print(json.dumps(search_on_github(args.query, args.directory, args.k), ensure_ascii=False, indent=2))
