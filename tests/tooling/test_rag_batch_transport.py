"""GitHub batch dispatch, revision binding and v1-reference compatibility."""

from contextlib import redirect_stdout
import io
import json
import os
import unittest
from unittest.mock import patch

from tools.rag import rag_chunks, rag_search, rag_search_github as hosted, rag_search_refs as refs


class BatchTransportTests(unittest.TestCase):
    def setUp(self):
        self.base, self.pending = "a" * 40, "b" * 40
        self.env = {"GITHUB_SHA": self.base, "ZILLIZ_URI": "https://test.invalid",
                    "GEMINI_API_KEY": "private-gemini-key", "ZILLIZ_TOKEN": "private-zilliz-token"}
        self.enterContext(patch.dict(os.environ, self.env))
        self.path = "control/iterations/0020/outputs/02.md"
        self.source = "# Handoff\n\n**Status:** Complete.\n\n## Verification\nUnique source body.\n"
        self.hit = next(rag_chunks.chunks(self.path, self.source))

    def test_one_dispatch_for_repeated_queries_and_an_empty_group(self):
        queries = ["--private query\nα", "deliberately unmatched query", "--private query\nα"]
        older_path, older_source = "control/iterations/0020/plan.md", "# Plan\nUnique baseline.\n"
        older_hit = next(rag_chunks.chunks(older_path, older_source))
        groups = [[self.hit, older_hit], [], [self.hit, older_hit]]
        calls, reports = [], []
        log = io.StringIO()

        def service(args, **kwargs):
            if "--jq" in args:
                return "private"
            if "--method" in args:
                payload = kwargs["payload"]
                calls.append(payload)
                self.assertEqual(payload["ref"], "main")
                self.assertEqual(json.loads(payload["inputs"]["batch"])["queries"], queries)
                with redirect_stdout(log):
                    reports.append(refs.emit_references(payload["inputs"]))
                return '{"workflow_run_id": 17}'
            self.assertIn("17", args)
            if "view" in args:
                return log.getvalue()

        blobs = {(self.pending, self.path): self.source, (self.base, older_path): older_source}
        def blob(commit, path):
            source = blobs.get((commit, path))
            return source.encode() if source is not None else None

        with patch.object(hosted, "gh", side_effect=service), \
                patch.object(hosted, "read_blob", side_effect=blob), \
                patch.object(hosted, "read_report", return_value=None) as read, \
                patch.object(refs, "index_state", side_effect=[
                    {"__meta__": self.base}, {"__meta__": self.base, "__sync_target__": self.pending}]), \
                patch.object(rag_search, "search_many", return_value=groups) as search:
            state, actual = hosted.search_many_on_github(queries, "control/iterations/0020", 2, status="all")
        self.assertEqual(len(calls), 1)
        self.assertEqual(search.call_count, 1)
        self.assertEqual(search.call_args.args, (queries, "control/iterations/0020", 2))
        self.assertEqual(search.call_args.kwargs["status"], "all")
        read.assert_called_once_with(17, 6)
        self.assertEqual(state["counts"], [2, 0, 2])
        self.assertEqual((state["indexed_commit"], state["pending_commit"]), (self.base, self.pending))
        self.assertEqual(actual[0], actual[2])
        self.assertEqual(actual[1], [])
        self.assertEqual([hit["indexed_commit"] for hit in actual[0]], [self.pending, self.base])
        self.assertEqual([hit["text"] for hit in actual[0]], [self.hit["text"], older_hit["text"]])
        published = log.getvalue() + json.dumps(reports)
        for private in ["private query", "unmatched query", "Unique source body", "Unique baseline",
                        self.env["ZILLIZ_TOKEN"], self.env["GEMINI_API_KEY"]]:
            self.assertNotIn(private, published)

    def test_counts_group_index_and_lines_are_checked_against_the_source(self):
        state = {"version": 2, "commits": [self.base], "indexed_commit": self.base, "pending_commit": None,
                 "initializing": False, "count": 1, "counts": [1, 0]}
        ref = [self.path, self.hit["id"], 0, self.hit["start_line"], self.hit["end_line"]]
        cases = [(dict(state, counts=[0, 1]), ref), (dict(state, counts=[False, 1]), ref),
                 (dict(state, pending_commit="d" * 40), ref), (state, ref[:-1]),
                 (state, [*ref[:-1], ref[-1] + 1]), (state, [self.path, "0" * 32, *ref[2:]])]
        with patch.object(hosted, "read_blob", return_value=self.source.encode()):
            valid = hosted.resolve_groups(state, [ref], 2, 1, "private run")
            self.assertEqual([len(group) for group in valid], [1, 0])
            for damaged, item in cases:
                with self.subTest(damaged=damaged, reference=item), self.assertRaises(SystemExit):
                    hosted.resolve_groups(damaged, [item], 2, 1, "private run")

    def test_legacy_client_receives_only_ids_from_its_original_chunker(self):
        old = {r["id"]: r for r in rag_chunks.legacy_chunks(self.path, self.source)}
        self.assertNotIn(self.hit["id"], old)
        with patch.object(rag_search, "search", return_value=[self.hit]), \
                patch.object(refs, "index_state", return_value={"__meta__": self.base}), \
                patch.object(hosted, "read_blob", return_value=self.source.encode()), redirect_stdout(io.StringIO()):
            report = refs.emit_references({"query": "legacy query"})
        self.assertNotIn("version", report["state"])
        [mapped] = report["matches"]
        self.assertIn(mapped["id"], old)
        self.assertEqual(mapped["start_line"], old[mapped["id"]]["start_line"])
        self.assertEqual(mapped["end_line"], old[mapped["id"]]["end_line"])
        with patch.object(hosted, "read_blob", return_value=b"different source"), \
                self.assertRaisesRegex(ValueError, "verify"):
            hosted.legacy_matches([self.hit], [self.base])

    def test_unrecognized_or_oversized_wire_requests_fail_before_search(self):
        bad = [{"batch": "{invalid"},
               {"batch": '{"version":1,"queries":["x"]}'},
               {"batch": '{"version":2,"queries":"x"}'},
               {"batch": '{"version":2,"queries":["x"],"filters":{"unexpected":"private"}}'},
               {"batch": '{"version":2,"queries":["x"]}', "query": "ambiguous"},
               {"batch": " " * (refs.MAX_DISPATCH_BYTES + 1)}]
        for inputs in bad:
            with self.subTest(inputs=list(inputs)), self.assertRaises(ValueError):
                refs.parse_request(inputs)

    def test_reference_with_sensitive_source_cannot_be_reconstructed_from_a_check(self):
        sensitive = dict(self.hit, text=self.hit["text"] + self.env["ZILLIZ_TOKEN"])
        batch = {"version": 2, "queries": ["read handoff"]}
        with patch.object(rag_search, "search_many", return_value=[[sensitive]]), \
                patch.object(refs, "index_state", return_value={"__meta__": self.base}), \
                redirect_stdout(io.StringIO()):
            report = refs.emit_references({"batch": json.dumps(batch)})
        self.assertEqual(report["matches"], [])
        self.assertEqual(report["state"]["counts"], [0])
