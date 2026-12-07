"""Trusted default-branch Actions entry point for indexing and chat."""
import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

from ..runtime.providers import Models, PROFILES
from ..integrations.source import revision, run_source


def restore_sqlite(repo, sha, run_id, output):
    if not run_id.isdecimal():
        raise ValueError("Index run must be a numeric Actions run id.")
    raw = subprocess.check_output(["gh", "api", f"repos/{repo}/actions/runs/{run_id}"])
    run = json.loads(raw)
    if (run["conclusion"] != "success" or run["path"] != ".github/workflows/source-index.yml"
            or run["head_branch"] != os.environ["DEFAULT_BRANCH"] or run["event"] not in ("push", "workflow_dispatch")):
        raise ValueError("Choose a successful Source index run from the default branch.")
    subprocess.run(["gh", "run", "download", run_id, "--repo", repo, "--name", f"source-index-{sha}", "--dir", str(output)], check=True)
    receipt = json.loads((output / "receipt.json").read_text())
    if receipt["repository"] != repo or receipt["commit"] != sha or receipt["store"] != "sqlite":
        raise ValueError("The index artifact's repository, revision or storage differs from this request.")


def workflow_settings():
    path = Path(".github/source-automation.json")
    configured = json.loads(path.read_text()) if path.is_file() else {}
    enabled = os.getenv("AUTO_ENABLED") or str(configured.get("enabled", False)).lower()
    profile = os.getenv("PROFILE") or configured.get("profile", "local")
    if enabled not in ("true", "false") or profile not in PROFILES:
        raise ValueError("Invalid source automation settings.")
    if os.environ.get("GITHUB_EVENT_NAME") == "workflow_dispatch":
        enabled = "true"
    with open(os.environ["GITHUB_OUTPUT"], "a") as out:
        print(f"enabled={enabled}", file=out)
        print(f"profile={profile}", file=out)


def main(command):
    if command == "settings":
        return workflow_settings()
    repo = os.environ["GITHUB_REPOSITORY"]
    profile = os.getenv("PROFILE") or "local"
    if profile not in PROFILES:
        raise ValueError("Unknown source profile.")
    sha = revision(os.getenv("REVISION") or os.environ["GITHUB_SHA"])
    subprocess.run(["git", "merge-base", "--is-ancestor", sha, os.environ["GITHUB_SHA"]], check=True)
    directory = Path(os.environ["RUNNER_TEMP"]) / "multiagent-source"
    directory.mkdir(exist_ok=True)
    args = argparse.Namespace(command="index", repo=repo, ref=sha, profile=profile, db=str(directory / "index.sqlite3"))
    if command == "index":
        receipt = run_source(args)
        (directory / "receipt.json").write_text(receipt + "\n")
        detail = f"Indexed {json.loads(receipt)['chunks']} chunks using {json.loads(receipt)['store']}."
    elif command == "ask":
        if Models(profile).store == "sqlite":
            run_id = os.getenv("INDEX_RUN")
            if run_id:
                restore_sqlite(repo, sha, run_id, directory)
            else:
                run_source(args)
        args.command, args.question, args.limit = "ask", os.environ["QUESTION"], 4
        answer = run_source(args)
        (directory / "answer.md").write_text(answer + "\n", encoding="utf-8")
        detail = "Open the source-answer artifact for the response and its file and line citations."
    else:
        raise ValueError("Expected index or ask.")
    with open(os.environ["GITHUB_OUTPUT"], "a") as out:
        print(f"revision={sha}", file=out)
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as out:
        print(f"Repository {repo} · [{sha[:12]}](https://github.com/{repo}/commit/{sha})\n\n{detail}", file=out)


if __name__ == "__main__":
    try:
        main(sys.argv[1])
    except (ValueError, RuntimeError, OSError, subprocess.CalledProcessError, KeyError) as e:
        sys.exit(f"Source workflow failed: {e}")
