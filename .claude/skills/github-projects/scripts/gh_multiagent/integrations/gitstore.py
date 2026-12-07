"""Write repository files with git when GitHub's contents API refuses the write.

Some agent sandboxes proxy GitHub so that reads, issue writes and git pushes work
while contents API writes are refused. A non-force push of a single-parent commit
keeps the contents API's compare-and-swap: the caller's blob sha must match the
fetched branch, and a branch that moves before the push is reported as HTTP 409
so the callers' existing retries apply.

For concurrent multi-group sharded state updates, ``put_sharded_files`` acquires
a per-cache-dir lock, stages disjoint shard blobs on top of the latest branch
tip, and automatically re-fetches and re-applies disjoint updates on push races.
"""
import base64
try:
    import fcntl
except ImportError:  # pragma: no cover - non-POSIX platforms
    fcntl = None
import os
import subprocess
import tempfile
import threading
from contextlib import contextmanager
from pathlib import Path, PurePosixPath

from .github import APIError

IDENTITY = {"GIT_AUTHOR_NAME": "github-multiagent", "GIT_AUTHOR_EMAIL": "github-multiagent@users.noreply.github.com",
            "GIT_COMMITTER_NAME": "github-multiagent", "GIT_COMMITTER_EMAIL": "github-multiagent@users.noreply.github.com"}

_CACHE_LOCKS_GUARD = threading.Lock()
_CACHE_LOCKS: dict[Path, threading.Lock] = {}
_PUSH_CONFLICT_MARKERS = ("non-fast-forward", "fetch first", "stale info", "[rejected]", "failed to push some refs")


def remote_url(name):
    return f"https://github.com/{name}.git"


def cache_dir(name):
    root = os.environ.get("GH_MULTIAGENT_GIT_CACHE") or os.path.join(
        os.environ.get("XDG_CACHE_HOME") or os.path.expanduser("~/.cache"), "gh-multiagent", "git")
    return Path(root) / name.casefold().replace("/", "__")


def git(repo, *args, data=None, env=None):
    p = subprocess.run(["git", "-C", str(repo), *args], input=data, capture_output=True, env=env)
    if p.returncode:
        raise GitError(p.stderr.decode(errors="replace").strip() or "git " + args[0] + " failed.")
    return p.stdout.decode().strip()


class GitError(RuntimeError):
    pass


def identity(repo):
    """Prefer the operator's configured identity and fall back to a neutral bot identity."""
    env = dict(os.environ)
    try:
        configured = git(repo, "config", "--get", "user.email")
    except GitError:
        configured = ""
    if not configured:
        for key, value in IDENTITY.items():
            env.setdefault(key, value)
    return env


def fetch(repo, name, branch):
    try:
        git(repo, "fetch", "--quiet", "--no-tags", remote_url(name), f"+refs/heads/{branch}:refs/remotes/origin/{branch}")
    except GitError as error:
        if "couldn't find remote ref" in str(error):
            return None
        raise
    return git(repo, "rev-parse", "--verify", "--quiet", f"refs/remotes/origin/{branch}^{{commit}}")


def blob_at(repo, tip, path):
    try:
        return git(repo, "rev-parse", "--verify", "--quiet", f"{tip}:{path}")
    except GitError:
        return None


def put_file(name, path, body, default_branch):
    """Apply a contents API PUT body and return the same response shape."""
    branch = body.get("branch") or default_branch
    path = path.strip("/")
    repo = cache_dir(name)
    with _cache_lock(repo):
        if not (repo / "HEAD").exists():
            repo.mkdir(parents=True, exist_ok=True)
            git(repo, "init", "--quiet", "--bare")
        try:
            tip = fetch(repo, name, branch)
            if tip is None:
                raise APIError(f"Branch {branch} does not exist in {name}.", 404)
            current, expected = blob_at(repo, tip, path), body.get("sha")
            if current and not expected:
                raise APIError(f"{path} already exists on {branch}. Supply its blob sha.", 422)
            if expected != current:
                raise APIError(f"{path} changed on {branch}. Reload it and retry.", 409)
            blob = git(repo, "hash-object", "-w", "--stdin", data=base64.b64decode(body["content"]))
            with tempfile.TemporaryDirectory() as scratch:
                env = {**identity(repo), "GIT_INDEX_FILE": os.path.join(scratch, "index")}
                git(repo, "read-tree", tip, env=env)
                git(repo, "update-index", "--add", "--cacheinfo", f"100644,{blob},{path}", env=env)
                tree = git(repo, "write-tree", env=env)
                commit = git(repo, "commit-tree", tree, "-p", tip, "-m", body["message"], env=env)
            try:
                git(repo, "push", "--quiet", remote_url(name), f"{commit}:refs/heads/{branch}")
            except GitError as error:
                text = str(error)
                if any(s in text for s in ("non-fast-forward", "fetch first", "stale info", "[rejected]")):
                    raise APIError(f"{branch} moved before the push. Reload {path} and retry.", 409) from None
                raise
            git(repo, "update-ref", f"refs/remotes/origin/{branch}", commit)
        except GitError as error:
            raise APIError("The git fallback could not write " + path + ": " + str(error)) from None
        return {"content": {"path": path, "sha": blob}, "commit": {"sha": commit}}


@contextmanager
def _cache_lock(repo: Path):
    """Serialize concurrent thread and process access to the same bare git cache directory."""
    resolved = repo.resolve()
    with _CACHE_LOCKS_GUARD:
        lock = _CACHE_LOCKS.get(resolved)
        if lock is None:
            lock = threading.Lock()
            _CACHE_LOCKS[resolved] = lock
    lock.acquire()
    try:
        if fcntl is None:
            yield
        else:
            resolved.parent.mkdir(parents=True, exist_ok=True)
            lock_file = resolved.parent / f".{resolved.name}.lock"
            with open(lock_file, "a+", encoding="utf-8") as handle:
                fcntl.flock(handle.fileno(), fcntl.LOCK_EX)
                try:
                    yield
                finally:
                    fcntl.flock(handle.fileno(), fcntl.LOCK_UN)
    finally:
        lock.release()


def _ensure_bare_cache(repo: Path):
    if not (repo / "HEAD").exists():
        repo.mkdir(parents=True, exist_ok=True)
        git(repo, "init", "--quiet", "--bare")


def _normalize_shard_path(path: str) -> str:
    if not isinstance(path, str) or "\x00" in path:
        raise ValueError(f"Invalid shard path: {path!r}")
    norm = path.strip().strip("/")
    posix = PurePosixPath(norm)
    if not norm or posix.is_absolute() or any(part in ("", ".", "..") for part in posix.parts):
        raise ValueError(f"Shard path must be a clean repository-relative path: {path!r}")
    return str(posix)


def _is_push_race(error: GitError) -> bool:
    text = str(error).lower()
    return any(marker in text for marker in _PUSH_CONFLICT_MARKERS)


def put_sharded_files(
    name: str,
    updates: dict[str, bytes | str],
    message: str,
    branch: str = "multiagent-state",
    *,
    max_retries: int = 8,
    expected_shas: dict[str, str | None] | None = None,
) -> dict:
    """Atomically commit one or more shard files onto ``branch``, re-applying disjoint writes on push races."""
    if not isinstance(updates, dict) or not updates:
        raise ValueError("Provide a non-empty mapping of shard paths to payloads.")
    if not isinstance(message, str) or not message.strip():
        raise ValueError("Commit message must be a non-empty string.")
    if not isinstance(branch, str) or not branch.strip():
        raise ValueError("Branch name must be a non-empty string.")
    if type(max_retries) is not int or max_retries < 0:
        raise ValueError("max_retries must be a non-negative integer.")

    raw_updates: dict[str, bytes] = {}
    for raw_path, payload in updates.items():
        norm_path = _normalize_shard_path(raw_path)
        if norm_path in raw_updates:
            raise ValueError(f"Duplicate shard path after normalization: {norm_path!r}")
        if isinstance(payload, str):
            raw_updates[norm_path] = payload.encode("utf-8")
        elif isinstance(payload, (bytes, bytearray)):
            raw_updates[norm_path] = bytes(payload)
        else:
            raise TypeError(f"Shard payload for {norm_path!r} must be str or bytes.")

    norm_expected: dict[str, str | None] = {}
    if expected_shas is not None:
        if not isinstance(expected_shas, dict):
            raise TypeError("expected_shas must be a mapping when provided.")
        for raw_path, expected in expected_shas.items():
            norm_expected[_normalize_shard_path(raw_path)] = expected

    repo = cache_dir(name)
    blobs: dict[str, str] = {}

    for attempt in range(max_retries + 1):
        with _cache_lock(repo):
            try:
                _ensure_bare_cache(repo)
                if not blobs:
                    for path, data in sorted(raw_updates.items()):
                        blobs[path] = git(repo, "hash-object", "-w", "--stdin", data=data)
                tip = fetch(repo, name, branch)
                if tip is None:
                    raise APIError(f"Branch {branch} does not exist in {name}.", 404)
                for path, expected in norm_expected.items():
                    current = blob_at(repo, tip, path)
                    if expected != current:
                        raise APIError(f"{path} changed on {branch}. Reload it and retry.", 409)
                with tempfile.TemporaryDirectory() as scratch:
                    env = {**identity(repo), "GIT_INDEX_FILE": os.path.join(scratch, "index")}
                    git(repo, "read-tree", tip, env=env)
                    for path, blob in sorted(blobs.items()):
                        git(repo, "update-index", "--add", "--cacheinfo", f"100644,{blob},{path}", env=env)
                    tree = git(repo, "write-tree", env=env)
                    commit = git(repo, "commit-tree", tree, "-p", tip, "-m", message, env=env)
                try:
                    git(repo, "push", "--quiet", remote_url(name), f"{commit}:refs/heads/{branch}")
                except GitError as error:
                    if _is_push_race(error):
                        if attempt < max_retries:
                            continue
                        raise APIError(
                            f"{branch} moved repeatedly before the push after {max_retries + 1} attempts.",
                            409,
                        ) from None
                    raise
                git(repo, "update-ref", f"refs/remotes/origin/{branch}", commit)
            except GitError as error:
                raise APIError("The git store could not write sharded files: " + str(error)) from None
            return {
                "branch": branch,
                "commit": {"sha": commit},
                "contents": {path: {"path": path, "sha": blob} for path, blob in blobs.items()},
            }

    raise APIError(f"{branch} moved repeatedly before the push.", 409)


def read_sharded_file(name: str, path: str, branch: str = "multiagent-state") -> tuple[bytes | None, str | None]:
    """Read one shard blob and its SHA from ``branch`` using the local git cache."""
    norm_path = _normalize_shard_path(path)
    repo = cache_dir(name)
    with _cache_lock(repo):
        try:
            _ensure_bare_cache(repo)
            tip = fetch(repo, name, branch)
            if tip is None:
                raise APIError(f"Branch {branch} does not exist in {name}.", 404)
            sha = blob_at(repo, tip, norm_path)
            if sha is None:
                return None, None
            proc = subprocess.run(["git", "-C", str(repo), "cat-file", "blob", sha], capture_output=True)
            if proc.returncode:
                raise GitError(proc.stderr.decode(errors="replace").strip() or "git cat-file failed.")
            return proc.stdout, sha
        except GitError as error:
            raise APIError(f"The git store could not read {norm_path}: {error}") from None


def list_sharded_files(name: str, prefix: str = "", branch: str = "multiagent-state") -> list[str]:
    """List shard file paths under ``prefix`` on ``branch`` using the local git cache."""
    norm_prefix = _normalize_shard_path(prefix) if prefix else ""
    repo = cache_dir(name)
    with _cache_lock(repo):
        try:
            _ensure_bare_cache(repo)
            tip = fetch(repo, name, branch)
            if tip is None:
                raise APIError(f"Branch {branch} does not exist in {name}.", 404)
            args = ["ls-tree", "-r", "--name-only", tip]
            if norm_prefix:
                args.append(norm_prefix)
            output = git(repo, *args)
            return sorted(line for line in output.splitlines() if line)
        except GitError as error:
            raise APIError(f"The git store could not list {norm_prefix or 'shards'}: {error}") from None

