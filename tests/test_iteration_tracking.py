"""Offline tests for the GitHub iteration tracking command."""

import base64
from contextlib import redirect_stderr
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import unittest
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("gui3_iteration_tracking",
                                              ROOT / "tools/repository/iteration-tracking.py")
tracking = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(tracking)

REPO = "example/repository"
WEB = f"https://github.com/{REPO}"
PLANNING_SHA = "b9fd613a9d0102972db259936d36ddd6f24179c2"
MERGE_SHA = "6e10bce5cdd6458fd58e7477a9f426ec51546f6e"
GIT_ENV = {**os.environ, "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_NOSYSTEM": "1",
           "GIT_AUTHOR_NAME": "Fixture", "GIT_AUTHOR_EMAIL": "fixture@example.invalid",
           "GIT_COMMITTER_NAME": "Fixture", "GIT_COMMITTER_EMAIL": "fixture@example.invalid"}


def file_records(root, directory, title, slots=("01", "02", "03", "04"), statuses=None):
    """File a plan with linked prompts and outputs as the record check expects."""
    folder = Path(root) / directory
    (folder / "prompts").mkdir(parents=True)
    (folder / "outputs").mkdir(parents=True)
    links = []
    for slot in slots:
        (folder / "prompts" / f"{slot}.md").write_text(f"# Slot {slot} · Track {slot}\n\nDo the work.\n",
                                                       encoding="utf-8")
        status = (statuses or {}).get(slot, "Pending")
        (folder / "outputs" / f"{slot}.md").write_text(f"# Output\n\n**Status:** {status}.\n", encoding="utf-8")
        links.append(f"| {slot} | [Prompt](prompts/{slot}.md) · [Output](outputs/{slot}.md) |")
    (folder / "plan.md").write_text(f"# {title}\n\n" + "\n".join(links) + "\n", encoding="utf-8")


def bold_issue(number, key, state="open", milestone=None, marker=True):
    iteration, *rest = key.split("/")
    slot = rest[-1]
    followup = rest[0] if len(rest) == 2 else "root"
    lines = [f"<!-- gui3-slot: iteration={iteration} followup={followup} slot={slot} -->"] if marker else []
    lines += [f"- **Assignment key:** `{key}`", "- **Owner:** Agent " + slot]
    return {"number": number, "title": f"[{key}]", "state": state, "body": "\n".join(lines),
            "milestone": milestone, "html_url": f"{WEB}/issues/{number}"}


def form_issue(number, key, state="open", milestone=None):
    body = (f"### Assignment key\n\n{key}\n\n### Slot owner\n\nSlot {key[-2:]} · Track\n\n"
            "### Planning PR and immutable main records\n\n#22\n\n### Dependency handoffs\n\n_No response_\n")
    return {"number": number, "title": f"[{key}] form", "state": state, "body": body,
            "milestone": milestone, "html_url": f"{WEB}/issues/{number}"}


def milestone(number, directory, title, state="open"):
    return {"number": number, "title": title, "state": state,
            "description": f"gui3-iteration: {directory}\n\nPublished plan.",
            "html_url": f"{WEB}/milestone/{number}"}


class FailingClient(tracking.FixtureClient):
    """Stops after a fixed number of Issue creations, like an interrupted setup."""

    def __init__(self, data, fail_after):
        super().__init__(data, repo=REPO)
        self.fail_after = fail_after

    def create_issue(self, *args):
        if sum(kind == "issue" for kind, _ in self.writes) >= self.fail_after:
            raise tracking.TrackingError("HTTP 502 while creating an Issue")
        return super().create_issue(*args)


class TrackingTests(unittest.TestCase):
    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.records = tracking.DirectoryRecords(self.tmp.name)
        file_records(self.tmp.name, "control/iterations/0022", "Iteration 0022 · Repository tooling and Control")

    def run_track(self, client, target="0022", apply=False):
        return tracking.track(tracking.Target.parse(target), client, self.records, main_ref="main",
                              planning_sha=PLANNING_SHA, apply=apply)

    def numbers(self, report):
        return {s["key"]: s["issue"]["number"] if s["issue"] else None for s in report["slots"]}

    def test_empty_fixture_previews_then_creates_one_milestone_and_four_issues(self):
        client = tracking.FixtureClient({"repo": REPO})
        preview = self.run_track(client)
        self.assertEqual(client.writes, [])
        self.assertEqual(preview["milestone_action"], "create")
        self.assertEqual(preview["milestone_title"], "Iteration 0022 · Repository tooling and Control")
        self.assertEqual([s["action"] for s in preview["slots"]], ["create"] * 4)
        self.assertTrue(preview["pending_changes"])

        applied = self.run_track(client, apply=True)
        self.assertEqual(applied["created"], {"milestones": 1, "issues": 4})
        self.assertEqual(applied["milestone"]["number"], 1)
        self.assertFalse(applied["pending_changes"])
        created = client.issues()
        self.assertEqual([tracking.issue_keys(i["body"]) for i in created],
                         [["0022/01"], ["0022/02"], ["0022/03"], ["0022/04"]])
        self.assertTrue(all(i["milestone"]["number"] == 1 and i["labels"] == [{"name": "agent-task"}]
                            for i in created))
        self.assertEqual(created[1]["title"], "[0022 · Slot 02] Track 02")
        self.assertIn(f"/blob/{PLANNING_SHA}/control/iterations/0022/prompts/02.md", created[1]["body"])
        self.assertIn("gui3-iteration: control/iterations/0022", client.milestones()[0]["description"])

    def test_second_identical_run_reuses_every_record(self):
        client = tracking.FixtureClient({"repo": REPO})
        first = self.run_track(client, apply=True)
        writes = list(client.writes)
        for apply in (True, False):
            with self.subTest(apply=apply):
                again = self.run_track(client, apply=apply)
                self.assertEqual(self.numbers(again), self.numbers(first))
                self.assertEqual(again["milestone"]["number"], first["milestone"]["number"])
                self.assertEqual(again["created"], {"milestones": 0, "issues": 0})
                self.assertEqual([s["action"] for s in again["slots"]], ["reuse"] * 4)
                self.assertFalse(again["pending_changes"])
                self.assertEqual(client.writes, writes)

    def test_retry_after_partial_creation_picks_up_the_same_records(self):
        client = FailingClient({"repo": REPO}, fail_after=2)
        with self.assertRaises(tracking.TrackingError):
            self.run_track(client, apply=True)
        self.assertEqual(client.writes, [("milestone", 1), ("issue", 1), ("issue", 2)])

        partial = self.run_track(client)
        self.assertEqual(partial["milestone_action"], "reuse")
        self.assertEqual([s["action"] for s in partial["slots"]], ["reuse", "reuse", "create", "create"])

        client.fail_after = 99
        retried = self.run_track(client, apply=True)
        self.assertEqual(retried["created"], {"milestones": 0, "issues": 2})
        self.assertEqual(self.numbers(retried), {"0022/01": 1, "0022/02": 2, "0022/03": 3, "0022/04": 4})
        self.assertEqual(len(client.milestones()), 1)

    def test_partial_manual_setup_attaches_the_milestone_once(self):
        data = {"repo": REPO, "milestones": [milestone(2, "control/iterations/0022", "Iteration 0022")],
                "issues": [form_issue(24, "0022/02"), bold_issue(23, "0022/01", milestone={"number": 2})]}
        client = tracking.FixtureClient(data)
        preview = self.run_track(client)
        self.assertEqual([s["action"] for s in preview["slots"]], ["reuse", "attach-milestone", "create", "create"])
        applied = self.run_track(client, apply=True)
        self.assertEqual(applied["updated"], {"issues": 1})
        self.assertEqual(applied["created"], {"milestones": 0, "issues": 2})
        self.assertEqual(self.numbers(applied), {"0022/01": 23, "0022/02": 24, "0022/03": 25, "0022/04": 26})
        self.assertFalse(self.run_track(client)["pending_changes"])

    def test_duplicate_key_reports_every_url_and_blocks_apply(self):
        data = {"repo": REPO, "milestones": [milestone(2, "control/iterations/0022", "Iteration 0022")],
                "issues": [bold_issue(24, "0022/02", milestone={"number": 2}),
                           form_issue(31, "0022/02", state="closed", milestone={"number": 2})]}
        client = tracking.FixtureClient(data)
        report = self.run_track(client, apply=True)
        duplicate = [c for c in report["conflicts"] if c["kind"] == "duplicate-key"]
        self.assertEqual(duplicate[0]["key"], "0022/02")
        self.assertEqual(duplicate[0]["urls"], [f"{WEB}/issues/24", f"{WEB}/issues/31"])
        self.assertEqual(report["slots"][1]["action"], "duplicate")
        self.assertIn("refused", report)
        self.assertEqual(client.writes, [])
        self.assertEqual(report["created"], {"milestones": 0, "issues": 0})

    def test_conflicting_records_are_named(self):
        cases = {
            "conflicting-keys": {"issues": [{**bold_issue(40, "0022/01"),
                                             "body": "- **Assignment key:** `0022/01`\n"
                                                     "<!-- gui3-slot: iteration=0022 followup=root slot=03 -->"}]},
            "unmarked-milestone": {"milestones": [{"number": 7, "title": "Iteration 0022 · Repository tooling and Control",
                                                   "description": "", "html_url": f"{WEB}/milestone/7"}]},
            "milestone-mismatch": {"milestones": [milestone(2, "control/iterations/0022", "Iteration 0022")],
                                   "issues": [bold_issue(23, "0022/01", milestone={"number": 5})]},
            "duplicate-milestone": {"milestones": [milestone(2, "control/iterations/0022", "A"),
                                                   milestone(3, "control/iterations/0022", "B")]},
        }
        for kind, data in cases.items():
            with self.subTest(kind=kind):
                client = tracking.FixtureClient({"repo": REPO, **data})
                report = self.run_track(client, apply=True)
                self.assertIn(kind, [c["kind"] for c in report["conflicts"]])
                self.assertTrue(all(c["urls"] and all(u.startswith(WEB) for u in c["urls"])
                                    for c in report["conflicts"]))
                self.assertEqual(client.writes, [])

    def test_closed_issue_and_milestone_are_reused_with_links_and_outputs(self):
        file_records(self.tmp.name, "control/iterations/0021/repository-operations",
                     "Iteration 0021 · Repository operations", statuses={"01": "Complete"})
        closed = {"number": 1, "state": "closed"}
        data = {"repo": REPO,
                "milestones": [{**milestone(1, "control/iterations/0021/repository-operations", "Iteration 0021",
                                            state="closed"),
                                "description": "Follow-up (gui3-iteration: control/iterations/0021/repository-operations;"
                                               " planning PR #12)."}],
                "issues": [form_issue(13, "0021/repository-operations/01", state="closed", milestone=closed)]
                + [bold_issue(13 + i, f"0021/repository-operations/0{1 + i}", state="closed", milestone=closed)
                   for i in (1, 2, 3)],
                "linked_prs": {"13": {"closing": [{"number": 19, "url": f"{WEB}/pull/19", "state": "MERGED",
                                                   "merged": True, "mergeCommit": {"oid": MERGE_SHA}}],
                                      "referencing": [{"number": 12, "state": "MERGED"},
                                                      {"number": 19, "state": "MERGED"},
                                                      {"number": 20, "state": "OPEN"}]}}}
        client = tracking.FixtureClient(data)
        report = tracking.track(tracking.Target.parse("control/iterations/0021/repository-operations/"), client,
                                self.records, main_ref="main", planning_sha=PLANNING_SHA, apply=True)
        self.assertEqual(client.writes, [])
        self.assertEqual(report["conflicts"], [])
        self.assertEqual(report["milestone"], {"number": 1, "title": "Iteration 0021", "state": "closed",
                                               "url": f"{WEB}/milestone/1"})
        first = report["slots"][0]
        self.assertEqual((first["action"], first["issue"]["number"], first["issue"]["state"]), ("reuse", 13, "closed"))
        self.assertEqual([(p["number"], p["relation"], p["merge_sha"]) for p in first["prs"]],
                         [(19, "closes", MERGE_SHA), (12, "refs", None), (20, "refs", None)])
        self.assertEqual(first["output"], {"path": "control/iterations/0021/repository-operations/outputs/01.md",
                                           "status": "Complete"})
        self.assertEqual(self.numbers(report), {f"0021/repository-operations/0{n}": 12 + n for n in range(1, 5)})

    def test_similarly_named_followup_and_root_records_are_not_reused(self):
        file_records(self.tmp.name, "control/iterations/0021/repository-operations", "Iteration 0021 · Repository operations")
        file_records(self.tmp.name, "control/iterations/0021", "Iteration 0021 · Retrieval")
        data = {"repo": REPO,
                "milestones": [milestone(4, "control/iterations/0021/repository-operations-review", "Review"),
                               milestone(1, "control/iterations/0021/repository-operations", "Repository operations")],
                "issues": [bold_issue(50, "0021/repository-operations-review/02", milestone={"number": 4}),
                           form_issue(51, "0021/repository/02"),
                           bold_issue(14, "0021/repository-operations/02", milestone={"number": 1}),
                           bold_issue(52, "0021/02", marker=False)]}
        client = tracking.FixtureClient(data)
        followup = self.run_track(client, target="0021/repository-operations")
        self.assertEqual(followup["milestone"]["number"], 1)
        self.assertEqual(self.numbers(followup), {"0021/repository-operations/01": None,
                                                  "0021/repository-operations/02": 14,
                                                  "0021/repository-operations/03": None,
                                                  "0021/repository-operations/04": None})
        root = self.run_track(client, target="0021")
        self.assertIsNone(root["milestone"])
        self.assertEqual(self.numbers(root), {"0021/01": None, "0021/02": 52, "0021/03": None, "0021/04": None})
        self.assertEqual(root["conflicts"], [])
        review = tracking.Target.parse("0021/repository-operations-review")
        self.assertTrue(tracking.milestone_matches(data["milestones"][0], review))
        self.assertFalse(tracking.milestone_matches(data["milestones"][0], tracking.Target.parse("0021/repository-operations")))

    def test_unplanned_slot_is_a_warning(self):
        client = tracking.FixtureClient({"repo": REPO, "issues": [bold_issue(60, "0022/05")]})
        report = self.run_track(client)
        self.assertEqual([w["kind"] for w in report["warnings"]], ["unplanned-slot"])
        self.assertEqual(report["conflicts"], [])


class ParsingTests(unittest.TestCase):
    def test_keys_from_bold_metadata_native_forms_and_markers(self):
        self.assertEqual(tracking.issue_keys("- **Assignment key:** `0021/repository-operations/02`"),
                         ["0021/repository-operations/02"])
        self.assertEqual(tracking.issue_keys("### Assignment key\r\n\r\n0022/02\r\n\r\n### Slot owner\r\n\r\nSlot 02"),
                         ["0022/02"])
        self.assertEqual(tracking.issue_keys("### Assignment key\n\n`0022/03`\n"), ["0022/03"])
        self.assertEqual(tracking.issue_keys("<!-- gui3-slot: iteration=0022 followup=root slot=04 -->"), ["0022/04"])
        fenced = ("- **Assignment key:** `0022/02`\n\n```markdown\n### Assignment key\n\n0099/01\n"
                  "- **Assignment key:** `0099/03`\n```\n")
        self.assertEqual(tracking.issue_keys(fenced), ["0022/02"])
        self.assertEqual(tracking.output_status("```markdown\n**Status:** Complete.\n```\n**Status:** Pending.\n"),
                         "Pending")
        self.assertEqual(tracking.issue_keys("### Assignment key\n\n_No response_\n"), [])
        self.assertEqual(tracking.issue_keys("Mentions `0022/02` in prose only."), [])
        self.assertEqual(tracking.issue_keys(None), [])

    def test_targets(self):
        self.assertEqual(tracking.Target.parse("control/iterations/0022").directory, "control/iterations/0022")
        self.assertEqual(tracking.Target.parse("0021/repository-operations").key("02"), "0021/repository-operations/02")
        for value in ("22", "control/iterations/0022/prompts", "0022/a/b"):
            with self.subTest(value=value), self.assertRaises(tracking.TrackingError):
                tracking.Target.parse(value)

    def test_planning_revision_is_the_first_merged_pr_that_added_the_plan(self):
        class Records(tracking.DirectoryRecords):
            def first_commit(self, ref, path):
                return "a" * 40 if path == "control/iterations/0022/plan.md" else None

        client = tracking.FixtureClient({"commit_pulls": {"a" * 40: [
            {"number": 29, "merged_at": "2026-12-03T08:00:00Z", "merge_commit_sha": "c" * 40, "base": {"ref": "main"}},
            {"number": 22, "merged_at": "2026-12-03T06:55:55Z", "merge_commit_sha": PLANNING_SHA,
             "base": {"ref": "main"}},
            {"number": 30, "merged_at": None, "merge_commit_sha": "d" * 40, "base": {"ref": "main"}}]},
            "pulls": {"22": {"number": 22, "merged_at": "2026-12-03T06:55:55Z", "merge_commit_sha": PLANNING_SHA}}})
        target = tracking.Target.parse("0022")
        self.assertEqual(tracking.resolve_planning(client, Records("."), target, "main"),
                         {"pr": 22, "sha": PLANNING_SHA})
        self.assertEqual(tracking.resolve_planning(client, Records("."), target, "main", planning_pr=22),
                         {"pr": 22, "sha": PLANNING_SHA})
        with self.assertRaisesRegex(tracking.TrackingError, "pass --planning-pr"):
            tracking.resolve_planning(client, Records("."), tracking.Target.parse("0023"), "main")


class GhClientTests(unittest.TestCase):
    def test_reads_every_page_of_open_and_closed_records(self):
        calls = []
        pages = {1: [{"number": n, "body": "", "state": "open"} for n in range(200, 100, -1)]
                 + [{"number": 99, "pull_request": {}}],
                 2: [{"number": 7, "state": "closed", "body": "- **Assignment key:** `0022/02`"}]}

        def runner(args, stdin=None):
            calls.append((args, stdin))
            path = args[-1]
            if path.startswith("repos/example/repository/issues"):
                page = int(path.rsplit("page=", 1)[1])
                return json.dumps(pages.get(page, []))
            if path.startswith("repos/example/repository/milestones"):
                return "[]"
            raise AssertionError(args)

        client = tracking.GhClient(REPO, runner=runner, per_page=101)
        issues = client.issues()
        self.assertEqual(len(issues), 101)
        self.assertEqual(issues[-1]["number"], 7)
        self.assertNotIn(99, [i["number"] for i in issues])
        self.assertTrue(all("state=all" in args[-1] for args, _ in calls))
        self.assertEqual([args[-1].rsplit("page=", 1)[1] for args, _ in calls], ["1", "2"])
        client.milestones()
        self.assertIn("milestones?state=all&per_page=101&page=1", calls[-1][0][-1])

    def test_writes_send_json_payloads(self):
        calls = []

        def runner(args, stdin=None):
            calls.append((args, json.loads(stdin) if stdin else None))
            return json.dumps({"number": 3, "title": "t", "html_url": "u", "state": "open", "milestone": {"number": 2}})

        client = tracking.GhClient(REPO, runner=runner)
        client.create_milestone("Iteration 0022", "gui3-iteration: control/iterations/0022")
        client.create_issue("[0022 · Slot 02] T", "body", 2, ["agent-task"])
        client.set_milestone(3, 2)
        self.assertEqual([c[0][:3] for c in calls], [["api", "--method", "POST"], ["api", "--method", "POST"],
                                                     ["api", "--method", "PATCH"]])
        self.assertEqual(calls[1][1], {"title": "[0022 · Slot 02] T", "body": "body", "milestone": 2,
                                       "labels": ["agent-task"]})
        self.assertEqual(calls[2][0][3], "repos/example/repository/issues/3")

    def test_linked_prs_split_closing_and_mentions(self):
        def runner(args, stdin=None):
            self.assertIn("closedByPullRequestsReferences", args[-1])
            pr = {"number": 27, "url": "u", "state": "MERGED", "merged": True, "headRefName": "work/0022-01",
                  "mergeCommit": {"oid": MERGE_SHA}}
            return json.dumps({"data": {"repository": {"i23": {
                "closedByPullRequestsReferences": {"nodes": [pr]},
                "timelineItems": {"nodes": [{"isCrossRepository": False, "source": {**pr, "number": 28}},
                                            {"isCrossRepository": True, "source": {**pr, "number": 5}},
                                            {"isCrossRepository": False, "source": {}}]}}}}})

        links = tracking.GhClient(REPO, runner=runner).linked_prs([23])
        self.assertEqual([p["number"] for p in links[23]["closing"]], [27])
        self.assertEqual(links[23]["closing"][0]["merge_sha"], MERGE_SHA)
        self.assertEqual([p["number"] for p in links[23]["referencing"]], [28])

    def test_shallow_fallback_commit_and_file_queries(self):
        encoded = base64.b64encode(b"# Iteration 0022\n").decode("ascii")

        def runner(args, stdin=None):
            path = args[-1]
            if "commits?sha=main&path=control%2Fiterations%2F0022%2Fplan.md" in path:
                return json.dumps([{"sha": "2" * 40}, {"sha": "1" * 40}])
            if path == f"repos/{REPO}/contents/control/iterations/0022/plan.md?ref={PLANNING_SHA}":
                return json.dumps({"encoding": "base64", "content": encoded})
            if "missing.md" in path:
                raise tracking.TrackingError("gh api failed: HTTP 404 Not Found")
            raise AssertionError(args)

        client = tracking.GhClient(REPO, runner=runner)
        self.assertEqual(client.first_commit("origin/main", "control/iterations/0022/plan.md"), "1" * 40)
        self.assertEqual(client.read_file(PLANNING_SHA, "control/iterations/0022/plan.md"), "# Iteration 0022\n")
        self.assertIsNone(client.read_file("origin/main", "missing.md"))


class GitRecordsTests(unittest.TestCase):
    def test_full_and_shallow_clones_resolve_pinned_plan_without_mistaking_shallow_root(self):
        def git(cwd, *args):
            return subprocess.run(["git", "-C", str(cwd), *args], check=True, capture_output=True, text=True,
                                  env=GIT_ENV).stdout.strip()

        with TemporaryDirectory() as tmp:
            origin = Path(tmp) / "origin"
            origin.mkdir()
            git(origin, "init", "-b", "main")
            (origin / "README.md").write_text("# Fixture\n", encoding="utf-8")
            git(origin, "add", "README.md")
            git(origin, "commit", "-m", "Initial commit")

            file_records(origin, "control/iterations/0022", "Iteration 0022 · Tooling", slots=("01", "02"))
            git(origin, "add", "control/iterations/0022")
            git(origin, "commit", "-m", "Plan iteration 0022")
            plan_sha = git(origin, "rev-parse", "HEAD")

            (origin / "control/iterations/0022/outputs/01.md").write_text("# Output\n\n**Status:** Complete.\n",
                                                                          encoding="utf-8")
            git(origin, "add", "control/iterations/0022/outputs/01.md")
            git(origin, "commit", "-m", "Complete slot 01")
            head_sha = git(origin, "rev-parse", "HEAD")

            full = tracking.GitRecords(origin)
            self.assertEqual(full.first_commit("HEAD", "control/iterations/0022/plan.md"), plan_sha)
            self.assertEqual(tracking.output_status(full.read(plan_sha, "control/iterations/0022/outputs/01.md")),
                             "Pending")
            self.assertEqual(tracking.output_status(full.read("HEAD", "control/iterations/0022/outputs/01.md")),
                             "Complete")

            shallow_dir = Path(tmp) / "shallow"
            git(tmp, "clone", "--depth=1", origin.as_uri(), str(shallow_dir))
            shallow = tracking.GitRecords(shallow_dir)
            self.assertEqual(shallow.resolve("HEAD"), head_sha)
            self.assertIsNone(shallow.first_commit("HEAD", "control/iterations/0022/plan.md"))

            data = {
                "repo": REPO,
                "path_commits": {"control/iterations/0022/plan.md": plan_sha},
                "commit_pulls": {plan_sha: [{"number": 22, "merged_at": "2026-12-03T06:55:55Z",
                                             "merge_commit_sha": plan_sha, "base": {"ref": "main"}}]},
                "files": {
                    f"{plan_sha}:control/iterations/0022/plan.md":
                        (origin / "control/iterations/0022/plan.md").read_text(encoding="utf-8"),
                    f"{plan_sha}:control/iterations/0022/prompts/01.md": "# Slot 01 · Track 01\n",
                    f"{plan_sha}:control/iterations/0022/prompts/02.md": "# Slot 02 · Track 02\n",
                },
                "milestones": [milestone(2, "control/iterations/0022", "Iteration 0022 · Tooling")],
                "issues": [bold_issue(23, "0022/01", state="closed", milestone={"number": 2}),
                           bold_issue(24, "0022/02", milestone={"number": 2})],
            }
            report = tracking.track(tracking.Target.parse("0022"), tracking.FixtureClient(data), shallow,
                                    main_ref="HEAD")
            self.assertEqual(report["planning"], {"pr": 22, "sha": plan_sha})
            self.assertEqual([s["output"]["status"] for s in report["slots"]], ["Complete", "Pending"])


class MilestonePlanningTests(unittest.TestCase):
    def setUp(self):
        self.calls = []
        self.open_prerequisite = {"number": 1, "title": "External contract", "state": "open",
                                  "html_url": "https://github.com/another/contracts/issues/1"}
        self.issue = {"number": 1, "title": "Tool change", "state": "open", "html_url": WEB + "/issues/1"}
        self.pages = {
            "milestones/7": {"number": 7, "title": "Tooling", "state": "open", "html_url": WEB + "/milestone/7"},
            "issues?milestone=7&state=all&per_page=2&page=1": [
                {"number": 99, "pull_request": {}}, {**self.issue, "issue_dependencies_summary": {"blocked_by": 1}}],
            "issues?milestone=7&state=all&per_page=2&page=2": [
                {**self.issue, "number": 2, "state": "closed"}, {**self.issue, "number": 3}],
            "issues?milestone=7&state=all&per_page=2&page=3": [],
            "issues/1/dependencies/blocked_by?per_page=2&page=1": [
                {**self.open_prerequisite, "number": 3, "state": "closed"},
                {**self.open_prerequisite, "number": 4, "state": "closed"}],
            "issues/1/dependencies/blocked_by?per_page=2&page=2": [self.open_prerequisite],
            "issues/3/dependencies/blocked_by?per_page=2&page=1": [
                {**self.open_prerequisite, "state": "closed"}],
        }

        def read(args, stdin=None):
            self.assertIsNone(stdin)
            self.assertEqual(len(args), 2)
            self.assertEqual(args[0], "api")
            self.assertTrue(args[1].startswith(f"repos/{REPO}/"))
            endpoint = args[1].split(f"repos/{REPO}/", 1)[1]
            self.calls.append(endpoint)
            return json.dumps(self.pages[endpoint])

        self.client = tracking.GhClient(REPO, runner=read, per_page=2)

    def test_milestone_report_pages_dependencies_and_replays_only_reads(self):
        with mock.patch.object(tracking, "GhClient", return_value=self.client):
            out = io.StringIO()
            self.assertEqual(tracking.main(["milestone", "7", "--repo", REPO, "--json", "-"], out=out), 0)
            report = json.loads(out.getvalue())
            seen = list(self.calls)
            human = io.StringIO()
            self.assertEqual(tracking.main(["milestone", "7", "--repo", REPO], out=human), 0)
        self.assertEqual(self.calls, seen + seen)
        self.assertEqual(report["counts"], {"unblocked": 1, "waiting": 1, "closed": 1})
        self.assertEqual([r["number"] for r in report["issues"]], [1, 2, 3])
        self.assertEqual(report["issues"][0]["open_prerequisites"][0]["url"], self.open_prerequisite["html_url"])
        self.assertIn(self.open_prerequisite["html_url"], human.getvalue())

    def test_partial_dependency_results_do_not_mark_a_task_unblocked(self):
        self.pages["issues/1/dependencies/blocked_by?per_page=2&page=2"] = []
        with mock.patch.object(tracking, "GhClient", return_value=self.client):
            out, err = io.StringIO(), io.StringIO()
            self.assertEqual(tracking.main(["milestone", "7", "--repo", REPO], out=out, err=err), 1)
        self.assertEqual(out.getvalue(), "")
        self.assertIn("more open prerequisites for Issue #1", err.getvalue())

    def test_planning_mode_refuses_apply_and_invalid_milestone(self):
        for args in (["milestone", "7", "--apply"], ["milestone", "0"]):
            with self.subTest(args=args), redirect_stderr(io.StringIO()), self.assertRaises(SystemExit) as error:
                tracking.main(args)
            self.assertEqual(error.exception.code, 2)


class CommandTests(unittest.TestCase):
    def test_preview_check_and_conflict_exit_codes(self):
        with TemporaryDirectory() as tmp:
            file_records(tmp, "control/iterations/0022", "Iteration 0022 · Repository tooling and Control")
            fixture = Path(tmp) / "github.json"
            base = ["control/iterations/0022", "--records", tmp, "--fixture", str(fixture),
                    "--planning-sha", PLANNING_SHA, "--main-ref", "main"]

            fixture.write_text(json.dumps({"repo": REPO}), encoding="utf-8")
            out = io.StringIO()
            self.assertEqual(tracking.main(base + ["--check"], out=out), 3)
            self.assertIn("would create `Iteration 0022 · Repository tooling and Control`", out.getvalue())
            self.assertEqual(tracking.main(base, out=io.StringIO()), 0)

            complete = {"repo": REPO, "milestones": [milestone(2, "control/iterations/0022", "Iteration 0022")],
                        "issues": [bold_issue(22 + n, f"0022/0{n}", milestone={"number": 2}) for n in range(1, 5)]}
            fixture.write_text(json.dumps(complete), encoding="utf-8")
            out = io.StringIO()
            self.assertEqual(tracking.main(base + ["--check", "--json", "-"], out=out), 0)
            report = json.loads(out.getvalue())
            self.assertEqual([s["issue"]["number"] for s in report["slots"]], [23, 24, 25, 26])
            self.assertEqual(report["created"], {"milestones": 0, "issues": 0})

            complete["issues"].append(form_issue(40, "0022/03"))
            fixture.write_text(json.dumps(complete), encoding="utf-8")
            out = io.StringIO()
            self.assertEqual(tracking.main(base + ["--apply"], out=out), 2)
            self.assertIn("duplicate-key · 0022/03", out.getvalue())
            self.assertIn("nothing was written", out.getvalue())

            err = io.StringIO()
            self.assertEqual(tracking.main(["0099", "--records", tmp, "--fixture", str(fixture),
                                            "--planning-sha", PLANNING_SHA], out=io.StringIO(), err=err), 1)
            self.assertIn("plan.md is missing", err.getvalue())


if __name__ == "__main__":
    unittest.main()
