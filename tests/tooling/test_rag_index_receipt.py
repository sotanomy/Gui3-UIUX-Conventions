"""Exercise the index receipt, revision check and handoff verification with local fixtures."""

import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

from tools.rag import rag_index_receipt as receipts

# Merge commits from main around the 0022 and 0023 records, in first-parent order.
PLAN = "b9fd613a9d0102972db259936d36ddd6f24179c2"
SLOT03 = "0471a3b8d9bba5cee5718fbead72995be8be6eae"
PLAN23 = "11e5d69e9e29e1910279fe8d536b9cf4cd21d8ca"
QUEUE = "d818b0e050e6f391578bfe22f41595129ee1713c"
HISTORY = [PLAN, SLOT03, PLAN23, QUEUE]
BRANCH = "f" * 40  # Not on main.
PATH = "control/iterations/0022/outputs/01.md"


def ancestor(older, newer):
    if older not in HISTORY or newer not in HISTORY:
        return older == newer
    return HISTORY.index(older) <= HISTORY.index(newer)


def run(number, head, *, status="completed", conclusion="success", event="push"):
    return {"id": number, "html_url": f"https://github.com/{receipts.REPOSITORY}/actions/runs/{number}",
            "event": event, "head_sha": head, "status": status, "conclusion": conclusion,
            "created_at": f"2026-12-03T0{number % 10}:00:00Z"}


def receipt(number, event_sha, checkout, embeddings=3, removals=1):
    return {"schema": receipts.SCHEMA, "version": receipts.VERSION, "repository": receipts.REPOSITORY,
            "workflow": receipts.WORKFLOW, "run_id": number, "run_attempt": 1,
            "run_url": f"https://github.com/{receipts.REPOSITORY}/actions/runs/{number}",
            "event": "push", "ref": "refs/heads/main", "event_sha": event_sha, "checked_out_sha": checkout,
            "checkpoint": checkout, "event_covered": ancestor(event_sha, checkout),
            "embeddings": embeddings, "removals": removals}


class ReceiptWritingTests(unittest.TestCase):
    def setUp(self):
        self.env = {"GITHUB_SHA": PLAN23, "GITHUB_RUN_ID": "47072285931", "GITHUB_RUN_ATTEMPT": "1",
                    "GITHUB_SERVER_URL": "https://github.com", "GITHUB_REPOSITORY": receipts.REPOSITORY,
                    "GITHUB_EVENT_NAME": "push", "GITHUB_REF": "refs/heads/main",
                    "EMBEDDINGS": "36", "REMOVALS": "12",
                    "ZILLIZ_TOKEN": "zilliz-token-fixture", "GEMINI_API_KEY": "gemini-key-fixture",
                    "ZILLIZ_URI": "https://zilliz.example.invalid"}

    def test_superseding_push_records_event_and_checked_out_revisions(self):
        data = receipts.build_receipt(self.env, QUEUE, {"__meta__": QUEUE}, ancestor)
        self.assertEqual(data.keys(), receipts.RECEIPT_FIELDS)
        self.assertEqual((data["event_sha"], data["checked_out_sha"], data["checkpoint"]), (PLAN23, QUEUE, QUEUE))
        self.assertIs(data["event_covered"], True)
        self.assertEqual((data["embeddings"], data["removals"]), (36, 12))
        self.assertEqual(data["run_url"], f"https://github.com/{receipts.REPOSITORY}/actions/runs/47072285931")
        self.assertEqual(receipts.validate_receipt(data, {"id": 47072285931}), data)
        text = json.dumps(data) + "\n".join(receipts.summary_lines(data))
        for name in ("ZILLIZ_TOKEN", "GEMINI_API_KEY", "ZILLIZ_URI"):
            self.assertNotIn(self.env[name], text)
        self.assertIn(f"Triggered by `{PLAN23}`", text)

    def test_in_progress_or_stale_checkpoint_is_refused(self):
        for state in ({"__meta__": PLAN23, "__sync_target__": QUEUE}, {"__meta__": PLAN23}, {}):
            with self.subTest(state=state), self.assertRaisesRegex(SystemExit, "did not confirm"):
                receipts.build_receipt(self.env, QUEUE, state, ancestor)

    def test_missing_counts_are_refused(self):
        self.env["EMBEDDINGS"] = ""
        with self.assertRaisesRegex(SystemExit, "embeddings"):
            receipts.build_receipt(self.env, QUEUE, {"__meta__": QUEUE}, ancestor)

    def test_write_command_emits_the_receipt_and_summary(self):
        with tempfile.TemporaryDirectory() as directory:
            output, summary = Path(directory, "receipt.json"), Path(directory, "summary.md")
            head = subprocess.CompletedProcess([], 0, stdout=(QUEUE + "\n").encode())
            env = dict(self.env, GITHUB_STEP_SUMMARY=str(summary))
            with patch.dict(os.environ, env), patch.object(receipts, "git", return_value=head), \
                    patch("tools.rag.rag_search_refs.index_state", return_value={"__meta__": QUEUE}), \
                    patch("builtins.print"):
                receipts.main(["write", "--output", str(output)])
            self.assertEqual(json.loads(output.read_text())["checkpoint"], QUEUE)
            self.assertIn(f"Indexed main at `{QUEUE}`.", summary.read_text())

    def test_receipt_from_another_run_or_with_extra_fields_is_rejected(self):
        data = receipt(9, QUEUE, QUEUE)
        self.assertIsNone(receipts.validate_receipt(data, {"id": 8}))
        self.assertIsNone(receipts.validate_receipt(dict(data, text="source"), {"id": 9}))
        self.assertIsNone(receipts.validate_receipt(dict(data, checkpoint=PLAN23), {"id": 9}))


class RevisionCheckTests(unittest.TestCase):
    def classify(self, revision, runs, stored):
        loaded = []

        def load(item):
            loaded.append(item["id"])
            return stored.get(item["id"])
        return receipts.classify(revision, runs, load, ancestor), loaded

    def test_exact_checkpoint(self):
        runs = [run(4, QUEUE), run(3, PLAN23)]
        result, loaded = self.classify(QUEUE, runs, {4: receipt(4, QUEUE, QUEUE), 3: receipt(3, PLAN23, PLAN23)})
        self.assertEqual(result["status"], "exact")
        self.assertEqual(result["receipt"]["checked_out_sha"], QUEUE)
        self.assertEqual(loaded, [4])

    def test_older_exact_checkpoint_found_through_later_descendants(self):
        runs = [run(4, QUEUE), run(3, PLAN23), run(2, SLOT03)]
        stored = {4: receipt(4, QUEUE, QUEUE), 3: receipt(3, PLAN23, PLAN23), 2: receipt(2, SLOT03, SLOT03)}
        result, loaded = self.classify(SLOT03, runs, stored)
        self.assertEqual((result["status"], result["run"]["id"]), ("exact", 2))
        self.assertEqual(loaded, [4, 3, 2])

    def test_superseding_push_is_covered_by_the_oldest_verified_descendant(self):
        # The PLAN23 push run was cancelled while pending; the next run checked out QUEUE.
        runs = [run(5, QUEUE), run(4, QUEUE), run(3, PLAN23, conclusion="cancelled"), run(2, SLOT03)]
        stored = {5: receipt(5, QUEUE, QUEUE), 4: receipt(4, QUEUE, QUEUE), 2: receipt(2, SLOT03, SLOT03)}
        result, loaded = self.classify(PLAN23, runs, stored)
        self.assertEqual((result["status"], result["run"]["id"]), ("covered", 4))
        self.assertEqual(result["receipt"]["checkpoint"], QUEUE)
        self.assertEqual(loaded, [5, 4, 2])

    def test_stale_checkpoint_with_running_sync_is_pending(self):
        runs = [run(4, QUEUE, status="in_progress", conclusion=None), run(3, PLAN23)]
        result, _ = self.classify(QUEUE, runs, {3: receipt(3, PLAN23, PLAN23)})
        self.assertEqual((result["status"], result["run"]["id"]), ("pending", 4))
        self.assertIsNone(result["receipt"])

    def test_failed_sync_without_later_coverage(self):
        runs = [run(4, QUEUE, conclusion="failure"), run(3, PLAN23)]
        result, _ = self.classify(QUEUE, runs, {3: receipt(3, PLAN23, PLAN23)})
        self.assertEqual((result["status"], result["run"]["id"]), ("failed", 4))

    def test_success_without_receipt_and_unknown_revision(self):
        result, _ = self.classify(QUEUE, [run(4, QUEUE)], {})
        self.assertEqual(result["status"], "no-receipt")
        result, _ = self.classify(BRANCH, [run(4, QUEUE)], {4: receipt(4, QUEUE, QUEUE)})
        self.assertEqual(result["status"], "missing")

    def test_unavailable_ancestry_is_reported(self):
        result = receipts.classify(PLAN23, [run(4, QUEUE)], lambda item: receipt(4, QUEUE, QUEUE),
                                   lambda older, newer: None)
        self.assertEqual(result["status"], "unknown")

    def test_git_ancestry_in_a_local_history(self):
        with tempfile.TemporaryDirectory() as directory:
            def commit(message):
                subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit",
                                "--allow-empty", "-qm", message], cwd=directory, check=True)
                return subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=directory, text=True).strip()
            subprocess.run(["git", "init", "-q"], cwd=directory, check=True)
            first, second = commit("one"), commit("two")
            with patch.object(receipts, "ROOT", Path(directory)), \
                    patch.object(receipts, "gh", side_effect=AssertionError("GitHub not needed")):
                self.assertIs(receipts.is_ancestor(first, second), True)
                self.assertIs(receipts.is_ancestor(second, first), False)
                self.assertEqual(receipts.resolve_revision("HEAD"), second)

    def test_shallow_checkout_falls_back_to_github_compare(self):
        missing = subprocess.CompletedProcess([], 128, stdout=b"")
        with patch.object(receipts, "git", return_value=missing), \
                patch.object(receipts, "gh", side_effect=["ahead\n", "behind\n", None]) as compare:
            self.assertIs(receipts.is_ancestor(PLAN, SLOT03), True)
            self.assertIs(receipts.is_ancestor(SLOT03, PLAN), False)
            self.assertIsNone(receipts.is_ancestor(PLAN, QUEUE))
        self.assertEqual(compare.call_count, 3)

    def test_download_receipt_reads_artifact_through_gh(self):
        expected = receipt(9, QUEUE, QUEUE)

        def fake_run(cmd, *, stdout=None, **kwargs):
            captured = stdout == subprocess.PIPE
            if cmd[1] == "api":
                body = json.dumps({"artifacts": [{"name": receipts.ARTIFACT, "expired": False}]})
                return subprocess.CompletedProcess(cmd, 0, stdout=body if captured else None)
            target = Path(cmd[cmd.index("--dir") + 1]) / receipts.FILENAME
            target.write_text(json.dumps(expected), encoding="utf-8")
            return subprocess.CompletedProcess(cmd, 0, stdout="" if captured else None)

        with patch("tools.rag.rag_search_checks.subprocess.run", side_effect=fake_run):
            self.assertEqual(receipts.download_receipt(run(9, QUEUE)), expected)


OUTPUT = """# Slot 01 output · Tokens packaging

**Status:** {status}

## Verification

The offline consumer passed on npm 10, 11 and 12.
"""


class HandoffTests(unittest.TestCase):
    def blob(self, status):
        source = OUTPUT.format(status=status).encode()
        return lambda commit, path: source if (commit, path) == (SLOT03, PATH) else None

    def hit(self, path=PATH, **extra):
        text = f"// File: {path}:5-7 | Status: complete\n## Verification\n\nThe offline consumer passed on npm 10, 11 and 12.\n"
        return {"file_path": path, "start_line": 5, "end_line": 7, "text": text, **extra}

    state = {"indexed_commit": SLOT03, "pending_commit": None, "initializing": False}

    def test_verified_handoff_reports_path_revision_and_status(self):
        result = receipts.verify_handoff(PATH, "complete", self.state, [self.hit()], self.blob("complete"),
                                         ancestor, at=PLAN)
        self.assertEqual(result["status"], "verified")
        self.assertEqual((result["path"], result["revision"], result["filed_status"], result["rank"]),
                         (PATH, SLOT03, "complete", 1))

    def test_hit_revision_overrides_the_completed_checkpoint(self):
        state = dict(self.state, indexed_commit=QUEUE, pending_commit=None)
        result = receipts.verify_handoff(PATH, "complete", state, [self.hit(indexed_commit=SLOT03)],
                                         self.blob("complete"), ancestor)
        self.assertEqual((result["status"], result["revision"]), ("verified", SLOT03))

    def test_empty_result(self):
        result = receipts.verify_handoff(PATH, "complete", self.state, [], self.blob("complete"), ancestor)
        self.assertEqual(result["status"], "empty")

    def test_wrong_status_hit(self):
        result = receipts.verify_handoff(PATH, "complete", self.state, [self.hit()], self.blob("pending"), ancestor)
        self.assertEqual((result["status"], result["filed_status"]), ("wrong-status", "pending"))

    def test_other_paths_altered_text_and_stale_index(self):
        other = self.hit("control/iterations/0022/outputs/03.md")
        result = receipts.verify_handoff(PATH, "complete", self.state, [other], self.blob("complete"), ancestor)
        self.assertEqual((result["status"], result["returned_paths"]), ("not-found", [other["file_path"]]))
        altered = self.hit(text="// File: x\nnot in the file\n")
        result = receipts.verify_handoff(PATH, "complete", self.state, [altered], self.blob("complete"), ancestor)
        self.assertEqual(result["status"], "mismatch")
        result = receipts.verify_handoff(PATH, "complete", self.state, [self.hit()], self.blob("complete"),
                                         ancestor, at=QUEUE)
        self.assertEqual(result["status"], "stale")

    def test_initializing_index_is_pending(self):
        state = {"indexed_commit": None, "pending_commit": QUEUE, "initializing": True}
        result = receipts.verify_handoff(PATH, "complete", state, [self.hit()], self.blob("complete"), ancestor)
        self.assertEqual(result["status"], "pending")

    def test_handoff_command_bounds_the_search(self):
        calls = []

        def search(path, expected, query, k, hosted):
            calls.append((path, expected, query, k, hosted))
            return self.state, [self.hit()], self.blob("complete")
        with patch.object(receipts, "search_handoff", side_effect=search), \
                patch.object(receipts, "resolve_revision", return_value=PLAN), \
                patch.object(receipts, "is_ancestor", side_effect=ancestor), \
                patch("tools.rag.rag_search_github.read_blob", return_value=OUTPUT.format(status="complete").encode()), \
                patch("builtins.print"):
            code = receipts.main(["handoff", PATH, "--at", PLAN, "--hosted"])
        self.assertEqual(code, 0)
        self.assertEqual(calls, [(PATH, "complete", "Slot 01 output · Tokens packaging", 5, True)])
        with self.assertRaises(SystemExit):
            receipts.main(["handoff", "control/iterations/0022/plan.md", "--query", "x"])
        with self.assertRaises(SystemExit):
            receipts.main(["handoff", PATH, "--query", "x", "-k", "9"])


if __name__ == "__main__":
    unittest.main()
