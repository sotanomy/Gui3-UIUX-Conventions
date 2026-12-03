"""Compare indexed source references with this checkout. Local contents stay local."""

import json
import os
from functools import lru_cache
from pathlib import Path
import re
import stat
import subprocess
import sys

if __package__:
    from .rag_chunks import verification_chunks
    from .rag_policy import MAX_FILE, eligible_path, parse_ignore
    from .rag_query import matches_hit, normalize_directory
else:
    from rag_chunks import verification_chunks
    from rag_policy import MAX_FILE, eligible_path, parse_ignore
    from rag_query import matches_hit, normalize_directory

ROOT = Path(__file__).resolve().parents[1]
MAX_LOCAL_FILES = 256
MAX_LOCAL_BYTES = 16 * 1024 * 1024
MAX_LOCAL_MATCHES = 5


def _git(root, *args):
    try:
        result = subprocess.run(
            ["git", "--literal-pathspecs", "-C", str(root), *args],
            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=20,
            env={**os.environ, "GIT_NO_LAZY_FETCH": "1", "GIT_OPTIONAL_LOCKS": "0"},
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    return result.stdout if result.returncode == 0 else None


def _sha(value):
    if isinstance(value, str) and re.fullmatch(r"(?:[0-9a-f]{40}|[0-9a-f]{64})", value):
        return value
    return None


def _paths(raw):
    if raw is None:
        return None
    result = set()
    for path in raw.split(b"\0"):
        if path:
            try:
                result.add(path.decode("utf-8"))
            except UnicodeDecodeError:
                pass  # The remote schema also requires UTF-8 paths.
    return result


def _changed(root, commit):
    return _paths(_git(root, "diff", "--no-ext-diff", "--no-renames", "--name-only", "-z", commit, "--"))


def _local_matches(root, paths, queries, directory, filters):
    directory = normalize_directory(directory)
    rules = parse_ignore((_git(root, "show", "HEAD:.ragignore") or b"").decode("utf-8", "replace"))
    terms = [query.casefold() for query in queries]
    counts = [0] * len(terms)
    files = used = 0
    for name in sorted(paths):
        if directory == "." and "/" in name:
            continue
        if directory and directory != "." and not name.startswith(directory.rstrip("/") + "/"):
            continue
        if not eligible_path(name, rules):
            continue
        path = root / name
        try:
            # A formerly tracked directory may now be a symlink outside the checkout.
            if any(part.is_symlink() for part in (path, *path.parents) if root in part.parents):
                continue
            info = path.stat()
            if not stat.S_ISREG(info.st_mode) or info.st_size > MAX_FILE:
                continue
            if files >= MAX_LOCAL_FILES or used + info.st_size > MAX_LOCAL_BYTES:
                print("Local delta scan reached its file or byte limit.", file=sys.stderr)
                break
            with path.open("rb") as stream:
                raw = stream.read(min(MAX_FILE, MAX_LOCAL_BYTES - used) + 1)
            files += 1
            used += len(raw)
            if used > MAX_LOCAL_BYTES or len(raw) > MAX_FILE or b"\0" in raw:
                continue
            source = raw.decode("utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        if not matches_hit(name, source, directory, **filters):
            continue
        for number, line in enumerate(source.splitlines(), 1):
            folded = line.casefold()
            for i, term in enumerate(terms):
                if counts[i] < MAX_LOCAL_MATCHES and term in folded:
                    counts[i] += 1
                    print(f"Local delta, query {i + 1}: {json.dumps(name)}:{number}", file=sys.stderr)
            if all(count >= MAX_LOCAL_MATCHES for count in counts):
                return
    if not any(counts):
        print("No local literal matches in the scanned changed files.", file=sys.stderr)


def annotate_worktree(groups, queries, state, directory, *, local_delta=False, **filters):
    """Flag changed line ranges in place. An unavailable comparison is reported as null."""
    completed = _sha(state.get("indexed_commit") or state.get("__meta__"))
    pending = _sha(state.get("pending_commit") or state.get("__sync_target__"))
    if not completed and not state.get("initializing") and len(state.get("commits", [])) == 1:
        completed = _sha(state["commits"][0])
    head = _sha((_git(ROOT, "rev-parse", "--verify", "HEAD") or b"").decode("ascii").strip())
    message = f"Indexed commit {completed}." if completed else "Completed index revision unavailable."
    if pending and pending != completed:
        message += f" Sync in progress at {pending}."
    if head and head != completed:
        message += f" Local HEAD {head}."
    print(message, file=sys.stderr)

    candidates = list(dict.fromkeys(s for s in (completed, pending, *state.get("commits", ())) if _sha(s)))
    comparisons = {}

    def changes(commit):
        if commit not in comparisons:
            comparisons[commit] = _changed(ROOT, commit) if head else None
        return comparisons[commit]

    @lru_cache(maxsize=16)
    def indexed_texts(commit, name):
        blob = _git(ROOT, "cat-file", "blob", f"{commit}:{name}")
        if not blob or len(blob) > MAX_FILE or b"\0" in blob:
            return set()
        try:
            return {row["text"] for row in verification_chunks(name, blob.decode("utf-8"))}
        except UnicodeDecodeError:
            return set()

    stale = unknown = 0
    for group in groups:
        for hit in group:
            verified = _sha(hit.get("indexed_commit"))
            if not verified and head and len(candidates) > 1:
                for commit in candidates:
                    if hit["text"] in indexed_texts(commit, hit["file_path"]):
                        verified = hit["indexed_commit"] = commit
                        break
            bases = [verified] if verified else candidates
            deltas = [changes(base) for base in bases]
            if deltas and all(delta is not None and hit["file_path"] in delta for delta in deltas):
                hit["stale_in_worktree"] = True
                stale += 1
            elif not deltas or any(delta is None or hit["file_path"] in delta for delta in deltas):
                hit["stale_in_worktree"] = None
                unknown += 1
    if stale:
        print(f"{stale} indexed passage(s) have a changed or deleted path in this checkout.", file=sys.stderr)
    if unknown:
        print(f"Local revision comparison unavailable for {unknown} passage(s).", file=sys.stderr)

    if local_delta and head:
        base = completed or pending or head
        modified = changes(base)
        if modified is None:
            print("Indexed revision unavailable locally. Scanning edits relative to local HEAD.", file=sys.stderr)
            modified = changes(head)
        untracked = _paths(_git(ROOT, "ls-files", "--others", "--exclude-standard", "-z"))
        if modified is not None and untracked is not None:
            _local_matches(ROOT, modified | untracked, queries, directory, filters)
        else:
            print("Git could not enumerate the local changes.", file=sys.stderr)
    return groups
