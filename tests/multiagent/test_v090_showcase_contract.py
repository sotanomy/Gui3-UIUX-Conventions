"""v0.9.0: the published plan, the 2x HiDPI README showcase gate and the v0.9.0 verify wiring.

v0.10.0 replaced the MasterDetail hero with the single-workbench showcase (12 PNGs) and gave every package an AGENTS.md."""
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1].parent
PLAN = ROOT / "plans/v0.9.0-gui3-authentic-atlas-portal-and-readme-showcase.plan.json"


def read_json(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class V090PlanTests(unittest.TestCase):
    def test_plan_is_a_two_wave_dag_with_disjoint_wave1_cones(self):
        plan = json.loads(PLAN.read_text(encoding="utf-8"))
        self.assertEqual(plan["delivery"], {"merge": "quorum-auto", "release_tag": "v0.9.0"})
        self.assertEqual(plan["projects"], [7])
        wave1 = [t for t in plan["tasks"] if not t["depends_on"]]
        wave2 = [t for t in plan["tasks"] if t["depends_on"]]
        self.assertEqual(len(wave1), 3)
        self.assertEqual(len(wave2), 1)
        self.assertEqual(set(wave2[0]["depends_on"]), {t["key"] for t in wave1})
        paths = [p for t in wave1 for p in t["paths"]]
        for a in paths:
            for b in paths:
                if a != b:
                    self.assertFalse(b.startswith(a) and a.endswith("/"), f"{a} overlaps {b}")
        for preserved in ("AGENTS.md", ".agent/CONSTITUTION.md"):
            self.assertIn(preserved, plan["preserved_paths"])


class V090ShowcaseTests(unittest.TestCase):
    def test_manifest_is_v2_with_gate_facts_for_every_png(self):
        manifest = read_json("docs/assets/screenshots/manifest.json")
        self.assertEqual(manifest["schema"], "gui3/readme-screenshots/v2")
        self.assertEqual(set(manifest["files"]), set(manifest["gate"]))
        self.assertGreaterEqual(len(manifest["files"]), 12)
        for name, facts in manifest["gate"].items():
            self.assertEqual(facts["scale"], 2 if "-1440-" in name else 1, name)
        on_disk = {p.name for p in (ROOT / "docs/assets/screenshots").glob("*.png") if not p.name.startswith("v0130-")}
        self.assertEqual(on_disk, set(manifest["files"]))

    def test_readme_hero_is_the_unified_workbench(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("workbench-dark-1440-chromium.png", readme)
        self.assertIn("table-charts-light-1440-chromium.png", readme)
        self.assertNotIn("Row 0\nRow 1\nRow 2", readme)

    def test_verify_all_runs_the_v090_gates(self):
        scripts = read_json("package.json")["scripts"]
        self.assertIn("npm run verify:v090-gates", scripts["verify:all"])
        for test in ("authentic-atlas-specimens.test.mjs", "hold-graduations-v090.test.mjs"):
            self.assertIn(test, scripts["verify:v090-gates"])

    def test_patterns_graduated_from_held(self):
        catalog = read_json("config/package-catalog.json")
        self.assertIn("@gui3/patterns", {p["name"] for p in catalog["packages"]})
        self.assertNotIn("@gui3/patterns", {h["name"] for h in catalog["held"]})

    def test_preserved_instruction_files_exist(self):
        for path in ["AGENTS.md", *[str(p.relative_to(ROOT)) for p in (ROOT / "packages").glob("*/AGENTS.md")]]:
            self.assertTrue((ROOT / path).is_file(), path)
        self.assertTrue((ROOT / "packages/gui3-patterns/AGENTS.md").exists())


if __name__ == "__main__":
    unittest.main()
