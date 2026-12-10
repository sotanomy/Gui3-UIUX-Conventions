"""Exercise the research queue's conditional writes and independent evidence gates."""

import base64
from copy import deepcopy
from concurrent.futures import ThreadPoolExecutor
import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess
from threading import Barrier, Lock, local
import unittest
from unittest.mock import patch


SCRIPT = Path(__file__).resolve().parents[2] / "tools/workflows/skills/gui3-plan-and-dispatch/pool.py"
SPEC = importlib.util.spec_from_file_location("research_pool", SCRIPT)
pool = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(pool)

PIN, MERGE = "a" * 40, "b" * 40
FOLDER = "control/iterations/0023"
PANEL, DRAWER = "code/panel", "trace/drawer"


def manifest():
    cards = []
    for key in (PANEL, DRAWER):
        app, surface = key.split("/")
        cards.append(dict(key=key, app=app, surface=surface, group="Research", source="https://example.org",
                          boundary="One named surface", directory=f"ideas/refs/apps/41-{app}/containers/{surface}"))
    return dict(schema=1, board_branch="queue/demo", workers=["02", "03", "04"], curator="01", cards=cards)


def file_response(text):
    raw = text.encode()
    return dict(type="file", encoding="base64", sha=hashlib.sha1(raw).hexdigest(),
                content=base64.b64encode(raw).decode())


class GitHub:
    """Model GitHub's per-blob precondition and immutable commit reads."""

    def __init__(self, config):
        self.config = deepcopy(config)
        self.head = None
        self.versions = {}
        self.commit_messages = []
        self.before_put = None
        self.issues = {n: dict(number=n, state="open", body=f"<!-- gui3-container-card: {card['key']} -->\nDetails.")
                       for n, card in enumerate(config["cards"], 11)}
        self.close_fails = False
        self.main_base = PIN
        self.pull = dict(merged=True, base={"ref": "main", "repo": {"full_name": pool.REPO}}, merge_commit_sha=MERGE)
        self.path = config["cards"][0]["directory"] + "/README.md"
        self.files = [[dict(filename=f"other/{n}", status="added") for n in range(100)],
                      [dict(filename=self.path, status="added")]]
        self.evidence_exists = True

    @property
    def issue_state(self):
        return self.issues[11]["state"]

    def __call__(self, route, method="GET", payload=None):
        board = f"contents/{FOLDER}/board.md"
        if route == f"contents/{FOLDER}/pool.json?ref={PIN}":
            return file_response(json.dumps(self.config))
        if route == f"compare/{PIN}...main":
            return {"merge_base_commit": {"sha": self.main_base}}
        if route == "git/ref/heads/queue/demo":
            if not self.head:
                raise pool.ApiError(404, route)
            return {"object": {"sha": self.head}}
        if route == "git/refs" and method == "POST":
            assert payload == {"ref": "refs/heads/queue/demo", "sha": PIN}
            self.head = PIN
            return {}
        if route.startswith(board + "?ref="):
            sha = route.split("=")[1]
            if sha not in self.versions:
                raise pool.ApiError(404, route)
            return file_response(self.versions[sha])
        if route == board and method == "PUT":
            if self.before_put:
                callback, self.before_put = self.before_put, None
                callback()
            assert payload["branch"] == "queue/demo"
            current = self.versions.get(self.head)
            expected = file_response(current)["sha"] if current else None
            if payload.get("sha") != expected:
                raise pool.ApiError(409, route)
            self.head = f"{len(self.versions) + 1:040x}"
            self.versions[self.head] = base64.b64decode(payload["content"]).decode()
            self.commit_messages.append(payload["message"])
            return {"commit": {"sha": self.head}}
        if route == "pulls/24":
            return self.pull
        if route.startswith("pulls/24/files?per_page=100&page="):
            return self.files[int(route.rsplit("=", 1)[1]) - 1]
        if route == f"contents/{self.path}?ref={MERGE}":
            if not self.evidence_exists:
                raise pool.ApiError(404, route)
            return {"type": "file"}
        if route.startswith("issues/"):
            number = int(route.split("/")[1])
            if number not in self.issues:
                raise pool.ApiError(404, route)
            if method == "PATCH":
                assert payload == {"state": "closed", "state_reason": "completed"}
                assert " | Accepted | " in self.versions[self.head]
                if self.close_fails:
                    raise pool.ApiError(503, route)
                self.issues[number]["state"] = "closed"
            return self.issues[number].copy()
        raise AssertionError(f"Unexpected {method} {route}")


class ResearchPoolTests(unittest.TestCase):
    def setUp(self):
        self.config = manifest()
        self.issues = {PANEL: 11, DRAWER: 12}
        self.github = GitHub(self.config)
        self.pool = pool.Pool(FOLDER, self.config, self.github)
        self.pool.initialize(PIN, self.issues)

    def rows(self):
        return pool.parse_board(self.pool.run("status"), self.config, self.pool.cards)[1]

    def test_schema_one_board_retains_exact_published_markdown_and_skips_projection(self):
        # Captured from the renderer at the 0024 planning merge for this fixture.
        self.assertEqual(hashlib.sha256(self.pool.run("status").encode()).hexdigest(),
                         "d890a6bc49ae68e3b4423d47e92d7479ccf380918dbf1dfe42953bca7aac9d5f")
        self.pool.project_sync = lambda *_: self.fail("Schema 1 attempted a Project update")
        self.pool.run("claim", PANEL, "02", "legacy")
        self.pool.run("release", PANEL, "02", "legacy")
        with self.assertRaisesRegex(ValueError, "schema 2"):
            self.pool.run("pull", slot="02", session="schema-one")
        head = self.github.head
        with self.assertRaisesRegex(ValueError, "schema 2"):
            self.pool.run("repair", PANEL, "02", "legacy-repair", 24, reason="checks-failed")
        self.assertEqual(self.github.head, head)

    def test_initialization_replays_without_erasing_work(self):
        self.pool.run("claim", PANEL, "02", "first")
        head = self.github.head
        self.assertEqual(self.pool.initialize(PIN, self.issues), head)
        self.assertEqual(self.rows()[PANEL].state, "Doing")
        for issues in ({PANEL: 11}, {PANEL: 11, DRAWER: 11}, {PANEL: 12, DRAWER: 11}):
            with self.subTest(issues=issues), self.assertRaises(ValueError):
                self.pool.initialize(PIN, issues)
        self.github.main_base = "0" * 40
        with self.assertRaisesRegex(ValueError, "outside main"):
            self.pool.initialize(PIN, self.issues)
        self.assertEqual(self.github.head, head)

    def test_same_card_race_has_one_winner_even_with_one_github_login(self):
        self.github.before_put = lambda: self.pool.run("claim", PANEL, "03", "winner")
        with self.assertRaisesRegex(ValueError, "Doing for slot 03"):
            self.pool.run("claim", PANEL, "02", "contender")
        head = self.github.head
        self.assertIn(head, self.pool.run("claim", PANEL, "03", "winner"))
        self.assertEqual(self.github.head, head)
        for command in ("release", "submit"):
            with self.subTest(command=command), self.assertRaisesRegex(ValueError, "do not own"):
                self.pool.run(command, PANEL, "03", "wrong-session", 24)
        self.assertEqual(self.rows()[PANEL], pool.Card(11, "Doing", "03", "winner", generation=1))

    def test_different_cards_can_retry_after_a_conflict_but_one_slot_cannot_hold_both(self):
        self.github.before_put = lambda: self.pool.run("claim", DRAWER, "04", "drawer")
        self.pool.run("claim", PANEL, "02", "panel")
        self.assertEqual({r.slot for r in self.rows().values()}, {"02", "04"})
        self.pool.run("release", DRAWER, "04", "drawer")
        with self.assertRaisesRegex(ValueError, "Doing card"):
            self.pool.run("claim", DRAWER, "02", "another-session")
        self.pool.run("submit", PANEL, "02", "panel", 24)
        head = self.github.head
        self.assertIn(head, self.pool.run("submit", PANEL, "02", "panel", 24))
        self.assertEqual(self.github.head, head)
        self.assertEqual(self.github.issue_state, "open")
        with self.assertRaisesRegex(ValueError, "fresh session"):
            self.pool.run("claim", DRAWER, "02", "panel")
        self.pool.run("claim", DRAWER, "02", "new-card")
        self.assertEqual([r.state for r in self.rows().values()], ["Review", "Doing"])

    def test_stale_claim_cannot_survive_an_intervening_claim_and_release(self):
        def intervening_work():
            self.pool.run("claim", PANEL, "04", "lease")
            self.pool.run("release", PANEL, "04", "lease")
        self.github.before_put = intervening_work
        with self.assertRaisesRegex(ValueError, "changed during"):
            self.pool.run("claim", PANEL, "03", "stale")
        self.assertEqual(self.rows()[PANEL], pool.Card(issue=11, generation=2))
        self.pool.run("claim", PANEL, "03", "fresh")
        with self.assertRaisesRegex(ValueError, "do not own"):
            self.pool.run("release", PANEL, "04", "lease")

    def test_accept_checks_changed_files_on_later_pages_and_repairs_issue_after_failure(self):
        self.pool.run("claim", PANEL, "02", "test")
        self.pool.run("submit", PANEL, "02", "test", 24)
        self.github.close_fails = True
        with self.assertRaisesRegex(ValueError, "Repeat accept"):
            self.pool.run("accept", PANEL, pr=24)
        head = self.github.head
        self.assertEqual(self.rows()[PANEL], pool.Card(11, "Accepted", "02", "test", 24, MERGE, 3))
        self.assertEqual(self.github.issue_state, "open")
        self.github.close_fails = False
        self.assertIn(head, self.pool.run("accept", PANEL, pr=24))
        self.assertEqual(self.github.head, head)
        self.assertEqual(self.github.issue_state, "closed")
        link = f"[{MERGE}]({pool.WEB}/blob/{MERGE}/{self.github.path})"
        board = self.pool.run("status")
        self.assertIn(link, board)
        with self.assertRaisesRegex(ValueError, "canonical Markdown"):
            pool.parse_board(board.replace(self.github.path, "other/README.md"), self.config, self.pool.cards)

    def test_init_requires_a_real_issue_with_one_exact_card_marker_before_creating_a_branch(self):
        expected = self.github.issues[11]["body"].splitlines()[0]
        for changes in ({"pull_request": {"url": "https://example.org/pull/11"}}, {"body": "Other Issue"},
                        {"body": f" {expected}"}, {"body": f"{expected} extra"}, {"body": expected.replace(PANEL, DRAWER)},
                        {"body": f"{expected}\n{expected.replace(PANEL, DRAWER)}"}):
            with self.subTest(changes=changes):
                gh = GitHub(self.config)
                gh.issues[11].update(changes)
                with self.assertRaisesRegex(ValueError, "exact line"):
                    pool.Pool(FOLDER, self.config, gh).initialize(PIN, self.issues)
                self.assertIsNone(gh.head)

    def test_accept_rechecks_issue_identity_before_the_board_write_and_before_issue_closure(self):
        self.pool.run("claim", PANEL, "02", "claim")
        self.pool.run("submit", PANEL, "02", "claim", 24)
        issue = self.github.issues[11]
        original_body = issue["body"]
        issue["body"] = issue["body"].replace(PANEL, DRAWER)
        head = self.github.head
        with self.assertRaisesRegex(ValueError, "exact line"):
            self.pool.run("accept", PANEL, pr=24)
        self.assertEqual(self.github.head, head)
        issue["body"] = original_body
        self.github.before_put = lambda: issue.update(body="Marker removed during acceptance.")
        with self.assertRaisesRegex(ValueError, "exact line"):
            self.pool.run("accept", PANEL, pr=24)
        self.assertEqual(self.rows()[PANEL].state, "Accepted")
        self.assertEqual(self.github.issue_state, "open")
        head = self.github.head
        issue["body"] = original_body
        self.assertIn(head, self.pool.run("accept", PANEL, pr=24))
        self.assertEqual(self.github.issue_state, "closed")

    def test_accept_rejects_wrong_pr_base_missing_or_removed_evidence(self):
        self.pool.run("claim", PANEL, "02", "test")
        self.pool.run("submit", PANEL, "02", "test", 24)
        head = self.github.head
        with self.assertRaises(ValueError):
            self.pool.run("accept", PANEL, pr=25)
        self.github.pull["merged"] = False
        with self.assertRaisesRegex(ValueError, "must be merged"):
            self.pool.run("accept", PANEL, pr=24)
        self.github.pull["merged"] = True
        self.github.pull["base"]["ref"] = "queue/demo"
        with self.assertRaisesRegex(ValueError, "must target"):
            self.pool.run("accept", PANEL, pr=24)
        self.github.pull["base"]["ref"] = "main"
        self.github.evidence_exists = False
        with self.assertRaises(pool.ApiError):
            self.pool.run("accept", PANEL, pr=24)
        self.github.evidence_exists = True
        self.github.files[-1][0]["status"] = "removed"
        with self.assertRaisesRegex(ValueError, "no change delivering"):
            self.pool.run("accept", PANEL, pr=24)
        self.assertEqual(self.github.head, head)
        self.assertEqual(self.github.issue_state, "open")

    def test_submission_releases_only_a_real_card_pr_and_never_closes_the_issue(self):
        self.pool.run("claim", PANEL, "02", "pr-check")
        self.github.pull.update(merged=False, state="closed")
        with self.assertRaisesRegex(ValueError, "closed without a merge"):
            self.pool.run("submit", PANEL, "02", "pr-check", 24)
        self.github.pull["state"] = "open"
        self.github.files = [[]]
        with self.assertRaisesRegex(ValueError, "no change delivering"):
            self.pool.run("submit", PANEL, "02", "pr-check", 24)
        self.assertEqual(self.rows()[PANEL].state, "Doing")
        self.github.files = [[dict(filename=self.github.path, status="added")]]
        receipt = self.pool.run("submit", PANEL, "02", "pr-check", 24)
        self.assertIn("slot 02 · session pr-check", receipt)
        self.assertIn("/pull/24", receipt)
        self.assertEqual(self.github.issue_state, "open")

    def test_invalid_manifest_and_drifted_board_are_rejected_before_writes(self):
        variants = []
        for field, value in (("key", PANEL), ("key", "../bad"), ("directory", "outside"),
                             ("directory", self.config["cards"][0]["directory"]), ("boundary", "")):
            cfg = manifest()
            cfg["cards"][1][field] = value
            variants.append(cfg)
        variants.extend([{**manifest(), "workers": ["02", "02"]}, {**manifest(), "curator": "03"},
                         {**manifest(), "board_branch": "main"}])
        for cfg in variants:
            with self.subTest(cfg=cfg), self.assertRaises(ValueError):
                pool.validate_manifest(cfg)
        head = self.github.head
        self.github.config["cards"][0]["boundary"] = "another plan"
        with self.assertRaisesRegex(ValueError, "published planning revision"):
            self.pool.run("claim", PANEL, "02", "test")
        self.github.config = deepcopy(self.config)
        self.github.versions[head] += "A manual queue amendment.\n"
        with self.assertRaisesRegex(ValueError, "canonical Markdown"):
            self.pool.run("claim", PANEL, "02", "test")
        self.assertEqual(self.github.head, head)


def peer_manifest(keys=(PANEL, DRAWER, "studio/layers", "audio/dock"), workers=("01", "02", "03", "04")):
    cards = []
    for key in keys:
        app, surface = key.split("/")
        comparison = app == "comparison"
        directory = f"ideas/refs/comparisons/{surface}" if comparison else f"ideas/refs/apps/41-{app}/containers/{surface}"
        cards.append(dict(key=key, app=app, surface=surface, group="Comparison" if comparison else "Study",
                          source="https://example.org", boundary="One scope", directory=directory))
    rotation = dict(zip(workers, (*workers[1:], workers[0]))) if len(workers) > 1 else {workers[0]: "coordinator"}
    return dict(schema=2, board_branch="queue/demo", workers=list(workers), reviewers=rotation, cards=cards)


class PeerGitHub(GitHub):
    def __init__(self, config):
        super().__init__(config)
        self.prs = {card["key"]: 101 + i for i, card in enumerate(config["cards"])}
        self.paths = {self.prs[card["key"]]: card["directory"] + "/README.md" for card in config["cards"]}
        self.changed = {pr: [[{"filename": path, "status": "added"}]] for pr, path in self.paths.items()}
        self.pulls = {pr: {"state": "closed", "merged": True,
                           "base": {"ref": "main", "repo": {"full_name": pool.REPO}},
                           "merge_commit_sha": f"{pr:040x}"} for pr in self.paths}

    def __call__(self, route, method="GET", payload=None):
        if route.startswith("pulls/"):
            number, _, files = route.removeprefix("pulls/").partition("/")
            pr = int(number)
            if pr not in self.changed:
                raise pool.ApiError(404, route)
            if files:
                return self.changed[pr][int(files.rsplit("=", 1)[1]) - 1]
            return self.pulls[pr]
        if route.startswith("contents/") and "/README.md?ref=" in route:
            path, sha = route.removeprefix("contents/").split("?ref=")
            if self.paths.get(int(sha, 16)) != path:
                raise pool.ApiError(404, route)
            return {"type": "file"}
        return super().__call__(route, method, payload)


class PeerPoolTests(unittest.TestCase):
    def open_pool(self, cfg=None, projection=None):
        self.config = cfg or peer_manifest()
        self.gh = PeerGitHub(self.config)
        self.pool = pool.Pool(FOLDER, self.config, self.gh, project_sync=projection)
        self.pool.initialize(PIN, {card["key"]: i for i, card in enumerate(self.config["cards"], 11)})

    def submit(self, key, slot):
        self.pool.run("claim", key, slot, f"attempt-{slot}")
        self.pool.run("submit", key, slot, f"attempt-{slot}", self.gh.prs[key])

    def accept(self, key, slot, **kwargs):
        return self.pool.run("accept", key, slot, pr=self.gh.prs[key], **kwargs)

    def review_for_repair(self, cfg, projection=None):
        self.open_pool(cfg, projection)
        pr = self.gh.prs[PANEL]
        self.gh.pulls[pr].update(merged=False, state="open")
        self.submit(PANEL, "01")
        return pr

    def test_two_repairs_race_for_one_pr_and_the_loser_can_pull_independent_work(self):
        dependent = "comparison/panel"
        cfg = peer_manifest((PANEL, DRAWER, dependent))
        cfg["dependencies"] = {dependent: [PANEL]}
        pr = self.review_for_repair(cfg)
        generation = self.pool.read_state(PANEL)[1].generation
        writes = len(self.gh.versions)
        barrier, lock, worker = Barrier(2), Lock(), local()

        def concurrent_api(route, method="GET", payload=None):
            if method == "PUT" and not getattr(worker, "arrived", False):
                worker.arrived = True
                barrier.wait(timeout=5)
            with lock:
                return self.gh(route, method, payload)

        def compete(slot):
            client = pool.Pool(FOLDER, self.config, concurrent_api)
            try:
                return client.run("repair", PANEL, slot, f"repair-{slot}", pr, reason="conflict",
                                  takeover=True, expect_generation=generation), ""
            except ValueError as error:
                return "", str(error)

        with ThreadPoolExecutor(max_workers=2) as executor:
            results = dict(zip(("02", "03"), executor.map(compete, ("02", "03"))))
        repaired = self.pool.read_state(PANEL)[1]
        self.assertEqual((repaired.state, repaired.pr, repaired.generation), ("Doing", pr, generation + 1))
        self.assertEqual(len(self.gh.versions), writes + 1)
        self.assertIn("conflict", self.gh.commit_messages[-1])
        winner = repaired.slot
        loser, = set(results) - {winner}
        self.assertIn("conflict", results[winner][0])
        self.assertIn(f"slot {winner}", results[loser][1])
        self.assertEqual(self.pool.read_state(dependent)[1].state, "Blocked")
        self.assertIn(f"{DRAWER} Doing", self.pool.run("pull", slot=loser, session=f"other-{loser}"))
        self.assertEqual(self.pool.read_state(dependent)[1].state, "Blocked")

    def test_repair_rejects_bad_state_pr_reason_or_session_without_a_write(self):
        self.open_pool()
        pr = self.gh.prs[PANEL]
        self.gh.pulls[pr].update(state="open", merged=False)

        def reject(message, **overrides):
            args = dict(slot="01", session="new-repair", pr=pr, reason="checks-failed")
            head = self.gh.head
            with self.assertRaisesRegex(ValueError, message):
                self.pool.run("repair", PANEL, **{**args, **overrides})
            self.assertEqual(self.gh.head, head)

        reject("Ready")
        self.pool.run("claim", PANEL, "01", "original")
        reject("Doing")
        self.pool.run("submit", PANEL, "01", "original", pr)
        reject("repair reason", reason="unknown")
        reject("original PR", pr=pr + 1)
        reject("fresh session", session="original")
        reject("takeover", slot="02")
        reject("expect-generation", slot="02", takeover=True)
        reject("expect-generation", slot="02", expect_generation=2)
        self.pool.run("claim", DRAWER, "01", "another-card")
        reject("already holds")
        self.pool.run("release", DRAWER, "01", "another-card")
        reject("fresh session", session="another-card")
        pull = self.gh.pulls[pr]
        for state, merged in (("closed", False), ("closed", True)):
            pull.update(state=state, merged=merged)
            reject("open and unmerged")
        pull.update(state="open", merged=False)
        for repo, ref in ((pool.REPO, "dev"), ("another/repo", "main")):
            pull["base"] = {"ref": ref, "repo": {"full_name": repo}}
            reject("must target")
        pull.update(state="closed", merged=True, base={"ref": "main", "repo": {"full_name": pool.REPO}})
        self.accept(PANEL, "02")
        reject("Accepted")

    def test_repair_retry_and_takeover_fence_every_displaced_attempt(self):
        pr = self.review_for_repair(peer_manifest())
        original = self.pool.read_state(PANEL)[1]
        own = self.pool.run("repair", PANEL, "01", "own", pr, reason="checks-failed")
        repaired = self.pool.read_state(PANEL)[1]
        self.assertEqual(repaired.released, ("01/attempt-01",))
        self.assertEqual(repaired.generation, original.generation + 1)
        self.assertIn(f"{pool.WEB}/issues/{original.issue}", own)
        self.assertIn(f"{pool.WEB}/pull/{pr}", own)
        head = self.gh.head
        self.assertEqual(own, self.pool.run("repair", PANEL, "01", "own", pr, reason="checks-failed"))
        with self.assertRaisesRegex(ValueError, "takeover"):
            self.pool.run("repair", PANEL, "01", "different-session", pr, reason="conflict")
        takeover = dict(slot="02", session="replacement", pr=pr, reason="changes-requested", takeover=True)
        with self.assertRaisesRegex(ValueError, "stale"):
            self.pool.run("repair", PANEL, **takeover, expect_generation=original.generation)
        self.assertEqual(self.gh.head, head)
        won = self.pool.run("repair", PANEL, **takeover, expect_generation=repaired.generation)
        head = self.gh.head
        row = self.pool.read_state(PANEL)[1]
        self.assertEqual((row.issue, row.pr, row.slot, row.session), (original.issue, pr, "02", "replacement"))
        self.assertEqual(row.released, ("01/attempt-01", "01/own"))
        self.assertEqual(row.generation, repaired.generation + 1)
        self.assertEqual(won, self.pool.run("repair", PANEL, **takeover, expect_generation=repaired.generation))
        with self.assertRaisesRegex(ValueError, "stale"):
            self.pool.run("repair", PANEL, **takeover, expect_generation=original.generation)
        for old in ("attempt-01", "own"):
            for action in ("submit", "release"):
                with self.subTest(old=old, action=action), self.assertRaisesRegex(ValueError, "do not own"):
                    self.pool.run(action, PANEL, "01", old, pr)
            with self.assertRaisesRegex(ValueError, "fresh session"):
                self.pool.run("repair", PANEL, "01", old, pr, reason="conflict", takeover=True, expect_generation=row.generation)
            self.assertIn("was released", self.pool.run("pull", slot="01", session=old))
        self.assertEqual(self.gh.head, head)

    def test_repair_resubmits_same_pr_admits_author_outputs_and_unblocks_only_after_independent_acceptance(self):
        dependent = "comparison/panel"
        cfg = peer_manifest((PANEL, dependent))
        cfg.update(dependencies={dependent: [PANEL]}, dispatch_slots=["01", "04"], native_project={"owner": "test", "number": 3})
        projected = []
        pr = self.review_for_repair(cfg, lambda q, k: projected.append((k, q.read_state(k)[1].state)))
        projected.clear()
        for slot in ("02", "04"):
            generation = self.pool.read_state(PANEL)[1].generation
            self.pool.run("repair", PANEL, slot, f"fix-{slot}", pr, reason="conflict", takeover=True,
                          expect_generation=generation)
        self.assertEqual(projected, [(PANEL, "Doing"), (PANEL, "Doing")])
        self.pool.run("repair", PANEL, "04", "fix-04", pr, reason="conflict")
        self.assertEqual(len(projected), 2)
        head = self.gh.head
        with self.assertRaisesRegex(ValueError, "resubmitted or taken over"):
            self.pool.run("release", PANEL, "04", "fix-04")
        with self.assertRaisesRegex(ValueError, "original PR"):
            self.pool.run("submit", PANEL, "04", "fix-04", pr + 1)
        files = self.gh.changed[pr][0]
        for author in ("01", "04"):
            files.append({"filename": f"{FOLDER}/outputs/{author}.md", "status": "modified"})
        for excluded in ("02", "03"):
            files.append({"filename": f"{FOLDER}/outputs/{excluded}.md", "status": "modified"})
            with self.assertRaisesRegex(ValueError, "outside the scope"):
                self.pool.run("submit", PANEL, "04", "fix-04", pr)
            files.pop()
        self.assertEqual(self.gh.head, head)
        self.pool.run("submit", PANEL, "04", "fix-04", pr)
        self.assertEqual((self.pool.read_state(PANEL)[1].state, self.pool.read_state(dependent)[1].state), ("Review", "Blocked"))
        head = self.gh.head
        self.gh.pulls[pr].update(state="closed", merged=True)
        for author in ("01", "02", "04"):
            with self.subTest(author=author), self.assertRaisesRegex(ValueError, "author"):
                self.accept(PANEL, author, cover_for=None if author == "01" else "01")
        self.assertEqual(self.gh.head, head)
        self.accept(PANEL, "03", cover_for="01")
        accepted = self.gh.head
        self.assertEqual(self.pool.read_state(dependent)[1], pool.Card(12, "Ready", generation=1))
        self.accept(PANEL, "03", cover_for="01")
        self.assertEqual(self.gh.head, accepted)
        self.assertEqual(self.pool.read_state(PANEL)[1].accepted_by, "03")

    def test_contending_pulls_commit_one_distinct_lease_per_worker(self):
        for count in (4, 8):
            with self.subTest(workers=count):
                self.check_contending_pulls(count)

    def check_contending_pulls(self, count):
        workers = [f"{i:02}" for i in range(1, count + 1)]
        keys = [f"studio/surface-{i}" for i in range(1, count + 1)]
        self.open_pool(peer_manifest(keys, workers))
        start, lock, worker = Barrier(count), Lock(), local()

        def concurrent_api(route, method="GET", payload=None):
            if method == "PUT" and not getattr(worker, "arrived", False):
                worker.arrived = True
                start.wait(timeout=5)  # Each client has read the same initial head/blob.
            with lock:
                return self.gh(route, method, payload)

        def pull(slot):
            client = pool.Pool(FOLDER, self.config, concurrent_api)
            return client.run("pull", slot=slot, session="token-" + slot)

        with ThreadPoolExecutor(max_workers=count) as executor:
            receipts = list(executor.map(pull, self.config["workers"]))
        keys = [receipt.split()[0] for receipt in receipts]
        self.assertEqual(set(keys), set(self.pool.cards))
        self.assertEqual(len(self.gh.versions), count + 1)  # One board creation plus one update per worker.
        for slot, key, receipt in zip(self.config["workers"], keys, receipts):
            row = self.pool.read_state(key)[1]
            self.assertEqual((row.slot, row.session, row.state), (slot, "token-" + slot, "Doing"))
            self.assertIn(f"{pool.WEB}/issues/{row.issue}", receipt)
            self.assertIn(f"reviewer {self.config['reviewers'][slot]}", receipt)
            self.assertIn(f"{pool.WEB}/commit/", receipt)

    def test_same_token_recovers_current_submitted_and_accepted_receipts_without_another_claim(self):
        self.open_pool()
        self.gh.before_put = lambda: self.pool.run("pull", slot="01", session="race")
        self.pool.run("pull", slot="01", session="race")
        head = self.gh.head
        self.assertIn(head, self.pool.run("pull", slot="01", session="race"))
        with self.assertRaisesRegex(ValueError, "Doing card"):
            self.pool.run("pull", slot="01", session="competing")
        with self.assertRaisesRegex(ValueError, "belongs to slot"):
            self.pool.run("pull", slot="02", session="race")
        self.assertEqual(self.gh.head, head)
        self.pool.run("submit", PANEL, "01", "race", self.gh.prs[PANEL])
        self.pool.run("pull", slot="01", session="new-token")
        held = self.gh.head
        self.assertIn(f"{PANEL} Review", self.pool.run("pull", slot="01", session="race"))
        self.assertEqual(self.gh.head, held)
        self.accept(PANEL, "02")
        accepted = self.gh.head
        self.assertIn(f"{PANEL} Accepted", self.pool.run("pull", slot="01", session="race"))
        self.assertEqual(self.gh.head, accepted)
        self.assertEqual(self.pool.read_state(DRAWER)[1].session, "new-token")

    def test_released_tokens_stay_spent_after_another_worker_reclaims_the_task(self):
        self.open_pool()
        self.pool.run("pull", slot="01", session="old")
        self.pool.run("release", PANEL, "01", "old")
        self.pool.run("pull", slot="03", session="new")
        head = self.gh.head
        self.assertIn("was released", self.pool.run("pull", slot="01", session="old"))
        with self.assertRaisesRegex(ValueError, "fresh session"):
            self.pool.run("claim", DRAWER, "01", "old")
        self.assertEqual(self.gh.head, head)
        self.assertEqual(self.pool.read_state(PANEL)[1].session, "new")

    def test_fan_in_fan_out_is_atomic_and_projection_can_repair_newly_ready_dependents(self):
        both, single = "comparison/both", "comparison/single"
        cfg = peer_manifest((PANEL, DRAWER, both, single))
        cfg["dependencies"] = {both: [PANEL, DRAWER], single: [DRAWER]}
        cfg["native_project"] = {"owner": "fixture", "number": 3}
        projections = []
        self.open_pool(cfg, lambda q, k: projections.append((k, q.read_state(k)[1].state)))
        board = self.pool.run("status")
        self.assertIn("Ready 2 · Blocked 2", board)
        self.assertIn(f"[{PANEL}]({pool.WEB}/issues/11) (Ready)", board)
        head = self.gh.head
        with self.assertRaisesRegex(ValueError, "Blocked.*issues/11.*issues/12"):
            self.pool.run("claim", both, "01", "premature")
        self.assertEqual(self.gh.head, head)
        self.submit(PANEL, "01")
        self.submit(DRAWER, "02")
        count = len(self.gh.versions)
        no_work = self.pool.run("pull", slot="03", session="waiting")
        self.assertIn("No Ready cards", no_work)
        self.assertIn("status --slot 03", no_work)
        self.assertEqual(len(self.gh.versions), count)
        # Both reviews start from the same queue revision; the nested acceptance wins the first comparison.
        self.gh.before_put = lambda: self.accept(PANEL, "02")
        self.accept(DRAWER, "03")
        self.assertEqual(len(self.gh.versions), count + 2)
        self.assertEqual(self.pool.read_state(both)[1].state, "Ready")
        self.assertEqual(self.pool.read_state(single)[1].state, "Ready")
        self.assertEqual(self.pool.read_state(both)[1].generation, 1)
        for key in (both, single):
            self.assertIn((key, "Ready"), projections)
        accepted_head = self.gh.head
        projections.clear()
        self.accept(DRAWER, "03")
        self.assertEqual(self.gh.head, accepted_head)
        self.assertEqual(set(projections), {(DRAWER, "Accepted"), (both, "Ready"), (single, "Ready")})
        projections.clear()
        self.pool.run("sync", DRAWER)
        self.assertEqual(set(projections), {(DRAWER, "Accepted"), (both, "Ready"), (single, "Ready")})
        self.assertIn(f"{both} Doing", self.pool.run("pull", slot="03", session="waiting"))

    def test_projection_failure_preserves_claim_and_explicit_sync_never_claims(self):
        cfg = peer_manifest()
        cfg["native_project"] = {"owner": "fixture", "number": 3}

        def fail_sync(_queue, _key):
            raise RuntimeError("temporarily unavailable")
        self.open_pool(cfg, fail_sync)
        receipt = self.pool.run("pull", slot="01", session="durable")
        self.assertIn(f"{PANEL} Doing", receipt)
        self.assertIn(f"sync {PANEL}", receipt)
        head = self.gh.head
        with self.assertRaisesRegex(ValueError, "Project update pending"):
            self.pool.run("sync", PANEL)
        self.assertIn(f"{PANEL} Doing", self.pool.run("pull", slot="01", session="durable"))
        self.pool.project_sync = lambda q, k: self.assertEqual(q.read_state(k)[1].session, "durable")
        self.assertIn("Project synchronized", self.pool.run("sync", PANEL))
        self.assertEqual(self.gh.head, head)

    def test_inbox_review_fallback_and_actual_reviewer_remain_auditable(self):
        self.open_pool()
        self.submit(PANEL, "01")
        self.pool.run("pull", slot="02", session="reviewer-own-work")
        inbox = self.pool.run("status", slot="02")
        self.assertIn(f"{DRAWER} Doing", inbox)
        self.assertIn(f"Incoming Review\n{PANEL} Review", inbox)
        self.assertIn(f"{pool.WEB}/pull/{self.gh.prs[PANEL]}", inbox)
        self.assertIn(f"{pool.WEB}/issues/11", inbox)
        head = self.gh.head
        for slot, cover in (("01", "02"), ("03", None), ("coordinator", None), ("03", "04")):
            with self.subTest(slot=slot, cover=cover), self.assertRaisesRegex(ValueError, "designated reviewer"):
                self.accept(PANEL, slot, cover_for=cover)
        self.assertEqual(self.gh.head, head)
        receipt = self.accept(PANEL, "03", cover_for="02")
        self.assertIn("reviewer 02", receipt)
        self.assertIn("accepted by 03", receipt)
        self.assertEqual(self.pool.read_state(PANEL)[1].accepted_by, "03")
        self.assertNotIn(PANEL, self.pool.run("status", slot="02").split("Incoming Review\n", 1)[1])
        with self.assertRaisesRegex(ValueError, "already accepted"):
            self.accept(PANEL, "02")

    def test_solo_and_unbalanced_eight_worker_rosters_support_explicit_human_review(self):
        singleton = peer_manifest((PANEL,), ("08",))
        self.open_pool(singleton)
        self.submit(PANEL, "08")
        self.assertIn("accepted by coordinator", self.accept(PANEL, "coordinator"))
        cfg = peer_manifest((PANEL,), tuple(f"{n:02}" for n in range(1, 9)))
        cfg.update(dispatch_slots=["01", "02", "03", "04"],
                   reviewers={"01": "02", "02": "03", "03": "04", "04": "01",
                              "05": "01", "06": "02", "07": "03", "08": "04"})
        self.open_pool(cfg)
        self.submit(PANEL, "08")
        self.assertIn("accepted by coordinator", self.accept(PANEL, "coordinator", cover_for="04"))

    def test_scoped_pr_checks_all_pages_and_both_sides_of_renames(self):
        self.open_pool()
        self.pool.run("claim", PANEL, "01", "scope")
        pr = self.gh.prs[PANEL]
        directory = self.pool.cards[PANEL]["directory"]
        first_page = [{"filename": self.gh.paths[pr], "status": "added"}] + [
            {"filename": f"{directory}/example-{n}.png", "status": "added"} for n in range(99)]
        for item in ({"filename": "elsewhere/a.md", "status": "added"},
                     {"filename": f"{directory}/figure.md", "previous_filename": "elsewhere/a.md", "status": "renamed"},
                     {"filename": f"{FOLDER}/outputs/02.md", "status": "modified"}):
            self.gh.changed[pr] = [first_page, [item]]
            with self.subTest(item=item), self.assertRaisesRegex(ValueError, "outside the scope"):
                self.pool.run("submit", PANEL, "01", "scope", pr)
        self.gh.changed[pr] = [first_page, [{"filename": f"{FOLDER}/outputs/01.md", "status": "modified"}]]
        self.pool.run("submit", PANEL, "01", "scope", pr)
        self.gh.changed[pr][1].append({"filename": "README.md", "status": "modified"})
        with self.assertRaisesRegex(ValueError, "outside the scope"):
            self.accept(PANEL, "02")
        cfg = peer_manifest((PANEL,), ("01", "05"))
        cfg["dispatch_slots"] = ["01"]
        self.open_pool(cfg)
        self.pool.run("claim", PANEL, "05", "overflow")
        self.gh.changed[self.gh.prs[PANEL]][0].append({"filename": f"{FOLDER}/outputs/05.md", "status": "modified"})
        with self.assertRaisesRegex(ValueError, "outside the scope"):
            self.pool.run("submit", PANEL, "05", "overflow", self.gh.prs[PANEL])

    def test_manifest_rejects_invalid_dependency_edges_rosters_comparison_paths_and_projection(self):
        for edges in ({PANEL: [PANEL]}, {PANEL: [DRAWER, DRAWER]}, {PANEL: ["unknown/surface"]},
                      {"unknown/surface": [PANEL]}, {PANEL: [DRAWER], DRAWER: [PANEL]}, {PANEL: DRAWER}):
            with self.subTest(edges=edges), self.assertRaises(ValueError):
                pool.validate_manifest({**peer_manifest(), "dependencies": edges})
        for changes in ({"dispatch_slots": []}, {"dispatch_slots": ["02", "02"]}, {"dispatch_slots": ["08"]},
                        {"reviewers": {"01": "01", "02": "03", "03": "04", "04": "01"}},
                        {"workers": ["09"]}, {"native_project": {"owner": "fixture", "number": 0}}):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                pool.validate_manifest({**peer_manifest(), **changes})
        cfg = peer_manifest(("comparison/test",))
        cfg["cards"][0]["directory"] = "ideas/refs/apps/41-comparison/containers/test"
        with self.assertRaisesRegex(ValueError, "evidence directory"):
            pool.validate_manifest(cfg)

    def test_rest_api_allows_successful_no_content_responses(self):
        response = subprocess.CompletedProcess(["gh", "api"], 0, stdout="", stderr="")
        with patch.object(pool.subprocess, "run", return_value=response):
            self.assertIsNone(pool.api("issues/comments/1", "DELETE"))
