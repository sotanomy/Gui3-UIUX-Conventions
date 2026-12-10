"""Exercise the GitHub Checks result path without credentials or external services."""

import json
import unittest
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit

from tools.rag import rag_search_checks as checks


class SearchReportTests(unittest.TestCase):
    def setUp(self):
        self.commit = "c" * 40
        self.run = {"id": 17, "run_attempt": 2, "head_sha": self.commit}
        self.check = {"id": 73, "app": {"slug": "github-actions"}}
        self.annotations = []
        self.writes = []
        self.pages = []
        self.enterContext(patch.object(checks, "api", side_effect=self.api))
        self.enterContext(patch.object(checks.time, "sleep"))

    def api(self, route, *, method="GET", payload=None, optional=False):
        path, query = urlsplit(route).path, parse_qs(urlsplit(route).query)
        if method in ("POST", "PATCH"):
            self.assertEqual(path, "check-runs" if method == "POST" else "check-runs/73")
            output = payload["output"].copy()
            batch = output.pop("annotations")
            self.writes.append((len(batch), payload["status"]))
            self.annotations.extend(batch)
            self.check.update(payload)
            self.check["output"] = dict(output, annotations_count=len(self.annotations))
            return self.check
        if path == "actions/runs/17":
            return self.run
        if path == f"commits/{self.commit}/check-runs":
            self.assertEqual(query["check_name"], [checks.report_name(17, self.run["run_attempt"])])
            return {"check_runs": [self.check]}
        self.assertEqual(path, "check-runs/73/annotations")
        page = int(query["page"][0])
        self.pages.append(page)
        return list(reversed(self.annotations))[(page - 1) * 100:page * 100]

    def publish(self, count):
        state = {"commits": [self.commit], "count": count, "initializing": False}
        matches = [{"path": "packages/子/x.ts", "id": f"{i:032x}", "start_line": i + 1, "end_line": i + 1}
                   for i in range(count)]
        checks.publish_report({"state": state, "matches": matches}, "17", "2", self.commit)
        return state, [(m["path"], m["id"]) for m in matches]

    def test_batched_writes_and_paged_reads_preserve_rank(self):
        expected = self.publish(103)
        self.assertEqual(self.writes, [(50, "in_progress"), (50, "in_progress"), (3, "completed")])
        self.assertEqual(checks.read_report(17, 103), expected)
        self.assertEqual(self.pages, [1, 2])

    def test_completed_empty_search_is_distinct_from_missing_or_superseded_report(self):
        expected = self.publish(0)
        self.assertEqual(checks.read_report(17, 3), expected)
        self.assertEqual(self.pages, [])
        self.run["run_attempt"] = 3
        self.assertIsNone(checks.read_report(17, 3))

    def test_version_two_annotations_preserve_group_and_ranges_across_pages(self):
        counts = [54, 0, 52]
        state = {"version": 2, "commits": [self.commit], "count": sum(counts), "counts": counts,
                 "indexed_commit": self.commit, "pending_commit": None, "initializing": False}
        matches = [{"path": "source.md", "id": f"{n:032x}", "group": group, "start_line": n + 1, "end_line": n + 2}
                   for group, count in enumerate(counts) for n in range(count)]
        checks.publish_report({"state": state, "matches": matches}, "17", "2", self.commit)
        actual_state, ordered = checks.read_report(17, 3 * max(counts))
        self.assertEqual(actual_state, state)
        self.assertEqual(ordered, [(m["path"], m["id"], m["group"], m["start_line"], m["end_line"])
                                   for m in matches])
        self.assertEqual(self.pages, [1, 2])

    def test_incomplete_or_duplicated_matches_are_rejected(self):
        self.publish(2)
        with self.assertRaisesRegex(ValueError, "count"):
            checks.read_report(17, 1)
        self.annotations[1]["raw_details"] = json.dumps({"id": "a" * 32, "rank": 1})
        with self.assertRaisesRegex(ValueError, "rank"):
            checks.read_report(17, 2)
        self.annotations.pop()
        with self.assertRaisesRegex(ValueError, "missing"):
            checks.read_report(17, 2)
