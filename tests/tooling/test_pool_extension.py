"""An additive pool publication must preserve leases and the winner of a competing write."""

import base64
from copy import deepcopy
import hashlib
import json
from pathlib import Path
from runpy import run_path
import unittest


TOOLS = Path(__file__).resolve().parents[2] / "tools/workflows/skills/gui3-plan-and-dispatch"
POOL = run_path(str(TOOLS / "pool.py"))
extend = run_path(str(TOOLS / "pool_extension.py"))["extend_pool"]
Pool, Card, ApiError = POOL["Pool"], POOL["Card"], POOL["ApiError"]
FOLDER = "control/iterations/0024"
OLD, NEW, MID = "a" * 40, "b" * 40, "c" * 40
ACCEPTED, DOING, REVIEW, WAITING, OPEN = "app/accepted", "app/doing", "app/review", "app/waiting", "app/open"


def make_card(key):
    surface = key.split("/")[1]
    return dict(key=key, app="app", surface=surface, group="Catalog", source="https://example.org/guide",
                boundary="Single container.", directory=f"ideas/refs/apps/01-app/containers/{surface}")


def file_content(text):
    data = text.encode()
    return dict(type="file", encoding="base64", content=base64.b64encode(data).decode(),
                sha=hashlib.sha1(data).hexdigest())


class Repository:
    def __init__(self):
        old = {"schema": 2, "board_branch": "queue/demo", "workers": ["01", "02", "03", "04"],
               "reviewers": {"01": "02", "02": "03", "03": "04", "04": "01"},
               "native_project": {"owner": "example", "number": 3},
               "cards": [make_card(key) for key in (ACCEPTED, DOING, REVIEW)],
               "dependencies": {DOING: [ACCEPTED]}}
        self.maps = {OLD: old, NEW: deepcopy(old)}
        self.maps[NEW]["cards"] += [make_card(WAITING), make_card(OPEN)]
        self.maps[NEW]["dependencies"].update({WAITING: [DOING, OPEN], OPEN: [ACCEPTED]})
        self.numbers = {key: i for i, key in enumerate((ACCEPTED, DOING, REVIEW, WAITING, OPEN), 10)}
        self.issues = {n: {"number": n, "body": f"<!-- gui3-container-card: {key} -->"}
                       for key, n in self.numbers.items()}
        self.history = {}
        self.head = None
        self.before_put = None
        self.relations = {(OLD, NEW), (NEW, "main"), (OLD, MID), (MID, "main"), (MID, NEW)}
        self.writes = []
        rows = {
            ACCEPTED: Card(10, "Accepted", "01", "accepted-run", 35, "e" * 40, 4, ("04/released-run",), "03"),
            DOING: Card(11, "Doing", "02", "live-run", generation=3, released=("01/old-run",)),
            REVIEW: Card(12, "Review", "03", "review-run", pr=42, generation=2),
        }
        self.save(POOL["render"](OLD, rows, self.pool(OLD).cards, old["reviewers"], old["dependencies"]))

    def pool(self, pin):
        return Pool(FOLDER, self.maps[pin], self, project_sync=lambda pool, key: None)

    def save(self, text):
        self.head = f"{len(self.history) + 1:040x}"
        self.history[self.head] = text
        return self.head

    def __call__(self, route, method="GET", payload=None):
        if route.startswith("compare/"):
            source, target = route.removeprefix("compare/").split("...")
            return {"merge_base_commit": {"sha": source if (source, target) in self.relations else "0" * 40}}
        if route == "git/ref/heads/queue/demo" and self.head is not None:
            return {"object": {"sha": self.head}}
        if route.startswith("issues/") and method == "GET":
            return self.issues[int(route.split("/")[1])]
        if route.startswith(f"contents/{FOLDER}/pool.json?ref="):
            return file_content(json.dumps(self.maps[route.rsplit("=", 1)[1]]))
        if route.startswith(f"contents/{FOLDER}/board.md?ref="):
            return file_content(self.history[route.rsplit("=", 1)[1]])
        if route == f"contents/{FOLDER}/board.md" and method == "PUT":
            if self.before_put:
                callback, self.before_put = self.before_put, None
                callback()
            if payload.get("sha") != file_content(self.history[self.head])["sha"]:
                raise ApiError(409, route)
            self.writes.append(payload["message"])
            return {"commit": {"sha": self.save(base64.b64decode(payload["content"]).decode())}}
        raise ApiError(404, route)


class ExtensionTests(unittest.TestCase):
    def setUp(self):
        self.repo = Repository()
        self.additions = {key: self.repo.numbers[key] for key in (WAITING, OPEN)}

    def test_appending_preserves_state_history_and_acceptance_and_resolves_forward_edges(self):
        previous = self.repo.pool(OLD).snapshot()[-1]
        pool = self.repo.pool(NEW)
        result = pool.extend(NEW, self.additions)
        _, rows = pool.parse_rows(self.repo.history[result])
        self.assertEqual(list(rows), list(self.repo.numbers))
        for key, row in previous.items():
            self.assertEqual(rows[key], row)
        self.assertEqual(rows[WAITING], Card(13, "Blocked"))
        self.assertEqual(rows[OPEN], Card(14))
        self.assertEqual(extend(pool, NEW, self.repo.numbers), result)
        self.assertEqual(extend(pool, NEW, self.additions), result)
        self.assertEqual(len(self.repo.writes), 1)

    def test_a_concurrent_release_retries_against_fresh_rows(self):
        prior = self.repo.pool(OLD)
        self.repo.before_put = lambda: prior.run("release", DOING, slot="02", session="live-run")
        pool = self.repo.pool(NEW)
        commit = extend(pool, NEW, self.repo.numbers)
        _, rows = pool.parse_rows(self.repo.history[commit])
        self.assertEqual(rows[DOING].state, "Ready")
        self.assertEqual(rows[DOING].generation, 4)
        self.assertEqual(rows[DOING].released, ("01/old-run", "02/live-run"))
        self.assertEqual(rows[WAITING].state, "Blocked")
        self.assertEqual(len(self.repo.writes), 2)

    def test_last_prerequisite_accepted_during_extension_opens_new_row(self):
        self.repo.maps[NEW]["dependencies"][WAITING] = [REVIEW]
        prior = self.repo.pool(OLD)

        def peer_accepts():
            _, blob, _, pin, rows = prior.snapshot()
            rows[REVIEW] = rows[REVIEW]._replace(state="Accepted", merge="d" * 40, accepted_by="04", generation=3)
            prior.put(pin, rows, "Peer accepted prerequisite", expected=blob)

        self.repo.before_put = peer_accepts
        pool = self.repo.pool(NEW)
        commit = pool.extend(NEW, self.additions)
        _, rows = pool.parse_rows(self.repo.history[commit])
        self.assertEqual(rows[WAITING], Card(13))
        self.assertEqual((rows[REVIEW].state, rows[REVIEW].accepted_by), ("Accepted", "04"))

    def test_identical_concurrent_extensions_create_only_one_commit(self):
        pool = self.repo.pool(NEW)
        self.repo.before_put = lambda: extend(pool, NEW, self.additions)
        commit = extend(pool, NEW, self.repo.numbers)
        self.assertEqual(commit, self.repo.head)
        self.assertEqual(len(self.repo.writes), 1)

    def test_another_winning_pin_is_never_overwritten_even_if_it_is_a_valid_prefix(self):
        middle = deepcopy(self.repo.maps[OLD])
        middle["cards"].append(make_card(WAITING))
        middle["dependencies"][WAITING] = [DOING]
        self.repo.maps[MID] = middle
        self.repo.maps[NEW]["dependencies"][WAITING] = [DOING]
        self.repo.before_put = lambda: extend(self.repo.pool(MID), MID, {WAITING: 13})
        with self.assertRaisesRegex(ValueError, "Another extension"):
            extend(self.repo.pool(NEW), NEW, self.additions)
        self.assertEqual(self.repo.pool(MID).snapshot()[3], MID)
        self.assertEqual(len(self.repo.writes), 1)
        extend(self.repo.pool(NEW), NEW, {OPEN: 14})
        self.assertEqual(len(self.repo.writes), 2)

    def test_wrong_issue_numbers_or_an_unmarked_issue_cannot_write(self):
        invalid = [{WAITING: 13}, {WAITING: 13, OPEN: True}, {WAITING: 10, OPEN: 14},
                   {**self.repo.numbers, ACCEPTED: 9}]
        for mapping in invalid:
            with self.subTest(mapping=mapping), self.assertRaises(ValueError):
                extend(self.repo.pool(NEW), NEW, mapping)
        self.repo.issues[14]["body"] = "ordinary issue"
        with self.assertRaisesRegex(ValueError, "Expected Issue #14"):
            extend(self.repo.pool(NEW), NEW, self.additions)
        self.assertEqual(self.repo.writes, [])

    def test_replay_detects_different_bindings_for_the_same_published_pin(self):
        pool = self.repo.pool(NEW)
        extend(pool, NEW, self.additions)
        with self.assertRaisesRegex(ValueError, "different Issue bindings"):
            extend(pool, NEW, {**self.additions, OPEN: 19})
        self.assertEqual(len(self.repo.writes), 1)

    def test_old_configuration_cards_and_edges_are_frozen(self):
        def reorder(manifest):
            manifest["cards"][0], manifest["cards"][1] = manifest["cards"][1], manifest["cards"][0]

        cases = [
            lambda m: m["cards"][0].update(boundary="changed scope"),
            reorder,
            lambda m: m["dependencies"].update({DOING: []}),
            lambda m: m["dependencies"].update({REVIEW: [ACCEPTED]}),
            lambda m: m["native_project"].update(number=4),
            lambda m: m["reviewers"].update({"01": "03"}),
        ]
        for change in cases:
            repo = Repository()
            change(repo.maps[NEW])
            with self.subTest(change=change), self.assertRaises(ValueError):
                extend(repo.pool(NEW), NEW, self.additions)
            self.assertEqual(repo.writes, [])

    def test_proposal_requires_a_valid_complete_graph_and_a_descendant_on_main(self):
        self.repo.maps[NEW]["dependencies"][OPEN] = [WAITING]
        with self.assertRaisesRegex(ValueError, "Cyclic"):
            self.repo.pool(NEW)
        for relation, message in [((OLD, NEW), "descend"), ((NEW, "main"), "on main")]:
            repo = Repository()
            repo.relations.remove(relation)
            with self.subTest(relation=relation), self.assertRaisesRegex(ValueError, message):
                extend(repo.pool(NEW), NEW, self.additions)
            self.assertEqual(repo.writes, [])

    def test_a_missing_queue_cannot_be_implicitly_initialized(self):
        self.repo.head = None
        with self.assertRaisesRegex(ValueError, "initialized queue"):
            extend(self.repo.pool(NEW), NEW, self.additions)
        self.assertEqual(self.repo.writes, [])


if __name__ == "__main__":
    unittest.main()
