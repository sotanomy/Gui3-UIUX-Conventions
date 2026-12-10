"""Offline fixtures for reconciling tooling milestone cards with native Project Status."""

import io
import json
from pathlib import Path
from runpy import run_path
import unittest
from unittest import mock


ROOT = Path(__file__).resolve().parents[2]
NEXT_TESTS = run_path(str(ROOT / "tests/tooling/test_board_next.py"))
SYNC = run_path(str(ROOT / "tools/repository/board-project.py"))
MemoryGitHub = NEXT_TESTS["MemoryGitHub"]
COMPLETE = NEXT_TESTS["COMPLETE"]
MAIN = NEXT_TESTS["MAIN"]
PIN = NEXT_TESTS["PIN"]
REPO = NEXT_TESTS["REPO"]
WEB = NEXT_TESTS["WEB"]
Error = SYNC["TrackingError"]
TARGET = SYNC["TRACK"]["Target"].parse("0026")
UNSET = object()


class ProjectGitHub(MemoryGitHub):
    """Extend the board-next fake with iteration 0026 records, node_ids and native_project."""

    def __init__(self, numbers=(102, 103, 104, 105, 106, 107)):
        super().__init__(numbers=numbers)
        self.tasks = [
            {"issue": n, "slot": f"{idx:02d}", "branch": f"work/0026-{idx:02d}-task", "plan_pr": 106}
            for idx, n in enumerate(numbers, 1)
        ]
        self.pulls = {
            106: dict(number=106, state="closed", merged_at="2026-12-03", merge_commit_sha=PIN,
                      base={"ref": "main", "repo": {"full_name": REPO}})
        }
        plan = []
        self.files.clear()
        self.issues.clear()
        for task in self.tasks:
            n, slot = task["issue"], task["slot"]
            paths = [TARGET.path("plan.md"), TARGET.path("prompts", f"{slot}.md"), TARGET.path("outputs", f"{slot}.md")]
            self.files[PIN, paths[1]] = f"# Slot {slot}\n\n**Acceptance.**\n\n- A1 · Verify delivery.\n"
            self.files[PIN, paths[2]] = self.files[MAIN, paths[2]] = "**Status:** Pending.\n"
            plan.append(f"| {slot} · [Issue #{n}]({WEB}/issues/{n}) | [Prompt](prompts/{slot}.md) · [Output](outputs/{slot}.md) |")
            self.issues[n] = {
                "number": n,
                "node_id": f"I_node_{n}",
                "html_url": f"{WEB}/issues/{n}",
                "state": "open",
                "state_reason": None,
                "title": f"Tooling task {n}",
                "milestone": {"number": 8},
                "body": (f"**Assignment key:** 0026/{slot}\n"
                         f"<!-- gui3-execution-dispatch: 0026/{slot} -->\n"
                         + "\n".join(f"{WEB}/blob/{PIN}/{path}" for path in paths)),
            }
        self.files[PIN, TARGET.path("plan.md")] = self.files[MAIN, TARGET.path("plan.md")] = "\n".join(plan)
        self.set_manifest()

    def set_manifest(self, native_project=UNSET):
        payload = {
            "repository": REPO,
            "milestone": 8,
            "native_project": {"owner": "duongtu-codex", "number": 3} if native_project is UNSET else native_project,
            "tasks": self.tasks,
        }
        self.files[MAIN, TARGET.path("dispatch.json")] = json.dumps(payload)

    def complete_task(self, number):
        slot = next(t["slot"] for t in self.tasks if t["issue"] == number)
        pr = self.work_pr(number, merged=True)
        self.issues[number].update(state="closed", state_reason="completed")
        self.files[MAIN, TARGET.path("outputs", f"{slot}.md")] = COMPLETE.replace(
            "Tested source", f"[Work PR #{pr['number']}]({pr['html_url']}) · Tested source"
        )
        return pr


class FakeProject:
    """In-memory Project #3 tracking exact reads, writes and failure injection."""

    def __init__(self, statuses, *, fail_read=None, fail_write=None):
        self.statuses = dict(statuses)
        self.reads = []
        self.mutations = []
        self.fail_read = set(fail_read or ())
        self.fail_write = set(fail_write or ())

    def read_status(self, issue):
        node_id = issue["node_id"]
        self.reads.append(issue["number"])
        if issue["number"] in self.fail_read:
            raise RuntimeError(f"GitHub Projects returned HTTP 403 for #{issue['number']}.")
        if node_id not in self.statuses:
            raise SYNC["PROJECT"]["missing_item"](issue)
        return self.statuses[node_id]

    def ensure_status(self, issue, expected):
        node_id = issue["node_id"]
        if issue["number"] in self.fail_write:
            raise RuntimeError(f"Interrupted Project write on #{issue['number']}.")
        if node_id not in self.statuses:
            raise SYNC["PROJECT"]["missing_item"](issue)
        if self.statuses[node_id] == expected:
            return True
        self.mutations.append((issue["number"], self.statuses[node_id], expected))
        self.statuses[node_id] = expected
        return False


class BoardProjectTests(unittest.TestCase):
    def setUp(self):
        self.gh = ProjectGitHub()
        self.board = SYNC["Board"](TARGET, self.gh)

    def default_statuses(self, value="Todo"):
        statuses = {f"I_node_{t['issue']}": value for t in self.gh.tasks}
        # Include an out-of-milestone Project card to prove milestone scoping.
        statuses["I_node_999"] = "Todo"
        self.gh.issues[999] = {
            "number": 999,
            "node_id": "I_node_999",
            "html_url": f"{WEB}/issues/999",
            "state": "open",
            "milestone": {"number": 7},
            "body": "",
        }
        return statuses

    def test_first_action_detects_todo_project_card_after_branch_claim_without_writing(self):
        claimed = self.board.next("session-a", claim=True)["selection"]
        self.assertEqual(claimed["issue"], 102)
        claim_writes = list(self.gh.writes)
        project = FakeProject(self.default_statuses("Todo"))

        preview = SYNC["reconcile_project"]("control/iterations/0026", github=self.gh, project=project)
        self.assertEqual(preview["mode"], "preview")
        self.assertEqual(preview["project"], {"owner": "duongtu-codex", "number": 3})
        first = preview["tasks"][0]
        self.assertEqual(
            (first["issue"], first["board_state"], first["current_status"], first["expected_status"], first["action"]),
            (102, "active", "Todo", "In Progress", "would_update"),
        )
        self.assertEqual(project.mutations, [])
        self.assertEqual(self.gh.writes, claim_writes)

    def test_a1_preview_covers_ready_active_review_blocked_external_and_complete_with_zero_writes(self):
        # 102: active (claimed branch)
        self.board.next("worker-102", claim=True)
        # 103: review_pr (open green PR)
        self.gh.work_pr(103)
        # 104: ready (untouched)
        # 105: blocked (depends on open 104)
        self.gh.deps[105] = [104]
        # 106: external (unreadable dependency API during board scan)
        self.gh.deps[106] = Error("403 Missing access to dependencies")
        # 107: verified complete (merged PR + Complete output + closed completed Issue)
        self.gh.complete_task(107)

        initial_repo_writes = list(self.gh.writes)
        statuses = self.default_statuses("Todo")
        statuses["I_node_106"] = "In Progress"
        statuses["I_node_107"] = "In Progress"
        project = FakeProject(statuses)

        preview = SYNC["reconcile_project"]("control/iterations/0026", github=self.gh, project=project)
        rendered = SYNC["render"](preview)

        by_issue = {row["issue"]: row for row in preview["tasks"]}
        self.assertEqual(set(by_issue), {102, 103, 104, 105, 106, 107})
        self.assertEqual(
            [(n, by_issue[n]["board_state"], by_issue[n]["current_status"],
              by_issue[n]["expected_status"], by_issue[n]["action"]) for n in sorted(by_issue)],
            [
                (102, "active", "Todo", "In Progress", "would_update"),
                (103, "review_pr", "Todo", "In Progress", "would_update"),
                (104, "ready", "Todo", "Todo", "in_sync"),
                (105, "blocked", "Todo", "Todo", "in_sync"),
                (106, "external", "In Progress", None, "hold"),
                (107, "complete", "In Progress", "Done", "would_update"),
            ],
        )
        self.assertEqual(preview["counts"], {"in_sync": 2, "would_update": 3, "updated": 0, "held": 1, "errors": 0})
        for n, current, expected in (
            (102, "Todo", "In Progress"),
            (103, "Todo", "In Progress"),
            (104, "Todo", "Todo"),
            (105, "Todo", "Todo"),
            (106, "In Progress", "hold (external)"),
            (107, "In Progress", "Done"),
        ):
            self.assertIn(f"#{n} ", rendered)
            self.assertIn(f"current {current} -> expected {expected}", rendered)
            self.assertIn(f"{WEB}/issues/{n}", rendered)
        self.assertNotIn("#999", rendered)
        self.assertEqual(project.mutations, [])
        self.assertEqual(self.gh.writes, initial_repo_writes)

    def test_a2_apply_is_idempotent_across_retries_and_holds_unverified_merges_in_progress(self):
        self.board.next("worker-102", claim=True)
        # 103 has a merged PR, but its output is still Pending and Issue is still open -> reconcile -> In Progress, NOT Done!
        self.gh.work_pr(103, merged=True)
        # 107 is genuinely verified complete -> Done.
        self.gh.complete_task(107)

        project = FakeProject(self.default_statuses("Todo"))
        first = SYNC["reconcile_project"]("control/iterations/0026", github=self.gh, project=project, apply=True)
        self.assertEqual(first["errors"], [])
        self.assertEqual(
            project.mutations,
            [(102, "Todo", "In Progress"), (103, "Todo", "In Progress"), (107, "Todo", "Done")],
        )
        self.assertEqual(project.statuses["I_node_999"], "Todo")

        # Retry twice: zero redundant mutations.
        for attempt in (1, 2):
            with self.subTest(retry=attempt):
                again = SYNC["reconcile_project"]("control/iterations/0026", github=self.gh, project=project, apply=True)
                self.assertEqual(again["counts"]["updated"], 0)
                self.assertEqual(again["counts"]["would_update"], 0)
                self.assertEqual(again["counts"]["errors"], 0)
                self.assertEqual(
                    len(project.mutations),
                    3,
                    "Expected zero redundant mutations when retrying apply",
                )

    def test_a2_missing_grant_and_interrupted_write_preserve_claim_and_pr_then_reconcile_on_next_sync(self):
        claimed = self.board.next("worker-102", claim=True)["selection"]
        pr = self.gh.work_pr(103)
        self.gh.complete_task(107)
        saved_refs = dict(self.gh.refs)
        saved_pulls = json.dumps(self.gh.pulls, sort_keys=True)
        saved_writes = list(self.gh.writes)

        # 1. Missing Project grant when opening the Project client.
        def deny_project(_config):
            raise RuntimeError("GitHub Projects MCP returned HTTP 403. Check Project access and retry.")

        denied = SYNC["reconcile_project"](
            "control/iterations/0026", github=self.gh, project_factory=deny_project, apply=True
        )
        self.assertEqual(denied["counts"]["errors"], 1)
        self.assertTrue(all(row["action"] == "error" for row in denied["tasks"]))
        self.assertEqual(self.gh.refs, saved_refs)
        self.assertEqual(self.gh.refs[claimed["branch"]], claimed["head"])
        self.assertEqual(json.dumps(self.gh.pulls, sort_keys=True), saved_pulls)
        self.assertEqual(self.gh.writes, saved_writes)

        # 2. Interrupted write on #103 after #102 updates: #102 and #107 update, #103 fails, claim & PR stay intact.
        project = FakeProject(self.default_statuses("Todo"), fail_write={103})
        interrupted = SYNC["reconcile_project"]("control/iterations/0026", github=self.gh, project=project, apply=True)
        by_issue = {row["issue"]: row for row in interrupted["tasks"]}
        self.assertEqual(by_issue[102]["action"], "updated")
        self.assertEqual(by_issue[103]["action"], "error")
        self.assertIn("Interrupted Project write on #103", by_issue[103]["error"])
        self.assertEqual(by_issue[107]["action"], "updated")
        self.assertEqual(project.mutations, [(102, "Todo", "In Progress"), (107, "Todo", "Done")])
        self.assertEqual(self.gh.refs[claimed["branch"]], claimed["head"])
        self.assertEqual(self.gh.pulls[pr["number"]]["head"]["sha"], pr["head"]["sha"])
        self.assertEqual(self.gh.writes, saved_writes)

        # 3. Next sync after restoring Project write access reconciles #103 without mutating #102 or #107 again.
        project.fail_write.clear()
        recovered = SYNC["reconcile_project"]("control/iterations/0026", github=self.gh, project=project, apply=True)
        self.assertEqual(recovered["errors"], [])
        self.assertEqual(recovered["counts"]["updated"], 1)
        self.assertEqual(
            project.mutations,
            [(102, "Todo", "In Progress"), (107, "Todo", "Done"), (103, "Todo", "In Progress")],
        )

    def test_project_adapters_read_mcp_and_cli_items_without_mutating_and_validate_manifest(self):
        issue = self.gh.issues[102]

        class StubMCP:
            def __init__(self):
                self.calls = []

            def find(self, target_issue):
                self.calls.append(("find", target_issue["node_id"]))
                return {"id": "PVTI_1", "fields": [{"name": "Status", "value": {"name": "Todo"}}]}

            def ensure_status(self, *_args):
                raise AssertionError("Preview must never call ensure_status")

        class StubCLI:
            project = {"owner": "duongtu-codex", "number": 3}

            def __init__(self):
                self.queries = 0

            def graphql(self, _query, variables):
                self.queries += 1
                if variables["cursor"] is None:
                    return {
                        "node": {
                            "projectItems": {
                                "pageInfo": {"hasNextPage": True, "endCursor": "page-2"},
                                "nodes": [{
                                    "id": "other",
                                    "project": {"id": "P1", "number": 99, "owner": {"login": "other"}},
                                    "fieldValueByName": {"name": "Done"},
                                }],
                            }
                        }
                    }
                return {
                    "node": {
                        "projectItems": {
                            "pageInfo": {"hasNextPage": False, "endCursor": None},
                            "nodes": [{
                                "id": "target",
                                "project": {"id": "P3", "number": 3, "owner": {"login": "DuongTu-Codex"}},
                                "fieldValueByName": {"name": "In Progress"},
                            }],
                        }
                    }
                }

            def ensure_status(self, *_args):
                raise AssertionError("Preview must never call ensure_status")

        mcp_adapter = SYNC["ProjectAdapter"](StubMCP())
        self.assertEqual(mcp_adapter.read_status(issue), "Todo")
        cli_adapter = SYNC["ProjectAdapter"](StubCLI())
        self.assertEqual(cli_adapter.read_status(issue), "In Progress")

        for invalid in (None, {}, {"owner": "../bad", "number": 3}, {"owner": "duongtu-codex", "number": 0}):
            with self.subTest(native_project=invalid):
                self.gh.set_manifest(invalid)
                with self.assertRaises(SYNC["TrackingError"]):
                    SYNC["reconcile_project"]("control/iterations/0026", github=self.gh, project=StubMCP())

    def test_cli_preview_and_error_exit_codes(self):
        project = FakeProject(self.default_statuses("Todo"))
        out, err = io.StringIO(), io.StringIO()
        with mock.patch.dict(SYNC["reconcile_project"].__globals__, {"GitHub": lambda: self.gh}), \
             mock.patch.dict(SYNC["PROJECT"], {"open_project": lambda _cfg: project}):
            code = SYNC["main"](["control/iterations/0026", "--json"], out=out, err=err)
        self.assertEqual(code, 0)
        self.assertEqual(err.getvalue(), "")
        parsed = json.loads(out.getvalue())
        self.assertEqual(parsed["mode"], "preview")
        self.assertEqual(project.mutations, [])

        project.fail_read.add(102)
        out_err, err_stream = io.StringIO(), io.StringIO()
        with mock.patch.dict(SYNC["reconcile_project"].__globals__, {"GitHub": lambda: self.gh}), \
             mock.patch.dict(SYNC["PROJECT"], {"open_project": lambda _cfg: project}):
            code = SYNC["main"](["control/iterations/0026"], out=out_err, err=err_stream)
        self.assertEqual(code, 1)
        self.assertIn("#102", out_err.getvalue())


if __name__ == "__main__":
    unittest.main()
