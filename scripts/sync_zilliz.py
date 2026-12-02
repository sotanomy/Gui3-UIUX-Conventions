#!/usr/bin/env python3
"""Synchronize committed Git blobs into the private code_chunks collection."""

import argparse
from collections import defaultdict
import hashlib
import json
import logging
import os
from pathlib import Path
import re
import subprocess
import sys

from google import genai
from google.genai import errors, types
from pymilvus import DataType, Function, FunctionType, MilvusClient

ROOT = Path(__file__).resolve().parents[1]
COLLECTION = "code_chunks"
META = "__meta__"
PENDING = "__sync_target__"
MODEL = "gemini-embedding-001"
DIM = 768
BATCH = 64
MAX_FILE = 500 * 1024
MAX_TEXT = 8192
SECRET_NAMES = ("ZILLIZ_URI", "ZILLIZ_TOKEN", "GEMINI_API_KEY")
SKIP_DIRS = {
    ".git", "node_modules", "out", "dist", "build", ".build", ".next", "target",
    "vendor", ".rag-index", "__pycache__", ".venv",
}
LOCKFILES = {"package-lock.json", "yarn.lock", "pnpm-lock.yaml", "cargo.lock"}
SKIP_SUFFIXES = (
    ".min.js", ".nls.json", ".map", ".wasm", ".db", ".zip", ".tgz", ".gz",
    ".bundle", ".pdf", ".xlsx", ".docx", ".pptx", ".png", ".jpg", ".jpeg",
    ".gif", ".ico", ".woff", ".woff2", ".ttf", ".otf", ".so", ".dll", ".exe",
    ".pyc", ".pem", ".key", ".p12",
)


class SyncError(Exception):
    """An operator-facing diagnostic that contains no service response data."""


def ensure_collection(db):
    if db.has_collection(collection_name=COLLECTION):
        return
    schema = MilvusClient.create_schema(auto_id=False, enable_dynamic_field=False)
    schema.add_field("id", DataType.VARCHAR, is_primary=True, max_length=64)
    schema.add_field("top_dir", DataType.VARCHAR, max_length=128, is_partition_key=True)
    schema.add_field("file_path", DataType.VARCHAR, max_length=512)
    schema.add_field("start_line", DataType.INT32)
    schema.add_field("end_line", DataType.INT32)
    schema.add_field("text", DataType.VARCHAR, max_length=MAX_TEXT, enable_analyzer=True)
    schema.add_field("sparse", DataType.SPARSE_FLOAT_VECTOR)
    schema.add_field("embedding", DataType.FLOAT_VECTOR, dim=DIM)
    schema.add_function(Function(name="text_bm25", function_type=FunctionType.BM25,
                                 input_field_names=["text"], output_field_names=["sparse"]))
    indexes = MilvusClient.prepare_index_params()
    indexes.add_index(field_name="embedding", index_type="AUTOINDEX", metric_type="COSINE")
    indexes.add_index(field_name="sparse", index_type="SPARSE_INVERTED_INDEX", metric_type="BM25")
    db.create_collection(collection_name=COLLECTION, schema=schema, index_params=indexes,
                         consistency_level="Strong")


def git(*args):
    return subprocess.run(["git", "--literal-pathspecs", *args], cwd=ROOT, check=True,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout


def git_path(raw):
    try:
        return raw.decode("utf-8")
    except UnicodeDecodeError:
        return None


def changed_paths(base, head):
    fields = iter(git("diff", "--no-ext-diff", "--name-status", "-z", "--find-renames",
                      base, head, "--").split(b"\0")[:-1])
    paths = set()
    for status in fields:
        path = git_path(next(fields))
        if status[:1] in (b"R", b"C"):
            if status.startswith(b"R"):
                paths.add(path)
            path = git_path(next(fields))
        paths.add(path)
    paths.discard(None)
    return paths


def batches(values, size):
    for start in range(0, len(values), size):
        yield values[start:start + size]


def source_path(path):
    parts = path.lower().split("/")
    return (
        not any(p in SKIP_DIRS or p.startswith("out-") for p in parts[:-1])
        and not any(p == ".env" or p.startswith(".env.") for p in parts)
        and parts[-1] not in LOCKFILES
        and not parts[-1].endswith(SKIP_SUFFIXES)
        and path != META
    )


def blobs_at(head, paths):
    # Only inspect changed paths in incremental mode. Use Git objects, so local
    # edits, symlinks, submodules and untracked credentials never enter the index.
    groups = [()] if paths is None else batches(sorted(paths), BATCH)
    blobs = {}
    for group in groups:
        for entry in git("ls-tree", "-r", "-z", head, "--", *group).split(b"\0"):
            if not entry:
                continue
            info, raw_path = entry.split(b"\t", 1)
            mode, _, oid = info.split()
            path = git_path(raw_path)
            if path is not None and mode in (b"100644", b"100755") and source_path(path):
                blobs[path] = oid.decode("ascii")
    return blobs


def top_dir(path):
    parts = path.split("/")[:-1]
    prefix = "/".join(parts[:2]) or "."
    if len(prefix.encode()) > 128 and parts:
        prefix = parts[0]
    if len(prefix.encode()) > 128 or len(path.encode()) > 512:
        raise SyncError("A tracked path exceeds the collection's UTF-8 byte limit.")
    return prefix


def chunks(path, source):
    directory = top_dir(path)
    lines = [line.encode("utf-8") for line in source.splitlines(keepends=True)]

    def header(first, last):
        return f"// File: {path}:{first + 1}-{last}\n"

    def row(first, last, body):
        tagged = header(first, last) + body.decode("utf-8")
        key = hashlib.sha256(f"{path}\0{tagged}".encode("utf-8")).hexdigest()[:32]
        return dict(id=key, top_dir=directory, file_path=path, start_line=first + 1,
                    end_line=last, text=tagged)

    first = 0
    while first < len(lines):
        last, size = first, 0
        while last < min(first + 80, len(lines)):
            size += len(lines[last])
            if len(header(first, last + 1).encode()) + size > MAX_TEXT:
                break
            last += 1
        if last == first:
            # Split an oversized line at UTF-8 character boundaries. Each part
            # still points to the exact original line in the checkout.
            data = lines[first]
            capacity = MAX_TEXT - len(header(first, first + 1).encode())
            offset = 0
            while offset < len(data):
                piece = data[offset:offset + capacity].decode("utf-8", "ignore").encode()
                yield row(first, first + 1, piece)
                offset += len(piece)
            first += 1
        else:
            yield row(first, last, b"".join(lines[first:last]))
            if last == len(lines):
                break
            first = last - 10 if last - first > 10 else last


def read_chunks(path, oid, secret_values):
    if int(git("cat-file", "-s", oid)) > MAX_FILE:
        return {}
    raw = git("cat-file", "blob", oid)
    if b"\0" in raw or any(value in raw for value in secret_values):
        return {}
    try:
        source = raw.decode("utf-8")
    except UnicodeDecodeError:
        return {}
    return {row["id"]: row for row in chunks(path, source)}


def stored_chunks(db, expression):
    it = db.query_iterator(collection_name=COLLECTION, filter=expression,
                           output_fields=["id", "file_path"], batch_size=1000,
                           consistency_level="Strong")
    try:
        while page := it.next():
            yield from page
    finally:
        it.close()


def checkpoint(db, key, sha, full=False):
    db.upsert(collection_name=COLLECTION, data=[{
        "id": key, "top_dir": META, "file_path": META, "start_line": 0,
        "end_line": int(full), "text": sha, "embedding": [1.0] + [0.0] * (DIM - 1),
    }])


def synchronize(db, base, head, full):
    paths = None if full else changed_paths(base, head)
    blobs = blobs_at(head, paths)
    existing = defaultdict(set)
    if full:
        for item in stored_chunks(db, 'file_path != "__meta__"'):
            existing[item["file_path"]].add(item["id"])
        paths = blobs.keys() | existing.keys()
    checkpoint(db, PENDING, head, full)
    secret_values = tuple(os.environ[k].encode() for k in SECRET_NAMES if os.environ.get(k))
    embedder = None
    new_rows, stale = [], set()
    embedded = 0

    def flush():
        nonlocal embedder, embedded
        if embedder is None:
            if not os.environ.get("GEMINI_API_KEY"):
                raise SyncError("Set GEMINI_API_KEY in the environment before embedding documents.")
            embedder = genai.Client(
                api_key=os.environ["GEMINI_API_KEY"],
                http_options=types.HttpOptions(retry_options=types.HttpRetryOptions(
                    attempts=6, initial_delay=8, max_delay=65,
                    http_status_codes=[429, 500, 502, 503, 504],
                )),
            )
        response = embedder.models.embed_content(
            model=MODEL, contents=[row["text"] for row in new_rows],
            config=types.EmbedContentConfig(task_type="RETRIEVAL_DOCUMENT",
                                            output_dimensionality=DIM),
        )
        vectors = response.embeddings or []
        if len(vectors) != len(new_rows) or any(len(v.values or []) != DIM for v in vectors):
            raise SyncError("Gemini returned an incomplete document embedding batch.")
        for row, vector in zip(new_rows, vectors):
            row["embedding"] = vector.values
        db.upsert(collection_name=COLLECTION, data=new_rows)
        embedded += len(new_rows)
        if embedded == BATCH or embedded % 1024 == 0:
            print(f"Stored {embedded} new chunks.", flush=True)
        new_rows.clear()

    try:
        for path in sorted(paths):
            if path == META:
                continue
            if full:
                old = existing.pop(path, set())
            else:
                expression = "file_path == " + json.dumps(path, ensure_ascii=False)
                old = {r["id"] for r in stored_chunks(db, expression)}
            current = read_chunks(path, blobs[path], secret_values) if path in blobs else {}
            stale.update(old.difference(current))
            for key, row in current.items():
                if key not in old:
                    new_rows.append(row)
                    if len(new_rows) == BATCH:
                        flush()
        if new_rows:
            flush()
    finally:
        if embedder is not None:
            embedder.close()
    # Deletions and the final commit marker follow all successful batch writes.
    for ids in batches(sorted(stale), 512):
        db.delete(collection_name=COLLECTION, ids=ids)
    checkpoint(db, META, head)
    db.delete(collection_name=COLLECTION, ids=[PENDING])
    print(f"Indexed {head[:12]}: embedded {embedded} new chunks and removed {len(stale)} stale chunks.")


def available_commit(sha):
    if not isinstance(sha, str) or not re.fullmatch(r"[0-9a-f]{40}|[0-9a-f]{64}", sha):
        return False
    try:
        git("cat-file", "-e", sha + "^{commit}")
    except subprocess.CalledProcessError:
        return False
    return True


def run(db, args):
    ensure_collection(db)
    if args.init_only:
        print("Collection ready.")
        return
    state = {r["id"]: r for r in db.get(collection_name=COLLECTION, ids=[META, PENDING],
                                         output_fields=["id", "text", "end_line"],
                                         consistency_level="Strong")}
    last = state.get(META, {}).get("text")
    pending = state.get(PENDING)
    full = args.full
    if not last and not full and not args.auto_bootstrap:
        print("Run scripts/sync_zilliz.py --full once in Colab to bootstrap the index.")
        return
    head = git("rev-parse", "--verify", "HEAD^{commit}").decode().strip()
    if not full:
        saved = [last] + ([pending["text"]] if pending else [])
        resume_full = bool(pending and pending["end_line"])
        if resume_full and not args.auto_bootstrap:
            raise SyncError("An interrupted full sync needs --full in Colab.")
        if resume_full or not all(available_commit(sha) for sha in saved):
            if not args.auto_bootstrap:
                raise SyncError("Unavailable checkpoint. Reconcile with --full.")
            full = True
            print("Reconciling the committed tree. Existing chunks will be reused.", flush=True)
    if not full:
        if pending and pending["text"] not in (last, head):
            # Finish an interrupted incremental commit before moving the marker
            # again, even if a later push reverted a partially indexed change.
            synchronize(db, last, pending["text"], False)
            last = pending["text"]
        if head == last and not pending:
            print(f"Already indexed {head[:12]}.")
            return
    synchronize(db, last, head, full)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--init-only", action="store_true", help="Create the collection and exit.")
    modes.add_argument("--full", action="store_true", help="Reconcile the entire committed tree.")
    modes.add_argument("--auto-bootstrap", action="store_true",
                       help="Initialize or resume a full build if needed, then sync incrementally.")
    args = parser.parse_args()
    missing = [k for k in SECRET_NAMES[:2] if not os.environ.get(k)]
    if missing:
        parser.exit(1, "Missing environment variables: " + ", ".join(missing) + "\n")
    # SDK connection exceptions and diagnostic logs can contain endpoint details.
    logging.disable(logging.CRITICAL)
    try:
        db = MilvusClient(uri=os.environ["ZILLIZ_URI"], token=os.environ["ZILLIZ_TOKEN"])
        try:
            run(db, args)
        finally:
            db.close()
    except subprocess.CalledProcessError:
        parser.exit(1, "Git could not read the checkpoint or source. Fetch history or run --full in Colab.\n")
    except SyncError as exc:
        parser.exit(1, f"{exc}\n")
    except errors.APIError as exc:
        status = exc.code if isinstance(exc.code, int) and 100 <= exc.code <= 599 else "unknown"
        hint = {
            400: "Check the API key, embedding model and request limits.",
            401: "Check the Gemini API key.",
            403: "Check API key permissions and Gemini API access.",
            404: "Check that gemini-embedding-001 is available for this API project.",
            429: "The embedding quota or rate limit was reached. Stored batches can be resumed.",
        }.get(status, "The service request failed. Stored batches can be resumed.")
        parser.exit(1, f"Gemini document embedding returned HTTP {status}. {hint}\n")
    except Exception as exc:
        parser.exit(1, f"Sync failed ({type(exc).__name__}). Check the service credentials, "
                       "schema, quota and network, then retry.\n")


if __name__ == "__main__":
    sys.exit(main())
