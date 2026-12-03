"""Verify filed assignments, independent writers and pooled research returns."""

import importlib.util
import json
from pathlib import Path, PurePosixPath
import re
from tempfile import TemporaryDirectory
import unittest

from scripts.rag_chunks import _outside_fences


ROOT = Path(__file__).resolve().parents[1]
ITERATIONS = ROOT / "control" / "iterations"
POOL_SPEC = importlib.util.spec_from_file_location("gui3_pool", ROOT / "skills/gui3-plan-and-dispatch/pool.py")
pool = importlib.util.module_from_spec(POOL_SPEC)
POOL_SPEC.loader.exec_module(pool)
LAST_DRIVE_ITERATION = 18
# The original 0019–0021 prompts described their paths in prose.
LAST_NARRATIVE_ITERATION = 21
SLOTS = {"01.md", "02.md", "03.md", "04.md"}
ROLES = ("prompts", "outputs")
SLOT_LINK = re.compile(r"\]\((?:\./)?(prompts|outputs)/([0-9]+\.md)(?:#[^)]*)?\)")
FOLLOWUP_LINK = re.compile(r"\]\((?:\./)?([^/#()]+)/plan\.md(?:#[^)]*)?\)")
OWNED_PATHS = re.compile(r"^\*\*Owned paths\.\*\*\s*"
                         r"(`[^`\n]+`(?:,\s*`[^`\n]+`)*)\s*(?:\.|$)", re.MULTILINE)
CHECK_ID = r"A[1-9][0-9]*"
RECEIPT_URL = re.compile(r"https://[\w.-]+/[^\s<>()\[\]]+")
GIT_PERMALINK = re.compile(re.escape(pool.WEB) + r"/"
                           r"(?:(?:commit|tree|blob)/|pull/[1-9][0-9]*/commits/)"
                           r"[0-9a-fA-F]{40}(?=[/#?\s)]|$)")


def overlap(left, right):
    return left == right or left in right.parents or right in left.parents


def table_cells(line):
    line = line.strip()
    if line.startswith("|") and line.endswith("|"):
        return [cell.strip() for cell in re.split(r"(?<!\\)\|", line[1:-1])]
    return []


class IterationRecordTests(unittest.TestCase):
    def check_assignment(self, folder, require_paths, repo_folder):
        plan = folder / "plan.md"
        self.assertTrue(plan.is_file(), f"Missing {plan}")
        plan_text = plan.read_text(encoding="utf-8").strip()
        self.assertTrue(plan_text, f"Empty {plan}")
        links = set(SLOT_LINK.findall(plan_text))
        manifest_path = folder / "pool.json"
        if re.search(r"\]\((?:\./)?pool\.json\)", plan_text):
            self.assertTrue(manifest_path.is_file(), f"Missing linked {manifest_path}")
        pooled = manifest_path.is_file()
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
                if role == "prompts" and (require_paths or pooled):
                    self.check_write_paths(path, source, owners)
            records[role] = set(files)

        self.assertEqual(records["prompts"], records["outputs"], f"Unpaired slot in {folder}")
        for role, name in links:
            self.assertIn(name, records[role], f"Broken slot link {role}/{name} in {plan}")
        if pooled:
            try:
                manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
                cards = pool.validate_manifest(manifest)
            except ValueError as error:
                self.fail(f"{manifest_path}: {error}")
            assigned = {manifest["curator"], *manifest["workers"]}
            self.assertEqual(records["prompts"], {f"{slot}.md" for slot in assigned},
                             f"Pool roles differ from the filed slots in {folder}")
            for card in cards.values():
                directory = PurePosixPath(card["directory"])
                for static, owner in owners.items():
                    self.assertFalse(overlap(directory, static),
                                     f"Pool card {card['key']} at {directory} overlaps {static} in {owner}")
            for name in sorted(records["prompts"]):
                prompt = folder / "prompts" / name
                expected = repo_folder / "outputs" / name
                self.assertEqual(owners.get(expected), prompt, f"{prompt} must own its exact output {expected}")
                self.check_pooled_return(prompt, folder / "outputs" / name)
        return plan_text

    def check_pooled_return(self, prompt, output):
        lines = [s for _, s in _outside_fences(prompt.read_text(encoding="utf-8").splitlines())]
        self.assertEqual(lines.count("**Acceptance.**"), 1, f"Expected one Acceptance section in {prompt}")
        checks = []
        for line in lines[lines.index("**Acceptance.**") + 1:]:
            if line.startswith(("**", "#")):
                break
            if line.startswith("- "):
                match = re.fullmatch(rf"- ({CHECK_ID}) · \S.*", line)
                self.assertIsNotNone(match, f"Missing acceptance ID or check in {prompt}: {line}")
                checks.append(match[1])
        self.assertTrue(checks and len(set(checks)) == len(checks), f"Missing or duplicate acceptance IDs in {prompt}")

        lines = [s for _, s in _outside_fences(output.read_text(encoding="utf-8").splitlines())]
        statuses = [s for s in lines if re.match(r"^ {0,3}(?:\*\*)?Status[:*]", s, re.I)]
        self.assertEqual(len(statuses), 1, f"Expected one Status in {output}")
        status = re.fullmatch(r"\*\*Status:\*\* (Pending|Blocked|Complete)\.", statuses[0])
        self.assertIsNotNone(status, f"Use one exact Status line in {output}: {statuses[0]}")
        complete = status[1] == "Complete"
        delivery = [s for s in lines if s.startswith("**Delivery.** ")]
        self.assertEqual(len(delivery), 1, f"Expected one Delivery line in {output}")
        if complete:
            self.assertRegex(delivery[0], GIT_PERMALINK, f"Missing immutable published delivery in {output}")
        else:
            self.assertTrue(any(re.match(r"^\*\*Next owner and event\.\*\* (?:[\w@]|\[|\*\*)", s) for s in lines),
                            f"Name the next owner and event in {output}")

        headers = [i for i, s in enumerate(lines) if table_cells(s) == ["Check", "Result", "Receipt"]]
        self.assertEqual(len(headers), 1, f"Expected one acceptance receipt table in {output}")
        table = lines[headers[0] + 1:]
        self.assertTrue(table and len(table_cells(table[0])) == 3 and
                        all(re.fullmatch(r":?-{3,}:?", s) for s in table_cells(table[0])),
                        f"Invalid receipt table header in {output}")
        received = set()
        for line in table[1:]:
            cells = table_cells(line)
            if not cells:
                break
            self.assertEqual(len(cells), 3, f"Invalid receipt row in {output}: {line}")
            check, result, receipt = cells
            self.assertNotIn(check, received, f"Duplicate receipt {check} in {output}")
            received.add(check)
            outcome = result.partition(" · ")[0]
            self.assertIn(outcome, ("Pending", "Blocked", "Verified"), f"Unknown result for {check} in {output}")
            if complete:
                self.assertEqual(outcome, "Verified", f"Complete with outstanding {check} in {output}")
            if outcome == "Verified":
                self.assertRegex(receipt, RECEIPT_URL, f"Missing published receipt for {check} in {output}")
        self.assertEqual(set(checks), received, f"Acceptance IDs and receipt rows differ for {output}")

    def check_write_paths(self, prompt, source, owners):
        declaration = OWNED_PATHS.search(source)
        self.assertIsNotNone(declaration, f"Missing literal Owned paths list in {prompt}")
        for value in re.findall(r"`([^`]+)`", declaration[1]):
            path = PurePosixPath(value)
            self.assertTrue(path.parts and not path.is_absolute() and ".." not in path.parts
                            and not any(ch in value for ch in "\\*?"), f"Invalid owned path {value!r} in {prompt}")
            for other, owner in owners.items():
                if owner != prompt and overlap(path, other):
                    self.fail(f"Overlapping write paths: {other} ({owner}) and {path} ({prompt})")
            owners[path] = prompt

    def check_iteration(self, folder):
        repo_folder = PurePosixPath("control/iterations") / folder.name
        plan_text = self.check_assignment(folder, int(folder.name) > LAST_NARRATIVE_ITERATION, repo_folder)
        # A missing plan is detectable from its records or a parent link. Evidence
        # directories elsewhere in the iteration can have unrelated Markdown.
        followups = {child for child in folder.iterdir()
                     if child.is_dir() and child.name not in ROLES
                     and any((child / name).exists() for name in ("plan.md", *ROLES))}
        followups.update(folder / name for name in FOLLOWUP_LINK.findall(plan_text) if name not in (".", ".."))
        for followup in sorted(followups):
            self.check_assignment(followup, require_paths=True, repo_folder=repo_folder / followup.name)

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

    def file_pool_fixture(self, folder, repo_folder):
        """Two slots and one canonical card are sufficient to test the filing contract."""
        self.file_fixture(folder, paths=[f"{repo_folder}/outputs/{s}.md" for s in ("01", "02")])
        for prompt in (folder / "prompts").iterdir():
            with prompt.open("a", encoding="utf-8") as text:
                text.write("\n**Acceptance.**\n\n- A1 · Check the source.\n- A2 · Publish the result.\n")
        output = ("**Status:** Pending.\n**Delivery.** Waiting for a pushed revision.\n\n"
                  "| Check | Result | Receipt |\n| --- | --- | --- |\n"
                  "| A1 | Pending | — |\n| A2 | Pending | — |\n\n"
                  "**Next owner and event.** Researcher 02 submits the PR when the source is verified.\n")
        for record in (folder / "outputs").iterdir():
            record.write_text(output, encoding="utf-8")
        card = {"key": "zed/docks", "app": "Zed", "surface": "Docks", "group": "Catalog",
                "source": "https://github.com/zed-industries/zed", "boundary": "Workspace docks",
                "directory": "ideas/refs/apps/01-workbench--zed/containers/docks"}
        manifest = {"schema": 1, "board_branch": "queue/0023-fixture", "workers": ["02"],
                    "curator": "01", "cards": [card]}
        (folder / "pool.json").write_text(json.dumps(manifest), encoding="utf-8")
        with (folder / "plan.md").open("a", encoding="utf-8") as plan:
            plan.write("\n[Manifest](pool.json)\n")
        return manifest

    def test_pool_reserves_each_directory_and_exact_slot_output(self):
        repo_folder = PurePosixPath("control/iterations/0023")
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "0023"
            manifest = self.file_pool_fixture(root, repo_folder)
            self.check_iteration(root)
            prompt = root / "prompts/01.md"
            original = prompt.read_text(encoding="utf-8")
            directory = manifest["cards"][0]["directory"]
            for extra in ("ideas/refs/apps/", directory, directory + "/README.md"):
                with self.subTest(extra=extra):
                    prompt.write_text(original.replace("01.md`.", f"01.md`, `{extra}`."), encoding="utf-8")
                    with self.assertRaisesRegex(AssertionError, "overlaps"):
                        self.check_iteration(root)
            prompt.write_text(original.replace("0023/outputs/01.md", "0023/output.md"), encoding="utf-8")
            with self.assertRaisesRegex(AssertionError, "must own its exact output"):
                self.check_iteration(root)
            prompt.write_text(original, encoding="utf-8")
            manifest["workers"].append("03")
            (root / "pool.json").write_text(json.dumps(manifest), encoding="utf-8")
            with self.assertRaisesRegex(AssertionError, "Pool roles differ"):
                self.check_iteration(root)
            (root / "pool.json").unlink()
            with self.assertRaisesRegex(AssertionError, "Missing linked"):
                self.check_iteration(root)

    def test_acceptance_ids_must_pair_with_the_filed_receipt_table(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "0023"
            self.file_pool_fixture(root, PurePosixPath("control/iterations/0023"))
            output = root / "outputs/02.md"
            original = output.read_text(encoding="utf-8")
            for altered, error in ((original.replace("| A2 |", "| A1 |"), "Duplicate receipt"),
                                   (original.replace("| A2 |", "| A9 |"), "receipt rows differ"),
                                   (original.replace("**Next owner and event.** ", ""), "next owner and event")):
                with self.subTest(error=error):
                    output.write_text(altered, encoding="utf-8")
                    with self.assertRaisesRegex(AssertionError, error):
                        self.check_iteration(root)
            output.write_text(original, encoding="utf-8")
            prompt = root / "prompts/02.md"
            prompt.write_text(prompt.read_text(encoding="utf-8").replace("A2 ·", "A1 ·"), encoding="utf-8")
            with self.assertRaisesRegex(AssertionError, "duplicate acceptance IDs"):
                self.check_iteration(root)

    def test_complete_requires_every_receipt_and_an_immutable_delivery(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "0023"
            self.file_pool_fixture(root, PurePosixPath("control/iterations/0023"))
            output = root / "outputs/02.md"
            pending = output.read_text(encoding="utf-8")
            proof = "https://github.com/example/repository/actions/runs/1234"
            sha = "18b45ad3" * 5
            delivery = f"[Implementation]({pool.WEB}/commit/{sha})"
            partial = pending.replace("| A1 | Pending | — |", f"| A1 | Verified · source located | {proof} |")
            output.write_text(partial.replace("**Status:** Pending.", "**Status:** Blocked."), encoding="utf-8")
            self.check_iteration(root)
            complete = (partial.replace("**Status:** Pending.", "**Status:** Complete.")
                        .replace("Waiting for a pushed revision.", delivery)
                        .replace("| A2 | Pending | — |", f"| A2 | Verified | {proof} |"))
            output.write_text(complete, encoding="utf-8")
            self.check_iteration(root)
            for old, new, error in (("Complete.", "Complete for earlier builds.", "exact Status"),
                                    ("Complete.", "Complete.\n**Status:** Pending.", "one Status"),
                                    ("| A2 | Verified", "| A2 | Pending", "outstanding A2"),
                                    (proof, "Ran it locally", "Missing published receipt"),
                                    (pool.WEB, "https://github.com/example/upstream", "immutable published delivery"),
                                    (f"/commit/{sha}", "/blob/main/report.md", "immutable published delivery"),
                                    (f"/commit/{sha}", "/pull/28", "immutable published delivery")):
                with self.subTest(new=new):
                    output.write_text(complete.replace(old, new), encoding="utf-8")
                    with self.assertRaisesRegex(AssertionError, error):
                        self.check_iteration(root)

    def test_pool_can_opt_in_below_an_unchanged_legacy_plan(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "0022"
            self.file_fixture(root)
            (root / "outputs/02.md").write_text("**Status:** Complete for earlier builds.\n", encoding="utf-8")
            followup = root / "other-wave"
            self.file_pool_fixture(followup, PurePosixPath("control/iterations/0022/other-wave"))
            self.check_iteration(root)
