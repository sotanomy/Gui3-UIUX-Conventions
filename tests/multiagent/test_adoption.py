import re
import unittest

from _support import PLAN, ROOT, read_json

WORKFLOWS = ROOT / ".github/workflows"


class AdoptionTest(unittest.TestCase):
    def test_v0150_skills_and_actions_are_installed(self):
        for skill in ("solo", "cp", "ep", "cr", "cs", "github-projects", "cloud-ship"):
            self.assertTrue((ROOT / ".claude/skills" / skill / "SKILL.md").is_file(), skill)
        for name in ("claude-cloud-autoland-release.yml", "ai-context-pitcrew.yml", "board-gc-and-federation.yml",
                     "01-epic-mission-scout.yml", "02-parallel-cone-workers.yml", "03-continuous-polyglot-sync.yml",
                     "04-ci-failure-forensics.yml", "05-release-checkpoint-polyglot.yml", "06-month-end-batch-fuzzer.yml"):
            self.assertTrue((WORKFLOWS / name).is_file(), name)
        self.assertTrue((ROOT / ".github/scripts/gh_multiagent_polyglot.py").is_file())
        version = (ROOT / ".claude/skills/github-projects/scripts/gh_multiagent/schemas/github-feature-contract.json")
        self.assertEqual(read_json(str(version.relative_to(ROOT)))["plugin_version"], "0.15.0")

    def test_workflow_run_listens_to_repository_checks(self):
        self.assertRegex((WORKFLOWS / "check.yml").read_text(encoding="utf-8"), r"(?m)^name: Repository checks$")
        for name in ("claude-cloud-autoland-release.yml", "04-ci-failure-forensics.yml"):
            text = (WORKFLOWS / name).read_text(encoding="utf-8")
            match = re.search(r"workflows:\s*\[([^\]]*)\]", text)
            self.assertIsNotNone(match, name)
            self.assertIn('"Repository checks"', match.group(1), name)

    def test_dedicated_project_seven_and_never_project_four(self):
        auto = (WORKFLOWS / "claude-cloud-autoland-release.yml").read_text(encoding="utf-8")
        self.assertIn("DEFAULT_PROJECT_NUMBER: '7'", auto)
        schema = read_json(".github/project-settings.schema.json")
        self.assertEqual(schema["target_project_number"], 7)
        for path in sorted(WORKFLOWS.glob("*.yml")):
            self.assertNotRegex(path.read_text(encoding="utf-8"), r"Project #4\b|projects/4\b|PROJECT_NUMBER: '4'", path.name)

    def test_claude_md_bridge_is_non_destructive(self):
        text = (ROOT / "CLAUDE.md").read_text(encoding="utf-8")
        self.assertEqual(text.count("<!-- gh-multiagent:ai-context-bridge:start -->"), 1)
        self.assertEqual(text.count("<!-- gh-multiagent:ai-context-bridge:end -->"), 1)
        self.assertIn("@./AGENTS.md", text.split("<!-- gh-multiagent:ai-context-bridge:start -->")[0])
        self.assertTrue(text.startswith("# Working on GUI3 with Claude"))

    def test_root_package_scripts(self):
        pkg = read_json("package.json")
        # v0.6.0 adopted the plan; later releases keep the same verify:all prefix.
        self.assertGreaterEqual(tuple(int(x) for x in pkg["version"].split(".")), (0, 6, 0))
        self.assertTrue(pkg["scripts"]["verify:all"].startswith(
            "node tools/repository/package-workflow.mjs check && npm test && npm run verify:release:test"))
        for step in ("verify:atlas", "verify:multiagent"):
            self.assertIn(step, pkg["scripts"]["verify:all"])

    def test_baseline_package_versions_are_preserved(self):
        catalog = read_json("config/package-catalog.json")
        versions = {p["name"]: p["version"] for p in catalog["packages"]}
        self.assertEqual(versions["@gui3/containers"], "0.2.0")  # v0.11.0: Tier-1 Core Workbench containers; shared hosts stay alpha.3
        self.assertEqual(versions["@gui3/echarts-offline-bridge"], "5.6.1")
        self.assertEqual(versions["@gui3/atlas-framework"], "0.1.0-alpha.1")
        host = next(c for c in catalog["compatibility"] if c["name"] == "@gui3/containers")
        self.assertEqual(host["version"], "0.1.0-alpha.3")
        self.assertEqual(sorted(host["usedBy"]), ["@gui3/charts", "@gui3/forms", "@gui3/table", "@gui3/tree"])


class PlanTest(unittest.TestCase):
    plan = read_json(str(PLAN.relative_to(ROOT)))

    def test_plan_identity_and_project_stamps(self):
        p = self.plan
        self.assertEqual((p["schema_version"], p["id"]), (2, "gui3-v060-multiagent-and-atlas-0018"))
        self.assertEqual(p["projects"], [7])
        self.assertEqual(p["project_roles"], {"delivery": 7, "planning": 7})
        self.assertEqual(p["board_profile"], "lean-extendable")
        self.assertEqual(p["milestone"], "v0.6.0 · Adopt github-multiagent v0.15.0, Dedicated GitHub Project & GUI3 Component Atlas 0018")
        self.assertEqual(p["delivery"]["release_tag"], "v0.6.0")
        self.assertEqual(p["planning_schemes"], ["bottom-up", "test-driven", "contract-first", "rolling-release"])

    def test_wave_one_cones_are_disjoint_and_small(self):
        tasks = {t["key"]: t for t in self.plan["tasks"]}
        wave1 = [t for t in tasks.values() if not t["depends_on"]]
        self.assertEqual(len(wave1), 4)
        owners = {}
        for task in tasks.values():
            for path in task["paths"]:
                for other, owner in owners.items():
                    self.assertFalse(path.startswith(other) or other.startswith(path),
                                     f"{path} ({task['key']}) overlaps {other} ({owner})")
                owners[path] = task["key"]
        for task in wave1[1:]:
            size = 0
            for path in task["paths"]:
                target = ROOT / path
                files = [target] if target.is_file() else [f for f in target.rglob("*") if f.is_file()]
                # receipts/ also holds later releases' receipts; the v0.6.0 cone owns only its own.
                files = [f for f in files if not (path.startswith("receipts") and "v0.6.0" not in f.name)]
                size += sum(f.stat().st_size for f in files)
            self.assertLessEqual(size, 64 * 1024, f"{task['key']} cone is {size} bytes")
        final = tasks["gui3-04-atlas-router-freeze-and-ship-v0-6-0"]
        self.assertEqual(sorted(final["depends_on"]), sorted(t["key"] for t in wave1))


if __name__ == "__main__":
    unittest.main()
