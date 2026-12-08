import unittest

from _support import PLUGIN_DRIVE_IDS, ROOT, load, read_json

CONFIG = read_json(".github/gdrive-sync.json")
GSS = load("tools/ops/gdrive_slot_sync.py", "_gh_multiagent_gdrive_slot_sync")
WS = load("tools/ops/gdrive_workspace_sync.py", "_gh_multiagent_gdrive_workspace_sync")
AUDIT = load("tools/ops/release_audit_and_sync.py", "gui3_release_audit")

LATEST = {"zip": "1hHfHYD05zU2R9wvkrQ_Q0OLcPMpx0WLb", "info": "1-YUKIE4nQnOXufhwVa9OIiOsv8YvvkUp",
          "catalog": "1XJNXHdBkQi_uQp8CzgdRMaMFOlwFdAJD", "sums": "1tdS6f03R0QfI2uiMAxeNmQ3Eo-NPUbi3",
          "action_pack": "1nD_HBQySnAmtHdYDubs1OTP7CVhWCmGg"}
ARCHIVE = {"zip": "1SUTGzRH5pNAkQdvJKzjA-QrNgK_W6xpw", "info": "15Tcmat2cwp81ptFTbMTmigeNnQgzYr4X",
           "catalog": "1_9sP00lqdx17lP5GttyRF4AXbA_b7W9h", "sums": "1bi1hBq9aqw90VhLOrE_ywGECWB8voIMw",
           "action_pack": "1ZvSztqKSQN_cuE0uFFAZvT80zlVlyVEq"}
ARCHIVE_V070 = {"zip": "1iVLczKbiTZ2uNSu3ns5YDhURXW_qmZnn", "info": "1o0PNXi-BUxtBbrfavHcCO9LwQXBaEnRb",
                "catalog": "1rteibAJutPUbtdmB2l3OYfMF3bOyLlwu", "sums": "1BBS7J-PAw0whNFRptCwOpTh_R4MpSFuz",
                "action_pack": "1ZlSQ_T-ymHUj5LuqSJWKNzR9-oIGtZ2L"}


class DriveBridgeTest(unittest.TestCase):
    def test_ids_are_extracted_from_the_gui3_urls(self):
        self.assertEqual(GSS.drive_id("https://drive.google.com/file/d/1hHfHYD05zU2R9wvkrQ_Q0OLcPMpx0WLb/view"), LATEST["zip"])
        self.assertEqual(GSS.drive_id("https://docs.google.com/document/d/1Ej2Tv6ax7a7-q1TW2Sy_YL87WPW_xtJa0-8M2z1qisU/edit"),
                         "1Ej2Tv6ax7a7-q1TW2Sy_YL87WPW_xtJa0-8M2z1qisU")
        self.assertEqual(WS.LATEST_SLOT_IDS, LATEST)
        self.assertEqual(WS.LATEST_FOLDER_ID, "1i7yLG_0VBOBNJXqh0_4bFI5P-vXxMqkZ")
        expected = {"v0.6.0": {"folder": "11uJ-c0Z_qauUaq2q3UkWAzMdxPI9l7DO", "slots": ARCHIVE},
                    "v0.7.0": {"folder": "1jCejEDFTRNxgleJ6uLORsbsV-S1k6OuE", "slots": ARCHIVE_V070}}
        self.assertEqual({k: WS.PREALLOCATED[k] for k in expected}, expected)  # v0.8.0+ add their own archives
        for tag, archive in CONFIG["archives"].items():
            self.assertEqual({k: GSS.drive_id(v) for k, v in archive["slots"].items()}, WS.PREALLOCATED[tag]["slots"], tag)
            self.assertEqual(GSS.drive_id(archive["folder"]), WS.PREALLOCATED[tag]["folder"], tag)
        self.assertEqual(sorted(WS.LIVE_DOCS.values()), ["GUI3 Live Wave Ledger", "GUI3 Master Playbook", "GUI3 Milestone Roadmap"])
        self.assertEqual({k: v[0] for k, v in GSS.LATEST_SLOTS.items()}, {k: LATEST[k] for k in ("zip", "info", "catalog", "sums")})

    def test_versioned_asset_names(self):
        self.assertEqual(WS.versioned_names("v0.6.0"), {
            "zip": "Gui3-UIUX-Conventions-v0.6.0.zip", "info": "Gui3-UIUX-Conventions-v0.6.0.RELEASE-INFO.txt",
            "catalog": "package-catalog-index-v0.6.0.json", "sums": "SHA256SUMS-v0.6.0.txt",
            "action_pack": "action-pack-polyglot-zero-block-sidecar-v0.6.0.zip"})
        for name, kind in (("Gui3-UIUX-Conventions-v0.6.0.zip", "zip"), ("package-catalog-index.json", "catalog"),
                           ("action-pack-polyglot-zero-block-sidecar-v0.6.0.zip", "action_pack")):
            self.assertEqual(WS.classify(name), kind)

    def test_no_plugin_drive_workspace_is_referenced(self):
        files = [ROOT / ".github/gdrive-sync.json", *sorted((ROOT / "tools/ops").glob("*.py")),
                 *sorted((ROOT / ".github/workflows").glob("*.yml"))]
        for path in files:
            text = path.read_text(encoding="utf-8")
            for plugin_id in PLUGIN_DRIVE_IDS:
                self.assertNotIn(plugin_id, text, f"{path.relative_to(ROOT)} references plugin Drive id {plugin_id}")

    def test_unlisted_tags_never_query_another_drive(self):
        self.assertEqual(WS.RELEASES_PARENT_ID, "")
        self.assertIsNone(WS.find_release_folder("v9.9.9", "token", urlopen=lambda *a, **k: self.fail("no HTTP")))

    def test_zero_post_files_guard(self):
        with self.assertRaises(RuntimeError):
            WS._guard("POST", "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart")
        with self.assertRaises(RuntimeError):
            WS._guard("POST", "https://www.googleapis.com/drive/v3/files")
        WS._guard("PATCH", f"https://www.googleapis.com/upload/drive/v3/files/{LATEST['zip']}?uploadType=media")
        WS._guard("POST", "https://docs.googleapis.com/v1/documents/1Ej2Tv6ax7a7-q1TW2Sy_YL87WPW_xtJa0-8M2z1qisU:batchUpdate")
        self.assertEqual(CONFIG["post_files_calls_allowed"], 0)

    def test_audit_defaults_to_the_dedicated_project(self):
        args = AUDIT.build_parser().parse_args(["run-release-sync", "--repo", "duongtu-codex/Gui3-UIUX-Conventions", "--tag", "v0.6.0"])
        self.assertEqual(args.project, 7)
        self.assertEqual(AUDIT.VERIFY_CHECK_NAME, "Source checks on ubuntu-latest")

    def test_missing_secrets_are_reported_not_hidden(self):
        rec = AUDIT.gdrive_workspace_sync("build/dist", "v0.6.0", env={})
        self.assertEqual(rec["status"], AUDIT.SKIPPED_MISSING_SECRET)
        rec = AUDIT.gdrive_4slot_sync("build/dist", env={})
        self.assertEqual(rec["status"], AUDIT.SKIPPED_MISSING_SECRET)


if __name__ == "__main__":
    unittest.main()
