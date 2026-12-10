"""One offline tooling board rehearsed across a paused worker, a Project outage and a later session.

The scenario drives the merged branch handoff (board-next.py), Project synchronizer (board-project.py)
and watcher (board-watch.py) against one synthetic repository and Project. EVENTS is the observed
sequence that the slot 04 output records.
"""

import io
import json
from pathlib import Path
import re
from runpy import run_path
import subprocess
import sys
import unittest


ROOT = Path(__file__).resolve().parents[2]
FIXTURES = run_path(str(ROOT / "tests/tooling/test_board_project.py"))
ProjectGitHub, FakeProject, MAIN = FIXTURES["ProjectGitHub"], FIXTURES["FakeProject"], FIXTURES["MAIN"]
NEXT = FIXTURES["NEXT_TESTS"]["TOOL"]  # The board-next instance whose errors the synthetic repository raises.
SYNC = FIXTURES["SYNC"]
WATCH = run_path(str(ROOT / "tools/repository/board-watch.py"))
Board, Error, WEB = NEXT["Board"], NEXT["TrackingError"], NEXT["WEB"]
TARGET = NEXT["TRACK"]["Target"].parse("0026")
ITERATION = "control/iterations/0026"
GUIDE = ROOT / "docs/tooling-board-operations.md"
A, B, C, D, LATER = "worker-a", "worker-b", "worker-c", "worker-d", "later"

EVENTS = (
    "worker-a claims #201 on work/0026-01-task",
    "worker-a opens PR #301 at H1 · checks pending",
    "worker-b claims #202 while the #301 checks are pending",
    "worker-a waits 100 s (sleeps 30, 30, 40) while worker-b pushes to #202 · timeout, exit 5",
    "worker-b cannot transfer #201",
    "worker-a hands #201 to worker-c at H1 · a concurrent transfer to worker-d from H1 fails",
    "checks restart on handoff head H2 · worker-c owns #201 and PR #301 · worker-a's claim retry selects nothing",
    "Project access denied · 3 cards report an error · no Project or repository writes",
    "Project write fails on #201 · #202 moves to In Progress · #203 stays Todo",
    "Project restored · the resync moves only #201 · a repeat sync changes nothing",
    "PR #302 merges with its Complete output and #202 closes completed while the #301 checks are pending",
    "later starts and waits 90 s (sleeps 30, 60) · #301 passes on H2 · later wakes to review, exit 0 · "
    "worker-c, waiting on its own review, does not wake, exit 5",
    "later reviews #301 at H2 · worker-c waits 90 s · #301 merges while output 01 is Pending · "
    "worker-c wakes to reconcile, exit 0",
    "worker-c files the Complete output for H2 · #201 stays reconcile and In Progress while its Issue is open",
    "#201 closes completed with verified receipts · #203 becomes ready",
    "later claims #203 · the sync moves #201 and #202 to Done and #203 to In Progress",
    "#203 merges and closes · later's watcher reports the verified milestone, exit 4 · every card is Done",
)


class Timeline:
    """A monotonic clock whose sleeps deliver the next scripted board event."""

    def __init__(self, *events):
        self.now, self.sleeps, self.events = 0.0, [], list(events)

    def clock(self):
        return self.now

    def sleep(self, seconds):
        self.sleeps.append(seconds)
        self.now += seconds
        if self.events:
            self.events.pop(0)()


class ToolingSessionHandoffTests(unittest.TestCase):
    def setUp(self):
        self.gh = ProjectGitHub(numbers=(201, 202, 203))
        self.gh.deps[203] = [201, 202]
        self.project = FakeProject({f"I_node_{n}": "Todo" for n in (201, 202, 203)})
        self.branch = {t["issue"]: t["branch"] for t in self.gh.tasks}
        self.events, self.reads = [], []

    def log(self, text):
        self.events.append(text)

    def rows(self, session=None):
        return {row["issue"]: row for row in Board(TARGET, self.gh).next(session)["tasks"]}

    def states(self, session=None):
        return {number: row["state"] for number, row in self.rows(session).items()}

    def claim(self, session):
        return Board(TARGET, self.gh).next(session, claim=True)

    def push(self, issue, head, *labels):
        for label in labels:
            sha = label * 20
            self.gh.add_commit(sha, head, f"Work {label}", tree=label[::-1] * 20)
            head = sha
        self.gh.refs[self.branch[issue]] = head
        return head

    def checks(self, head, run, *holds):
        self.gh.checks_by_head[head] = {"run_id": run, "run_url": f"{WEB}/actions/runs/{run}",
                                        "holds": [{"code": code, "detail": "Repository checks"} for code in holds]}

    def snapshot(self):
        return (dict(self.gh.refs), json.dumps(self.gh.pulls, sort_keys=True),
                json.dumps(self.gh.issues, sort_keys=True), len(self.gh.writes))

    def sync(self, **options):
        options.setdefault("project", None if "project_factory" in options else self.project)
        options.setdefault("apply", True)
        return SYNC["reconcile_project"](ITERATION, github=self.gh, **options)

    def run_board_next(self, command, **_options):
        """Answer the watcher's own board-next command from the synthetic repository."""
        self.assertNotIn("--claim", command)
        self.reads.append(command)
        session = command[command.index("--session") + 1] if "--session" in command else None
        return subprocess.CompletedProcess(command, 0, json.dumps(Board(TARGET, self.gh).next(session)), "")

    def watch(self, session, timeline, *flags):
        reader = WATCH["board_reader"](ITERATION, session, run=self.run_board_next)
        self.assertEqual(reader.command, [sys.executable, str(WATCH["BOARD_NEXT"]), ITERATION, "--json", "--session", session])
        writes, out = len(self.gh.writes), io.StringIO()
        code = WATCH["main"]([ITERATION, "--session", session, *flags], reader=reader,
                             clock=timeline.clock, sleep=timeline.sleep, out=out)
        self.assertEqual(len(self.gh.writes), writes, "The watcher and the scripted events make no API writes.")
        return code, out.getvalue()

    def test_paused_worker_project_outage_and_later_session_share_one_board(self):
        gh, project = self.gh, self.project
        original = {key: gh.issues[201][key] for key in ("number", "title", "body", "node_id", "milestone")}

        # A1 · A worker claims, opens a PR and waits for its checks while another session starts work.
        claimed = self.claim(A)["selection"]
        self.assertEqual((claimed["issue"], claimed["state"], claimed["owner"]), (201, "resume", A))
        self.log(f"{A} claims #201 on {claimed['branch']}")
        h1 = self.push(201, claimed["head"], "c1", "c2")
        pr = gh.work_pr(201, head=h1)
        self.checks(h1, 501, "checks-pending")
        self.assertEqual(self.states(A), {201: "wait_ci", 202: "ready", 203: "blocked"})
        self.log(f"{A} opens PR #{pr['number']} at H1 · checks pending")

        other = self.claim(B)["selection"]
        self.assertEqual((other["issue"], other["owner"], self.states(B)[201]), (202, B, "wait_ci"))
        self.log(f"{B} claims #202 while the #301 checks are pending")

        timeline = Timeline(lambda: self.push(202, other["head"], "d1"))
        code, text = self.watch(A, timeline, "--max-wait", "100")
        self.assertEqual((code, timeline.sleeps), (5, [30, 30, 40]))
        for line in ("#201 wait_ci", "#202 active", "#203 blocked", "  waits for #201 wait_ci", f"{WEB}/actions/runs/501"):
            self.assertIn(line, text)
        self.log(f"{A} waits {timeline.now:.0f} s (sleeps {', '.join(f'{s:.0f}' for s in timeline.sleeps)}) "
                 f"while {B} pushes to #202 · timeout, exit {code}")

        # The paused owner's saved ID transfers the branch at a known head. Only one transfer wins.
        with self.assertRaisesRegex(Error, "does not own"):
            Board(TARGET, gh).handoff(201, B, D, h1)
        self.log(f"{B} cannot transfer #201")
        rival = []
        gh.before_update = lambda: rival.append(Board(TARGET, gh).handoff(201, A, C, h1)["handoff"])
        with self.assertRaisesRegex(Error, "fast-forward"):
            Board(TARGET, gh).handoff(201, A, D, h1)
        h2 = gh.refs[self.branch[201]]
        receipt = rival[0]
        self.assertEqual((receipt["from"], receipt["owner"], receipt["previous_head"], receipt["head"], receipt["pr_number"]),
                         (A, C, h1, h2, 301))
        self.assertTrue({claimed["head"], "c1" * 20, h1} <= set(gh.descend(h2)))
        self.assertEqual(gh.git[h2]["commit"]["tree"], gh.git[h1]["commit"]["tree"])
        self.assertEqual((gh.pulls[301]["head"]["ref"], gh.pulls[301]["head"]["sha"], gh.pulls[301]["state"]),
                         (self.branch[201], h2, "open"))
        self.assertEqual({key: gh.issues[201][key] for key in original}, original)
        self.log(f"{A} hands #201 to {C} at H1 · a concurrent transfer to {D} from H1 fails")

        self.checks(h2, 502, "checks-pending")
        writes = len(gh.writes)
        self.assertNotIn("selection", self.claim(A))
        self.assertEqual(len(gh.writes), writes)
        row = self.rows(C)[201]
        self.assertEqual((row["state"], row["owner"], row["head"], row["pr"]), ("wait_ci", C, h2, f"{WEB}/pull/301"))
        self.log(f"checks restart on handoff head H2 · {C} owns #201 and PR #301 · {A}'s claim retry selects nothing")

        # A Project outage never touches the repository, and a later resync is idempotent.
        before = self.snapshot()

        def deny(_config):
            raise RuntimeError("GitHub Projects returned HTTP 403. Check Project access and retry.")

        denied = self.sync(project_factory=deny)
        self.assertEqual(({r["action"] for r in denied["tasks"]}, len(denied["tasks"])), ({"error"}, 3))
        self.assertEqual((project.mutations, self.snapshot()), ([], before))
        self.log(f"Project access denied · {len(denied['tasks'])} cards report an error · no Project or repository writes")

        project.fail_write.add(201)
        failed = {r["issue"]: r for r in self.sync()["tasks"]}
        self.assertEqual({n: (r["board_state"], r["action"]) for n, r in failed.items()},
                         {201: ("wait_ci", "error"), 202: ("active", "updated"), 203: ("blocked", "in_sync")})
        self.assertIn("Interrupted Project write on #201", failed[201]["error"])
        self.assertEqual(self.snapshot(), before)
        self.log("Project write fails on #201 · #202 moves to In Progress · #203 stays Todo")

        project.fail_write.clear()
        resync, repeat = self.sync(), self.sync()
        self.assertEqual((resync["counts"]["updated"], repeat["counts"]["updated"], repeat["counts"]["in_sync"]), (1, 0, 3))
        self.assertEqual(project.mutations, [(202, "Todo", "In Progress"), (201, "Todo", "In Progress")])
        self.assertEqual(self.snapshot(), before)
        self.log("Project restored · the resync moves only #201 · a repeat sync changes nothing")

        # A2 · Unrelated work finishes while CI is pending. A later session waits, then wakes for its next action.
        gh.complete_task(202)
        self.assertEqual(self.states(), {201: "wait_ci", 202: "complete", 203: "blocked"})
        self.log("PR #302 merges with its Complete output and #202 closes completed while the #301 checks are pending")

        self.assertEqual(self.states(LATER), {201: "wait_ci", 202: "complete", 203: "blocked"})
        timeline = Timeline(lambda: None, lambda: self.checks(h2, 502))
        code, text = self.watch(LATER, timeline)
        self.assertEqual((code, timeline.sleeps), (0, [30, 60]))
        self.assertIn("#201 wait_ci → review_pr", text)
        self.assertIn(f"{WEB}/pull/301", text)
        author, author_text = self.watch(C, Timeline(), "--awaiting-review", "201", "--max-wait", "0")
        self.assertEqual(author, 5)
        self.assertIn("#201 review_pr", author_text)
        self.log(f"{LATER} starts and waits {timeline.now:.0f} s (sleeps {', '.join(f'{s:.0f}' for s in timeline.sleeps)}) "
                 f"· #301 passes on H2 · {LATER} wakes to review, exit {code} · "
                 f"{C}, waiting on its own review, does not wake, exit {author}")

        def merge():
            gh.pulls[301].update(state="closed", merged_at="2026-12-04T00:00:00Z", merge_commit_sha=MAIN)

        timeline = Timeline(lambda: None, merge)
        code, text = self.watch(C, timeline, "--awaiting-review", "201")
        self.assertEqual((code, timeline.sleeps), (0, [30, 60]))
        self.assertIn("#201 review_pr → reconcile", text)
        self.assertEqual(self.states(), {201: "reconcile", 202: "complete", 203: "blocked"})
        self.log(f"{LATER} reviews #301 at H2 · {C} waits {timeline.now:.0f} s · #301 merges while output 01 is Pending · "
                 f"{C} wakes to reconcile, exit {code}")

        # Closure needs the merged PR, the verified output filed on main and the completed Issue together.
        output = (MAIN, TARGET.path("outputs", "01.md"))
        filed = (f"**Status:** Complete.\n**Delivery.** [Work PR #301]({WEB}/pull/301) · [Tested source]({WEB}/commit/{h2}).\n\n"
                 "| Check | Result | Receipt |\n| --- | --- | --- |\n"
                 f"| A1 | Verified · Rehearsed | [Run]({WEB}/actions/runs/502) |\n")
        gh.files[output] = filed
        self.assertEqual(self.states(), {201: "reconcile", 202: "complete", 203: "blocked"})
        held = {r["issue"]: r for r in self.sync(apply=False)["tasks"]}[201]
        self.assertEqual((held["board_state"], held["expected_status"], held["action"]), ("reconcile", "In Progress", "in_sync"))
        self.log(f"{C} files the Complete output for H2 · #201 stays reconcile and In Progress while its Issue is open")

        gh.issues[201].update(state="closed", state_reason="completed")
        gh.files[output] = filed.replace("Verified ·", "Pending ·")
        self.assertEqual(self.states(), {201: "reconcile", 202: "complete", 203: "blocked"})
        gh.files[output] = filed
        self.assertEqual(self.states(), {201: "complete", 202: "complete", 203: "ready"})
        self.log("#201 closes completed with verified receipts · #203 becomes ready")

        third = self.claim(LATER)["selection"]
        self.assertEqual((third["issue"], third["state"], third["owner"]), (203, "resume", LATER))
        self.assertEqual(self.sync()["counts"]["updated"], 3)
        self.assertEqual(project.mutations[2:], [(201, "In Progress", "Done"), (202, "In Progress", "Done"),
                                                 (203, "Todo", "In Progress")])
        self.log(f"{LATER} claims #203 · the sync moves #201 and #202 to Done and #203 to In Progress")

        gh.complete_task(203)
        code, text = self.watch(LATER, Timeline())
        self.assertEqual(code, 4)
        self.assertIn("Milestone #8 is verified complete", text)
        final, repeat = self.sync(), self.sync()
        self.assertEqual((final["complete"], final["counts"]["updated"], repeat["counts"]["updated"]), (True, 1, 0))
        self.assertEqual(set(project.statuses.values()), {"Done"})
        self.log(f"#203 merges and closes · {LATER}'s watcher reports the verified milestone, exit {code} · every card is Done")

        # The original Issue, branch and PR carried the work from claim to closure.
        self.assertEqual((gh.pulls[301]["number"], gh.pulls[301]["head"]["sha"], gh.refs[self.branch[201]]), (301, h2, h2))
        self.assertEqual({key: gh.issues[201][key] for key in original}, original)
        self.assertTrue(self.reads)
        self.assertEqual(self.events, list(EVENTS))

    def test_operator_guide_uses_existing_flags_and_watch_results(self):
        text = GUIDE.read_text(encoding="utf-8")
        commands = re.findall(r"python3 tools/repository/(board-(?:next|project|watch))\.py([^\n]*)", text)
        self.assertEqual({name for name, _ in commands}, {"board-next", "board-project", "board-watch"})
        for name, arguments in commands:
            source = (ROOT / f"tools/repository/{name}.py").read_text(encoding="utf-8")
            for flag in re.findall(r"(?<![\w-])--[a-z][a-z-]*", arguments.split(" #")[0]):
                with self.subTest(tool=name, flag=flag):
                    self.assertIn(f'"{flag}"', source)
        for result, code in WATCH["RESULTS"].items():
            with self.subTest(result=result):
                self.assertRegex(text, rf"\| `{result}` \| {code} \|")
        self.assertIn("test_tooling_session_handoffs.py", text)


if __name__ == "__main__":
    unittest.main()
