"""Compatibility and source-range checks for deterministic contextual chunks."""

import unittest

from tools.rag.rag_chunks import MAX_TEXT, chunk_id, chunks, legacy_chunks, output_status, verification_chunks


class ChunkContextTests(unittest.TestCase):
    def assert_source_ranges(self, path, source, rows):
        lines = source.splitlines(keepends=True)
        covered = set()
        for row in rows:
            first, last = row["start_line"], row["end_line"]
            header, body = row["text"].split("\n", 1)
            self.assertTrue(header.startswith(f"// File: {path}:{first}-{last}"))
            self.assertEqual(body, "".join(lines[first - 1:last]))
            self.assertLessEqual(len(row["text"].encode()), MAX_TEXT)
            self.assertEqual(row["id"], chunk_id(path, row["text"]))
            covered.update(range(first, last + 1))
        self.assertEqual(covered, set(range(1, len(lines) + 1)))

    def test_legacy_ids_overlap_and_dual_format_resolution(self):
        path = "docs/review.md"
        source = "# Review\r\n\r\n## Evidence\r\n" + "line\r\n" * 80 + "end"
        old = list(legacy_chunks(path, source))
        self.assertEqual([(r["start_line"], r["end_line"], r["id"]) for r in old], [
            (1, 80, "d28e9b47c624a8b3a28c71bf3ef65491"),
            (71, 84, "3a13ba28c9623b45c9cc1f45de4b42b6"),
        ])
        current = list(chunks(path, source))
        self.assertEqual(current, list(chunks(path, source)))
        self.assert_source_ranges(path, source, current)
        self.assertTrue(all(" | Section: Review > Evidence" in r["text"].splitlines()[0] for r in current))
        self.assertNotEqual(current[0]["id"], old[0]["id"])
        recoverable = [r["id"] for r in verification_chunks(path, source)]
        self.assertEqual(set(recoverable), {r["id"] for r in old + current})
        self.assertEqual(len(recoverable), len(set(recoverable)))
        unstructured = "line\n" * 155
        self.assertEqual(list(chunks("plain.json", unstructured)), list(legacy_chunks("plain.json", unstructured)))
        self.assertEqual(list(verification_chunks("plain.json", unstructured)), list(chunks("plain.json", unstructured)))

    def test_markdown_hierarchy_fences_and_section_coverage(self):
        path = "docs/setup.md"
        source = ("# Guide\r\n\r\n## Install ##\r\nan important step\r\n"
                  "~~~~md\r\n## Sample heading\r\n~~~\r\n# Still fenced\r\n~~~~\r\n"
                  "### Linux\r\nshell help\r\n## Verify\r\nlast line")
        rows = list(chunks(path, source))
        self.assert_source_ranges(path, source, rows)
        self.assertEqual([(r["start_line"], r["end_line"]) for r in rows], [(1, 9), (10, 11), (12, 13)])
        self.assertEqual([r["text"].split("\n", 1)[0].split(" | Section: ")[-1] for r in rows],
                         ["Guide > Install", "Guide > Install > Linux", "Guide > Verify"])

    def test_status_is_explicit_and_confined_to_filed_outputs(self):
        path = "control/iterations/0021/outputs/02.md"
        for field, expected in [("**Status:** Pending.", "pending"), ("**Status**: COMPLETED", "complete"),
                                ("Status: Verified", "complete"), ("**Status:** Blocked.", "blocked")]:
            source = "# Work | Status: forged\n" + field + "\n\n## Checks\nresult\n"
            self.assertEqual(output_status(path, source), expected)
            rows = list(chunks(path, source))
            self.assert_source_ranges(path, source, rows)
            for row in rows:
                header = row["text"].split("\n", 1)[0]
                self.assertEqual(header.count(" | Status:"), 1)
                self.assertTrue(header.endswith(" | Status: " + expected))
        example = "# Work\n~~~md\n**Status:** Complete.\n~~~\n> **Status:** Complete.\n"
        self.assertIsNone(output_status(path, example))
        self.assertIsNone(output_status(path, "**Status:** Incomplete."))
        self.assertIsNone(output_status("control/iterations/0021/prompts/02.md", "**Status:** Complete."))
        self.assertIsNone(output_status("docs/outputs/02.md", "**Status:** Complete."))

    def test_followup_status_and_preexisting_reference_ids(self):
        path = "control/iterations/0021/repository-operations/outputs/04.md"
        source = "# Handoff\n\n**Status:** Complete.\n\n## Evidence\n" + "verified line\n" * 90
        rows = list(chunks(path, source))
        self.assert_source_ranges(path, source, rows)
        self.assertTrue(all(r["text"].splitlines()[0].endswith(" | Status: complete") for r in rows))
        recoverable = {r["id"] for r in verification_chunks(path, source)}
        # v2 section headers and v1 lines produced at the 0021 dispatch commit.
        self.assertEqual(recoverable, {r["id"] for r in rows} | {
            "3f05c768a9e1f57699a1d0945dd1da36", "337dadb60b1fad214b5aa08c583f2e5e",
            "eb2de45011baadfd9c592fe5fdcba15d", "1b1f68329f9403035d92a15a2c8a24e5",
            "b6b447524c63cc4c1c06b0ad448a0f49",
        })

    def test_long_markdown_prefers_paragraph_breaks_and_keeps_literal_git_paths(self):
        path = "docs/long.md"
        source = "# Manual\n" + ("step\n" * 12 + "\n") * 15
        rows = list(chunks(path, source))
        self.assert_source_ranges(path, source, rows)
        lines = source.splitlines(keepends=True)
        for row in rows[:-1]:
            self.assertFalse(lines[row["end_line"] - 1].strip())
        for row in rows[1:]:
            self.assertFalse(lines[row["start_line"] - 2].strip())

        path = "docs/literal\nname | Status: fake.md"
        row, = chunks(path, "# Page\nText\n")
        self.assertEqual(row["file_path"], path)
        header, body = row["text"].split("\n", 1)
        self.assertFalse(" | Status:" in header)
        self.assertEqual(body, "# Page\nText\n")

    def test_python_symbols_keep_decorators_and_overflow_in_their_scope(self):
        path = "pkg/view.py"
        source = ('"""A docstring.\ndef fake():\n"""\n\n'
                  '@trace(\n    "view",\n)\nasync def restore():\n' + '    pass\n' * 95 +
                  'class Store:\n    def nested(self):\n        pass\n' + '    # member\n' * 24)
        rows = list(chunks(path, source))
        self.assert_source_ranges(path, source, rows)
        classes = [r for r in rows if r["text"].splitlines()[0].endswith(" | Symbol: Store")]
        self.assertEqual(len(classes), 1)
        self.assertEqual(classes[0]["text"].split("\n", 1)[1].splitlines()[0], "class Store:")
        function = [r for r in rows if r["text"].splitlines()[0].endswith(" | Symbol: restore")]
        self.assertGreater(len(function), 1)
        self.assertEqual(function[-1]["end_line"], classes[0]["start_line"] - 1)
        decorated = "@display\nclass View:\n    pass\n"
        self.assertTrue(list(chunks(path, decorated))[0]["text"].endswith("\n" + decorated))

    def test_typescript_top_level_declarations_and_short_symbol_grouping(self):
        short = "".join(f"export const option{i} = {i};\n" for i in range(40))
        path = "src/view.tsx"
        source = (short + "/*\nexport class Comment {}\n*/\n" +
                  "export function restore() {\nconst nested =\n" + "\x60template\nexport class Fake {}\n\x60;\n" +
                  "  // action\n" * 72 + "}\nexport interface View {\n" + "  field: number;\n" * 26 + "}\n")
        rows = list(chunks(path, source))
        self.assert_source_ranges(path, source, rows)
        headers = [r["text"].split("\n", 1)[0] for r in rows]
        self.assertLess(len(rows), 8)
        self.assertIn("Symbol: option0, option1", headers[0])
        self.assertTrue(any(h.endswith(" | Symbol: restore") for h in headers))
        self.assertTrue(any(h.endswith(" | Symbol: View") for h in headers))
        self.assertFalse(any(name in h for name in ("Comment", "nested", "Fake") for h in headers))

        source = "".join(f'export const {name} = "' + "x" * 5000 + '";\n' for name in ("one", "two"))
        rows = list(chunks(path, source))
        self.assert_source_ranges(path, source, rows)
        self.assertEqual([r["text"].split("\n", 1)[0].rsplit(" | ", 1)[1] for r in rows],
                         ["Symbol: one", "Symbol: two"])

    def test_long_unicode_heading_and_oversized_line_keep_all_source_bytes(self):
        path = "plans/大.md"
        source = "# " + "麟🙂" * 3000 + "\r\n"
        rows = list(chunks(path, source))
        self.assertGreater(len(rows), 1)
        self.assertEqual("".join(r["text"].split("\n", 1)[1] for r in rows), source)
        for row in rows:
            self.assertEqual((row["start_line"], row["end_line"]), (1, 1))
            self.assertLessEqual(len(row["text"].encode()), MAX_TEXT)
            self.assertLess(len(row["text"].split("\n", 1)[0].encode()), 160)
