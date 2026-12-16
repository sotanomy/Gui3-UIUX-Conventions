"""v0.8.0: GitHub Pages deploy workflow (pages-deploy), v0.8.0 Drive slots and the hub dispatch contract."""
import json
import re
import unittest

from _support import PLUGIN_DRIVE_IDS, ROOT, read_json

try:
    import yaml
except ImportError:  # pragma: no cover - PyYAML is optional locally
    yaml = None

PAGES = ROOT / ".github/workflows/08-deploy-github-pages.yml"
AUTOLAND = ROOT / ".github/workflows/claude-cloud-autoland-release.yml"
PLAN = "plans/v0.8.0-gui3-visual-readme-and-github-pages-demo.plan.json"
V080 = {
    "folder": "11bIXPbuBXfkB-XSWivoPC27NQqjvqIcw",
    "zip": "1aqFtmgsevXSdnlYwTISGVN6PFQ0CRJY3",
    "info": "1HViTKaM4lsBB87YHEbIEnZcsIs0FKoAj",
    "catalog": "1_U3sC7cvDJqE9YCB9GjrH0hhNv5A_Bdy",
    "sums": "1SVf5TgODZw_tuG6cVz2PnmPTOwcKN-RM",
    "action_pack": "1kWFoPg4qiNKhE4ZcJXWJSBHHwyKP2dW5",
}


class PagesWorkflowTests(unittest.TestCase):
    def setUp(self):
        self.text = PAGES.read_text(encoding="utf-8")

    def test_declares_pages_deploy_and_official_actions(self):
        self.assertTrue(self.text.startswith('# x-gh-multiagent-workflow-types: ["pages-deploy"]'))
        self.assertIn("# x-gh-multiagent-action-pack: 08-deploy-github-pages", self.text)
        for action in ("actions/configure-pages@v6", "actions/upload-pages-artifact@v5", "actions/deploy-pages@v5"):
            self.assertIn(action, self.text)
        self.assertIn("npm run build:pages", self.text)
        self.assertIn("npm run test:pages", self.text)
        self.assertIn("HEAD:gh-pages", self.text)
        self.assertIn("_site/.nojekyll", self.text)

    def test_triggers_and_permissions_match_the_contract(self):
        if yaml is None:
            self.skipTest("PyYAML is not installed")
        wf = yaml.safe_load(self.text)
        triggers = wf.get("on", wf.get(True))
        self.assertEqual(set(triggers), {"push", "release", "workflow_dispatch"})
        self.assertEqual(triggers["push"]["branches"], ["main"])
        self.assertNotIn("pull_request_target", triggers)
        self.assertEqual(wf["permissions"], {"contents": "write", "pages": "write", "id-token": "write"})
        self.assertEqual(wf["jobs"]["deploy"]["environment"]["name"], "github-pages")
        self.assertEqual(wf["jobs"]["deploy"]["needs"], "build")

    def test_root_scripts_wire_pages_and_screenshots_into_verify_all(self):
        scripts = read_json("package.json")["scripts"]
        self.assertEqual(scripts["build:pages"], "node tools/pages/build-pages-bundle.mjs")
        self.assertEqual(scripts["build:docs-and-screenshots"], "node tools/docs/update-readme-screenshots.mjs && node tools/docs/update-v0130-screenshots.mjs")
        self.assertIn("github-pages-bundle.test.mjs", scripts["test:pages"])
        for step in ("verify:readme-screenshots", "build:pages", "test:pages"):
            self.assertIn(f"npm run {step}", scripts["verify:all"])
        self.assertIn("/_site/", (ROOT / ".gitignore").read_text(encoding="utf-8").splitlines())


class DriveSlotAndDispatchTests(unittest.TestCase):
    def test_v080_archive_slots(self):
        doc = read_json(".github/gdrive-sync.json")
        arch = doc["archives"]["v0.8.0"]
        self.assertTrue(arch["folder"].endswith(V080["folder"]))
        for kind in ("zip", "info", "catalog", "sums", "action_pack"):
            self.assertIn(V080[kind], arch["slots"][kind])
        ids = [re.search(r"/d/([^/]+)/", u).group(1) for a in doc["archives"].values() for u in a["slots"].values()]
        self.assertEqual(len(ids), len(set(ids)), "archive slot IDs must be disjoint")
        text = json.dumps(doc)
        for plugin_id in PLUGIN_DRIVE_IDS:
            self.assertNotIn(plugin_id, text)
        self.assertEqual(doc["post_files_calls_allowed"], 0)
        self.assertEqual(doc["central_hub"]["target_repo_id"], "gui3-uiux-conventions")

    def test_autoland_notifies_the_hub_with_target_repo_id(self):
        text = AUTOLAND.read_text(encoding="utf-8")
        self.assertIn("event_type=fleet-release-published", text)
        self.assertIn('client_payload[target_repo_id]=$TARGET_REPO_ID', text)
        self.assertIn("TARGET_REPO_ID: gui3-uiux-conventions", text)
        self.assertIn("secrets.FLEET_DISPATCH_PAT || secrets.JUDGE_PAT || secrets.GH_TOKEN", text)
        self.assertIn("gui3-pages-demo-$TAG.zip", text)
        self.assertIn("tools/pages/zip_site.py", text)
        self.assertIn("gh workflow run 08-deploy-github-pages.yml", text)  # github.token pushes start no workflow


class PlanTests(unittest.TestCase):
    def test_plan_has_three_disjoint_wave1_cones_and_a_release_wave(self):
        plan = read_json(PLAN)
        self.assertEqual(plan["projects"], [7])
        self.assertEqual(plan["delivery"]["release_tag"], "v0.8.0")
        wave1 = [t for t in plan["tasks"] if not t["depends_on"]]
        self.assertEqual(len(wave1), 3)
        paths = [p for t in wave1 for p in t["paths"]]
        self.assertEqual(len(paths), len(set(paths)), "wave 1 cones overlap")
        release = [t for t in plan["tasks"] if t["depends_on"]]
        self.assertEqual(len(release), 1)
        self.assertEqual(sorted(release[0]["depends_on"]), sorted(t["key"] for t in wave1))


if __name__ == "__main__":
    unittest.main()
