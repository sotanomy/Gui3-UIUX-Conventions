"""Offline GitHub scenarios for a resumable tooling milestone worker."""

from copy import deepcopy
import json
from pathlib import Path
from runpy import run_path
import unittest


TOOL = run_path(str(Path(__file__).resolve().parents[1] / "tools/repository/board-next.py"))
Board, GitHub, Error = (TOOL[key] for key in ("Board", "GitHub", "TrackingError"))
TARGET = TOOL["TRACK"]["Target"].parse("0025")
WEB, REPO = TOOL["WEB"], TOOL["REPO"]
PIN, MAIN = "a" * 40, "b" * 40
PENDING = "**Status:** Pending.\n"
COMPLETE = (f"**Status:** Complete.\n**Delivery.** [Tested source]({WEB}/commit/{MAIN}).\n\n"
            "| Check | Result | Receipt |\n| --- | --- | --- |\n"
            f"| A1 | Verified · Checked | [Run]({WEB}/actions/runs/321) |\n")


class MemoryGitHub(GitHub):
    """Model conditional creation, commit ancestry and the same routes as the production client."""

    def __init__(self, numbers=(1, 2, 3)):
        super().__init__()
        self.refs = {"main": MAIN}
        self.git = {}
        self.pulls, self.issues, self.comments, self.deps, self.files = {}, {}, {}, {}, {}
        self.checks_by_head, self.run_status, self.check_reads, self.writes = {}, "completed", [], []
        self.before_create = self.before_issue = self.after_create = None
        self.prerequisite_reads = []
        self.visible_milestones = []
        self.add_commit(PIN, None, "Planning merge")
        self.add_commit(MAIN, PIN, "An intervening dependency has landed")
        self.tasks = [{"issue": n, "slot": f"{n:02d}", "branch": f"work/0025-{n:02d}-task", "plan_pr": 70} for n in numbers]
        self.pulls[70] = dict(number=70, state="closed", merged_at="2026-01-01", merge_commit_sha=PIN,
                              base={"ref": "main", "repo": {"full_name": REPO}})
        plan = []
        for task in self.tasks:
            n, slot = task["issue"], task["slot"]
            paths = [TARGET.path("plan.md"), TARGET.path("prompts", f"{slot}.md"), TARGET.path("outputs", f"{slot}.md")]
            self.files[PIN, paths[1]] = f"# Slot {slot}\n\n**Acceptance.**\n\n- A1 · Verify delivery.\n"
            self.files[PIN, paths[2]] = self.files[MAIN, paths[2]] = PENDING
            plan.append(f"| {slot} · [Issue #{n}]({WEB}/issues/{n}) | [Prompt](prompts/{slot}.md) · [Output](outputs/{slot}.md) |")
            self.issues[n] = {"number": n, "html_url": f"{WEB}/issues/{n}", "state": "open", "state_reason": None,
                              "title": f"Task {n}", "milestone": {"number": 7},
                              "body": f"**Assignment key:** 0025/{slot}\n<!-- gui3-execution-dispatch: 0025/{slot} -->\n"
                                      + "\n".join(f"{WEB}/blob/{PIN}/{path}" for path in paths)}
        self.files[PIN, TARGET.path("plan.md")] = self.files[MAIN, TARGET.path("plan.md")] = "\n".join(plan)
        self.files[MAIN, TARGET.path("dispatch.json")] = json.dumps({"repository": REPO, "milestone": 7, "tasks": self.tasks})

    def add_commit(self, sha, parent, message, *, tree=None):
        parents = [{"sha": parent}] if parent else []
        self.git[sha] = {"sha": sha, "parents": parents, "commit": {"message": message, "tree": {"sha": tree or sha}}}

    def descend(self, head):
        while head:
            yield head
            parents = self.git[head]["parents"]
            head = parents[0]["sha"] if parents else None

    def compare(self, base, head, page=1, limit=100):
        reachable = list(self.descend(head))
        common = next(sha for sha in self.descend(base) if sha in reachable)
        delta = list(reversed(reachable[:reachable.index(common)]))
        offset = (page - 1) * limit
        return {"merge_base_commit": {"sha": common}, "commits": [self.git[sha] for sha in delta[offset:offset + limit]]}

    def api(self, route, method="GET", body=None):
        if method == "GET":
            if route.startswith("git/ref/heads/"):
                name = route.removeprefix("git/ref/heads/")
                if name in self.refs:
                    return {"object": {"type": "commit", "sha": self.refs[name]}}
            if route.startswith("git/commits/"):
                return self.git[route.split("/")[-1]]["commit"]
            if route.startswith("pulls/"):
                item = self.pulls.get(int(route.split("/")[1]))
                if item:
                    return deepcopy(item)
            if route.startswith("issues/"):
                if self.before_issue:
                    call, self.before_issue = self.before_issue, None
                    call()
                item = self.issues.get(int(route.split("/")[1]))
                if item:
                    return deepcopy(item)
            if route.startswith("actions/runs/"):
                return {"status": self.run_status}
            raise Error(f"404 {route}")
        if method != "POST":
            raise AssertionError(f"Unexpected mutation {method} {route}")
        self.writes.append((route, body))
        if route == "git/commits":
            sha = f"{len(self.git) + 1:040x}"
            self.add_commit(sha, body["parents"][0], body["message"], tree=body["tree"])
            return {"sha": sha}
        if route != "git/refs":
            raise AssertionError(route)
        branch = body["ref"].removeprefix("refs/heads/")
        if self.before_create:
            call, self.before_create = self.before_create, None
            call()
        if branch in self.refs:
            raise Error("422 Reference already exists")
        self.refs[branch] = body["sha"]
        if self.after_create:
            call, self.after_create = self.after_create, None
            call()
        return {"ref": body["ref"]}

    def milestones(self):
        return self.visible_milestones

    def milestone(self, number):
        return {"number": number, "html_url": f"{WEB}/milestone/{number}"}

    def milestone_issues(self, number):
        return [deepcopy(i) for i in self.issues.values() if (i.get("milestone") or {}).get("number") == number]

    def prerequisites(self, number):
        self.prerequisite_reads.append(number)
        deps = self.deps.get(number, [])
        if isinstance(deps, Error):
            raise deps
        return [deepcopy(self.issues[d] if isinstance(d, int) else d) for d in deps]

    def file_at(self, sha, path):
        return self.files.get((sha, path))

    def _pages(self, path):
        if path.startswith("issues/") and path.endswith("/comments"):
            return self.comments.get(int(path.split("/")[1]), [])
        if path.startswith("pulls/") and path.endswith("/commits"):
            return [self.pulls[int(path.split("/")[1])]["head"]]
        raise AssertionError(path)

    def work_prs(self, branch):
        return [deepcopy(p) for p in self.pulls.values() if p.get("head", {}).get("ref") == branch]

    def pull(self, number):
        return self.api(f"pulls/{number}")

    def checks(self, head, branch):
        self.check_reads.append((head, branch))
        return self.checks_by_head.get(head, {"run_url": f"{WEB}/actions/runs/321", "run_id": 321, "holds": []})

    def work_pr(self, number, *, merged=False, head=None):
        task = next(t for t in self.tasks if t["issue"] == number)
        pr = number + 100
        self.pulls[pr] = {"number": pr, "state": "closed" if merged else "open", "draft": False, "mergeable": True,
                          "merged_at": "2026-01-02" if merged else None, "merge_commit_sha": MAIN if merged else None,
                          "base": {"ref": "main", "repo": {"full_name": REPO}}, "html_url": f"{WEB}/pull/{pr}",
                          "head": {"ref": task["branch"], "sha": head or f"{pr:040x}", "repo": {"full_name": REPO}},
                          "body": f"Refs #{number}"}
        return self.pulls[pr]

    def finish(self, number):
        self.work_pr(number, merged=True)
        self.issues[number].update(state="closed", state_reason="completed")
        self.files[MAIN, TARGET.path("outputs", f"{number:02d}.md")] = COMPLETE


class BoardNextTests(unittest.TestCase):
    def setUp(self):
        self.gh = MemoryGitHub()
        self.board = Board(TARGET, self.gh)

    def states(self):
        return {r["issue"]: r["state"] for r in self.board.next()["tasks"]}

    def claim(self, session):
        return self.board.next(session, claim=True)

    def test_read_only_report_offers_all_ready_work(self):
        report = self.board.next()
        self.assertEqual([r["state"] for r in report["tasks"]], ["ready"] * 3)
        self.assertEqual((report["state"], report["complete"], self.gh.writes), ("actionable", False, []))
        self.assertIn(f"{WEB}/issues/1", TOOL["render"](report))
        with self.assertRaises(Error):
            self.board.next(claim=True)
        self.assertEqual(self.gh.writes, [])

    def test_contention_preserves_winner_and_loser_claims_different_branch(self):
        second = []
        self.gh.before_create = lambda: second.append(self.claim("second")["selection"])
        first = self.claim("first")["selection"]
        self.assertEqual((second[0]["issue"], first["issue"]), (1, 2))
        self.assertEqual((second[0]["owner"], first["owner"]), ("second", "first"))
        self.assertEqual(self.claim("first")["selection"]["head"], first["head"])
        self.assertEqual(self.claim("second")["selection"]["head"], second[0]["head"])
        self.assertEqual(len(self.gh.refs), 3)
        self.assertTrue(all(route in ("git/commits", "git/refs") for route, _ in self.gh.writes))

    def test_recovery_past_work_commits_and_later_worker(self):
        first = self.claim("worker-a")["selection"]
        original = self.gh.git[first["head"]]
        self.assertEqual(original["parents"], [{"sha": MAIN}])
        self.assertEqual(original["commit"]["tree"], self.gh.git[MAIN]["commit"]["tree"])
        self.assertIn(PIN, original["commit"]["message"])
        later = "c" * 40
        self.gh.add_commit(later, first["head"], "Implement the feature")
        self.gh.refs[first["branch"]] = later
        count = len(self.gh.writes)
        self.assertEqual(self.claim("worker-a")["selection"]["head"], later)
        self.assertEqual(len(self.gh.writes), count)
        self.assertEqual(self.claim("later-worker")["selection"]["issue"], 2)

    def test_lost_success_response_and_immediate_pr_do_not_create_another_branch(self):
        def publish_then_lose_response():
            self.gh.work_pr(1, head=self.gh.refs[self.gh.tasks[0]["branch"]])
            raise Error("network failure after ref creation")
        self.gh.after_create = publish_then_lose_response
        report = self.claim("session")
        self.assertNotIn("selection", report)
        self.assertEqual((report["claim_receipt"]["issue"], report["claim_receipt"]["state"]), (1, "review_pr"))
        self.assertEqual(len(self.gh.refs), 2)
        self.assertEqual(self.claim("session")["selection"]["issue"], 2)

    def test_legacy_branch_and_unsupported_claim_marker_are_preserved(self):
        branch = self.gh.tasks[0]["branch"]
        head = "c" * 40
        spoofed = TOOL["marker"](TARGET, self.gh.tasks[0], PIN, MAIN, "new-worker")
        self.gh.add_commit(head, MAIN, spoofed, tree="d" * 40)
        self.gh.refs[branch] = head
        self.gh.refs[self.gh.tasks[1]["branch"]] = MAIN
        report = self.claim("new-worker")
        self.assertEqual([r["state"] for r in report["tasks"]], ["active", "active", "resume"])
        self.assertIsNone(report["tasks"][0]["owner"])
        self.assertEqual(self.gh.refs[branch], head)

    def test_exact_heads_pending_failure_and_review_with_other_ready_work(self):
        first = self.gh.work_pr(1)
        head, branch = first["head"]["sha"], first["head"]["ref"]
        for code, run_id, run_state, expected in (("checks-pending", 10, "in_progress", "wait_ci"),
                                                  ("checks-missing", None, None, "wait_ci"),
                                                  ("checks-missing", 10, "queued", "wait_ci"),
                                                  ("checks-missing", 10, "completed", "fix_pr"),
                                                  ("checks-failed", 10, "completed", "fix_pr")):
            with self.subTest(code=code, run=run_state):
                self.gh.run_status = run_state
                self.gh.checks_by_head[head] = {"run_id": run_id, "holds": [{"code": code, "detail": "Linux checks"}]}
                self.assertEqual(self.states(), {1: expected, 2: "ready", 3: "ready"})
                self.assertEqual(self.gh.check_reads[-1], (head, branch))
        self.gh.checks_by_head.clear()
        self.assertEqual(self.states()[1], "review_pr")
        self.gh.checks_by_head[head] = {"run_id": 10, "holds": [{"code": "checks-pending"}]}
        self.assertEqual(self.claim("available")["selection"]["issue"], 2)
        first["body"] = "Refs #3"
        self.assertEqual(self.states()[1], "reconcile")

    def test_missing_plan_dispatch_planning_only_and_wrong_slot(self):
        self.gh.pulls[70]["merged_at"] = None
        self.assertEqual(set(self.states().values()), {"recover_plan"})
        self.gh.pulls[70]["merged_at"] = "2026-01-01"
        body = self.gh.issues[1]["body"]
        self.gh.issues[1]["body"] = body.replace("<!-- gui3-execution-dispatch: 0025/01 -->", "")
        self.assertEqual(self.states()[1], "await_dispatch")
        self.gh.issues[1]["body"] += "\n**Assignment mode.** Planning only."
        self.assertEqual(self.states()[1], "await_dispatch")
        self.gh.issues[1]["body"] = body
        path = (PIN, TARGET.path("plan.md"))
        plan = self.gh.files[path]
        self.gh.files[path] = plan.replace("Issue #1", "other").replace("/issues/1", "/issues/111") + "\nAnother task mentions #1."
        self.assertEqual(self.states()[1], "recover_plan")
        self.gh.files.pop((MAIN, TARGET.path("dispatch.json")))
        empty = self.claim("no-write")
        self.assertEqual((empty["state"], empty["complete"], self.gh.writes), ("publish_plan", False, []))

    def test_branch_only_plan_and_unpublished_milestone_card_are_actionable(self):
        for n in (4, 5):
            self.gh.issues[n] = dict(number=n, state="closed", state_reason="completed", milestone={"number": 7}, body="")
        draft = "d" * 40
        self.gh.refs["ccr-original"] = draft
        self.gh.add_commit(draft, MAIN, "Original plan")
        self.gh.files[draft, TARGET.path("plan.md")] = "Plan for #4"
        self.gh.comments[4] = [{"body": "I filed the plan on `ccr-original`."}]
        self.gh.comments[5] = [{"body": f"The main tree is {WEB}/tree/main"}]
        report = self.board.next()
        self.assertEqual([r["state"] for r in report["tasks"][-2:]], ["recover_plan", "publish_plan"])
        self.assertEqual(report["tasks"][-2]["branch_url"], f"{WEB}/tree/{draft}")
        self.assertEqual(self.gh.writes, [])

    def test_original_planning_branch_is_discoverable_before_the_first_dispatch_manifest(self):
        self.gh.files.pop((MAIN, TARGET.path("dispatch.json")))
        self.gh.visible_milestones = [{**self.gh.milestone(7), "description": TARGET.marker}]
        head = "d" * 40
        self.gh.add_commit(head, MAIN, "File this plan")
        self.gh.refs["plan/0025-work"] = head
        self.gh.files[head, TARGET.path("plan.md")] = "Original plan for #1"
        self.gh.comments[1] = [{"body": "The planning branch is `plan/0025-work`."}]
        report = self.claim("planning-worker")
        self.assertEqual(report["tasks"][0]["state"], "recover_plan")
        self.assertEqual(report["tasks"][0]["branch_url"], f"{WEB}/tree/{head}")
        self.assertEqual(self.gh.writes, [])

    def test_open_pr_for_unpublished_plan_points_to_original_pr(self):
        number = 4
        draft = "d" * 40
        self.gh.issues[number] = dict(number=number, state="open", milestone={"number": 7}, body=f"Review {WEB}/pull/88")
        self.gh.pulls[88] = dict(number=88, state="open", base={"ref": "main", "repo": {"full_name": REPO}},
                                 head={"sha": draft}, html_url=f"{WEB}/pull/88")
        self.gh.files[draft, TARGET.path("plan.md")] = "Plan for #4"
        row = self.board.next()["tasks"][-1]
        self.assertEqual((row["state"], row["pr"]), ("recover_plan", f"{WEB}/pull/88"))

    def test_merged_work_needs_exact_status_verified_receipts_and_completed_issue(self):
        self.gh.work_pr(1, merged=True)
        self.assertEqual(self.states()[1], "reconcile")
        self.gh.finish(1)
        path = (MAIN, TARGET.path("outputs", "01.md"))
        evidence = self.gh.files[path]
        for bad in (evidence.replace("Complete.", "Complete but pending."),
                    evidence + "\n**Status:** Pending.", evidence.replace("Verified", "Pending"),
                    evidence.replace(f"/commit/{MAIN}", "/tree/main"), evidence.replace("A1", "A9"),
                    evidence.replace(MAIN, "c" * 40), evidence.replace(MAIN, PIN),
                    evidence.replace("Tested source", f"Wrong PR {WEB}/pull/102 · Tested source"),
                    evidence.replace(f"{WEB}/actions/runs/321", "local run"),
                    "```md\n" + evidence + "\n```"):
            with self.subTest(output=bad):
                self.gh.files[path] = bad
                self.assertEqual(self.states()[1], "reconcile")
        self.gh.files[path] = evidence.replace(MAIN, self.gh.pulls[101]["head"]["sha"])
        self.assertEqual(self.states()[1], "complete")
        self.gh.issues[1]["state_reason"] = "not_planned"
        self.assertEqual(self.states()[1], "cancelled")
        self.gh.issues[1]["state_reason"] = "completed"
        self.assertEqual(self.states()[1], "complete")
        self.gh.pulls[101]["body"] = "Refs #123"
        self.assertEqual(self.states()[1], "reconcile")

    def test_transitive_prerequisites_cycles_and_fully_completed_milestone(self):
        for n in (1, 2, 3):
            self.gh.finish(n)
        self.gh.deps = {1: [2], 2: [3]}
        report = self.board.next()
        self.assertEqual((report["state"], report["complete"]), ("complete", True))
        self.gh.issues[3]["state_reason"] = "not_planned"
        self.assertEqual(self.states(), {1: "blocked", 2: "blocked", 3: "cancelled"})
        self.gh.issues[3]["state_reason"] = "completed"
        self.gh.deps[3] = [1]
        report = self.board.next()
        self.assertEqual((report["state"], report["complete"]), ("attention", False))
        self.assertEqual({r["state"] for r in report["tasks"]}, {"blocked"})

    def test_unverified_local_and_open_external_prerequisites_include_receipts(self):
        self.gh.deps[1] = [2, {"number": 18, "state": "open", "html_url": "https://github.com/other/repo/issues/18"}]
        self.gh.issues[2].update(state="closed", state_reason="completed")
        report = self.claim("new-worker")
        self.assertEqual(report["selection"]["issue"], 3)
        blockers = report["tasks"][0]["blockers"]
        self.assertEqual([(d["issue"], d["url"], d["external"]) for d in blockers],
                         [(2, f"{WEB}/issues/2", False), (18, "https://github.com/other/repo/issues/18", True)])

    def test_other_milestone_returns_share_the_same_main_and_dependency_graph(self):
        gh = self.gh
        other = TOOL["TRACK"]["Target"].parse("0024")
        earlier = "e" * 40
        gh.add_commit(earlier, None, "Other planning merge")
        gh.add_commit(PIN, earlier, "Plan this milestone")
        gh.tasks[2].update(plan_pr=73, branch="work/0024-03-predecessor")
        gh.pulls[73] = {**gh.pulls[70], "number": 73, "merge_commit_sha": earlier}
        for target, tasks, milestone in ((TARGET, gh.tasks[:2], 7), (other, gh.tasks[2:], 6)):
            gh.files[MAIN, target.path("dispatch.json")] = json.dumps({"repository": REPO, "milestone": milestone, "tasks": tasks})
        for parts in (("plan.md",), ("prompts", "03.md"), ("outputs", "03.md")):
            gh.files[earlier, other.path(*parts)] = gh.files[PIN, TARGET.path(*parts)]
        gh.issues[3]["body"] = gh.issues[3]["body"].replace("0025", "0024").replace(PIN, earlier)
        gh.issues[3]["milestone"]["number"] = 6
        gh.finish(3)
        output = (MAIN, other.path("outputs", "03.md"))
        gh.files[output] = COMPLETE
        gh.deps.update({1: [3], 2: [3]})
        self.assertEqual(self.states(), {1: "ready", 2: "ready"})
        self.assertEqual(gh.prerequisite_reads.count(3), 1)
        gh.issues[3].update(state="open", state_reason=None)
        pull = gh.work_pr(3)
        run_url = f"{WEB}/actions/runs/321"
        gh.checks_by_head[pull["head"]["sha"]] = {"run_id": 321, "run_url": run_url, "holds": [{"code": "checks-pending"}]}
        report = self.board.next()
        self.assertEqual(report["state"], "waiting")
        upstream = report["tasks"][0]["blockers"][0]["upstream"]
        self.assertEqual((upstream["issue"], upstream["state"], upstream["pr"], upstream["check_run"]),
                         (3, "wait_ci", pull["html_url"], run_url))
        self.assertIn(run_url, TOOL["render"](report))
        gh.finish(3)
        gh.files[output] = COMPLETE.replace("Verified", "Pending")
        self.assertEqual(self.states(), {1: "blocked", 2: "blocked"})
        gh.files[output] = COMPLETE
        gh.finish(1)
        gh.deps[3] = [1]  # A cycle can span two milestones.
        self.assertEqual(self.states(), {1: "blocked", 2: "blocked"})
        del gh.deps[3]
        gh.issues[3]["milestone"]["number"] = 10
        self.assertEqual(self.states(), {1: "blocked", 2: "blocked"})

    def test_green_pr_preserves_links_until_its_reopened_prerequisite_is_verified(self):
        pull = self.gh.work_pr(2)
        self.gh.deps[2] = [1]
        row = self.board.next()["tasks"][1]
        self.assertEqual((row["state"], row["pr"], row["check_run"]), ("blocked", pull["html_url"], f"{WEB}/actions/runs/321"))
        self.gh.finish(1)
        self.assertEqual(self.states()[2], "review_pr")

    def test_unreadable_state_is_actionable_elsewhere_but_never_a_claim(self):
        for n in self.gh.issues:
            self.gh.deps[n] = Error("403 Missing access to dependencies")
        report = self.claim("worker")
        self.assertEqual((report["state"], self.gh.writes), ("attention", []))
        self.assertEqual(set(self.states().values()), {"external"})
        del self.gh.deps[3]
        self.assertEqual(self.claim("worker")["selection"]["issue"], 3)
        self.gh.refs.pop("main")
        with self.assertRaises(Error):
            self.claim("worker")

    def test_preflight_refetches_transitive_dependencies_before_the_first_write(self):
        self.gh.finish(2)
        self.gh.finish(3)
        self.gh.deps.update({1: [2], 2: [3]})
        self.gh.before_issue = lambda: self.gh.issues[3].update(state="open", state_reason="reopened")
        report = self.claim("worker")
        self.assertEqual(report["tasks"][0]["state"], "blocked")
        self.assertNotIn("selection", report)
        self.assertEqual((self.gh.writes, set(self.gh.refs)), ([], {"main"}))

    def test_post_create_block_preserves_branch_without_a_grant_or_second_assignment(self):
        self.gh.after_create = lambda: self.gh.deps.update({1: [2]})
        report = self.claim("worker")
        self.assertEqual(report["claim_receipt"]["state"], "blocked")
        self.assertNotIn("selection", report)
        self.assertNotIn("Your assignment", TOOL["render"](report))
        self.assertEqual(set(self.gh.refs), {"main", self.gh.tasks[0]["branch"]})

    def test_recheck_before_create_catches_cancellation_and_new_dependency(self):
        self.gh.before_issue = lambda: self.gh.issues[1].update(state="closed", state_reason="not_planned")
        self.assertEqual(self.claim("worker")["selection"]["issue"], 2)
        self.gh.before_issue = lambda: self.gh.deps.update({3: [2]})
        self.assertNotIn("selection", self.claim("other"))
        self.assertEqual(len(self.gh.refs), 2)


if __name__ == "__main__":
    unittest.main()
