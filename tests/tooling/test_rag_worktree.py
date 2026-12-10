"""A search can explain local line-number drift without sending local text to the index."""

from contextlib import redirect_stderr
import io
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

from tools.rag.rag_chunks import chunks
from tools.rag import rag_worktree as worktree


class WorktreeTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.git("init", "-q")
        self.git("config", "user.name", "test")
        self.git("config", "user.email", "test@example.invalid")
        self.write("packages/a/stale.md", "original line\n")
        self.write("packages/a/unchanged.md", "untouched\n")
        self.write("packages/a/removed.md", "to be removed\n")
        self.write(".gitignore", "*.local\n")
        self.write(".ragignore", "generated/\n")
        self.git("add", ".")
        self.git("commit", "-qm", "indexed")
        self.indexed = self.git("rev-parse", "HEAD")
        self.patched = patch.object(worktree, "ROOT", self.root)
        self.patched.start()
        self.addCleanup(self.patched.stop)

    def git(self, *args):
        return subprocess.check_output(["git", "-C", str(self.root), *args], text=True).strip()

    def write(self, name, text):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def run_overlay(self, paths, *, local=False, state=None, directory="packages"):
        hits = [{"file_path": path, "start_line": 1, "end_line": 1, "text": "indexed text"} for path in paths]
        with redirect_stderr(io.StringIO()) as err:
            result = worktree.annotate_worktree(
                [hits], ["local needle"], state if state is not None else {"indexed_commit": self.indexed},
                directory, local_delta=local,
            )
        self.assertEqual(result, [hits])
        return hits, err.getvalue()

    def test_compares_indexed_tree_to_dirty_worktree_and_handles_deletions(self):
        self.git("switch", "-qc", "feature")
        self.write("packages/a/stale.md", "a branch edit\n")
        self.git("commit", "-qam", "branch edit")
        self.write("packages/a/stale.md", "staged edit\n")
        self.git("add", "packages/a/stale.md")
        (self.root / "packages/a/removed.md").unlink()
        hits, err = self.run_overlay(["packages/a/stale.md", "packages/a/unchanged.md", "packages/a/removed.md"])
        self.assertTrue(hits[0]["stale_in_worktree"])
        self.assertNotIn("stale_in_worktree", hits[1])
        self.assertTrue(hits[2]["stale_in_worktree"])
        self.assertIn(self.indexed, err)
        self.assertIn(self.git("rev-parse", "HEAD"), err)

    def test_compares_against_the_actual_indexed_tree_after_divergence(self):
        self.write("packages/a/unchanged.md", "main changed after the branch split\n")
        self.git("commit", "-qam", "new indexed content")
        newer_index = self.git("rev-parse", "HEAD")
        self.git("switch", "-qc", "feature", self.indexed)
        hits, _ = self.run_overlay(["packages/a/unchanged.md"], state={"indexed_commit": newer_index})
        self.assertTrue(hits[0]["stale_in_worktree"])

    def test_local_search_is_opt_in_and_returns_only_eligible_locations(self):
        self.write("packages/a/stale.md", "first\nlocal needle with private details\n")
        self.write("packages/a/new.md", "LOCAL NEEDLE uncommitted\n")
        self.write("packages/a/private.local", "local needle\n")
        self.write("packages/a/.env", "local needle\n")
        self.write("other/outside.md", "local needle\n")
        self.write("generated/ignored.md", "local needle\n")
        _, default = self.run_overlay([])
        self.assertNotIn("new.md", default)
        _, local = self.run_overlay([], local=True)
        self.assertIn('"packages/a/stale.md":2', local)
        self.assertIn('"packages/a/new.md":1', local)
        for hidden in ("private details", "uncommitted", ".env", "private.local", "outside.md", "ignored.md"):
            self.assertNotIn(hidden, local)
        _, whole_tree = self.run_overlay([], local=True, directory=None)
        self.assertNotIn("ignored.md", whole_tree)

    def test_missing_index_revision_is_unknown_and_local_edits_can_still_be_found(self):
        self.write("packages/a/new.md", "local needle\n")
        hits, diagnostics = self.run_overlay(["packages/a/unchanged.md"], local=True,
                                             state={"indexed_commit": "a" * 40})
        self.assertIsNone(hits[0]["stale_in_worktree"])
        self.assertIn('"packages/a/new.md":1', diagnostics)

    def test_mixed_sync_uses_the_matching_blob_revision(self):
        self.write("packages/a/stale.md", "new content\n")
        self.git("commit", "-qam", "sync target")
        pending = self.git("rev-parse", "HEAD")
        hits = [[{"file_path": "packages/a/stale.md", "indexed_commit": self.indexed},
                 {"file_path": "packages/a/stale.md", "indexed_commit": pending}]]
        with redirect_stderr(io.StringIO()):
            worktree.annotate_worktree(hits, ["query"], {"indexed_commit": self.indexed, "pending_commit": pending}, None)
        self.assertTrue(hits[0][0]["stale_in_worktree"])
        self.assertNotIn("stale_in_worktree", hits[0][1])

    def test_direct_search_matched_against_both_sides_of_a_sync(self):
        path = "packages/a/stale.md"
        old = next(chunks(path, "original line\n"))
        self.write(path, "# Revised\nnew content\n")
        self.git("commit", "-qam", "new version")
        pending = self.git("rev-parse", "HEAD")
        new = next(chunks(path, "# Revised\nnew content\n"))
        with redirect_stderr(io.StringIO()):
            worktree.annotate_worktree([[old, new]], ["q"],
                                       {"indexed_commit": self.indexed, "pending_commit": pending}, None)
        self.assertEqual((old["indexed_commit"], old["stale_in_worktree"]), (self.indexed, True))
        self.assertEqual(new["indexed_commit"], pending)
        self.assertNotIn("stale_in_worktree", new)

    def test_local_scan_skips_symlinks_and_preserves_root_scope(self):
        self.write("root-note.md", "local needle\n")
        target = self.root / "packages/a/new.md"
        target.write_text("local needle\n")
        try:
            (self.root / "linked.md").symlink_to(target)
        except OSError:
            self.skipTest("Creating a symlink is unavailable on this filesystem")
        _, root_only = self.run_overlay([], local=True, directory=".")
        self.assertIn('"root-note.md":1', root_only)
        self.assertNotIn("linked.md", root_only)
        self.assertNotIn("packages/a/new.md", root_only)
