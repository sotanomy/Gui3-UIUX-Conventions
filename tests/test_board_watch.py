"""Offline scenarios for the read-only tooling board watcher. A fake clock replaces every wait."""

import io
import json
from pathlib import Path
import re
from runpy import run_path
from types import SimpleNamespace
import unittest
from unittest.mock import patch


SCRIPT = Path(__file__).resolve().parents[1] / "tools/repository/board-watch.py"
TOOL = run_path(str(SCRIPT))
watch, main, ReadError, RESULTS = (TOOL[key] for key in ("watch", "main", "ReadError", "RESULTS"))
WEB = "https://github.com/duongtu-codex/Gui3-UIUX-Conventions"
MAIN = "c" * 40


def row(issue, state, action="", **fields):
    return {"issue": issue, "url": f"{WEB}/issues/{issue}", "state": state, "action": action, **fields}


def report(*rows, complete=False, main=MAIN):
    states = {r["state"] for r in rows}
    state = ("complete" if complete else "actionable" if states & TOOL["ACTIONABLE"]
             else "waiting" if states & TOOL["IN_FLIGHT"] else "attention")
    return {"directory": "control/iterations/0026", "main": main, "milestone": 8, "url": f"{WEB}/milestone/8",
            "state": state, "complete": complete, "tasks": list(rows)}


CI = row(102, "wait_ci", "Wait for the exact-head Repository checks on PR #110, then rescan.",
         pr=f"{WEB}/pull/110", check_run=f"{WEB}/actions/runs/7")
PEER = row(103, "active", "Follow the existing work branch to its PR or owner handoff.", branch_url=f"{WEB}/tree/{'d' * 40}")
WAITING = row(105, "blocked", "Wait for verified completion of the listed prerequisite Issues, then rescan.",
              blockers=[{"issue": 103, "url": f"{WEB}/issues/103", "state": "open", "work_in_progress": True,
                         "upstream": {"issue": 103, "state": "active", "action": PEER["action"], "url": PEER["url"]}}])
READY = row(104, "ready", "Claim the scoped work branch and execute its pinned prompt.")
DONE = row(104, "complete", "Verified merged work, completed closure and the filed handoff on main.")


class Clock:
    """Advance time only through the watcher's injected sleep."""

    def __init__(self):
        self.now, self.sleeps = 1000.0, []

    def __call__(self):
        return self.now

    def sleep(self, seconds):
        assert seconds >= 0
        self.sleeps.append(seconds)
        self.now += seconds


class Script:
    """Return reports or raise errors in order, repeating the last step once exhausted."""

    def __init__(self, *steps):
        self.steps, self.calls = list(steps), 0

    def __call__(self):
        step = self.steps[min(self.calls, len(self.steps) - 1)]
        self.calls += 1
        if isinstance(step, BaseException):
            raise step
        return json.loads(json.dumps(step))


class BoardWatchTests(unittest.TestCase):
    def setUp(self):
        # Any real wait would fail the suite. Every test uses the fake clock.
        guard = patch("time.sleep", side_effect=AssertionError("The watcher slept for real."))
        guard.start()
        self.addCleanup(guard.stop)
        self.clock = Clock()

    def run_watch(self, *steps, **options):
        read = Script(*steps)
        return watch(read, clock=self.clock, sleep=self.clock.sleep, **options), read

    def cli(self, *steps, argv=()):
        out, read = io.StringIO(), Script(*steps)
        code = main(["control/iterations/0026", "--session", "worker-1", *argv],
                     reader=read, clock=self.clock, sleep=self.clock.sleep, out=out)
        return code, out.getvalue(), read

    # A1 · wait through pending work and wake for an eligible Issue, a repair or review, or completion.
    def test_waits_through_pending_ci_and_active_prerequisites_then_wakes_on_a_ready_issue(self):
        result, read = self.run_watch(report(CI, PEER, WAITING), report(CI, PEER, WAITING), report(CI, PEER, WAITING, READY))
        self.assertEqual((result["result"], result["exit"], read.calls), ("actionable", 0, 3))
        self.assertEqual([r["issue"] for r in result["rows"]], [104])
        self.assertEqual(self.clock.sleeps, [30.0, 60.0])

    def test_wakes_for_a_repair_and_an_independent_review_but_not_for_its_own_pending_review(self):
        own = row(102, "review_pr", "Review the verified head of PR #110.", pr=f"{WEB}/pull/110")
        other = row(103, "review_pr", "Review the verified head of PR #111.", pr=f"{WEB}/pull/111")
        result, _ = self.run_watch(report(own, PEER), report(own, other), awaiting=[102])
        self.assertEqual((result["result"], [r["issue"] for r in result["rows"]]), ("actionable", [103]))
        self.assertEqual(result["rows"][0]["before"], "active")
        repair = row(102, "fix_pr", "Repair the conflict or failed Repository checks on PR #110.", pr=f"{WEB}/pull/110")
        self.clock = Clock()
        result, _ = self.run_watch(report(own, PEER), report(repair, PEER), awaiting=[102])
        self.assertEqual(result["result"], "actionable")
        self.assertEqual((result["rows"][0]["issue"], result["rows"][0]["before"]), (102, "review_pr"))

    def test_verified_completion_has_its_own_result_and_points_to_the_iteration_pointer(self):
        code, text, _ = self.cli(report(CI, PEER), report(DONE, complete=True))
        self.assertEqual(code, RESULTS["complete"])
        self.assertIn("complete · control/iterations/0026 on main", text)
        self.assertIn(f"Milestone #8 is verified complete {WEB}/milestone/8", text)
        self.assertIn("control/project-plans/agent-workflow.current", text)

    def test_cli_prints_the_actionable_issue_its_transition_and_links(self):
        repair = row(102, "fix_pr", "Repair the conflict or failed Repository checks on PR #110, then recheck its new head.",
                     pr=f"{WEB}/pull/110", check_run=f"{WEB}/actions/runs/8")
        code, text, _ = self.cli(report(CI), report(repair))
        self.assertEqual(code, 0)
        self.assertIn(f"#102 wait_ci → fix_pr · {repair['action']} {WEB}/issues/102 · {WEB}/pull/110 · {WEB}/actions/runs/8", text)
        code, text, _ = self.cli(report(READY), argv=["--json"])
        data = json.loads(text)
        self.assertEqual((code, data["result"], data["rows"][0]["url"], data["iteration"]),
                         (0, "actionable", f"{WEB}/issues/104", "control/iterations/0026"))

    # A2 · bounded waits, interruption, read failures, external blockers and reopened work.
    def test_maximum_wait_times_out_with_the_events_that_resume_work(self):
        code, text, read = self.cli(report(CI, PEER, WAITING), argv=["--max-wait", "100"])
        self.assertEqual((code, read.calls), (RESULTS["timeout"], 4))
        self.assertEqual(self.clock.sleeps, [30.0, 60.0, 10.0])  # The last wait stops at the limit.
        self.assertEqual(self.clock.now, 1100.0)
        self.assertIn("timeout · control/iterations/0026", text)
        self.assertIn(f"#102 wait_ci · {CI['action']} {WEB}/issues/102 · {WEB}/pull/110 · {WEB}/actions/runs/7", text)
        self.assertIn(f"  waits for #103 active · {PEER['action']} {WEB}/issues/103", text)
        code, _, read = self.cli(report(CI), argv=["--max-wait", "0"])
        self.assertEqual((code, read.calls), (RESULTS["timeout"], 1))

    def test_backoff_doubles_to_its_ceiling_and_restarts_when_the_board_moves(self):
        moved = dict(CI, check_run=f"{WEB}/actions/runs/9")
        steps = [report(CI)] * 5 + [report(moved), report(moved), report(READY)]
        result, _ = self.run_watch(*steps, interval=10, max_interval=40)
        self.assertEqual(result["result"], "actionable")
        self.assertEqual(self.clock.sleeps, [10, 20, 40, 40, 40, 10, 20])

    def test_interruption_returns_the_last_board_state(self):
        def interrupted(seconds):
            raise KeyboardInterrupt
        out = io.StringIO()
        code = main(["control/iterations/0026", "--session", "worker-1"], reader=Script(report(CI, WAITING)),
                    clock=self.clock, sleep=interrupted, out=out)
        self.assertEqual(code, RESULTS["interrupted"])
        self.assertIn("interrupted · control/iterations/0026", out.getvalue())
        self.assertIn("#102 wait_ci", out.getvalue())
        result = watch(Script(KeyboardInterrupt()), clock=self.clock, sleep=self.clock.sleep)
        self.assertEqual((result["result"], result["rows"]), ("interrupted", []))

    def test_temporary_read_failures_recover_and_persistent_failures_are_unavailable(self):
        result, read = self.run_watch(report(CI), ReadError("HTTP 502"), ReadError("HTTP 502"), report(READY))
        self.assertEqual((result["result"], read.calls), ("actionable", 4))
        self.clock = Clock()
        flaky = report(row(102, "external", "Restore the authoritative GitHub read for Issue #102 and rescan.", error="HTTP 500"))
        result, read = self.run_watch(report(CI), ReadError("HTTP 502"), flaky, ReadError("timeout"), max_failures=3)
        self.assertEqual((result["result"], result["exit"], read.calls, result["failures"]), ("unavailable", 3, 4, 3))
        self.assertEqual(result["error"], "timeout")
        self.clock = Clock()
        result, read = self.run_watch(ReadError("gh: HTTP 401"), max_wait=45)
        self.assertEqual((result["result"], result["error"], read.calls), ("unavailable", "gh: HTTP 401", 3))

    def test_a_genuine_external_blocker_names_the_party_that_must_act(self):
        dispatch = row(102, "await_dispatch", "Obtain the execution dispatch from the coordinator.")
        upstream = row(105, "blocked", "Wait for verified completion of the listed prerequisite Issues, then rescan.",
                       blockers=[{"issue": 9, "url": "https://github.com/example/upstream/issues/9", "state": "open",
                                  "external": True}])
        code, text, read = self.cli(report(dispatch, upstream, DONE))
        self.assertEqual((code, read.calls, self.clock.sleeps), (RESULTS["blocked"], 1, []))
        self.assertIn("#102 await_dispatch · Obtain the execution dispatch from the coordinator.", text)
        self.assertIn("  waits for external Issue https://github.com/example/upstream/issues/9 (open)", text)
        self.assertNotIn("#104", text)

    def test_a_reopened_task_wakes_with_the_event_that_resumes_it(self):
        reopened = row(104, "reconcile", "Verify the merged return, file its Complete output on main and reconcile Issue closure.",
                       pr=f"{WEB}/pull/112")
        code, text, _ = self.cli(report(DONE, CI), report(DONE, CI), report(reopened, CI))
        self.assertEqual(code, 0)
        self.assertIn(f"#104 complete → reconcile · {reopened['action']} {WEB}/issues/104 · {WEB}/pull/112", text)

    def test_results_have_distinct_documented_exit_codes(self):
        self.assertEqual(len(set(RESULTS.values())), len(RESULTS))
        self.assertNotIn(2, RESULTS.values())  # argparse reserves 2 for usage errors.
        for name, code in RESULTS.items():
            self.assertRegex(TOOL["__doc__"], rf"(?m)^\s+{name}\s+{code}\s")
        with self.assertRaises(SystemExit) as stopped, patch("sys.stderr", io.StringIO()):
            main(["control/iterations/0026", "--interval", "0"], reader=Script(report(CI)), clock=self.clock,
                 sleep=self.clock.sleep, out=io.StringIO())
        self.assertEqual(stopped.exception.code, 2)

    # A3 · the default path reads the board without claiming and keeps one session ID.
    def test_default_reader_never_claims_and_keeps_one_session_on_every_poll(self):
        commands = []
        answers = iter([report(CI), report(CI), report(READY)])

        def run(command, **options):
            commands.append(command)
            return SimpleNamespace(returncode=0, stdout=json.dumps(next(answers)), stderr="")

        read = TOOL["board_reader"]("control/iterations/0026", "worker-1", run=run)
        result = watch(read, clock=self.clock, sleep=self.clock.sleep)
        self.assertEqual((result["result"], len(commands)), ("actionable", 3))
        for command in commands:
            self.assertEqual(command[1:], [str(SCRIPT.with_name("board-next.py")), "control/iterations/0026",
                                           "--json", "--session", "worker-1"])
            self.assertNotIn("--claim", command)

    def test_reader_turns_failed_or_malformed_reports_into_read_errors(self):
        for done, message in ((SimpleNamespace(returncode=1, stdout="", stderr="Could not verify this board: HTTP 502"), "HTTP 502"),
                              (SimpleNamespace(returncode=0, stdout="not json", stderr=""), "valid JSON"),
                              (SimpleNamespace(returncode=0, stdout='{"state": "waiting"}', stderr=""), "task list")):
            with self.subTest(message=message):
                read = TOOL["board_reader"]("control/iterations/0026", run=lambda command, **o: done)
                self.assertNotIn("--session", read.command)
                with self.assertRaisesRegex(ReadError, re.escape(message)):
                    read()

    def test_session_ids_follow_the_board_worker_format(self):
        with self.assertRaises(SystemExit), patch("sys.stderr", io.StringIO()):
            main(["control/iterations/0026", "--session", "../other"], reader=Script(report(CI)),
                 clock=self.clock, sleep=self.clock.sleep, out=io.StringIO())


if __name__ == "__main__":
    unittest.main()
