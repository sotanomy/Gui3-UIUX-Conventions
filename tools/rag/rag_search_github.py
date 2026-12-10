#!/usr/bin/env python3
"""Run the repository's hybrid search in private GitHub Actions using gh."""

import base64
from functools import lru_cache
from itertools import accumulate
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import quote

if __package__:
    from . import rag_chunks, rag_search
    from .rag_search_checks import REPOSITORY, gh, read_report
    from .rag_search_refs import COMMIT_PATTERN, HIT_MARKER, MAX_DISPATCH_BYTES, STATE_MARKER
else:
    import rag_chunks
    import rag_search
    from rag_search_checks import REPOSITORY, gh, read_report
    from rag_search_refs import COMMIT_PATTERN, HIT_MARKER, MAX_DISPATCH_BYTES, STATE_MARKER

WORKFLOW = "search-rag.yml"
ROOT = Path(__file__).resolve().parents[2]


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


def parse_log(log):
    state, refs = {}, []
    for line in log.splitlines():
        # gh prefixes each log line with the job, step and UTC timestamp.
        message = re.sub(r"^\d{4}-\d\d-\d\dT[\d:.]+Z ", "", line.rsplit("\t", 1)[-1].lstrip("\ufeff"))
        if message.startswith(STATE_MARKER):
            if state:
                raise ValueError("Duplicate search report state")
            state = json.loads(message[len(STATE_MARKER):])
        elif message.startswith(HIT_MARKER):
            refs.append(json.loads(message[len(HIT_MARKER):]))
    return state, refs


def resolve_results(log, url):
    return resolve_references(*parse_log(log), url)


def legacy_window(wanted, old_rows, source, offsets):
    # A byte-limited row can be part of a single very long line. Compare source
    # spans inside the reported lines to distinguish those fragments.
    def span(row):
        low, high = offsets[row["start_line"] - 1], offsets[row["end_line"]]
        body = row["text"].partition("\n")[2]
        start = source.index(body, low, high)
        return start, start + len(body)

    start, end = span(wanted)
    candidates = (row for row in old_rows if row["start_line"] <= wanted["end_line"]
                  and row["end_line"] >= wanted["start_line"])

    def overlap(row):
        left, right = span(row)
        return min(end, right) - max(start, left)

    return max(candidates, key=overlap)


def verified_rows(commits, references, *, legacy=False):
    @lru_cache(maxsize=16)
    def rows_at(commit, path):
        blob = read_blob(commit, path)
        if blob is None or b"\0" in blob:
            return None
        try:
            source = blob.decode("utf-8")
        except UnicodeDecodeError:
            return None
        rows = {r["id"]: r for r in rag_chunks.verification_chunks(path, source)}
        if legacy:
            old = {r["id"]: r for r in rag_chunks.legacy_chunks(path, source)}
            offsets = list(accumulate(map(len, source.splitlines(keepends=True)), initial=0))
        else:
            old, offsets = {}, ()
        return rows, old, source, offsets

    if not commits or not all(isinstance(c, str) and re.fullmatch(COMMIT_PATTERN, c) for c in commits):
        raise ValueError("Invalid search revision")
    for path, key in references:
        if (not isinstance(path, str) or any(p in ("", ".", "..") for p in path.split("/"))
                or "\0" in path or not isinstance(key, str) or not re.fullmatch(r"[a-f0-9]{32}", key)):
            raise ValueError("Invalid source reference")
        for commit in commits:
            catalog = rows_at(commit, path)
            if catalog is not None and key in catalog[0]:
                rows, old, source, offsets = catalog
                row = rows[key]
                if legacy and key not in old:
                    row = legacy_window(row, old.values(), source, offsets)
                yield commit, row
                break
        else:
            raise ValueError("Could not verify an indexed chunk against its Git source")


def legacy_matches(hits, commits):
    refs = [(h["file_path"], rag_chunks.chunk_id(h["file_path"], h["text"])) for h in hits]
    rows = {}
    for _, row in verified_rows(commits, refs, legacy=True):
        rows.setdefault(row["id"], row)
    return list(rows.values())


def resolve_references(state, refs, url):
    return resolve_groups(state, refs, 1, 16384, url, include_revision=False)[0]


def resolve_groups(state, refs, query_count, k, url, *, include_revision=True):
    commits = state.get("commits")
    count = state.get("count")
    if (not isinstance(commits, list) or not commits or type(count) is not int or count != len(refs)
            or not all(isinstance(c, str) and re.fullmatch(COMMIT_PATTERN, c) for c in commits)):
        raise SystemExit(f"GitHub returned incomplete search references. See {url}")
    modern = type(state.get("version")) is int and state["version"] == 2
    counts = state.get("counts") if modern else [count]
    if (("version" in state and not modern) or not isinstance(counts, list) or len(counts) != query_count
            or any(type(n) is not int or not 0 <= n <= k for n in counts) or sum(counts) != count):
        raise SystemExit(f"GitHub returned invalid query group counts. See {url}")
    for marker in ("indexed_commit", "pending_commit"):
        if state.get(marker) is not None and state[marker] not in commits:
            raise SystemExit(f"GitHub returned an invalid index checkpoint. See {url}")
    if modern and ("indexed_commit" not in state or "pending_commit" not in state
                   or state.get("initializing") is not (state["indexed_commit"] is None)):
        raise SystemExit(f"GitHub returned inconsistent checkpoint state. See {url}")
    expected_fields = 5 if modern else 2
    if any(not isinstance(ref, (list, tuple)) or len(ref) != expected_fields for ref in refs):
        raise SystemExit(f"GitHub returned an invalid search reference. See {url}")

    source_rows = verified_rows(commits, [(r[0], r[1]) for r in refs])
    groups = []
    offset = 0
    try:
        for index, size in enumerate(counts):
            hits = []
            for ref in refs[offset:offset + size]:
                commit, row = next(source_rows)
                if modern and (any(type(n) is not int for n in ref[2:])
                               or tuple(ref[2:]) != (index, row["start_line"], row["end_line"])):
                    raise ValueError("Invalid query group or source line range")
                hit = {field: row[field] for field in ("file_path", "start_line", "end_line", "text")}
                if include_revision and (len(commits) > 1 or commit != state.get("indexed_commit")):
                    hit["indexed_commit"] = commit
                hits.append(hit)
            groups.append(hits)
            offset += size
    except ValueError as exc:
        raise SystemExit(f"Could not verify GitHub search references. See {url}") from exc
    if state.get("initializing"):
        print("The first index build is in progress. Results cover chunks stored so far.", file=sys.stderr)
    return groups


def dispatch(inputs, limit):
    visibility = gh(["api", "--hostname", "github.com", f"repos/{REPOSITORY}", "--jq", ".visibility"],
                    capture=True, failure=f"Could not verify private access to {REPOSITORY}.")
    if visibility.strip() != "private":
        raise SystemExit("Hosted code search requires this repository to be private.")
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
    try:
        report = read_report(run_id, limit)
        if report is not None:
            return (*report, url)
        log = gh(["run", "view", str(run_id), "--repo", f"github.com/{REPOSITORY}", "--log"], capture=True,
                 failure=f"Could not read the private search report or logs. Check Actions and Checks read access. See {url}")
        return (*parse_log(log), url)
    except (KeyError, TypeError, ValueError):
        raise SystemExit(f"Could not validate the private search references from {url}") from None


def search_on_github(query, directory, k):
    """Legacy single-query dispatch, including clients using the original chunk IDs."""
    inputs = {"query": query, "limit": str(k)}
    if directory is not None:
        inputs["directory"] = directory
    state, refs, url = dispatch(inputs, k)
    return resolve_groups(state, refs, 1, k, url, include_revision=False)[0]


def search_many_on_github(queries, directory, k, **filters):
    options = rag_search.validate_request(queries, directory, k, **filters)
    batch = {"version": 2, "queries": queries, "filters": options}
    inputs = {"batch": json.dumps(batch, ensure_ascii=False, separators=(",", ":")), "limit": str(k)}
    if directory is not None:
        inputs["directory"] = directory
    if len(json.dumps(inputs, ensure_ascii=False).encode("utf-8")) > MAX_DISPATCH_BYTES:
        raise SystemExit("The query batch exceeds the GitHub dispatch size limit.")
    state, refs, url = dispatch(inputs, len(queries) * k)
    if state.get("version") != 2:
        raise SystemExit(f"GitHub did not return the requested batch report. See {url}")
    return state, resolve_groups(state, refs, len(queries), k, url)


if __name__ == "__main__":
    rag_search.main(hosted_only=True)
