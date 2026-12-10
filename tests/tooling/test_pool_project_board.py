"""Exercise the research queue's optional projection without contacting GitHub."""

from collections import namedtuple
from copy import deepcopy
import importlib.util
from io import BytesIO
import json
from pathlib import Path
import unittest
from unittest.mock import Mock, patch
from urllib.error import HTTPError


SCRIPT = Path(__file__).resolve().parents[2] / "tools/workflows/skills/gui3-plan-and-dispatch/project_board.py"
SPEC = importlib.util.spec_from_file_location("pool_project_board", SCRIPT)
board = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(board)
KEY = "code-oss/banner"
PROJECT = {"owner": "example", "number": 3}
ISSUE = {"node_id": "I_card", "number": 17, "html_url": "https://github.com/example/gui/issues/17"}
Row = namedtuple("Row", "issue state slot session pr merge generation accepted_by",
                 defaults=[17, "Ready", "", "", 0, "", 0, ""])


class Queue:
    def __init__(self):
        self.manifest = {"schema": 2, "native_project": PROJECT, "reviewers": {"01": "02", "02": "03"}}
        self.cards = {KEY: {"directory": "ideas/refs/apps/code/containers/banner"}}
        self.branch = "queue/0024-containers"
        self.folder = "control/iterations/0024"
        self.row = Row()
        self.parents = {}
        self.blockers = set()
        self.on_link = None
        self.comments = {}
        self.labels = set()
        self.writes = []
        self.after_post = None

    def snapshot(self):
        rows = {name: row for name, (row, _) in self.parents.items()}
        return None, None, None, "a" * 40, {KEY: self.row, **rows}

    def read_state(self, key):
        _, _, _, pin, rows = self.snapshot()
        return pin, rows[key]

    def card_issue(self, key, number):
        if key in self.parents:
            row, issue = self.parents[key]
            assert number == row.issue == issue["number"]
            return issue
        assert (key, number) == (KEY, 17)
        return dict(ISSUE, labels=[{"name": label} for label in sorted(self.labels)])

    def add_parent(self, key, number, issue_id, state):
        self.manifest.setdefault("dependencies", {}).setdefault(KEY, []).append(key)
        self.parents[key] = (Row(issue=number, state=state), {"number": number, "id": issue_id})

    def api(self, route, method="GET", payload=None):
        if method == "GET":
            base, page = route.split("&page=")
            start = (int(page) - 1) * 100
            if base == "issues/17/dependencies/blocked_by?per_page=100":
                return [{"id": n} for n in sorted(self.blockers)[start:start + 100]]
            assert base == "issues/17/comments?per_page=100"
            return [{"id": i, "body": self.comments[i]} for i in sorted(self.comments)[start:start + 100]]
        self.writes.append((route, method))
        if route == "issues/17/dependencies/blocked_by" and method == "POST":
            assert set(payload) == {"issue_id"}
            if self.on_link:
                self.on_link(payload["issue_id"])
            self.blockers.add(payload["issue_id"])
            return
        if route == "issues/17/labels" and method == "POST":
            assert payload == {"labels": ["pool-blocked"]}
            self.labels.add("pool-blocked")
            return
        if route == "issues/17/labels/pool-blocked" and method == "DELETE":
            self.labels.discard("pool-blocked")
            return
        if method == "POST":
            assert route == "issues/17/comments"
            number = max(self.comments, default=0) + 1
            self.comments[number] = payload["body"]
            if self.after_post:
                self.after_post(self, number)
        else:
            number = int(route.removeprefix("issues/comments/"))
            if method == "PATCH":
                self.comments[number] = payload["body"]
            else:
                assert method == "DELETE"
                del self.comments[number]


class Project:
    def __init__(self, state):
        self.state = state
        self.writes = []
        self.after_write = None

    def ensure_status(self, issue, expected):
        assert issue["node_id"] == ISSUE["node_id"] and issue["number"] == ISSUE["number"]
        if self.state == expected:
            return True
        self.writes.append(expected)
        self.state = expected
        if self.after_write:
            self.after_write()
        return False


class ProjectionTests(unittest.TestCase):
    def setUp(self):
        self.queue = Queue()
        self.project = Project("Todo")
        factory = patch.object(board, "open_project", return_value=self.project)
        self.open_project = factory.start()
        self.addCleanup(factory.stop)

    def sync(self):
        board.sync_card(self.queue, KEY)

    def test_historical_or_unconfigured_pools_make_no_remote_calls(self):
        self.queue.snapshot = Mock(side_effect=AssertionError("unexpected board read"))
        self.queue.manifest["schema"] = 1
        self.sync()
        self.queue.manifest = {"schema": 2}
        self.sync()
        self.open_project.assert_not_called()

    def test_ready_bootstrap_repairs_project_without_creating_a_claim_comment(self):
        self.project.state = "Done"
        self.sync()
        self.sync()
        self.assertEqual(self.project.writes, ["Todo"])
        self.assertEqual(self.queue.comments, {})

    def test_accepting_last_prerequisite_clears_only_pool_label_on_newly_ready_issue(self):
        self.queue.row = Row(state="Blocked")
        self.queue.labels = {"human-triage", "container-card"}
        self.project.state = "In Progress"
        self.sync()
        self.sync()
        self.assertEqual(self.queue.labels, {"human-triage", "container-card", "pool-blocked"})
        self.assertEqual(self.queue.comments, {})
        self.assertEqual(self.project.writes, ["Todo"])
        self.queue.row = Row(state="Ready", generation=1)
        self.sync()
        writes = self.queue.writes.copy()
        self.sync()
        self.assertEqual(self.queue.labels, {"human-triage", "container-card"})
        self.assertEqual(writes, self.queue.writes)
        self.assertIn("Ready · generation 1", self.queue.comments[1])
        self.assertNotIn("reviewer", self.queue.comments[1])
        self.assertEqual(self.project.state, "Todo")

    def test_sync_adds_only_missing_open_prerequisites_and_preserves_other_edges(self):
        self.queue.row = Row(state="Blocked")
        self.queue.add_parent("a/work", 22, 80022, "Ready")
        self.queue.add_parent("b/work", 23, 80023, "Review")
        self.queue.add_parent("c/work", 24, 80024, "Accepted")
        initial = set(range(1, 106)) | {80023}
        self.queue.blockers = initial.copy()
        self.sync()
        writes = self.queue.writes.copy()
        self.sync()
        self.assertEqual(self.queue.blockers, initial | {80022})
        self.assertEqual(writes.count(("issues/17/dependencies/blocked_by", "POST")), 1)
        self.assertEqual(writes, self.queue.writes)

    def test_concurrent_dependency_creation_requires_a_confirmed_readback(self):
        self.queue.row = Row(state="Blocked")
        self.queue.add_parent("a/work", 22, 80022, "Doing")
        error = RuntimeError("already linked or conflicting relationship")
        error.status = 422

        def conflicting_add(issue_id):
            raise error

        def other_writer_added(issue_id):
            self.queue.blockers.add(issue_id)
            raise error

        self.queue.on_link = conflicting_add
        with self.assertRaisesRegex(ValueError, "did not confirm prerequisite #22"):
            self.sync()
        self.queue.on_link = other_writer_added
        self.sync()
        self.assertEqual(self.queue.blockers, {80022})

    def test_parent_accepted_during_sync_is_not_added_as_a_missing_link(self):
        self.queue.row = Row(state="Blocked")
        self.queue.add_parent("a/work", 22, 80022, "Review")
        original = self.queue.card_issue

        def mark_accepted(key, number):
            issue = original(key, number)
            if key == "a/work":
                row, known = self.queue.parents[key]
                self.queue.parents[key] = (row._replace(state="Accepted"), known)
                self.queue.row = Row(generation=1)
            return issue

        with patch.object(self.queue, "card_issue", side_effect=mark_accepted):
            self.sync()
        self.assertEqual(self.queue.blockers, set())
        self.assertNotIn(("issues/17/dependencies/blocked_by", "POST"), self.queue.writes)

    def test_lifecycle_repairs_the_same_comment_and_preserves_human_observations(self):
        human = {i: f"Observed behavior {i}" for i in range(1, 102)}
        human[22] = board.marker(KEY, "original") + "\noriginal\n\nMaintainer annotation"
        self.queue.comments = human.copy()
        self.queue.row = Row(state="Doing", slot="01", session="worker.1", generation=1)
        self.sync()
        record_id = 102
        self.assertIn("Peer reviewer · slot 02", self.queue.comments[record_id])
        self.assertIn("/blob/queue/0024-containers/control/iterations/0024/board.md", self.queue.comments[record_id])
        self.queue.row = Row(generation=2)
        self.sync()
        self.assertNotIn("worker.1", self.queue.comments[record_id])
        self.assertNotIn("reviewer", self.queue.comments[record_id])
        self.queue.row = Row(state="Review", slot="02", session="worker.2", pr=63, generation=4)
        self.sync()
        self.assertIn("Peer reviewer · slot 03", self.queue.comments[record_id])
        self.assertIn("/pull/63", self.queue.comments[record_id])
        self.queue.row = self.queue.row._replace(state="Accepted", merge="d" * 40, generation=5, accepted_by="04")
        self.sync()
        receipt = self.queue.comments[record_id]
        self.assertIn("Accepted", receipt)
        self.assertIn("Accepted by · slot 04", receipt)
        self.assertIn("Peer reviewer · slot 03", receipt)
        self.assertIn(f"/blob/{'d' * 40}/{self.queue.cards[KEY]['directory']}/README.md", receipt)
        writes = self.queue.writes.copy()
        self.sync()
        self.assertEqual(self.project.writes, ["In Progress", "Todo", "In Progress", "Done"])
        self.assertEqual(self.queue.writes, writes)
        self.assertEqual({i: body for i, body in self.queue.comments.items() if i != record_id}, human)

    def test_coordinator_acceptance_is_attributed_alongside_the_designated_peer(self):
        self.queue.row = Row(state="Accepted", slot="01", session="first", pr=13, merge="b" * 40,
                             generation=3, accepted_by="coordinator")
        self.sync()
        self.assertIn("Peer reviewer · slot 02", self.queue.comments[1])
        self.assertIn("Accepted by · coordinator", self.queue.comments[1])

    def test_concurrent_first_receipts_and_a_generation_change_converge(self):
        self.queue.row = Row(state="Doing", slot="01", session="first", generation=1)

        def other_poster(queue, first):
            queue.comments[first + 1] = queue.comments[first]
            queue.after_post = None

        def peer_transition():
            self.project.after_write = None
            self.queue.row = Row(state="Review", slot="01", session="first", pr=15, generation=2)

        self.queue.after_post = other_poster
        self.project.after_write = peer_transition
        self.sync()
        self.assertEqual(list(self.queue.comments), [1])
        self.assertIn("Review · generation 2", self.queue.comments[1])
        self.assertIn("/pull/15", self.queue.comments[1])
        self.assertIn(("issues/comments/2", "DELETE"), self.queue.writes)
        self.assertEqual(self.project.state, "In Progress")

    def test_project_failure_is_retryable_after_a_comment_has_landed(self):
        self.queue.row = Row(state="Doing", slot="02", session="shared-login", generation=1)
        self.open_project.side_effect = RuntimeError("GitHub Projects unavailable")
        with self.assertRaisesRegex(RuntimeError, "GitHub Projects unavailable"):
            self.sync()
        self.assertEqual(len(self.queue.comments), 1)
        self.open_project.side_effect = None
        self.sync()
        self.assertEqual(self.project.state, "In Progress")
        self.assertEqual(len(self.queue.writes), 1)

    def test_persistent_convergence_failure_raises_instead_of_reporting_success(self):
        self.project.ensure_status = Mock(return_value=False)
        with self.assertRaisesRegex(RuntimeError, "Retry sync"):
            self.sync()


def mcp_item(node_id, item_id, state):
    return {"content": {"node_id": node_id, "number": 17}, "content_type": "Issue", "id": item_id,
            "fields": [{"name": "Status", "value": {"name": state} if state else None}]}


class ProviderTests(unittest.TestCase):
    def test_mcp_finds_the_matching_issue_across_pages_and_rereads_its_item(self):
        with patch.object(board.MCPProject, "rpc", return_value={"protocolVersion": "2025-03-26"}):
            project = board.MCPProject(PROJECT, "local-fixture")
        item = mcp_item("I_card", 15, None)
        project.tool = Mock(side_effect=[
            {"items": [mcp_item("I_other_repo", 8, "Done")], "pageInfo": {"hasNextPage": True, "nextCursor": "page2"}},
            {"items": [item], "pageInfo": {"hasNextPage": False}},
            {},
            mcp_item("I_card", 15, "Todo"),
        ])
        self.assertFalse(project.ensure_status(ISSUE, "Todo"))
        self.assertTrue(project.ensure_status(ISSUE, "Todo"))
        calls = project.tool.call_args_list
        self.assertEqual(calls[1].kwargs["after"], "page2")
        self.assertEqual(calls[2].args, ("projects_write", "update_project_item"))
        self.assertEqual(calls[2].kwargs, {"item_id": 15, "updated_field": {"name": "Status", "value": "Todo"}})
        self.assertEqual(calls[3].args, ("projects_get", "get_project_item"))

    def test_mcp_never_creates_a_missing_project_item(self):
        with patch.object(board.MCPProject, "rpc", return_value={"protocolVersion": "2025-03-26"}):
            project = board.MCPProject(PROJECT, "local-fixture")
        project.tool = Mock(return_value={"items": [], "pageInfo": {"hasNextPage": False}})
        with self.assertRaisesRegex(ValueError, "Issue #17"):
            project.ensure_status(ISSUE, "Todo")
        self.assertEqual(project.tool.call_count, 1)

    def test_cli_resolves_owner_and_status_option_ids_and_verifies_current_state(self):
        item = {"id": "item", "project": {"id": "project", "owner": {"login": "EXAMPLE"}, "number": 3,
                "field": {"id": "field", "options": [{"id": "in_progress", "name": "In Progress"}]}},
                "fieldValueByName": {"name": "Todo"}}

        def page(items, cursor=None):
            return {"node": {"projectItems": {"nodes": items,
                    "pageInfo": {"hasNextPage": bool(cursor), "endCursor": cursor}}}}

        other = deepcopy(item)
        other["project"]["owner"]["login"] = "other"
        updated = dict(item, fieldValueByName={"name": "In Progress"})
        project = board.CLIProject(PROJECT)
        project.graphql = Mock(side_effect=[page([other], "page2"), page([item]), {}, page([updated])])
        self.assertFalse(project.ensure_status(ISSUE, "In Progress"))
        self.assertTrue(project.ensure_status(ISSUE, "In Progress"))
        calls = project.graphql.call_args_list
        self.assertEqual(calls[1].args[1]["cursor"], "page2")
        self.assertEqual(calls[2].args, (board.STATUS_MUTATION, {"input": {
            "projectId": "project", "itemId": "item", "fieldId": "field", "value": {"singleSelectOptionId": "in_progress"}}}))

    def test_mcp_auth_stays_on_official_origin_and_errors_omit_response_secrets(self):
        token = "local-fixture-must-stay-private"

        def response(content, headers=None):
            stream = BytesIO(content)
            stream.headers = headers or {}
            return stream

        first = response(b'{"id":1,"result":{"protocolVersion":"2025-03-26"}}', {"Mcp-Session-Id": "fixture"})
        sse = response(b'event: message\ndata: {"id":2,"result":{"structuredContent":{"items":[]}}}\n\n')
        error = HTTPError(board.MCP_URL, 403, token, {}, BytesIO(token.encode()))
        with patch.object(board, "build_opener") as opener:
            http = opener.return_value
            http.open.side_effect = [first, response(b""), sse, error]
            project = board.MCPProject(PROJECT, token)
            self.assertEqual(project.tool("projects_list", "list_project_items"), {"items": []})
            with self.assertRaisesRegex(RuntimeError, "HTTP 403") as failure:
                project.tool("projects_list", "list_project_items")
            self.assertNotIn(token, str(failure.exception))
            self.assertIsInstance(opener.call_args.args[0], board.NoRedirect)
            self.assertIsNone(opener.call_args.args[0].redirect_request(None, None, 302, "", {}, "https://other.invalid"))
            for call in http.open.call_args_list:
                request = call.args[0]
                self.assertEqual(request.full_url, board.MCP_URL)
                self.assertNotIn(token.encode(), request.data)
            self.assertEqual(http.open.call_args_list[-1].args[0].get_header("Mcp-session-id"), "fixture")
            arguments = json.loads(http.open.call_args_list[-1].args[0].data)["params"]["arguments"]
            self.assertEqual(arguments["owner_type"], "user")

    def test_provider_selection_only_uses_classic_token_for_the_mcp_path(self):
        with patch.dict(board.os.environ, {}, clear=True):
            self.assertIsInstance(board.open_project(PROJECT), board.CLIProject)
        with patch.dict(board.os.environ, {"GITHUB_CLASSIC_TOKEN": "fixture"}), patch.object(board, "MCPProject") as mcp:
            self.assertIs(board.open_project(PROJECT), mcp.return_value)
            mcp.assert_called_once_with(PROJECT, "fixture")


if __name__ == "__main__":
    unittest.main()
