"""v0.10.0: 23-package blueprint, the single Code-OSS workbench on Pages and the constitution gates."""
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1].parent
PLAN = ROOT / "plans/v0.10.0-gui3-unified-workbench-23-packages-governance.plan.json"
BLUEPRINT = ("package.json", "node.graph.json", "tsconfig.json", "src", "atlas/pane.tsx", "AGENTS.md", "README.md")


def read_json(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class V0100Tests(unittest.TestCase):
    def test_plan_targets_project_7_and_v0100(self):
        plan = json.loads(PLAN.read_text(encoding="utf-8"))
        self.assertEqual(plan["projects"], [7])
        self.assertEqual(plan["delivery"].get("release_tag"), "v0.10.0")
        self.assertEqual(len(plan["tasks"]), 7)

    def test_every_package_follows_the_blueprint(self):
        dirs = sorted(p for p in (ROOT / "packages").iterdir() if (p / "package.json").is_file())
        self.assertEqual(len(dirs), 23)
        for d in dirs:
            for part in BLUEPRINT:
                self.assertTrue((d / part).exists(), f"{d.name}/{part}")

    def test_catalog_lists_23_packages(self):
        names = {p["name"] for p in read_json("config/package-catalog.json")["packages"]}
        self.assertEqual(len(names), 23)
        for name in ("@gui3/graph", "@gui3/icons", "@gui3/product-icons", "@gui3/gallery", "@gui3/host-bridge",
                     "@gui3/workbench", "@gui3/workbench-reviewer", "@gui3/conventions-coverage", "@gui3/design-governance"):
            self.assertIn(name, names)

    def test_site_is_one_workbench_without_breakout_markup(self):
        html = (ROOT / "atlases/site/index.html").read_text(encoding="utf-8")
        self.assertIn('class="gui3-root g3af-frame"', html)
        for banned in ('class="cards"', "<iframe", 'class="ic-', "max-width: 960px"):
            self.assertNotIn(banned, html)

    def test_constitution_and_verify_wiring(self):
        text = (ROOT / ".agent/CONSTITUTION.md").read_text(encoding="utf-8")
        for n in range(1, 9):
            self.assertIn(f"GUI3-LAW-00{n}", text)
        self.assertIn(".agent/CONSTITUTION.md", (ROOT / "AGENTS.md").read_text(encoding="utf-8"))
        scripts = read_json("package.json")["scripts"]
        for name in ("verify:negative", "verify:laws", "verify:workbench", "pack:packages"):
            self.assertIn(f"npm run {name}", scripts["verify:all"])


if __name__ == "__main__":
    unittest.main()
