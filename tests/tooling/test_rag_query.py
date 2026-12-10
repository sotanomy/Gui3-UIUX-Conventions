"""Offline regression tests for path scopes, ranked mirrors and batched queries."""

from contextlib import redirect_stdout
import io
import json
import os
import unittest
from unittest.mock import patch

from tools.rag import rag_chunks, rag_query as query
from tools.rag import rag_search as search
from tools.rag import rag_search_github as github
from tools.rag import rag_search_refs as refs
from tools.rag import rag_worktree


def hit(path, body, line=1):
    return dict(file_path=path, start_line=line, end_line=line, text=f"// File: {path}:{line}-{line}\n{body}")


class FilterTests(unittest.TestCase):
    def test_literal_directory_at_umbrella_partition_and_deep_scope(self):
        cases = [
            ("packages", "packages/one/src/a.ts", "packages-old/one/src/a.ts", None),
            ("./packages/one/", "packages/one/a.ts", "packages/other/a.ts", "packages/one"),
            ("control/iterations/0020", "control/iterations/0020/plan.md", "control/iterations/00201/plan.md",
             "control/iterations"),
            ('子/a_%\\"z', '子/a_%\\"z/b.py', '子/axx\\"z/b.py', '子/a_%\\"z'),
            ("./", "README.md", "docs/README.md", "."),
        ]
        for scope, good, bad, partition in cases:
            with self.subTest(scope=scope):
                directory = query.normalize_directory(scope)
                expr = query.search_expression(directory, **query.normalize_filters())
                self.assertTrue(query.matches_hit(good, "", directory))
                self.assertFalse(query.matches_hit(bad, "", directory))
                if partition is None:
                    self.assertNotIn("top_dir ==", expr)
                else:
                    self.assertIn("top_dir == " + json.dumps(partition, ensure_ascii=False), expr)
                if directory != ".":
                    self.assertIn(query.prefix_range(directory + "/"), expr)
        for invalid in ("/root", "../pkg", "a//b", "a/../b", ""):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                query.normalize_directory(invalid)

    def test_tiers_kinds_and_archives_intersect(self):
        path = "latest-standard/gui3-plans-specs/input.json"
        filters = query.normalize_filters(kinds=["code,spec"], tiers=["packages", "specs"])
        self.assertTrue(query.matches_hit(path, "", None, **filters))
        self.assertFalse(query.matches_hit("docs/notes.md", "", None, **filters))
        self.assertTrue(query.matches_hit("scripts/test_rank.py", "", kinds=["test"]))
        self.assertFalse(query.matches_hit("scripts/latest_rank.py", "", kinds=["test"]))
        self.assertTrue(query.matches_hit("control/README.md", "", tiers=["control"]))
        self.assertFalse(query.matches_hit("control/README.md", "", tiers=["iterations"]))
        for path in ("source-kits/one/index.ts", "dev/previous-dev-releases/v1/index.ts",
                     "dev/release-mirrors/v1/a.ts", "dev/gui3-core/previous-versions/v0/a.ts"):
            with self.subTest(path=path):
                self.assertFalse(query.matches_hit(path, ""))
                self.assertTrue(query.matches_hit(path, "", include_archive=True))
                self.assertTrue(query.matches_hit(path, "", tiers=["archive"]))
                self.assertTrue(query.matches_hit(path, "", path.rsplit("/", 1)[0]))
        self.assertTrue(query.matches_hit("dev/gui3-core/current.ts", "", tiers=["dev"]))

    def test_status_and_numbered_iterations(self):
        path = "control/iterations/0020/outputs/02.md"
        tagged = "// File: " + path + ":84-89 | Section: Evidence | Status: pending\nsome evidence"
        self.assertFalse(query.matches_hit(path, tagged))
        self.assertTrue(query.matches_hit(path, tagged, status="pending"))
        self.assertTrue(query.matches_hit(path, tagged, status="all"))
        self.assertFalse(query.matches_hit(path, tagged, status="complete"))
        self.assertTrue(query.matches_hit(path, "**Status:** Complete. Delivered.", status="complete"))
        self.assertTrue(query.matches_hit(path, "**Status:** Blocked. Awaiting input.", status="blocked"))
        self.assertFalse(query.matches_hit(path, "No filed status", status="complete"))
        self.assertTrue(query.matches_hit("docs/notes.md", "**Status:** Pending."))
        for path in (path, "control/iterations/gui3-execution-plan-iteration-0020-guide.md"):
            self.assertTrue(query.matches_hit(path, "", iteration="20", min_iteration=19))
            self.assertFalse(query.matches_hit(path, "", min_iteration="0021"))
        self.assertFalse(query.matches_hit("packages/source.ts", "", min_iteration=1))

    def test_named_followup_status_filters_each_passage_and_leaves_non_slots_visible(self):
        directory = "control/iterations/0021/repository-operations/outputs"
        for name, state in (("01.md", "pending"), ("02.md", "complete"), ("03.md", "blocked"),
                            ("01-notes.md", None), ("05.md", None)):
            path = f"{directory}/{name}"
            source = "# Handoff\n\n**Status:** " + (state or "pending") + ".\n\n## Evidence\nResult\n"
            for row in rag_chunks.chunks(path, source):
                with self.subTest(name=name, line=row["start_line"]):
                    scope = dict(directory=directory, kinds=["output"], iteration="0021")
                    self.assertEqual(query.matches_hit(path, row["text"], **scope), state != "pending")
                    self.assertTrue(query.matches_hit(path, row["text"], **scope, status="all"))
                    for requested in ("pending", "complete", "blocked"):
                        self.assertEqual(query.matches_hit(path, row["text"], **scope, status=requested),
                                         state == requested)
        for folder in ("prompts/outputs", "repository-operations/deeper/outputs"):
            path = f"control/iterations/0021/{folder}/01.md"
            self.assertIsNone(query.passage_status(path, "**Status:** Pending."))

    def test_mirrors_keep_first_rank_and_repetitions_within_one_file(self):
        source = "packages/main/view.ts"
        ranked = [hit("source-kits/copy/view.ts", "focus"), hit("docs/notes.md", "unique"),
                  hit("dev/main/view.ts", "focus"), hit("latest-standard/main/view.ts", "focus"),
                  hit(source, "focus", 12), hit(source, "focus", 47)]
        self.assertEqual(query.distinct_passages(ranked, 4), [ranked[4], ranked[1], ranked[5]])


class RetrievalTests(unittest.TestCase):
    def test_ordered_batch_embedding_and_independent_hybrid_searches(self):
        requests = []

        def post(service, url, payload, header, credential):
            requests.append((service, url, payload))
            if service == "Gemini":
                seq = [part["content"]["parts"][0]["text"] for part in payload["requests"]]
                self.assertEqual(seq, ["one", "two", "one"])
                return {"embeddings": [{"values": [n] * search.DIM} for n in (1, 2, 3)]}
            dense, sparse = payload["search"]
            self.assertEqual(dense["filter"], sparse["filter"])
            self.assertEqual((dense["limit"], sparse["limit"]), (32, 32))
            text = sparse["data"][0] + str(dense["data"][0][0])
            return {"code": 0, "data": [] if text == "two2" else [hit("scripts/a.py", text)]}

        with patch.object(search, "post", side_effect=post), patch.dict(os.environ, {
                "GEMINI_API_KEY": "fixture-key", "ZILLIZ_URI": "https://fixture.invalid", "ZILLIZ_TOKEN": "fixture-token"}):
            groups = search.search_many(["one", "two", "one"], "scripts", 2, kinds=["code"])
        self.assertTrue(requests[0][1].endswith(":batchEmbedContents"))
        self.assertEqual([r[0] for r in requests], ["Gemini", "Zilliz", "Zilliz", "Zilliz"])
        self.assertEqual([[h["text"].splitlines()[1] for h in group] for group in groups], [["one1"], [], ["one3"]])

    def test_refills_when_first_window_contains_only_mirrors(self):
        mirrors = [hit(f"dev/copy{i}/a.ts", "same") for i in range(32)]
        winner = hit("packages/main/a.ts", "same")
        other = hit("packages/other/b.ts", "second")
        with patch.object(search, "query_vectors", return_value=[[0] * search.DIM]), \
                patch.object(search, "hybrid_candidates", side_effect=[mirrors, [*mirrors, winner, other]]) as candidates:
            self.assertEqual(search.search("term", None, 2), [winner, other])
        self.assertEqual([c.args[-1] for c in candidates.call_args_list], [32, 64])

    def test_request_bounds_and_cli_csv_options(self):
        _, args = search.parse_args(["Q", "--tier", "control", "Q", "--kind", "code,spec", "--kind", "test",
                                     "--min-iteration", "12", "--local-delta"])
        self.assertEqual((args.queries, args.kinds, args.min_iteration), (["Q", "Q"], ("code", "spec", "test"), "0012"))
        self.assertTrue(args.local_delta)
        for queries, k in (([], 1), (["Q"] * 17, 1), (["Q", "Q"], 9000), ([""], 1),
                           (["a" * 8193], 1), (["界" * 2700] * 8, 1)):
            with self.subTest(k=k, count=len(queries)), self.assertRaises(ValueError):
                search.validate_request(queries, None, k)
        with self.assertRaises(ValueError):
            search.validate_request(["Q"], None, 8, kinds=["unknown"])

    def test_cli_groups_redaction_and_direct_checkpoint(self):
        current, future = "a" * 40, "b" * 40
        env = {"GEMINI_API_KEY": "fixture-key", "ZILLIZ_TOKEN": "fixture-token", "ZILLIZ_URI": "https://fixture.invalid"}
        rows = [[hit("scripts/a.py", env["ZILLIZ_TOKEN"])], []]
        with patch.dict(os.environ, env, clear=True), patch("sys.argv", ["rag_search.py", "fixture-key", "two"]), \
                patch.object(refs, "index_state", side_effect=[{"__meta__": current},
                             {"__meta__": current, "__sync_target__": future}]), \
                patch.object(search, "search_many", return_value=rows), \
                patch.object(rag_worktree, "annotate_worktree", side_effect=lambda groups, *a, **kw: groups) as annotate, \
                redirect_stdout(io.StringIO()) as output:
            search.main()
        state = annotate.call_args.args[2]
        self.assertEqual((state["indexed_commit"], state["pending_commit"], state["commits"]), (current, future, [current, future]))
        result = json.loads(output.getvalue())
        self.assertEqual([g["query"] for g in result], ["[redacted]", "two"])
        self.assertNotIn("fixture-token", output.getvalue())
        with patch.dict(os.environ, {}, clear=True), patch("sys.argv", ["rag_search.py", "Q", "--local-delta"]), \
                patch.object(github, "search_many_on_github", return_value=({}, [[]])) as hosted, \
                patch.object(rag_worktree, "annotate_worktree", return_value=[[]]) as annotate, \
                redirect_stdout(io.StringIO()) as output:
            search.main()
        self.assertEqual(json.loads(output.getvalue()), [])
        self.assertEqual(hosted.call_args.args, (["Q"], None, 8))
        self.assertTrue(annotate.call_args.kwargs["local_delta"])


if __name__ == "__main__":
    unittest.main()
