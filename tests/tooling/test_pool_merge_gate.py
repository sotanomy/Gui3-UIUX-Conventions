"""Offline GitHub data for the read-only gate and the workflow rehearsal."""

import base64
from copy import deepcopy
from contextlib import redirect_stderr, redirect_stdout
from datetime import datetime, timedelta, timezone
import io
import json
from pathlib import Path
from runpy import run_path
import unittest
from urllib.parse import parse_qs


TOOLS = Path(__file__).resolve().parents[2] / "tools/workflows/skills/gui3-plan-and-dispatch"
POOL = run_path(str(TOOLS / "pool.py"))
GATE = run_path(str(TOOLS / "merge_gate.py"))
REPO, WEB, OWNER = POOL["REPO"], POOL["WEB"], POOL["REPO"].split("/")[0]
KEY, PR = "code-oss/activity-bar", 17
DIRECTORY = "ideas/refs/apps/40-code-oss/containers/activity-bar"
FOLDER, PIN = "control/iterations/0024", "a" * 40
NAMES = ("Source checks on ubuntu-latest", "Source checks on windows-latest",
         "Build and pack Tokens", "Release verifier and index tests")


class GateGitHub:
    def __init__(self):
        self.main = "b" * 40
        self.queue_head = "c" * 40
        self.manifest = {"schema": 2, "board_branch": "queue/test-gate", "workers": ["01", "02", "03", "04", "05"],
                         "dispatch_slots": ["01", "02", "03", "04"],
                         "reviewers": {"01": "02", "02": "03", "03": "04", "04": "01", "05": "01"},
                         "cards": [dict(key=KEY, app="Code-OSS", surface="Activity Bar", group="Source",
                                        source="https://example.org/source", boundary="One bar.", directory=DIRECTORY)]}
        self.rows = {KEY: POOL["Card"](12, "Review", "01", "agent-a", PR, generation=2)}
        self.pulls, self.comments, self.files, self.jobs, self.behind, self.permissions = {}, {}, {}, {}, {}, {}
        self.runs, self.calls = [], []
        self.on_read = None
        self.add_pr(PR, KEY, DIRECTORY)

    def add_pr(self, number, key, directory, *, producer="01", reviewer="02", head=None, branch=None):
        head = head or f"{number:040x}"
        repo = {"full_name": REPO, "owner": {"type": "User", "login": OWNER}}
        self.pulls[number] = dict(number=number, state="open", draft=False, mergeable=True, comments=0,
                                  head={"sha": head, "ref": branch or f"work/card-{number}", "repo": deepcopy(repo)},
                                  base={"sha": self.main, "ref": "main", "repo": deepcopy(repo)}, user={"login": OWNER})
        self.files[number] = [dict(filename=f"{directory}/notes-{i}.txt", status="modified") for i in range(100)]
        self.files[number].append(dict(filename=directory + "/README.md", status="added"))
        self.pulls[number]["changed_files"] = len(self.files[number])
        self.comments[number] = []
        self.add_run(number)
        self.add_review(number, key, producer, reviewer)
        return self.pulls[number]

    def add_run(self, number):
        head = self.pulls[number]["head"]
        run_id = 100 + len(self.runs)
        self.runs.append(dict(id=run_id, run_number=run_id, run_attempt=1, event="pull_request",
                              head_sha=head["sha"], head_branch=head["ref"], head_repository=head["repo"],
                              status="completed", conclusion="success", html_url=f"{WEB}/actions/runs/{run_id}"))
        self.jobs[run_id] = [dict(id=run_id * 10 + i, name=name, status="completed", conclusion="success",
                                  run_id=run_id, head_sha=head["sha"]) for i, name in enumerate(NAMES)]
        return run_id

    def add_review(self, number, key, producer, reviewer, verdict="approve", cover_for=None, account=OWNER, head=None):
        comments = self.comments[number]
        ident = (comments[-1]["id"] + 1) if comments else 1
        line = GATE["format_receipt"](key, head or self.pulls[number]["head"]["sha"], producer, reviewer, verdict, cover_for)
        updated = datetime(2026, 12, 1, tzinfo=timezone.utc) + timedelta(seconds=ident)
        comment = {"id": ident, "body": line, "user": {"login": account}, "updated_at": updated.isoformat(),
                   "html_url": f"{WEB}/pull/{number}#issuecomment-{ident}"}
        comments.append(comment)
        self.pulls[number]["comments"] = len(comments)
        return comment

    @staticmethod
    def content(text):
        return {"sha": "d" * 40, "type": "file", "encoding": "base64",
                "content": base64.b64encode(text.encode()).decode()}

    def __call__(self, route, method="GET", payload=None):
        assert method == "GET" and payload is None, (route, method)
        self.calls.append((method, route))
        if self.on_read:
            self.on_read(route)
        path, _, query = route.partition("?")
        params = parse_qs(query)
        page = int(params.get("page", ["1"])[0])
        def batch(data):
            return deepcopy(data[(page - 1) * 100:page * 100])
        if path == "git/ref/heads/main":
            return {"object": {"sha": self.main}}
        if path == "git/ref/heads/" + self.manifest["board_branch"]:
            return {"object": {"sha": self.queue_head}}
        if path == f"contents/{FOLDER}/pool.json":
            return self.content(json.dumps(self.manifest))
        if path == f"contents/{FOLDER}/board.md":
            cards = POOL["validate_manifest"](self.manifest)
            return self.content(POOL["render"](PIN, self.rows, cards, self.manifest["reviewers"]))
        if path.startswith("compare/"):
            main, head = path.removeprefix("compare/").split("...")
            return {"behind_by": self.behind.get(head, 0), "base_commit": {"sha": main}}
        if path.startswith("collaborators/"):
            login = path.split("/")[1]
            return {"permission": self.permissions.get(login, "read"), "user": {"login": login}}
        if path.startswith("pulls/"):
            number = int(path.split("/")[1])
            return batch(self.files[number]) if path.endswith("/files") else deepcopy(self.pulls[number])
        if path.startswith("issues/") and path.endswith("/comments"):
            return batch(self.comments[int(path.split("/")[1])])
        if path == "actions/workflows/check.yml/runs":
            runs = [r for r in self.runs if r["head_sha"] == params["head_sha"][0] and r["event"] == params["event"][0]]
            return {"total_count": len(runs), "workflow_runs": batch(runs)}
        if path.startswith("actions/runs/") and path.endswith("/jobs"):
            assert params["filter"] == ["latest"]
            jobs = self.jobs[int(path.split("/")[2])]
            return {"total_count": len(jobs), "jobs": batch(jobs)}
        raise AssertionError(route)


def make_pool(api=None):
    api = GateGitHub() if api is None else api
    return POOL["Pool"](FOLDER, api.manifest, request=api)


class GateTests(unittest.TestCase):
    def setUp(self):
        self.api = GateGitHub()
        self.pool = make_pool(self.api)
        self.head = self.api.pulls[PR]["head"]["sha"]

    def command(self, json_output=False):
        out, err = io.StringIO(), io.StringIO()
        argv = [FOLDER, KEY, "--pr", str(PR)] + (["--json", "-"] if json_output else [])
        with redirect_stdout(out), redirect_stderr(err):
            status = GATE["main"](argv, pool=self.pool)
        return status, out.getvalue(), err.getvalue()

    def test_current_independent_shared_login_approval_and_all_jobs_allow_exact_head(self):
        status, out, err = self.command()
        self.assertEqual((status, err), (0, ""))
        self.assertIn(f"gh pr merge {PR} --merge --match-head-commit {self.head}", out)
        status, out, _ = self.command(json_output=True)
        report = json.loads(out)
        self.assertTrue(report["permitted"])
        self.assertEqual(report["account"], OWNER)
        self.assertEqual(report["reviewer"], "02")
        self.assertEqual(report["main"], self.api.main)
        self.assertEqual(report["queue_head"], self.api.queue_head)
        self.assertEqual(report["holds"], [])
        self.assertIn(("GET", f"pulls/{PR}/files?per_page=100&page=2"), self.api.calls)
        self.assertTrue(all(method == "GET" for method, _ in self.api.calls))

    def held(self, *codes):
        status, out, err = self.command(json_output=True)
        self.assertEqual((status, err), (3, ""))
        report = json.loads(out)
        self.assertFalse(report["permitted"])
        self.assertIsNone(report["merge_command"])
        self.assertNotIn("gh pr merge", out)
        self.assertTrue(set(codes) <= {reason["code"] for reason in report["holds"]}, report["holds"])
        return report

    def new_reviews(self):
        self.api.comments[PR].clear()
        self.api.pulls[PR]["comments"] = 0

    def test_pushed_head_requires_fresh_review_even_after_fresh_checks(self):
        self.api.pulls[PR]["head"]["sha"] = "e" * 40
        self.api.add_run(PR)
        self.held("stale-review")

    def test_run_selection_uses_exact_head_branch_and_latest_run_and_reports_all_job_holds(self):
        old = self.api.runs[0]
        latest = self.api.add_run(PR)
        unrelated = self.api.add_run(PR)
        self.api.runs[-1]["head_branch"] = "other"
        self.api.runs.reverse()
        jobs = self.api.jobs[latest]
        jobs[0]["conclusion"] = "failure"
        jobs[1].update(status="in_progress", conclusion=None)
        jobs.pop()
        report = self.held("checks-failed", "checks-missing", "checks-pending")
        self.assertEqual(report["run_id"], latest)
        self.assertNotIn(report["run_id"], (old["id"], unrelated))
        self.assertIn(NAMES[0], next(h["detail"] for h in report["holds"] if h["code"] == "checks-failed"))
        self.api.runs.clear()
        self.held("checks-missing")

    def test_workflow_runs_on_later_pages_and_a_rerun_in_progress(self):
        for _ in range(100):
            self.api.add_run(PR)
        self.api.runs[-1].update(status="in_progress", conclusion=None)
        report = self.held("checks-pending")
        self.assertEqual(report["run_id"], self.api.runs[-1]["id"])
        self.assertIn(("GET", "actions/workflows/check.yml/runs?event=pull_request"
                              f"&head_sha={self.head}&per_page=100&page=2"), self.api.calls)

    def test_current_and_previous_producers_cannot_review_even_with_cover(self):
        self.api.rows[KEY] = self.api.rows[KEY]._replace(released=("04/repair-author",))
        for author, cover in [("01", None), ("04", "02")]:
            with self.subTest(author=author):
                self.new_reviews()
                self.api.add_review(PR, KEY, "01", author, cover_for=cover)
                self.held("self-review")

    def test_eligible_cover_and_coordinator_can_approve_only_for_the_designated_peer(self):
        for reviewer, cover, permit in [("03", "02", True), ("coordinator", "02", True),
                                       ("03", None, False), ("03", "04", False), ("02", "02", False),
                                       ("09", "02", False)]:
            with self.subTest(reviewer=reviewer, cover=cover):
                self.new_reviews()
                self.api.add_review(PR, KEY, "01", reviewer, cover_for=cover)
                if permit:
                    self.assertEqual(self.command()[0], 0)
                else:
                    self.held("reviewer-not-eligible")

    def test_newest_receipt_per_independent_reviewer_controls_the_decision(self):
        self.api.add_review(PR, KEY, "01", "03", "changes", cover_for="02")
        self.api.add_review(PR, KEY, "01", "02", "approve")
        self.held("changes-requested")
        approved = self.api.add_review(PR, KEY, "01", "03", "approve", cover_for="02")
        self.assertEqual(self.command()[0], 0)
        self.api.comments[PR][1]["updated_at"] = "2026-12-03T18:00:00Z"
        self.held("changes-requested")
        approved["updated_at"] = self.api.comments[PR][1]["updated_at"]
        self.held("changes-requested")

    def test_only_write_capable_github_accounts_can_speak_for_a_slot(self):
        self.new_reviews()
        self.api.add_review(PR, KEY, "01", "02", account="peer")
        self.api.comments[PR][0]["author_association"] = "MEMBER"
        for level in ("read", "triage"):
            with self.subTest(level=level):
                self.api.permissions["peer"] = level
                self.held("reviewer-not-eligible")
        for level in ("write", "maintain", "admin"):
            with self.subTest(level=level):
                self.api.permissions["peer"] = level
                self.assertEqual(self.command()[0], 0)
        self.assertIn(("GET", "collaborators/peer/permission"), self.api.calls)

    def test_a_failed_permission_read_cannot_authorize_a_receipt(self):
        self.new_reviews()
        self.api.add_review(PR, KEY, "01", "02", account="peer")
        def denied(route):
            if route == "collaborators/peer/permission":
                raise RuntimeError("GitHub HTTP 403")
        self.api.on_read = denied
        status, out, err = self.command()
        self.assertEqual(status, 2)
        self.assertIn("403", err)
        self.assertNotIn("gh pr merge", out + err)

    def test_fenced_examples_wrong_producers_and_wrong_keys_cannot_approve(self):
        receipt = self.api.comments[PR][0]["body"]
        self.api.comments[PR][0]["body"] = f"```html\n{receipt}\n```\n> {receipt}"
        self.api.add_review(PR, "app/other", "01", "02")
        self.api.add_review(PR, KEY, "04", "02")
        self.held("no-review")

    def test_renames_scope_prior_and_current_paths_and_dispatch_authors_only(self):
        files = self.api.files[PR]
        self.api.rows[KEY] = self.api.rows[KEY]._replace(released=("03/previous-owner", "05/overflow"))
        files[0].update(filename=DIRECTORY + "/moved", previous_filename="AGENTS.md", status="renamed")
        files[1]["filename"] = f"{FOLDER}/outputs/03.md"
        files[2]["filename"] = f"{FOLDER}/outputs/05.md"
        files[3]["filename"] = DIRECTORY + "/../outside.txt"
        files[-1]["status"] = "removed"
        report = self.held("out-of-scope", "no-evidence")
        paths = {r["detail"] for r in report["holds"] if r["code"] == "out-of-scope"}
        self.assertEqual(paths, {"AGENTS.md", files[2]["filename"], files[3]["filename"]})

    def test_pr_state_base_queue_and_mergeability_report_together(self):
        pull = self.api.pulls[PR]
        self.api.rows[KEY] = self.api.rows[KEY]._replace(state="Doing", pr=0)
        pull.update(state="closed", draft=True, mergeable=False)
        pull["base"]["ref"] = "develop"
        self.api.behind[self.head] = 2
        self.held("not-in-review", "pr-not-open", "draft", "conflict", "wrong-base", "behind-base")
        pull["mergeable"] = None
        self.held("mergeability-unknown")
        pull["base"]["ref"] = "main"
        pull["head"]["repo"]["full_name"] = "someone/other"
        self.held("wrong-base")

    def test_all_comment_and_job_pages_are_read_including_a_late_change_request(self):
        comments = self.api.comments[PR]
        for _ in range(100):
            self.api.add_review(PR, KEY, "01", "02")["body"] = "unrelated"
        self.api.add_review(PR, KEY, "01", "03", "changes", cover_for="02")
        rid = self.api.runs[0]["id"]
        self.api.jobs[rid][0:0] = [dict(id=10000+i, name=f"other-{i}", run_id=rid, head_sha=self.head) for i in range(100)]
        self.held("changes-requested")
        self.assertIn(("GET", f"issues/{PR}/comments?per_page=100&page=2"), self.api.calls)
        self.assertIn(("GET", f"actions/runs/{rid}/jobs?filter=latest&per_page=100&page=2"), self.api.calls)

    def test_malformed_or_truncated_evidence_exits_two_without_a_command(self):
        for mutate in [lambda a: a.pulls[PR].update(changed_files=3001),
                       lambda a: a.files[PR][0].update(status="renamed"),
                       lambda a: a.pulls[PR].pop("mergeable"),
                       lambda a: a.jobs[100][0].update(head_sha="e"*40),
                       lambda a: a.jobs[100][0].pop("conclusion"),
                       lambda a: a.comments[PR][0].pop("updated_at"),
                       lambda a: a.comments[PR][0].update(html_url="https://example.org/anything")]:
            with self.subTest(mutate=mutate):
                self.api = GateGitHub()
                self.pool = make_pool(self.api)
                mutate(self.api)
                status, out, err = self.command(json_output=True)
                self.assertEqual(status, 2)
                self.assertNotIn("gh pr merge", out + err)
                self.assertFalse(json.loads(out)["permitted"])

    def test_moving_head_base_queue_or_approval_prevents_stale_permission(self):
        for mutate in [lambda a: setattr(a, "main", "e"*40),
                       lambda a: setattr(a, "queue_head", "f"*40),
                       lambda a: a.pulls[PR]["head"].update(sha="9"*40),
                       lambda a: a.pulls[PR]["base"].update(ref="develop"),
                       lambda a: a.add_review(PR, KEY, "01", "02", "changes")]:
            with self.subTest(mutate=mutate):
                self.api = GateGitHub()
                self.pool = make_pool(self.api)
                def move(route):
                    if route == f"pulls/{PR}" and self.api.calls.count(("GET",route)) == 2:
                        mutate(self.api)
                self.api.on_read = move
                status, out, err = self.command()
                self.assertEqual(status, 2)
                self.assertNotIn("gh pr merge", out + err)
