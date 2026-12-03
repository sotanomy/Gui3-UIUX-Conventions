"""Verify the numbered iteration records published from GitHub."""

from pathlib import Path
import re
import unittest


ITERATIONS = Path(__file__).resolve().parents[1] / "control" / "iterations"
LAST_DRIVE_ITERATION = 18
SLOTS = {"01.md", "02.md", "03.md", "04.md"}


class IterationRecordTests(unittest.TestCase):
    def test_plan_prompts_and_outputs_are_filed_together(self):
        catalog = (ITERATIONS / "README.md").read_text(encoding="utf-8")
        listed = set(re.findall(r"\]\((?:\./)?([0-9]{4})/(?:plan\.md)?\)", catalog))
        numbers = set(listed)
        for entry in ITERATIONS.iterdir():
            if entry.is_dir() and re.fullmatch(r"[0-9]{4}", entry.name):
                numbers.add(entry.name)
            flat_plan = re.fullmatch(r"gui3-execution-plan-iteration-([0-9]{4})-.+\.md", entry.name)
            if flat_plan:
                numbers.add(flat_plan[1])

        for number in sorted(numbers):
            # The original 18 Drive filings have their own linked directory layouts.
            if int(number) <= LAST_DRIVE_ITERATION:
                continue
            with self.subTest(iteration=number):
                folder = ITERATIONS / number
                self.assertIn(number, listed, f"Missing directory index entry for {folder}")
                plan = folder / "plan.md"
                self.assertTrue(plan.is_file(), f"Missing {plan}")
                plan_text = plan.read_text(encoding="utf-8").strip()
                self.assertTrue(plan_text, f"Empty {plan}")

                records = {}
                for role in ("prompts", "outputs"):
                    files = {p.name: p for p in (folder / role).glob("*.md") if p.stem.isdecimal()}
                    self.assertTrue(files, f"Missing slot files in {folder / role}")
                    self.assertLessEqual(set(files), SLOTS, f"Slot outside 01–04 in {folder / role}")
                    for path in files.values():
                        self.assertTrue(path.read_text(encoding="utf-8").strip(), f"Empty {path}")
                    records[role] = set(files)

                self.assertEqual(records["prompts"], records["outputs"], f"Unpaired slot in {folder}")
                for role, filename in re.findall(r"\]\((?:\./)?(prompts|outputs)/([0-9]+\.md)\)", plan_text):
                    self.assertIn(filename, records[role], f"Broken slot link {role}/{filename} in {plan}")
