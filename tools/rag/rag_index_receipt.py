#!/usr/bin/env python3
"""Write and check the receipt for an indexed main revision, without source text or credentials.

  write    In the main-only sync job, confirm the Zilliz checkpoint and write the receipt JSON.
  check    Report whether a successful sync indexed a requested revision or a later descendant.
  handoff  Run a bounded search for a filed slot output and verify its path, revision and status.

The check and handoff commands are read-only. They use the authenticated GitHub CLI, and
handoff uses the hosted search workflow unless all three service variables are set.
"""

import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

if __package__:
    from .rag_chunks import OUTPUT_PATH, output_status
    from .rag_search_checks import REPOSITORY, gh
else:
    from rag_chunks import OUTPUT_PATH, output_status
    from rag_search_checks import REPOSITORY, gh

ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = "sync-rag.yml"
ARTIFACT = "rag-index-receipt"
FILENAME = "rag-index-receipt.json"
SCHEMA = "gui3-rag-index-receipt"
VERSION = 1
SHA = re.compile(r"[0-9a-f]{40}|[0-9a-f]{64}")
RECEIPT_FIELDS = {"schema", "version", "repository", "workflow", "run_id", "run_attempt", "run_url",
                  "event", "ref", "event_sha", "checked_out_sha", "checkpoint", "event_covered",
                  "embeddings", "removals"}
ACTIVE = {"queued", "in_progress", "waiting", "requested", "pending"}
MAX_RUNS = 100
MAX_HITS = 8
EXIT = {"exact": 0, "covered": 0, "verified": 0, "pending": 2}


def is_sha(value):
    return isinstance(value, str) and SHA.fullmatch(value) is not None


def git(*args):
    try:
        return subprocess.run(["git", *args], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    except FileNotFoundError:
        return None


def resolve_revision(name):
    result = git("rev-parse", "--verify", "--quiet", name + "^{commit}")
    if result is not None and result.returncode == 0:
        return result.stdout.decode("ascii").strip()
    if is_sha(name):
        return name
    raise SystemExit(f"Git cannot resolve {name!r}. Run `git fetch origin main` or pass a full SHA.")


def is_ancestor(older, newer):
    """True or False when Git or GitHub can establish ancestry, otherwise None."""
    if older == newer:
        return True
    result = git("merge-base", "--is-ancestor", older, newer)
    if result is not None and result.returncode in (0, 1):
        return result.returncode == 0
    # A shallow checkout lacks history. GitHub compares the two commits instead.
    raw = gh(["api", "--hostname", "github.com", f"repos/{REPOSITORY}/compare/{older}...{newer}",
              "--jq", ".status"], capture=True, failure=None)
    status = (raw or "").strip()
    if status in ("ahead", "identical"):
        return True
    if status in ("behind", "diverged"):
        return False
    return None


# Receipt writing (main-only sync job) ---------------------------------------------------------

def count(value, name):
    if not isinstance(value, str) or not value.isdigit():
        raise SystemExit(f"The sync step did not report a count of {name}.")
    return int(value)


def build_receipt(env, checked_out, state, ancestor):
    """Return the receipt for a completed sync. Only identifiers and counts are recorded."""
    checkpoint = state.get("__meta__")
    if not is_sha(checked_out) or checkpoint != checked_out or "__sync_target__" in state:
        raise SystemExit("Zilliz did not confirm the completed commit.")
    event_sha = env.get("GITHUB_SHA", "")
    if not is_sha(event_sha):
        raise SystemExit("The workflow event SHA is unavailable.")
    run_id, attempt = env.get("GITHUB_RUN_ID", ""), env.get("GITHUB_RUN_ATTEMPT", "1")
    if not run_id.isdigit() or not attempt.isdigit():
        raise SystemExit("The workflow run ID is unavailable.")
    server = env.get("GITHUB_SERVER_URL", "https://github.com")
    repository = env.get("GITHUB_REPOSITORY", REPOSITORY)
    return {
        "schema": SCHEMA, "version": VERSION, "repository": repository, "workflow": WORKFLOW,
        "run_id": int(run_id), "run_attempt": int(attempt),
        "run_url": f"{server}/{repository}/actions/runs/{run_id}",
        "event": env.get("GITHUB_EVENT_NAME", ""), "ref": env.get("GITHUB_REF", ""),
        "event_sha": event_sha, "checked_out_sha": checked_out, "checkpoint": checkpoint,
        # Runs coalesce in one concurrency group and check out the current main.
        "event_covered": ancestor(event_sha, checked_out),
        "embeddings": count(env.get("EMBEDDINGS"), "embeddings"),
        "removals": count(env.get("REMOVALS"), "removals"),
    }


def summary_lines(receipt):
    lines = [f"Indexed main at `{receipt['checkpoint']}`.",
             f"New embeddings: {receipt['embeddings']}. Stale rows removed: {receipt['removals']}."]
    if receipt["event_sha"] != receipt["checked_out_sha"]:
        lines.append(f"Triggered by `{receipt['event_sha']}`; covered by the checked-out revision: "
                     f"{str(receipt['event_covered']).lower()}.")
    lines.append(f"Receipt artifact `{ARTIFACT}` ({FILENAME}).")
    return lines


def write_receipt(output):
    if __package__:
        from .rag_search_refs import index_state
    else:
        from rag_search_refs import index_state
    head = git("rev-parse", "HEAD")
    if head is None or head.returncode:
        raise SystemExit("Git could not read the checked-out revision.")
    receipt = build_receipt(os.environ, head.stdout.decode("ascii").strip(), index_state(), is_ancestor)
    Path(output).write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as summary:
            summary.write("\n\n".join(summary_lines(receipt)) + "\n")
    print(json.dumps(receipt))
    return receipt


# Revision check (read-only) -------------------------------------------------------------------

def validate_receipt(data, run):
    """Return the receipt when it belongs to this run and confirms its own checkout."""
    if (not isinstance(data, dict) or data.keys() != RECEIPT_FIELDS or data["schema"] != SCHEMA
            or data["version"] != VERSION or data["run_id"] != run["id"]
            or not all(is_sha(data[name]) for name in ("event_sha", "checked_out_sha", "checkpoint"))
            or data["checkpoint"] != data["checked_out_sha"]
            or any(type(data[name]) is not int or data[name] < 0 for name in ("embeddings", "removals"))):
        return None
    return data


def list_runs(limit):
    raw = gh(["api", "--hostname", "github.com",
              f"repos/{REPOSITORY}/actions/workflows/{WORKFLOW}/runs?branch=main&per_page={limit}"],
             capture=True, failure=f"Could not list {WORKFLOW} runs. Check gh authentication and Actions access.")
    runs = json.loads(raw).get("workflow_runs")
    if not isinstance(runs, list):
        raise SystemExit("GitHub returned an invalid workflow run list.")
    return runs


def download_receipt(run):
    raw = gh(["api", "--hostname", "github.com", f"repos/{REPOSITORY}/actions/runs/{run['id']}/artifacts?name={ARTIFACT}"],
             capture=True, failure=None)
    artifacts = [a for a in (json.loads(raw).get("artifacts") or []) if not a.get("expired")] if raw else []
    if not artifacts:
        return None  # Runs before the receipt existed, or an expired artifact.
    with tempfile.TemporaryDirectory() as directory:
        if gh(["run", "download", str(run["id"]), "--repo", f"github.com/{REPOSITORY}", "--name", ARTIFACT,
               "--dir", directory], capture=True, failure=None) is None:
            return None
        try:
            data = json.loads((Path(directory) / FILENAME).read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return None
    return validate_receipt(data, run)


def run_summary(run):
    return {key: run.get(key) for key in ("id", "html_url", "event", "head_sha", "status", "conclusion", "created_at")}


def classify(revision, runs, load_receipt, ancestor):
    """Find the receipt that covers a requested main revision.

    Runs are examined newest first. A receipt whose checkpoint equals the revision is an exact
    match. Otherwise the oldest receipt whose checkpoint descends from it covers the revision.
    """
    runs = sorted(runs, key=lambda run: (run.get("created_at") or "", run["id"]), reverse=True)
    covering, unreceipted, unknown = None, [], False
    for run in runs:
        if run.get("status") != "completed" or run.get("conclusion") != "success":
            continue
        receipt = load_receipt(run)
        if receipt is None:
            unreceipted.append(run)
            continue
        if receipt["checkpoint"] == revision:
            return {"status": "exact", "receipt": receipt, "run": run_summary(run),
                    "detail": "Zilliz confirmed this revision."}
        relation = ancestor(revision, receipt["checkpoint"])
        if relation is None:
            unknown = True
            break
        if not relation:
            break  # Older receipts precede this checkpoint and cannot cover the revision.
        covering = (receipt, run)
    if covering:
        receipt, run = covering
        return {"status": "covered", "receipt": receipt, "run": run_summary(run),
                "detail": f"Zilliz confirmed the later descendant {receipt['checkpoint']}."}
    active = [run for run in runs if run.get("status") in ACTIVE]
    if active:
        return {"status": "pending", "receipt": None, "run": run_summary(active[0]),
                "detail": "A sync is queued or running. Check again after it completes."}
    own = [run for run in runs if run.get("head_sha") == revision]
    if unknown:
        return {"status": "unknown", "receipt": None, "run": run_summary(own[0]) if own else None,
                "detail": "Git ancestry is unavailable. Run `git fetch origin main` and check again."}
    failed = [run for run in own if run.get("status") == "completed" and run.get("conclusion") != "success"]
    if failed and not any(run.get("conclusion") == "success" for run in own):
        return {"status": "failed", "receipt": None, "run": run_summary(failed[0]),
                "detail": f"The push sync concluded {failed[0].get('conclusion')} and no later verified "
                          "sync covers this revision. Rerun Sync code search on main."}
    unverified = [run for run in unreceipted if run.get("head_sha") == revision]
    if unverified:
        return {"status": "no-receipt", "receipt": None, "run": run_summary(unverified[0]),
                "detail": "The sync succeeded without a readable receipt (earlier format or expired artifact)."}
    return {"status": "missing", "receipt": None, "run": None,
            "detail": "No sync in the examined runs covers this revision. Confirm that it is on main."}


def check_revision(name, limit):
    revision = resolve_revision(name)
    result = classify(revision, list_runs(limit), download_receipt, is_ancestor)
    return {"requested": revision, **result}


# Handoff verification (read-only) -------------------------------------------------------------

def default_query(path, revision):
    if __package__:
        from .rag_search_github import read_blob
    else:
        from rag_search_github import read_blob
    raw = read_blob(revision, path)
    if raw is not None:
        for line in raw.decode("utf-8", "replace").splitlines():
            if line.startswith("# "):
                return line[2:].strip()
    raise SystemExit(f"Could not read a title from {path} at {revision}. Supply --query.")


def body_of(hit):
    text = hit["text"]
    return text.partition("\n")[2] if text.startswith(f"// File: {hit['file_path']}:") else text


def verify_handoff(path, expected, state, hits, read_blob, ancestor, at=None):
    """Verify that a ranked hit is the filed output at the indexed revision with the expected status."""
    indexed = state.get("indexed_commit")
    base = {"path": path, "expected_status": expected, "indexed_commit": indexed,
            "pending_commit": state.get("pending_commit"), "returned_paths": [h["file_path"] for h in hits]}
    if state.get("initializing") or not is_sha(indexed):
        return {**base, "status": "pending", "detail": "The first index build has not completed."}
    if not hits:
        return {**base, "status": "empty", "detail": "The bounded search returned no hits."}
    matches = [(rank, hit) for rank, hit in enumerate(hits, start=1) if hit["file_path"] == path]
    if not matches:
        return {**base, "status": "not-found", "detail": "The search returned other records but not this path."}
    rank, hit = matches[0]
    revision = hit.get("indexed_commit") or indexed
    raw = read_blob(revision, path)
    if raw is None:
        return {**base, "status": "unreadable", "revision": revision,
                "detail": "The file is not readable at the indexed revision."}
    source = raw.decode("utf-8", "replace") if isinstance(raw, bytes) else raw
    lines = source.splitlines(keepends=True)
    segment = "".join(lines[hit["start_line"] - 1:hit["end_line"]])
    found = {**base, "rank": rank, "revision": revision, "lines": [hit["start_line"], hit["end_line"]],
             "filed_status": output_status(path, source)}
    if body_of(hit) not in segment:
        return {**found, "status": "mismatch", "detail": "The hit does not match the file at its revision."}
    if found["filed_status"] != expected:
        return {**found, "status": "wrong-status",
                "detail": f"The file at {revision} is filed as {found['filed_status']}, not {expected}."}
    if at and not ancestor(at, revision):
        return {**found, "status": "stale", "detail": f"The indexed revision does not include {at}."}
    return {**found, "status": "verified", "detail": "Path, revision and filed status match."}


def search_handoff(path, expected, query, k, hosted):
    if __package__:
        from . import rag_search
        from .rag_search_github import read_blob, search_many_on_github
        from .rag_search_refs import index_state
    else:
        import rag_search
        from rag_search_github import read_blob, search_many_on_github
        from rag_search_refs import index_state
    directory = path.rsplit("/", 1)[0]
    filters = {"status": expected, "kinds": ["output"]}
    if hosted or not all(os.environ.get(name) for name in rag_search.SECRET_NAMES):
        state, groups = search_many_on_github([query], directory, k, **filters)
    else:
        groups = rag_search.search_many([query], directory, k, **filters)
        after = index_state()
        state = {"indexed_commit": after.get("__meta__"), "pending_commit": after.get("__sync_target__"),
                 "initializing": "__meta__" not in after}
    return state, groups[0], read_blob


def check_handoff(path, expected, query, k, at, hosted):
    if not OUTPUT_PATH.fullmatch(path):
        raise SystemExit("Supply a slot output path such as control/iterations/0022/outputs/04.md.")
    if not 1 <= k <= MAX_HITS:
        raise SystemExit(f"Supply -k between 1 and {MAX_HITS}.")
    at = resolve_revision(at) if at else None
    query = query or default_query(path, at or "HEAD")
    state, hits, read_blob = search_handoff(path, expected, query, k, hosted)
    result = verify_handoff(path, expected, state, hits, read_blob, is_ancestor, at)
    return {"query": query, "requested": at, **result}


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    write = commands.add_parser("write", help="Write the receipt in the main-only sync job")
    write.add_argument("--output", required=True, help="Receipt JSON path")
    check = commands.add_parser("check", help="Check a main revision against the sync receipts")
    check.add_argument("revision", nargs="?", default="origin/main", help="Revision (default origin/main)")
    check.add_argument("--runs", type=int, default=30, help=f"Recent sync runs to examine (1-{MAX_RUNS})")
    handoff = commands.add_parser("handoff", help="Verify a filed slot output with a bounded search")
    handoff.add_argument("path", help="Slot output path, for example control/iterations/0022/outputs/04.md")
    handoff.add_argument("--status", default="complete", choices=("pending", "complete", "blocked"))
    handoff.add_argument("--query", help="Search text (default: the output's title)")
    handoff.add_argument("-k", type=int, default=5, help=f"Hits to examine (1-{MAX_HITS})")
    handoff.add_argument("--at", help="Revision the indexed record must include (for example a merge SHA)")
    handoff.add_argument("--hosted", action="store_true", help="Use the hosted search even with service variables")
    args = parser.parse_args(argv)
    if args.command == "check" and not 1 <= args.runs <= MAX_RUNS:
        parser.error(f"Supply --runs between 1 and {MAX_RUNS}.")
    return args


def main(argv=None):
    args = parse_args(argv)
    if args.command == "write":
        write_receipt(args.output)
        return 0
    if args.command == "check":
        result = check_revision(args.revision, args.runs)
    else:
        result = check_handoff(args.path, args.status, args.query, args.k, args.at, args.hosted)
    print(json.dumps(result, indent=2))
    print(f"{result['status']}: {result['detail']}", file=sys.stderr)
    return EXIT.get(result["status"], 1)


if __name__ == "__main__":
    sys.exit(main())
