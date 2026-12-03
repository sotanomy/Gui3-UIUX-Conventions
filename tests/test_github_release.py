"""Checks specific to staging the frozen delivery in GitHub Releases."""

import hashlib
import importlib.util
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

SCRIPT = Path(__file__).resolve().parents[1] / "tools/repository/github-release.py"
SPEC = importlib.util.spec_from_file_location("github_release", SCRIPT)
release = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(release)


class GitHubReleaseTests(unittest.TestCase):
    def test_pending_tag_requires_draft_at_exact_commit(self):
        tag, commit = "release/demo", "a" * 40
        for draft, target, accepted in [(True, commit, True), (True, "main", False), (False, commit, False)]:
            metadata = {"tagName": tag, "targetCommitish": target, "isDraft": draft}
            with self.subTest(draft=draft, target=target), patch.object(release, "gh_json", side_effect=[metadata, []]):
                if accepted:
                    self.assertEqual(release.release_at(tag, commit), metadata)
                else:
                    with self.assertRaises(ValueError):
                        release.release_at(tag, commit)

    def test_existing_tag_must_peel_to_the_selected_commit(self):
        tag, commit = "release/demo", "a" * 40
        metadata = {"tagName": tag, "isDraft": False, "targetCommitish": "main"}
        refs = [{"ref": "refs/tags/" + tag}]
        with patch.object(release, "gh_json", side_effect=[metadata, refs, {"sha": "b" * 40}]):
            with self.assertRaisesRegex(ValueError, "must point to"):
                release.release_at(tag, commit)

    def test_partial_draft_uploads_only_missing_files_and_checks_served_bytes(self):
        contents = {"first.zip": b"one", "second.zip": b"two"}
        files = {name: {"filename": name, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
                 for name, data in contents.items()}
        partial = {"isDraft": True, "assets": [{"name": "first.zip"}]}
        with tempfile.TemporaryDirectory() as source:
            directory = Path(source)
            for name, data in contents.items():
                (directory / name).write_bytes(data)

            def corrupted_download(tag, destination):
                (destination / "first.zip").write_bytes(b"bad")
                (destination / "second.zip").write_bytes(b"two")

            with patch.object(release, "release_at", return_value=partial), \
                    patch.object(release.subprocess, "run") as upload, \
                    patch.object(release, "download", side_effect=corrupted_download):
                with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                    release.upload_draft("release/demo", "a" * 40, directory, files)
                upload.assert_called_once_with(["gh", "release", "upload", "release/demo", "--repo",
                                                release.REPO, directory / "second.zip"], check=True)


if __name__ == "__main__":
    unittest.main()
