"""Rehearse a held PR, a competing repair and a dependent against one offline GitHub service."""

import unittest

if __package__:
    from .test_pool_merge_gate import GATE, NAMES, GateGitHub
    from .test_research_pool import DRAWER, FOLDER, PANEL, PIN, PeerGitHub, peer_manifest, pool
else:
    from test_pool_merge_gate import GATE, NAMES, GateGitHub
    from test_research_pool import DRAWER, FOLDER, PANEL, PIN, PeerGitHub, peer_manifest, pool


COMPARISON = "comparison/panel-and-drawer"


class RehearsalGitHub(PeerGitHub):
    """The queue and the gate read the same PR, changed files, checks and review comments."""

    def __init__(self, manifest):
        super().__init__(manifest)
        self.reviews = GateGitHub()
        self.methods = []

    def __call__(self, route, method="GET", payload=None):
        self.methods.append(method)
        path = route.partition("?")[0]
        if (path == "git/ref/heads/main" or path.endswith("/comments")
                or path.startswith(("pulls/", "actions/", "collaborators/"))
                or (path.startswith("compare/") and not path.endswith("...main"))):
            return self.reviews(route, method, payload)
        return super().__call__(route, method, payload)


class MergeRepairRehearsal(unittest.TestCase):
    def setUp(self):
        manifest = peer_manifest((PANEL, DRAWER, COMPARISON))
        manifest["dependencies"] = {COMPARISON: [PANEL, DRAWER]}
        self.github = RehearsalGitHub(manifest)
        self.queue = pool.Pool(FOLDER, manifest, self.github)
        self.queue.initialize(PIN, {card["key"]: n for n, card in enumerate(manifest["cards"], 11)})

    def decision(self, key):
        before = len(self.github.methods)
        board_head = self.github.head
        decision = GATE["decide"](self.queue, key, self.github.prs[key])
        self.assertEqual(set(self.github.methods[before:]), {"GET"})
        self.assertEqual(self.github.head, board_head)
        return decision

    def held(self, key, *expected):
        decision = self.decision(key)
        self.assertFalse(decision["permitted"])
        self.assertIsNone(decision["merge_command"])
        codes = {hold["code"] for hold in decision["holds"]}
        self.assertTrue(set(expected) <= codes, (expected, decision["holds"]))
        return codes

    def permit(self, key):
        pr = self.github.prs[key]
        decision = self.decision(key)
        head = self.github.reviews.pulls[pr]["head"]["sha"]
        self.assertTrue(decision["permitted"], decision["holds"])
        self.assertEqual(decision["head"], head)
        self.assertEqual(decision["merge_command"], f"gh pr merge {pr} --merge --match-head-commit {head}")
        return decision

    def accept_permitted(self, key):
        decision = self.permit(key)
        pr = self.github.prs[key]
        # Simulate the maintainer executing the permitted command. The read-only gate never merges.
        merge = f"{pr:040x}"
        self.github.reviews.pulls[pr].update(state="closed", merged=True, merge_commit_sha=merge)
        self.github.reviews.main = merge
        self.queue.run("accept", key, slot=decision["reviewer"], pr=pr)
        self.assertEqual(self.queue.read_state(key)[1].merge, merge)
        return decision

    def test_conflicting_pr_repaired_while_independent_pr_merges_then_unlocks_comparison_once(self):
        panel_pr = self.github.prs[PANEL]
        reviews = self.github.reviews
        self.assertIn(f"{PANEL} Doing", self.queue.run("pull", slot="01", session="panel-author"))
        pull = reviews.add_pr(panel_pr, PANEL, self.queue.cards[PANEL]["directory"], head="1" * 40)
        pull["merged"] = False
        self.queue.run("submit", PANEL, "01", "panel-author", panel_pr)
        self.permit(PANEL)

        # The branch falls behind main. Updating it invalidates its old review and green run.
        reviews.main = "c" * 40
        reviews.behind[pull["head"]["sha"]] = 1
        self.held(PANEL, "behind-base")
        pull["base"]["sha"] = reviews.main
        pull["head"]["sha"] = "2" * 40
        self.held(PANEL, "stale-review", "checks-missing")
        failed_run = reviews.add_run(panel_pr)
        reviews.jobs[failed_run][0]["conclusion"] = "failure"
        reviews.runs[-1]["conclusion"] = "failure"
        pull["mergeable"] = False
        holds = self.held(PANEL, "stale-review", "checks-failed", "conflict")

        # Slot 03 wins between slot 02 reading the board and conditionally writing that same generation.
        generation = self.queue.read_state(PANEL)[1].generation
        before = len(self.github.versions)
        attempts = self.github.methods.count("PUT")

        def repair(slot, reason):
            self.assertIn(reason, holds)
            return self.queue.run("repair", PANEL, slot, f"repair-{slot}", panel_pr, reason=reason,
                                  takeover=True, expect_generation=generation)

        self.github.before_put = lambda: repair("03", "conflict")
        with self.assertRaisesRegex(ValueError, "slot 03"):
            repair("02", "checks-failed")
        owner = self.queue.read_state(PANEL)[1]
        self.assertEqual((owner.state, owner.slot, owner.pr, owner.generation), ("Doing", "03", panel_pr, generation + 1))
        self.assertEqual(set(owner.authors), {"01", "03"})
        self.assertEqual(self.github.methods.count("PUT"), attempts + 2)
        self.assertEqual(len(self.github.versions), before + 1)
        self.held(PANEL, "not-in-review")
        waiting = self.queue.read_state(COMPARISON)[1]
        self.assertEqual(waiting.state, "Blocked")

        # The losing worker can take the other prerequisite all the way through merge and acceptance.
        self.assertIn(f"{DRAWER} Doing", self.queue.run("pull", slot="02", session="drawer-author"))
        drawer_pr = self.github.prs[DRAWER]
        drawer = reviews.add_pr(drawer_pr, DRAWER, self.queue.cards[DRAWER]["directory"],
                                producer="02", reviewer="03", head="4" * 40)
        drawer["merged"] = False
        self.queue.run("submit", DRAWER, "02", "drawer-author", drawer_pr)
        self.accept_permitted(DRAWER)
        self.assertEqual(self.queue.read_state(PANEL)[1], owner)
        self.assertEqual(self.queue.read_state(COMPARISON)[1], waiting)

        # Resolve the conflict against the new main. Only the repaired head's own checks and peer can permit it.
        pull["base"]["sha"] = reviews.main
        pull["head"]["sha"] = "3" * 40
        pull["mergeable"] = True
        self.queue.run("submit", PANEL, "03", "repair-03", panel_pr)
        self.held(PANEL, "checks-missing")
        passing_run = reviews.add_run(panel_pr)
        self.assertEqual({j["name"] for j in reviews.jobs[passing_run]}, set(NAMES))
        self.assertEqual(self.held(PANEL, "no-review"), {"no-review"})
        reviews.add_review(panel_pr, PANEL, producer="03", reviewer="01", cover_for="04")
        self.held(PANEL, "self-review")
        reviews.add_review(panel_pr, PANEL, producer="03", reviewer="04")
        self.assertEqual(self.queue.read_state(COMPARISON)[1], waiting)
        decision = self.accept_permitted(PANEL)
        self.assertEqual((decision["reviewer"], decision["run_id"]), ("04", passing_run))

        unlocked = self.queue.read_state(COMPARISON)[1]
        self.assertEqual((unlocked.state, unlocked.generation), ("Ready", waiting.generation + 1))
        accepted_head = self.github.head
        self.queue.run("accept", PANEL, slot="04", pr=panel_pr)
        self.assertEqual(self.github.head, accepted_head)
        self.assertEqual(self.queue.read_state(COMPARISON)[1], unlocked)
        self.assertIn(f"{COMPARISON} Doing", self.queue.run("pull", slot="02", session="comparison-author"))


if __name__ == "__main__":
    unittest.main()
