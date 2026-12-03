"""Verify paired slot records and independent writers in GitHub iteration plans."""

from pathlib import Path, PurePosixPath
import re
from tempfile import TemporaryDirectory
import unittest


ITERATIONS = Path(__file__).resolve().parents[1] / "control" / "iterations"
LAST_DRIVE_ITERATION = 18
# The original 0019–0021 prompts described their paths in prose.
LAST_NARRATIVE_ITERATION = 21
SLOTS = {"01.md", "02.md", "03.md", "04.md"}
ROLES = ("prompts", "outputs")
SLOT_LINK = re.compile(r"\]\((?:\./)?(prompts|outputs)/([0-9]+\.md)(?:#[^)]*)?\)")
FOLLOWUP_LINK = re.compile(r"\]\((?:\./)?([^/#()]+)/plan\.md(?:#[^)]*)?\)")
OWNED_PATHS = re.compile(r"^\*\*Owned paths\.\*\*\s*"
                         r"(`[^`\n]+`(?:,\s*`[^`\n]+`)*)\s*(?:\.|$)", re.MULTILINE)


class IterationRecordTests(unittest.TestCase):
    def check_assignment(self, folder, require_paths):
        plan = folder / "plan.md"
        self.assertTrue(plan.is_file(), f"Missing {plan}")
        plan_text = plan.read_text(encoding="utf-8").strip()
        self.assertTrue(plan_text, f"Empty {plan}")
        links = set(SLOT_LINK.findall(plan_text))
        records = {}
        owners = {}
        for role in ROLES:
            files = {p.name: p for p in (folder / role).glob("*.md") if p.stem.isdecimal()}
            self.assertTrue(files, f"Missing slot records in {folder / role}")
            self.assertLessEqual(set(files), SLOTS, f"Slot outside 01–04 in {folder / role}")
            for name, path in files.items():
                source = path.read_text(encoding="utf-8").strip()
                self.assertTrue(source, f"Empty {path}")
                self.assertIn((role, name), links, f"Missing link to {role}/{name} in {plan}")
                if role == "prompts" and require_paths:
                    self.check_write_paths(path, source, owners)
            records[role] = set(files)

        self.assertEqual(records["prompts"], records["outputs"], f"Unpaired slot in {folder}")
        for role, name in links:
            self.assertIn(name, records[role], f"Broken slot link {role}/{name} in {plan}")
        return plan_text

    def check_write_paths(self, prompt, source, owners):
        declaration = OWNED_PATHS.search(source)
        self.assertIsNotNone(declaration, f"Missing literal Owned paths list in {prompt}")
        for value in re.findall(r"`([^`]+)`", declaration[1]):
            path = PurePosixPath(value)
            self.assertTrue(path.parts and not path.is_absolute() and ".." not in path.parts
                            and not any(ch in value for ch in "\\*?"), f"Invalid owned path {value!r} in {prompt}")
            for other, owner in owners.items():
                if owner != prompt and (path == other or path in other.parents or other in path.parents):
                    self.fail(f"Overlapping write paths: {other} ({owner}) and {path} ({prompt})")
            owners[path] = prompt

    def check_iteration(self, folder):
        plan_text = self.check_assignment(folder, int(folder.name) > LAST_NARRATIVE_ITERATION)
        # A missing plan is detectable from its records or a parent link. Evidence
        # directories elsewhere in the iteration can have unrelated Markdown.
        followups = {child for child in folder.iterdir()
                     if child.is_dir() and child.name not in ROLES
                     and any((child / name).exists() for name in ("plan.md", *ROLES))}
        followups.update(folder / name for name in FOLLOWUP_LINK.findall(plan_text) if name not in (".", ".."))
        for followup in sorted(followups):
            self.check_assignment(followup, require_paths=True)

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
            # The original Drive filings have their own linked directory layouts.
            if int(number) > LAST_DRIVE_ITERATION:
                with self.subTest(iteration=number):
                    self.assertIn(number, listed, f"Missing directory index entry for {ITERATIONS / number}")
                    self.check_iteration(ITERATIONS / number)

    def file_fixture(self, folder, paths=("docs/", "docs-other/guide.md"), slots=("01", "02")):
        for role in ROLES:
            (folder / role).mkdir(parents=True)
        links = []
        for slot, owned in zip(slots, paths):
            (folder / "prompts" / f"{slot}.md").write_text(f"**Owned paths.** `{owned}`.\n", encoding="utf-8")
            (folder / "outputs" / f"{slot}.md").write_text("**Status:** Pending.\n", encoding="utf-8")
            links.extend(f"[{role}]({role}/{slot}.md)" for role in ROLES)
        (folder / "plan.md").write_text("\n".join(links), encoding="utf-8")

    def test_both_layouts_accept_distinct_writers_and_reject_missing_partners(self):
        for location in (".", "repository-operations"):
            with self.subTest(location=location), TemporaryDirectory() as tmp:
                root = Path(tmp) / "0022"
                self.file_fixture(root)
                selected = root / location
                if selected != root:
                    self.file_fixture(selected)
                self.check_iteration(root)
                (selected / "outputs/01.md").unlink()
                with self.assertRaisesRegex(AssertionError, "Unpaired slot"):
                    self.check_iteration(root)
                (selected / "prompts/01.md").unlink()
                with self.assertRaisesRegex(AssertionError, "Broken slot link"):
                    self.check_iteration(root)

    def test_missing_followup_and_out_of_range_slot(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "0022"
            self.file_fixture(root)
            with (root / "plan.md").open("a", encoding="utf-8") as plan:
                plan.write("\n[Next](followup/plan.md)\n")
            with self.assertRaisesRegex(AssertionError, "Missing .*plan.md"):
                self.check_iteration(root)
            self.file_fixture(root / "followup", slots=("01", "05"))
            with self.assertRaisesRegex(AssertionError, "Slot outside"):
                self.check_iteration(root)

    def test_overlapping_write_paths_in_either_order(self):
        for paths in (("a/b.md", "./a/b.md"), ("a/", "a/b.md"), ("a/b/c.md", "a")):
            with self.subTest(paths=paths), TemporaryDirectory() as tmp:
                root = Path(tmp) / "0022"
                self.file_fixture(root, paths=paths)
                with self.assertRaisesRegex(AssertionError, "Overlapping write paths"):
                    self.check_iteration(root)

    def test_missing_owned_paths_in_a_new_assignment(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "0022"
            self.file_fixture(root)
            (root / "prompts/01.md").write_text("Read the plan.\n", encoding="utf-8")
            with self.assertRaisesRegex(AssertionError, "Missing literal Owned paths"):
                self.check_iteration(root)
