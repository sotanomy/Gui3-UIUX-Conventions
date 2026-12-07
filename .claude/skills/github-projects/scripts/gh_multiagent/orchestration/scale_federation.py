"""10M-item scale helpers: board snapshot, 256-way Git CAS leases, GraphQL rollup batching, Project federation.

Everything is stdlib-only and offline-testable through injectable runners.

Entry point (for a later ``federate`` subcommand / MCP tool)::

    federate(args: dict) -> dict      # JSON-able report
      {"mode": "snapshot", "plan": {...}|"tasks": [...], "generated_from": sha}  -> {"snapshot", "text"}
      {"mode": "shard-of", "key": "T-1"}                                         -> {"shard", "ref"}
      {"mode": "rollover-plan", "counts": {"0": 35000, ...}}                     -> {"shard", "rolled_over", ...}
      {"mode": "manifest", "counts": {...}, "owner": "o", "title_prefix": "p"}   -> {"manifest"}
"""
import hashlib
import json
import subprocess
from datetime import datetime, timedelta, timezone

SCHEMA_VERSION = 1
SNAPSHOT_REF = "origin/ai-context"
SNAPSHOT_PATH = "board-snapshot.json"
SHARD_COUNT = 256
LEASE_PREFIX = "refs/heads/ai-leases/"
LEASE_TTL = timedelta(minutes=20)
PROJECT_SHARD_LIMIT = 35000
ZERO = "0" * 40


class LeaseConflict(RuntimeError):
    pass


# ---------------------------------------------------------------- snapshot

class GraphQLCounter:
    """Counts GraphQL calls; the snapshot read path must keep ``calls == 0``."""

    def __init__(self):
        self.calls = 0

    def __call__(self, *a, **k):
        self.calls += 1
        raise AssertionError("GraphQL call on snapshot read path")

    def assert_zero(self):
        assert self.calls == 0, f"{self.calls} GraphQL calls on read path"


def build_snapshot(tasks, generated_from):
    """tasks: iterable of dicts {key,status,labels,paths,deps}. Deterministic output."""
    rows = {}
    for t in tasks:
        key = str(t["key"])
        rows[key] = {"key": key, "status": t.get("status", "todo"),
                     "labels": sorted(set(t.get("labels") or [])),
                     "paths": sorted(set(t.get("paths") or [])),
                     "deps": sorted(set(t.get("deps") or []))}
    for r in rows.values():
        r["ready"] = r["status"] == "todo" and all(rows.get(d, {}).get("status") == "done" for d in r["deps"])
    return {"schema_version": SCHEMA_VERSION, "generated_from": generated_from,
            "tasks": [rows[k] for k in sorted(rows)]}


def snapshot_text(snapshot):
    return json.dumps(snapshot, sort_keys=True, indent=2) + "\n"


def _default_runner(args, input=None):
    p = subprocess.run(args, input=input, capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError(p.stderr.strip() or f"{args[:2]} failed")
    return p.stdout


def load_snapshot(runner=None, ref=SNAPSHOT_REF, graphql=None):
    """Read the snapshot with ``git show origin/ai-context:board-snapshot.json`` -- zero GraphQL calls.

    ``graphql`` (optional GraphQLCounter) is asserted untouched after the read.
    """
    out = (runner or _default_runner)(["git", "show", f"{ref}:{SNAPSHOT_PATH}"])
    snap = json.loads(out)
    if snap.get("schema_version") != SCHEMA_VERSION:
        raise ValueError(f"Unsupported snapshot schema_version {snap.get('schema_version')!r}")
    if graphql is not None:
        graphql.assert_zero()
    return snap


def ready_tasks(snapshot):
    return [t["key"] for t in snapshot["tasks"] if t.get("ready")]


# ---------------------------------------------------------------- leases

def shard_of(key):
    return hashlib.sha256(str(key).encode()).digest()[0]


def lease_ref(key):
    return f"{LEASE_PREFIX}{shard_of(key):02x}"


def _now():
    return datetime.now(timezone.utc)


def _iso(dt):
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


class RefLeases:
    """CAS leases on ``refs/heads/ai-leases/00..ff``. One ref per shard holds one lease commit
    whose message is JSON ``{key, session, expires_at}``.

    runner(args: list[str], input: str|None) -> stdout (raises on failure).
    remote=None -> ``git update-ref <ref> <new> <old>``; remote="origin" ->
    ``git push --force-with-lease=<ref>:<old> origin <new>:<ref>``.
    A shard holds a single lease at a time (same-shard keys contend; collision is by design and
    keeps the ref count at 256).
    """

    def __init__(self, runner=None, remote=None, now=None, ttl=LEASE_TTL):
        self.run = runner or _default_runner
        self.remote = remote
        self.now = now or _now
        self.ttl = ttl

    def _read(self, ref):
        try:
            sha = self.run(["git", "rev-parse", "--verify", "--quiet", ref]).strip()
        except Exception:
            return ZERO, None
        if not sha:
            return ZERO, None
        raw = self.run(["git", "cat-file", "commit", sha])
        return sha, json.loads(raw.split("\n\n", 1)[1])

    def _cas(self, ref, new, old):
        if self.remote:
            self.run(["git", "push", "--quiet", f"--force-with-lease={ref}:{'' if old == ZERO else old}",
                      self.remote, f"{new}:{ref}"])
        else:
            self.run(["git", "update-ref", ref, new, old])

    def _write(self, ref, old, record):
        tree = self.run(["git", "mktree"], input="").strip()
        env_args = ["git", "-c", "user.name=gh-multiagent", "-c", "user.email=gh-multiagent@users.noreply.github.com",
                    "commit-tree", tree, "-m", json.dumps(record, sort_keys=True)]
        new = self.run(env_args).strip()
        try:
            self._cas(ref, new, old)
        except Exception as e:
            raise LeaseConflict(f"CAS lost on {ref}: {e}") from e
        return record

    def _expired(self, rec):
        return rec is None or rec["expires_at"] <= _iso(self.now())

    def acquire(self, key, session):
        """Acquire (or steal an expired) lease. Raises LeaseConflict if a live foreign lease exists or CAS lost."""
        ref = lease_ref(key)
        old, rec = self._read(ref)
        if rec is not None and not self._expired(rec) and rec["session"] != session:
            raise LeaseConflict(f"{ref} held by {rec['session']} until {rec['expires_at']}")
        new = {"key": key, "session": session, "expires_at": _iso(self.now() + self.ttl)}
        if rec is not None and self._expired(rec) and rec["session"] != session:
            new["stolen_from"] = rec["session"]
        return self._write(ref, old, new)

    def renew(self, key, session):
        ref = lease_ref(key)
        old, rec = self._read(ref)
        if rec is None or rec["session"] != session or rec["key"] != key:
            raise LeaseConflict(f"{ref} not held by {session}")
        return self._write(ref, old, {"key": key, "session": session, "expires_at": _iso(self.now() + self.ttl)})

    def release(self, key, session):
        """Expire the lease immediately (ref kept so the 256-ref space is stable)."""
        ref = lease_ref(key)
        old, rec = self._read(ref)
        if rec is None or rec["session"] != session:
            raise LeaseConflict(f"{ref} not held by {session}")
        return self._write(ref, old, {"key": key, "session": session, "expires_at": "1970-01-01T00:00:00Z"})

    def holder(self, key):
        _, rec = self._read(lease_ref(key))
        return None if self._expired(rec) else rec


# ---------------------------------------------------------------- GraphQL rollup batching

class RollupBatcher:
    """Pure debounced coalescer: last-write-wins per (item, field). Never sends; ``flush`` returns
    aliased mutation batches. Time is passed in (``now`` seconds) so it is deterministic."""

    def __init__(self, debounce=2.0, max_batch=50):
        self.debounce, self.max_batch = debounce, max_batch
        self.pending = {}
        self.last_update = None
        self.mutations_emitted = 0
        self.updates_received = 0

    def add(self, item, field, value, now):
        """Returns a list of batches if this add triggered a flush (max size), else []."""
        self.pending.setdefault(item, {})[field] = value
        self.updates_received += 1
        self.last_update = now
        if len(self.pending) >= self.max_batch:
            return self.flush()
        return []

    def due(self, now):
        return bool(self.pending) and now - self.last_update >= self.debounce

    def poll(self, now):
        return self.flush() if self.due(now) else []

    def flush(self):
        items = sorted(self.pending.items())
        self.pending, self.last_update = {}, None
        batches = []
        for i in range(0, len(items), self.max_batch):
            chunk = items[i:i + self.max_batch]
            lines, n = [], 0
            for item, fields in chunk:
                for field, value in sorted(fields.items()):
                    lines.append(f"m{n}: updateProjectV2ItemFieldValue(input: {{itemId: {json.dumps(item)}, "
                                 f"fieldId: {json.dumps(field)}, value: {json.dumps(value)}}}) {{ clientMutationId }}")
                    n += 1
            self.mutations_emitted += n
            batches.append({"mutations": n, "query": "mutation {\n  " + "\n  ".join(lines) + "\n}"})
        return batches


# ---------------------------------------------------------------- federation

def shard_for_new_item(counts, limit=PROJECT_SHARD_LIMIT):
    """counts: list of item counts per shard (index = shard) or dict. Returns shard index for the next item:
    first shard below ``limit``, else a new shard index (rollover)."""
    if isinstance(counts, dict):
        counts = [counts.get(i, counts.get(str(i), 0)) for i in range(len(counts))]
    for i, c in enumerate(counts):
        if c < limit:
            return i
    return len(counts)


def federation_manifest(counts, owner="", title_prefix="gh-multiagent", limit=PROJECT_SHARD_LIMIT):
    counts = list(counts)
    if not counts:
        counts = [0]
    return {"schema_version": SCHEMA_VERSION, "limit": limit, "owner": owner,
            "shards": [{"index": i, "title": f"{title_prefix}-{i:04d}", "items": c, "full": c >= limit}
                       for i, c in enumerate(counts)],
            "active": shard_for_new_item(counts, limit)}


def _counts(args):
    c = args.get("counts") or []
    if isinstance(c, dict):
        c = [c.get(str(i), c.get(i, 0)) for i in range(len(c))]
    return [int(x) for x in c]


FEDERATE_MODES = ("snapshot", "shard-of", "rollover-plan", "manifest")


def federate(args):
    mode = args.get("mode")
    if mode == "snapshot":
        snap = build_snapshot(args.get("tasks") or [], args.get("generated_from", ""))
        return {"mode": mode, "snapshot": snap, "ready": ready_tasks(snap), "text": snapshot_text(snap),
                "branch": "ai-context", "path": SNAPSHOT_PATH}
    if mode == "shard-of":
        return {"mode": mode, "key": args["key"], "shard": f"{shard_of(args['key']):02x}", "ref": lease_ref(args["key"])}
    if mode == "rollover-plan":
        counts = _counts(args)
        s = shard_for_new_item(counts)
        return {"mode": mode, "shard": s, "rolled_over": s >= len(counts), "limit": PROJECT_SHARD_LIMIT}
    if mode == "manifest":
        return {"mode": mode, "manifest": federation_manifest(_counts(args), args.get("owner", ""),
                                                              args.get("title_prefix", "gh-multiagent"))}
    raise ValueError(f"Unknown federate mode {mode!r}; use snapshot, shard-of, rollover-plan or manifest.")
