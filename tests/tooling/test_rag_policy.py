"""Committed inclusion rules and in-place reconciliation on an existing index."""

from contextlib import redirect_stdout
from io import StringIO
import os
from pathlib import Path
import subprocess
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from tools.rag import rag_policy as policy
from tools.rag import sync_zilliz as sync
if __package__:
    from .test_rag import MemoryCollection
else:
    from test_rag import MemoryCollection


class PathPolicyTests(unittest.TestCase):
    def test_globs_are_root_relative_segment_aware_and_ordered(self):
        rules = policy.parse_ignore("\ufeff# archive\r\n/old/\nwork/*/out.json\n**/raw/*.json\n"
                                    "*.patch\n!docs/example.patch\n!*.pem\n!.env.*\n")
        for path in ("old/a.txt", "work/01/out.json", "raw/log.json", "deep/raw/log.json",
                     "sub/fix.patch", "auth.pem", "nested/.env.test", "pkg/node_modules/x.ts"):
            with self.subTest(path=path):
                self.assertFalse(policy.eligible_path(path, rules))
        for path in ("nested/old/a.txt", "work/01/deep/out.json", "deep/raw/inner/config.json",
                     "docs/example.patch", "old", "src/worker.ts"):
            with self.subTest(path=path):
                self.assertTrue(policy.eligible_path(path, rules))

    def test_published_rules_keep_authored_web_and_json_sources(self):
        rules = policy.parse_ignore((Path(__file__).resolve().parents[2] / ".ragignore").read_text())
        self.assertIs(sync.source_path, policy.eligible_path)
        for path in ("archive/control/iterations/GUI3-Iteration-History.html",
                     "archive/control/iterations/0002/executor-03/replay.json",
                     "archive/latest-standard/gui3-charts/gui3-echarts-offline-bridge/host-offline-bridge-5.6.1.html",
                     "archive/references/workbench-reviewer/tokens-page.css"):
            self.assertFalse(policy.eligible_path(path, rules), path)
        for path in ("archive/references/workbench-reviewer/index.html",
                     "archive/references/gui3-icons/generator/standalone/workbench.css",
                     "config/package-catalog.json", "archive/control/iterations/0021/outputs/01.md"):
            self.assertTrue(policy.eligible_path(path, rules), path)

    def test_collection_inventory_consumes_all_pages_and_closes_iterator(self):
        first = [{"id": str(i), "file_path": "kept.ts"} for i in range(1000)]
        second = [{"id": "last", "file_path": "retired.ts"}]
        iterator = Mock()
        iterator.next.side_effect = [first, second, []]
        db = Mock()
        db.query_iterator.return_value = iterator
        expression = 'file_path != "__meta__"'
        self.assertEqual(list(sync.stored_chunks(db, expression)), first + second)
        db.query_iterator.assert_called_once_with(collection_name=sync.COLLECTION, filter=expression,
                                                  output_fields=["id", "file_path"], batch_size=1000,
                                                  consistency_level="Strong")
        iterator.close.assert_called_once()


class ReconciliationTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.enterContext(patch.object(sync, "ROOT", self.root))
        self.enterContext(patch.dict(os.environ, {"GEMINI_API_KEY": "test-only-embedding-key"}))
        self.git("init", "-q")
        self.git("config", "user.name", "Fixture")
        self.git("config", "user.email", "fixture@example.invalid")
        self.db = MemoryCollection()
        client = Mock()
        self.submitted = []

        def embed(*, contents, **unused):
            self.submitted.append(tuple(contents))
            return SimpleNamespace(embeddings=[SimpleNamespace(values=[1.] * sync.DIM) for _ in contents])

        self.embed = client.models.embed_content
        self.embed.side_effect = embed
        self.enterContext(patch.object(sync.genai, "Client", return_value=client))

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.root, stderr=subprocess.PIPE)

    def commit(self, files):
        for path, content in files.items():
            dest = self.root / path
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(content, encoding="utf-8")
        self.git("add", "-A")
        self.git("commit", "-qm", "fixture")
        return self.git("rev-parse", "HEAD").decode().strip()

    def run_sync(self, *, auto=True):
        with redirect_stdout(StringIO()):
            return sync.run(self.db, SimpleNamespace(full=False, init_only=False, auto_bootstrap=auto))

    def rows_for(self, path):
        return {key for key, row in self.db.rows.items() if row["file_path"] == path}

    def test_legacy_checkpoint_at_same_head_retires_rows_once_without_reembedding(self):
        head = self.commit({"keep.ts": "handwritten\n", "replay.json": "old report\n",
                            ".ragignore": "replay.json\n"})
        self.run_sync()
        baseline_ids = self.rows_for("keep.ts")
        self.db.rows[sync.META].pop("start_line")
        self.db.rows["obsolete"] = {"id": "obsolete", "file_path": "replay.json"}
        self.submitted.clear()
        self.assertEqual(self.run_sync(auto=False), (0, 1))
        self.assertNotIn("obsolete", self.db.rows)
        self.assertTrue(baseline_ids)
        self.assertEqual(self.rows_for("keep.ts"), baseline_ids)
        self.assertEqual(self.submitted, [])
        self.assertEqual(self.db.rows[sync.META]["text"], head)
        self.assertEqual(self.db.rows[sync.META]["start_line"], sync.CHUNK_FORMAT_VERSION)
        with patch.object(sync, "synchronize") as reconcile:
            self.assertEqual(self.run_sync(), (0, 0))
        reconcile.assert_not_called()

    def test_changed_committed_rules_reconcile_unchanged_files_in_both_directions(self):
        self.commit({"sample.json": "generated\n", "authored.html": "<h1>Hello</h1>\n"})
        self.run_sync()
        old_json = self.rows_for("sample.json")
        kept = self.rows_for("authored.html")
        self.assertTrue(old_json and kept)
        self.commit({".ragignore": "*.json\n"})
        (self.root / ".ragignore").write_text("authored.html\n")
        self.run_sync()
        self.assertFalse(self.rows_for("sample.json"))
        self.assertEqual(self.rows_for("authored.html"), kept)
        self.commit({".ragignore": "*.json\n!sample.json\n"})
        self.run_sync()
        self.assertEqual(self.rows_for("sample.json"), old_json)
        self.assertEqual(self.rows_for("authored.html"), kept)

    def test_interrupted_migration_upserts_first_then_reuses_batches_after_new_push(self):
        base = self.commit({".ragignore": "fresh*.ts\n", "dump.json": "old replay\n",
                            **{f"fresh{n}.ts": f"new source {n}\n" for n in range(4)}})
        self.run_sync()
        old = self.rows_for("dump.json")
        pending = self.commit({".ragignore": "dump.json\n", "fresh0.ts": "unique pending source\n"})
        actual_embed = self.embed.side_effect
        self.submitted.clear()

        def interrupt(**kwargs):
            if self.submitted:
                raise RuntimeError("interrupted")
            return actual_embed(**kwargs)

        with patch.object(sync, "BATCH", 2):
            self.embed.side_effect = interrupt
            with self.assertRaisesRegex(RuntimeError, "interrupted"):
                self.run_sync()
            self.assertTrue(old)
            self.assertTrue(old.issubset(self.db.rows))
            self.assertEqual(self.db.rows[sync.META]["text"], base)
            self.assertEqual(self.db.rows[sync.PENDING]["end_line"], 1)
            first_batch = set(self.submitted[0])
            self.assertEqual(len(first_batch), 2)
            self.assertTrue(any("unique pending source" in text for text in first_batch))
            head = self.commit({"fresh0.ts": "amended while interrupted\n"})
            self.embed.side_effect = actual_embed
            self.submitted.clear()
            transitions = []
            upsert = self.db.upsert

            def observe_transition(**kwargs):
                record = kwargs["data"][0]
                if record["id"] == sync.PENDING:
                    transitions.append((self.db.rows[sync.META]["text"], record["text"]))
                upsert(**kwargs)

            with patch.object(self.db, "upsert", side_effect=observe_transition):
                self.run_sync(auto=False)
        self.assertEqual(transitions, [(base, pending), (pending, head)])
        self.assertTrue(first_batch.isdisjoint(text for batch in self.submitted for text in batch))
        self.assertFalse(self.rows_for("dump.json"))
        self.assertTrue(all(self.rows_for(f"fresh{n}.ts") for n in range(4)))
        self.assertFalse(any("unique pending source" in row["text"] for row in self.db.rows.values()))
        self.assertNotIn(sync.PENDING, self.db.rows)
        self.assertEqual(self.db.rows[sync.META]["text"], head)

    def test_chunker_change_reconciles_an_orphan_without_embedding_unchanged_source(self):
        self.commit({"src.ts": "hello\n", "tools/rag/rag_chunks.py": "# old implementation\n"})
        self.run_sync()
        self.db.rows["orphan"] = {"id": "orphan", "file_path": "absent.txt"}
        self.submitted.clear()
        self.commit({"tools/rag/rag_chunks.py": "# new implementation\n"})
        self.run_sync()
        self.assertNotIn("orphan", self.db.rows)
        self.assertEqual(sum(map(len, self.submitted)), 1)
        self.assertIn("new implementation", self.submitted[0][0])

    def test_unavailable_baseline_preserves_reusable_rows(self):
        head = self.commit({"src.ts": "hello\n"})
        self.run_sync()
        kept = self.rows_for("src.ts")
        self.db.rows[sync.META]["text"] = "0" * 40
        self.db.rows["orphan"] = {"id": "orphan", "file_path": "lost.json"}
        self.submitted.clear()
        self.run_sync()
        self.assertEqual(self.rows_for("src.ts"), kept)
        self.assertEqual(self.submitted, [])
        self.assertNotIn("orphan", self.db.rows)
        self.assertEqual(self.db.rows[sync.META]["text"], head)

    def test_invalid_or_symlinked_rules_do_not_advance_the_index(self):
        original = self.commit({"source.txt": "input\n"})
        self.run_sync()
        path = self.root / ".ragignore"
        for content in (b"\xff", b"rule\x00"):
            path.write_bytes(content)
            self.git("add", "-A")
            self.git("commit", "-qm", "unreadable rules")
            with self.assertRaisesRegex(sync.SyncError, "UTF-8"):
                self.run_sync()
        path.unlink()
        path.symlink_to("source.txt")
        self.git("add", "-A")
        self.git("commit", "-qm", "linked rules")
        with self.assertRaisesRegex(sync.SyncError, "regular UTF-8 file"):
            self.run_sync()
        self.assertEqual(self.db.rows[sync.META]["text"], original)
        self.assertNotIn(sync.PENDING, self.db.rows)
