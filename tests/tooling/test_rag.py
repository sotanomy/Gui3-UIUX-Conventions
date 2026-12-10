"""Offline regression checks for Git checkpoints and the two HTTP request contracts."""

import argparse
from contextlib import redirect_stderr, redirect_stdout
from hashlib import sha256
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch
from uuid import uuid4

from tools.rag import rag_search as search
from tools.rag import rag_search_github as hosted
from tools.rag import rag_search_refs as refs
from tools.rag import sync_zilliz as sync


class MemoryCollection:
    def __init__(self):
        self.rows = {}
        self.created = None

    def has_collection(self, **kwargs):
        return self.created is not None

    def create_collection(self, **kwargs):
        self.created = kwargs

    def upsert(self, *, collection_name, data):
        self.rows.update({r["id"]: dict(r) for r in data})

    def delete(self, *, collection_name, ids):
        for key in ids:
            self.rows.pop(key, None)

    def get(self, *, ids, **kwargs):
        return [self.rows[k] for k in ids if k in self.rows]

    def query_iterator(self, *, filter, **kwargs):
        rows = (r for r in self.rows.values() if r["file_path"] != sync.META)
        if filter.startswith("file_path == "):
            path = json.loads(filter.split(" == ", 1)[1])
            rows = (r for r in rows if r["file_path"] == path)
        page = list(rows)
        return Mock(next=Mock(side_effect=[page, []]), close=Mock())


class SyncTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.enterContext(patch.object(sync, "ROOT", self.root))
        self.enterContext(patch.dict(os.environ, {k: uuid4().hex for k in sync.SECRET_NAMES}))
        self.git("init", "-q")
        self.git("config", "user.name", "Fixture")
        self.git("config", "user.email", "fixture@example.invalid")
        self.db = MemoryCollection()
        self.calls = []

        def embed(*, contents, model, config):
            self.assertEqual(model, "gemini-embedding-001")
            self.assertEqual(config.task_type, "RETRIEVAL_DOCUMENT")
            self.assertEqual(config.output_dimensionality, 768)
            self.calls.append(list(contents))
            return SimpleNamespace(embeddings=[SimpleNamespace(values=[1.0] * 768) for _ in contents])

        self.embedding = Mock(side_effect=embed)
        client = Mock()
        client.models.embed_content = self.embedding
        self.enterContext(patch.object(sync.genai, "Client", return_value=client))

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.root, stderr=subprocess.PIPE)

    def commit(self):
        self.git("add", "-A")
        self.git("commit", "-qm", "fixture")
        return self.git("rev-parse", "HEAD").decode().strip()

    def run_sync(self, full=False, init=False, auto=False):
        with redirect_stdout(io.StringIO()) as out:
            sync.run(self.db, argparse.Namespace(full=full, init_only=init, auto_bootstrap=auto))
        return out.getvalue()

    def test_schema_and_ci_guard(self):
        self.run_sync(init=True)
        schema = self.db.created["schema"]
        self.assertFalse(schema.enable_dynamic_field)
        fields = {f.name: f for f in schema.fields}
        self.assertTrue(fields["id"].is_primary)
        self.assertTrue(fields["top_dir"].is_partition_key)
        self.assertEqual(fields["embedding"].params["dim"], 768)
        self.assertEqual(fields["text"].params["max_length"], 8192)
        self.assertTrue(fields["text"].params["enable_analyzer"])
        self.assertEqual(schema.functions[0].type, sync.FunctionType.BM25)
        self.assertIn("--full once in Colab", self.run_sync())
        self.assertEqual(self.db.rows, {})
        self.assertFalse(self.calls)

    def test_automatic_bootstrap_resumes_batches_and_then_uses_git_diff(self):
        for n in range(65):
            (self.root / f"source{n}.ts").write_text(f"source {n}\n")
        self.commit()
        embed = self.embedding.side_effect

        def interrupted(**kwargs):
            if len(kwargs["contents"]) == 1:
                raise RuntimeError("interrupted")
            return embed(**kwargs)

        self.embedding.side_effect = interrupted
        with self.assertRaises(RuntimeError):
            self.run_sync(auto=True)
        self.assertNotIn(sync.META, self.db.rows)
        self.assertTrue(self.db.rows[sync.PENDING]["end_line"])
        self.embedding.side_effect = embed
        self.calls.clear()
        self.run_sync(auto=True)
        self.assertEqual([len(c) for c in self.calls], [1])
        self.assertNotIn(sync.PENDING, self.db.rows)
        self.calls.clear()
        self.assertIn("Already indexed", self.run_sync(auto=True))
        (self.root / "source3.ts").write_text("changed\n")
        head = self.commit()
        with patch.object(sync, "changed_paths", wraps=sync.changed_paths) as delta:
            self.run_sync(auto=True)
        delta.assert_called_once()
        self.assertEqual(self.db.rows[sync.META]["text"], head)
        self.assertEqual([len(c) for c in self.calls], [1])

    def test_auto_reconciles_when_a_checkpoint_commit_is_unavailable(self):
        (self.root / "focus.ts").write_text("restored focus\n")
        head = self.commit()
        self.run_sync(auto=True)
        self.db.rows[sync.META]["text"] = "0" * 40
        self.db.rows["orphan"] = dict(id="orphan", file_path="retired.ts")
        self.calls.clear()
        self.run_sync(auto=True)
        self.assertNotIn("orphan", self.db.rows)
        self.assertEqual(self.db.rows[sync.META]["text"], head)
        self.assertFalse(self.calls)

    def test_unicode_byte_limits_overlap_and_stable_ids(self):
        rows = list(sync.chunks("pkg/子/é.py", "abc\n" * 155))
        self.assertEqual([(r["start_line"], r["end_line"]) for r in rows], [(1, 80), (71, 150), (141, 155)])
        sample = rows[0]
        self.assertEqual(sample["top_dir"], "pkg/子")
        self.assertEqual(sample["id"], sha256(("pkg/子/é.py\0" + sample["text"]).encode()).hexdigest()[:32])
        line = "界🙂" * 5000
        split = list(sync.chunks("a.ts", line))
        self.assertTrue(all(len(r["text"].encode()) <= 8192 and r["start_line"] == r["end_line"] == 1
                            for r in split))
        self.assertEqual("".join(r["text"].split("\n", 1)[1] for r in split), line)
        self.assertEqual(split[0]["top_dir"], ".")

    def test_incremental_rename_removal_filter_and_batching(self):
        package = self.root / "packages" / "one"
        package.mkdir(parents=True)
        for n in range(65):
            (package / f"s{n}.py").write_text(f"return {n}\n")
        (self.root / "link").symlink_to(self.root / "packages/one/s0.py")
        for path in (".env.staging", "Cargo.lock", "a.nls.json", "a.min.js", "a.map"):
            (self.root / path).write_text("ignored")
        (self.root / "too_big.ts").write_bytes(b"x" * (sync.MAX_FILE + 1))
        (self.root / "private.txt").write_text(os.environ["GEMINI_API_KEY"])
        self.commit()
        self.run_sync(full=True)
        self.assertEqual([len(c) for c in self.calls], [64, 1])
        self.assertEqual(len(self.db.rows), 66)
        self.calls.clear()
        (package / "s0.py").rename(package / 'renamed "1".py')
        (package / "s1.py").unlink()
        (package / "s2.py").write_bytes(b"\0binary")
        (package / "s3.py").write_text("edited\n")
        head = self.commit()
        (package / "s3.py").write_text("uncommitted\n")
        self.run_sync()
        self.assertEqual([len(c) for c in self.calls], [2])
        self.assertEqual(len(self.db.rows), 64)
        self.assertEqual(self.db.rows[sync.META]["text"], head)
        self.assertFalse(any("uncommitted" in r["text"] for r in self.db.rows.values()))
        self.calls.clear()
        self.run_sync()
        self.db.rows["orphan"] = dict(id="orphan", file_path="retired.py")
        self.run_sync(full=True)
        self.assertNotIn("orphan", self.db.rows)
        self.assertFalse(self.calls)

    def test_retry_after_partial_sync_and_later_revert(self):
        (self.root / "base.txt").write_text("retained\n")
        original = self.commit()
        self.run_sync(full=True)
        for n in range(65):
            (self.root / f"added{n}.ts").write_text(f"content {n}\n")
        self.commit()
        actual = self.embedding.side_effect

        def fail_second(**kwargs):
            if len(kwargs["contents"]) == 1:
                raise RuntimeError("fixture interruption")
            return actual(**kwargs)

        self.embedding.side_effect = fail_second
        with self.assertRaises(RuntimeError):
            self.run_sync()
        self.assertEqual(self.db.rows[sync.META]["text"], original)
        self.assertIn(sync.PENDING, self.db.rows)
        self.git("revert", "--no-edit", "HEAD")
        self.embedding.side_effect = actual
        self.calls.clear()
        self.run_sync()
        self.assertEqual([len(c) for c in self.calls], [1])
        self.assertEqual({r["file_path"] for r in self.db.rows.values()}, {"base.txt", sync.META})


class HttpTests(unittest.TestCase):
    def test_hosted_search_from_codex_uses_only_its_own_private_run(self):
        query, directory = "--quoted \"Activity Bar\"\nfocus", "packages/a b"
        blob = b"source\nline 2\n"
        row = next(sync.chunks("a.ts", blob.decode()))
        hits = [{key: row[key] for key in ("file_path", "start_line", "end_line", "text")}]
        log = (f"search\tQuery\t2026-01-01T00:10:53.123Z {refs.STATE_MARKER}"
               + json.dumps({"count": 1, "commits": ["a" * 40]}) + "\n"
               + refs.HIT_MARKER + json.dumps(["a.ts", row["id"]]))
        head = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
        with patch.dict(os.environ, {}, clear=True), patch("sys.argv", [
                "rag_search.py", "-k", "2", "--dir", directory, "--", query]), \
                patch.object(hosted, "search_many_on_github", return_value=({"indexed_commit": head}, [hits])) as run, \
                redirect_stdout(io.StringIO()) as out, redirect_stderr(io.StringIO()) as err:
            search.main()
        self.assertEqual(run.call_args.args, ([query], directory, 2))
        self.assertEqual(json.loads(out.getvalue()), hits)
        self.assertIn(head, err.getvalue())

        def fake_gh(args, **kwargs):
            if "--jq" in args:
                return "private\n"
            if args[0] == "api":
                self.assertEqual(kwargs["payload"], {"ref": "main", "return_run_details": True,
                                 "inputs": {"query": query, "directory": directory, "limit": "2"}})
                return '{"workflow_run_id": 4321}'
            self.assertIn("4321", args)
            if args[1] == "view":
                self.assertIn("--log", args)
                return log

        report = ({"count": 1, "commits": ["a" * 40]}, [("a.ts", row["id"])])
        for available, expected_calls in [(report, 3), (None, 4)]:
            with self.subTest(checks=available is not None), patch.object(hosted, "gh", side_effect=fake_gh) as gh, \
                    patch.object(hosted, "read_blob", return_value=blob), \
                    patch.object(hosted, "read_report", return_value=available) as read:
                self.assertEqual(hosted.search_on_github(query, directory, 2), hits)
                read.assert_called_once_with(4321, 2)
                self.assertEqual(gh.call_count, expected_calls)

    def test_private_references_preserve_rank_and_verify_oversized_unicode_lines(self):
        path = "packages/子/test.ts"
        source = "αβγ" * 3000 + "different tail\n"
        rows = list(sync.chunks(path, source))
        query_hits = [rows[-1].copy(), rows[0].copy()]
        env = {k: uuid4().hex for k in sync.SECRET_NAMES}
        current, pending = "a" * 40, "b" * 40
        env["GITHUB_SHA"] = current
        snapshots = [{"__meta__": current}, {"__sync_target__": pending}]
        def blob(rev, unused_path):
            return source.encode() if rev == current else b"newer source without the indexed match"
        with patch.dict(os.environ, env), patch.object(refs, "index_state", side_effect=snapshots), \
                patch.object(search, "search", return_value=query_hits), patch.object(hosted, "read_blob", side_effect=blob), \
                redirect_stdout(io.StringIO()) as out:
            report = refs.emit_references({"query": "search input"})
        log = out.getvalue()
        self.assertNotIn("different tail", log)
        self.assertNotIn("search input", log)
        self.assertNotIn("different tail", json.dumps(report))
        self.assertNotIn("search input", json.dumps(report))
        self.assertEqual(report["matches"], [
            {"path": path, "id": r["id"], "start_line": 1, "end_line": 1} for r in query_hits])
        self.assertIn(current, log)
        self.assertIn(pending, log)
        with patch.object(hosted, "read_blob", side_effect=blob), patch("sys.stderr", new_callable=io.StringIO) as err:
            result = hosted.resolve_results(log, "run")
        self.assertIn("first index build", err.getvalue())
        self.assertEqual([h["text"] for h in result], [r["text"] for r in query_hits])
        with patch.object(hosted, "read_blob", return_value=b"wrong source"), self.assertRaisesRegex(SystemExit, "verify"):
            hosted.resolve_results(log, "run")
        with self.assertRaisesRegex(SystemExit, "incomplete"):
            hosted.resolve_results(log.splitlines()[0], "run")

    def test_missing_runner_secrets_do_not_dispatch_another_workflow(self):
        with patch.dict(os.environ, {"GITHUB_ACTIONS": "true"}, clear=True), \
                patch("sys.argv", ["rag_search.py", "test"]), patch.object(hosted, "search_many_on_github") as launch, \
                patch("sys.stderr", new_callable=io.StringIO) as err:
            with self.assertRaises(SystemExit):
                search.main()
            launch.assert_not_called()
            self.assertIn("Missing environment variables", err.getvalue())

    def test_hybrid_requests_and_formatted_output(self):
        env = {k: uuid4().hex for k in sync.SECRET_NAMES}
        env["ZILLIZ_URI"] = "https://" + uuid4().hex + ".invalid"
        query, directory = "keyboard focus", 'packages/a"b'
        hit = dict(file_path=directory + "/a.py", start_line=1, end_line=1, text=env["ZILLIZ_TOKEN"])
        head = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
        calls = []

        def urlopen(req, timeout):
            body = json.loads(req.data)
            if req.full_url.endswith("/v2/vectordb/entities/get"):
                self.assertEqual(body["id"], ["__meta__", "__sync_target__"])
                self.assertEqual(req.get_header("Authorization"), "Bearer " + env["ZILLIZ_TOKEN"])
                payload = {"code": 0, "data": [{"id": "__meta__", "text": head}]}
                calls.append(("checkpoint", body))
            elif req.full_url.endswith("/v1beta/models/gemini-embedding-001:embedContent"):
                self.assertTrue(req.get_header("X-goog-api-key") == env["GEMINI_API_KEY"])
                payload = {"embedding": {"values": [0.5] * 768}}
                calls.append(("embed", body))
            else:
                self.assertTrue(req.full_url.endswith("/v2/vectordb/entities/hybrid_search"))
                self.assertTrue(req.get_header("Authorization") == "Bearer " + env["ZILLIZ_TOKEN"])
                payload = {"code": 0, "data": [hit]}
                calls.append(("search", body))
            response = io.BytesIO(json.dumps(payload).encode())
            response.status = 200
            return response

        with patch.dict(os.environ, env), patch.object(search.urllib.request, "urlopen", urlopen), \
                patch("sys.argv", ["rag_search.py", query, "--dir", directory]), \
                redirect_stdout(io.StringIO()) as out, redirect_stderr(io.StringIO()) as err:
            search.main()
        self.assertEqual(json.loads(out.getvalue())[0]["text"], "[redacted]")
        self.assertIn(head, err.getvalue())
        self.assertEqual([name for name, _ in calls], ["checkpoint", "embed", "search", "checkpoint"])
        self.assertEqual(calls[1][1]["taskType"], "RETRIEVAL_QUERY")
        self.assertEqual(calls[1][1]["outputDimensionality"], 768)
        body = calls[2][1]
        self.assertGreater(body["limit"], 8)
        self.assertEqual(body["rerank"], {"strategy": "rrf", "params": {"k": 60}})
        dense, sparse = body["search"]
        self.assertEqual((dense["annsField"], sparse["annsField"]), ("embedding", "sparse"))
        self.assertEqual(len(dense["data"][0]), 768)
        self.assertEqual(sparse["data"], [query])
        self.assertEqual(dense["filter"], sparse["filter"])
        self.assertIn('file_path != "__meta__"', sparse["filter"])
        self.assertIn('top_dir == ' + json.dumps(directory), sparse["filter"])


if __name__ == "__main__":
    unittest.main()
