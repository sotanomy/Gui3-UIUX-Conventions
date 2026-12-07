"""Immutable, commit-scoped vector snapshots in SQLite or Zilliz Cloud, plus sharded multiagent-state persistence."""
import hashlib
import json
import math
import re
import sqlite3
from pathlib import Path

from ..runtime.providers import endpoint, post, required

_SHARD_KEY_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,59}$")
_GROUP_ID_RE = re.compile(r"^[a-z0-9-]+#[a-z0-9-]+$")
_UNSET = object()


def digest(*values):
    return hashlib.sha256(json.dumps(values, ensure_ascii=True, separators=(",", ":")).encode()).hexdigest()


def similarity(a, b):
    norm = math.sqrt(sum(x*x for x in a) * sum(y*y for y in b))
    return sum(x*y for x, y in zip(a, b)) / norm if norm else 0.0


class SQLite:
    def __init__(self, file, space, revision, *, create=True):
        self.snapshot = digest(space, revision)
        if not create:
            path = Path(file).resolve()
            if not path.is_file():
                raise ValueError("Source index is missing. Run index for this repository and revision first.")
            self.db = sqlite3.connect(path.as_uri() + "?mode=ro", uri=True, timeout=30)
            return
        Path(file).parent.mkdir(parents=True, exist_ok=True)
        self.db = sqlite3.connect(file, timeout=30)
        self.db.execute("CREATE TABLE IF NOT EXISTS chunks (snap TEXT, id TEXT, row TEXT, vector TEXT, PRIMARY KEY(snap,id))")
        self.db.execute("CREATE TABLE IF NOT EXISTS receipts (snap TEXT PRIMARY KEY, total INTEGER NOT NULL)")

    def ready(self):
        row = self.db.execute("SELECT total FROM receipts WHERE snap=?", (self.snapshot,)).fetchone()
        return row[0] if row else None

    def write(self, rows, vectors):
        self.db.executemany("INSERT OR REPLACE INTO chunks VALUES (?,?,?,?)",
                            ((self.snapshot, r["id"], json.dumps(r), json.dumps(v)) for r, v in zip(rows, vectors)))

    def finish(self, total):
        self.db.execute("INSERT OR REPLACE INTO receipts VALUES (?,?)", (self.snapshot, total))
        self.db.commit()

    def search(self, vector, limit):
        records = self.db.execute("SELECT row,vector FROM chunks WHERE snap=?", (self.snapshot,))
        hits = [(similarity(vector, json.loads(v)), json.loads(row)) for row, v in records]
        return [r for score, r in sorted(hits, key=lambda h: (-h[0], h[1]["id"]))[:limit] if score > 0]

    def close(self):
        self.db.close()


class Zilliz:
    def __init__(self, space, revision, dimension, *, create):
        self.url = endpoint(required("ZILLIZ_URI")) + "/v2/vectordb/"
        self.headers = {"Authorization": "Bearer " + required("ZILLIZ_TOKEN")}
        self.collection = "ghma_v1_" + space[:24]
        self.revision = revision
        self.dimension = dimension
        if create and not self.call("collections/has", {})["has"]:
            config = {
                "schema": {"autoId": False, "enableDynamicField": True, "fields": [
                    {"fieldName": "id", "dataType": "VarChar", "isPrimary": True,
                     "elementTypeParams": {"max_length": "64"}},
                    {"fieldName": "vector", "dataType": "FloatVector", "elementTypeParams": {"dim": str(dimension)}}
                ]},
                "indexParams": [{"fieldName": "vector", "indexName": "vector_cosine",
                                 "indexType": "AUTOINDEX", "params": {"index_type": "AUTOINDEX"}, "metricType": "COSINE"}],
                "params": {"consistencyLevel": "Strong"}
            }
            try:
                self.call("collections/create", config)
            except ValueError:
                if not self.call("collections/has", {})["has"]:
                    raise

    def call(self, route, args):
        result = post(self.url + route, {"collectionName": self.collection, **args}, self.headers)
        if result.get("code") != 0:
            raise ValueError(f"Zilliz {route} failed with service code {result.get('code')}. Check the endpoint, collection and access.")
        return result.get("data", {})

    def ready(self):
        rows = self.call("entities/query", {"filter": "id == " + json.dumps(digest("receipt", self.revision)),
                         "outputFields": ["total"], "limit": 1, "consistencyLevel": "Strong"})
        return rows[0]["total"] if rows else None

    def write(self, rows, vectors):
        self.call("entities/upsert", {"data": [{**r, "revision": self.revision, "kind": "chunk", "vector": v}
                                                for r, v in zip(rows, vectors)]})

    def finish(self, total):
        self.call("entities/upsert", {"data": [{"id": digest("receipt", self.revision), "revision": self.revision,
                  "kind": "receipt", "total": total, "vector": [1.0] + [0.0] * (self.dimension-1)}]})

    def search(self, vector, limit):
        rows = self.call("entities/search", {"data": [vector], "annsField": "vector",
                         "filter": 'kind == "chunk" and revision == ' + json.dumps(self.revision),
                         "limit": limit, "consistencyLevel": "Strong", "outputFields": ["path", "start", "end", "text"]})
        return [row for row in rows if float(row["distance"]) > 0]

    def close(self):
        pass


def validate_shard_key(value: str, label: str = "key") -> str:
    if not isinstance(value, str) or not _SHARD_KEY_RE.fullmatch(value):
        raise ValueError(f"Invalid {label} {value!r}: expected lowercase [a-z0-9][a-z0-9-]{{0,59}}.")
    return value


def validate_group_id(group_id: str) -> tuple[str, str]:
    if not isinstance(group_id, str) or not _GROUP_ID_RE.fullmatch(group_id):
        raise ValueError(f"Invalid group_id {group_id!r}: expected lowercase '<host>#<squad>' matching ^[a-z0-9-]+#[a-z0-9-]+$.")
    host, squad = group_id.split("#", 1)
    return host, squad


def task_shard_path(plan_id: str, key: str) -> str:
    validate_shard_key(plan_id, "plan_id")
    validate_shard_key(key, "key")
    return f"state/{plan_id}/tasks/{key}.json"


def lease_shard_path(group_id: str) -> str:
    host, squad = validate_group_id(group_id)
    safe_group = f"{host}__{squad}"
    return f"leases/{safe_group}.json"


class ShardedStateStore:
    """Read and write per-task and per-group JSON shards on ``multiagent-state`` without monolithic lock contention."""

    def __init__(self, repo, branch: str = "multiagent-state", *, read_via_gitstore: bool | None = None):
        from .source import REPO

        if isinstance(repo, str):
            self.repo = None
            self.repo_name = repo
        else:
            self.repo = repo
            self.repo_name = repo.name
        if (
            not isinstance(self.repo_name, str)
            or not REPO.fullmatch(self.repo_name)
            or self.repo_name.split("/")[1] in (".", "..")
        ):
            raise ValueError(f"Invalid repository name: {self.repo_name!r}")
        if not isinstance(branch, str) or not branch.strip():
            raise ValueError("Branch name must be a non-empty string.")
        self.branch = branch
        self.read_via_gitstore = (self.repo is None) if read_via_gitstore is None else bool(read_via_gitstore)

    def read_shard(self, path: str) -> tuple[dict | None, str | None]:
        from .github import APIError
        from .gitstore import _normalize_shard_path, read_sharded_file

        norm_path = _normalize_shard_path(path)
        if not self.read_via_gitstore and self.repo is not None and hasattr(self.repo, "read_file"):
            try:
                raw, sha = self.repo.read_file(norm_path, self.branch)
            except APIError as error:
                if error.status == 404:
                    return None, None
                raise
        else:
            raw, sha = read_sharded_file(self.repo_name, norm_path, branch=self.branch)
            if raw is None:
                return None, None
        data = json.loads(raw.decode("utf-8") if isinstance(raw, (bytes, bytearray)) else raw)
        if not isinstance(data, dict):
            raise ValueError(f"Shard {norm_path!r} must decode to a JSON object.")
        return data, sha

    def write_shards(
        self,
        updates: dict[str, dict],
        message: str,
        *,
        max_retries: int = 8,
        expected_shas: dict[str, str | None] | None = None,
    ) -> dict:
        from .gitstore import put_sharded_files

        if not isinstance(updates, dict) or not updates:
            raise ValueError("Provide a non-empty mapping of shard paths to JSON objects.")
        serialized: dict[str, str] = {}
        for path, payload in updates.items():
            if not isinstance(payload, dict):
                raise TypeError(f"Shard payload for {path!r} must be a dict.")
            serialized[path] = json.dumps(payload, indent=2, sort_keys=True) + "\n"
        return put_sharded_files(
            self.repo_name,
            serialized,
            message,
            branch=self.branch,
            max_retries=max_retries,
            expected_shas=expected_shas,
        )

    def list_shards(self, prefix: str = "") -> list[str]:
        from .gitstore import list_sharded_files

        return list_sharded_files(self.repo_name, prefix=prefix, branch=self.branch)

    def read_task(self, plan_id: str, key: str) -> tuple[dict | None, str | None]:
        return self.read_shard(task_shard_path(plan_id, key))

    def write_task(
        self,
        plan_id: str,
        key: str,
        payload: dict,
        message: str | None = None,
        *,
        expected_sha: str | None = _UNSET,
        max_retries: int = 8,
    ) -> dict:
        path = task_shard_path(plan_id, key)
        expected = None if expected_sha is _UNSET else {path: expected_sha}
        return self.write_shards(
            {path: payload},
            message or f"Update task shard {plan_id}/{key}",
            max_retries=max_retries,
            expected_shas=expected,
        )

    def read_lease(self, group_id: str) -> tuple[dict | None, str | None]:
        return self.read_shard(lease_shard_path(group_id))

    def write_lease(
        self,
        group_id: str,
        payload: dict,
        message: str | None = None,
        *,
        expected_sha: str | None = _UNSET,
        max_retries: int = 8,
    ) -> dict:
        path = lease_shard_path(group_id)
        expected = None if expected_sha is _UNSET else {path: expected_sha}
        return self.write_shards(
            {path: payload},
            message or f"Update lease shard {group_id}",
            max_retries=max_retries,
            expected_shas=expected,
        )

    def write_task_and_lease(
        self,
        plan_id: str,
        key: str,
        task_payload: dict,
        group_id: str,
        lease_payload: dict,
        message: str | None = None,
        *,
        expected_shas: dict[str, str | None] | None = None,
        max_retries: int = 8,
    ) -> dict:
        t_path = task_shard_path(plan_id, key)
        l_path = lease_shard_path(group_id)
        return self.write_shards(
            {t_path: task_payload, l_path: lease_payload},
            message or f"Update {plan_id}/{key} and lease {group_id}",
            max_retries=max_retries,
            expected_shas=expected_shas,
        )

    def list_tasks(self, plan_id: str) -> dict[str, dict]:
        validate_shard_key(plan_id, "plan_id")
        prefix = f"state/{plan_id}/tasks"
        out: dict[str, dict] = {}
        for path in self.list_shards(prefix):
            if not path.endswith(".json"):
                continue
            data, _ = self.read_shard(path)
            if data is not None:
                key = Path(path).stem
                out[key] = data
        return out

    def list_leases(self) -> dict[str, dict]:
        out: dict[str, dict] = {}
        for path in self.list_shards("leases"):
            if not path.endswith(".json"):
                continue
            data, _ = self.read_shard(path)
            if data is not None:
                name = data.get("group_id") or Path(path).stem
                out[name] = data
        return out

