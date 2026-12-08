"""v0.7.0: functional, DOM-journey and two-engine UI/UX gates, Issue screenshot evidence and hub sync wiring."""
import importlib.util
import json
import re
import sys
import unittest

from _support import ROOT, read_json

PLAN = "plans/v0.7.0-gui3-full-functional-uiux-and-issue-screenshots.plan.json"
WF07 = ROOT / ".github/workflows/07-issue-uiux-test-and-screenshots.yml"
AUTOLAND = ROOT / ".github/workflows/claude-cloud-autoland-release.yml"


def publisher():
    name = "_gui3_publish_issue_visual_evidence"
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, ROOT / "tools/qa/publish-issue-visual-evidence.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


RECEIPT = {
    "release": "v0.7.0", "status": "PASS", "execution_mode": "real-headless-browsers", "mocked": False,
    "external_network_requests": 0, "axe_violations": 0, "horizontal_overflow": 0,
    "themes_verified": ["dark-modern", "light-modern", "high-contrast-dark", "high-contrast-light"],
    "viewports_css_px": [320, 960, 1440],
    "engines": {"chromium": {"browser_version": "158.0.8127.88", "axe_violations": 0, "external_network_requests": 0, "user_agent": "HeadlessChrome/158"},
                "firefox": {"browser_version": "155.0", "axe_violations": 0, "external_network_requests": 0, "user_agent": "Firefox/155.0"}},
    "dom_journeys": {"numeric_id_zero_selection": "PASS", "invalid_draft_retention_across_tabs": "PASS"},
    "screenshots": [
        {"component": "tree", "state": "collapsed", "engine": e, "theme": "dark-modern", "viewport_px": 1440, "kind": "component",
         "sha256": "0" * 64, "ai_context_path": f"screenshots/v0.7.0/tree-collapsed-dark-modern-1440-{e}.png"} for e in ("chromium", "firefox")
    ] + [{"component": "data-grid", "state": "multiselected", "engine": "chromium", "theme": "dark-modern", "viewport_px": 320, "kind": "viewport",
          "sha256": "1" * 64, "ai_context_path": "screenshots/v0.7.0/data-grid-multiselected-dark-modern-320-chromium.png"},
         {"component": "x", "state": "y", "engine": "chromium", "theme": "t", "viewport_px": 1, "kind": "component",
          "sha256": "2" * 64, "ai_context_path": "../../etc/passwd.png"}],
}


class PlanV070Test(unittest.TestCase):
    plan = read_json(PLAN)

    def test_plan_targets_the_dedicated_gui3_project(self):
        p = self.plan
        self.assertEqual(p["projects"], [7])
        self.assertEqual(p["project_roles"], {"delivery": 7, "planning": 7})
        self.assertEqual(p["delivery"]["release_tag"], "v0.7.0")
        self.assertTrue(p["milestone"].startswith("v0.7.0 · "))

    def test_wave_one_has_three_disjoint_cones_and_wave_two_depends_on_all(self):
        tasks = {t["key"]: t for t in self.plan["tasks"]}
        wave1 = [t for t in tasks.values() if not t["depends_on"]]
        self.assertEqual(len(wave1), 3)
        owners = {}
        for task in tasks.values():
            for path in task["paths"]:
                for other, owner in owners.items():
                    self.assertFalse(path.startswith(other) or other.startswith(path), f"{path} ({task['key']}) overlaps {other} ({owner})")
                owners[path] = task["key"]
        final = tasks["gui3-central-hub-dispatch-backfill-and-ship-v070"]
        self.assertEqual(sorted(final["depends_on"]), sorted(t["key"] for t in wave1))


class ScriptsTest(unittest.TestCase):
    def test_verify_all_runs_the_three_new_gates(self):
        scripts = read_json("package.json")["scripts"]
        for step in ("verify:functional", "verify:dom-journeys", "verify:playwright-two-engine"):
            self.assertIn(f"npm run {step}", scripts["verify:all"])
            self.assertIn(step, scripts)
        self.assertIn("npm run verify:playwright-two-engine", scripts["verify:all"])  # v0.8.0 appends the Pages gates
        self.assertIn("--verify", scripts["verify:playwright-two-engine"])

    def test_functional_baseline_entries_carry_reasons(self):
        baseline = read_json("config/functional-baseline.json")
        for stage in ("compile", "build", "test", "lint", "pack", "consumer"):
            for name, entry in baseline.get(stage, {}).items():
                self.assertTrue(name.startswith("@gui3/"), name)
                self.assertGreater(len(entry["reason"]), 40, name)
        self.assertEqual(baseline["lint"], {})
        self.assertEqual(baseline["consumer"], {})


class IssueEvidenceTest(unittest.TestCase):
    def test_scorecard_is_marked_pinned_and_safe(self):
        pub = publisher()
        sha = "a" * 40
        body = pub.render(RECEIPT, {"status": "PASS", "profiles_checked": 104, "wcag_aa_failures": 0, "min_ratio": 4.51}, "duongtu-codex/Gui3-UIUX-Conventions", sha)
        self.assertTrue(body.startswith(pub.MARKER))
        self.assertEqual(pub.MARKER, "<!-- gh-multiagent:visual-uiux-evidence -->")
        self.assertIn(f"https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/{sha}/screenshots/v0.7.0/tree-collapsed-dark-modern-1440-firefox.png?raw=true", body)
        self.assertIn("data-grid-multiselected-dark-modern-320-chromium.png?raw=true", body)
        self.assertNotIn("passwd", body)
        self.assertEqual(body, pub.render(RECEIPT, {"status": "PASS", "profiles_checked": 104, "wcag_aa_failures": 0, "min_ratio": 4.51}, "duongtu-codex/Gui3-UIUX-Conventions", sha))
        with self.assertRaises(ValueError):
            pub.image_url("duongtu-codex/Gui3-UIUX-Conventions", "main;rm", "screenshots/v0.7.0/a.png")

    def test_upsert_edits_the_marked_comment_in_place(self):
        pub = publisher()
        calls = []

        class Fake(pub.GitHub):
            def __init__(self):
                super().__init__("o/r", "t")
                self.store = [{"id": 1, "body": "hello"}, {"id": 2, "body": pub.MARKER + "\nold"}]

            def request(self, method, path, body=None):
                calls.append((method, path))
                if method == "GET":
                    return self.store
                if method == "PATCH":
                    self.store[1]["body"] = body["body"]
                return {"id": 3}

        gh = Fake()
        self.assertEqual(gh.upsert(7, pub.MARKER + "\nnew")["action"], "updated")
        self.assertEqual(gh.upsert(7, pub.MARKER + "\nnew")["action"], "unchanged")
        self.assertEqual([c[0] for c in calls], ["GET", "PATCH", "GET"])

    def test_issue_workflow_is_typed_trusted_and_ai_context_only(self):
        text = WF07.read_text(encoding="utf-8")
        self.assertTrue(text.startswith('# x-gh-multiagent-workflow-types: ["issue-visual-test"]'))
        for needle in ("workflow_dispatch:", "issue_comment:", "/test-uiux", "/screenshot", "npx playwright install --with-deps chromium firefox",
                       "refs/heads/ai-context", "publish-issue-visual-evidence.py", '"OWNER","MEMBER","COLLABORATOR"'):
            self.assertIn(needle, text)
        self.assertNotIn("refs/heads/main", text)
        self.assertNotIn("${{ github.event.comment.body }}\n          run", text)
        # The comment body only reaches the shell through an environment variable.
        for line in text.splitlines():
            if "github.event.comment.body" in line and "startsWith" not in line:
                self.assertRegex(line.strip(), r"^COMMENT_BODY: \$\{\{ github\.event\.comment\.body \}\}$")


class ReleaseWiringTest(unittest.TestCase):
    def test_autoland_release_runs_node22_two_engine_gates_and_hub_dispatch(self):
        text = AUTOLAND.read_text(encoding="utf-8")
        self.assertRegex(text, r"(?m)^  release:\n    types: \[published\]")
        self.assertIn("node-version: '22'", text)
        self.assertNotIn("node-version: '24'", text)
        self.assertIn("npx playwright install --with-deps chromium firefox", text)
        self.assertIn(".claude/skills/github-projects/scripts/gh_multiagent/blueprint_enforcer.py", text)
        self.assertIn("fleet-release-published", text)
        self.assertIn("FLEET_DISPATCH_PAT", text)
        self.assertIn("07-issue-uiux-test-and-screenshots.yml", text)

    def test_gdrive_archives_map_v060_and_v070(self):
        config = read_json(".github/gdrive-sync.json")
        self.assertLessEqual({"v0.6.0", "v0.7.0"}, set(config["archives"]))  # later releases add their own slots
        for tag, archive in config["archives"].items():
            self.assertEqual(sorted(archive["slots"]), ["action_pack", "catalog", "info", "sums", "zip"], tag)
            for url in archive["slots"].values():
                self.assertRegex(url, r"^https://drive\.google\.com/file/d/[A-Za-z0-9_-]{20,}/view$")
        self.assertEqual(config["post_files_calls_allowed"], 0)
        self.assertIn("1iXmhem0LKL8tGniicQCUVNuUsP72v_6m", config["releases_folder"])


if __name__ == "__main__":
    unittest.main()
