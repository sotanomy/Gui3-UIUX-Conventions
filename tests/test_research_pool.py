"""Exercise the research queue's conditional writes and independent evidence gates."""

import base64
from copy import deepcopy
import hashlib
import importlib.util
import json
from pathlib import Path
import unittest


SCRIPT = Path(__file__).resolve().parents[1] / "skills/gui3-plan-and-dispatch/pool.py"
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
        self.before_put = None
        self.issues = {n: dict(number=n, state="open", body=f"<!-- gui3-container-card: {key} -->\nDetails.")
                       for key, n in ((PANEL, 11), (DRAWER, 12))}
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
