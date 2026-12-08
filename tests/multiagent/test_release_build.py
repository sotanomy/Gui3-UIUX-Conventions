import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

from _support import ROOT

PACK_FILES = [".github/scripts/gh_multiagent_polyglot.py"] + [
    f".github/workflows/{n}" for n in ("01-epic-mission-scout.yml", "02-parallel-cone-workers.yml",
                                         "03-continuous-polyglot-sync.yml", "04-ci-failure-forensics.yml",
                                         "05-release-checkpoint-polyglot.yml", "06-month-end-batch-fuzzer.yml")]


def tracked_at_head(paths):
    out = subprocess.run(["git", "-C", str(ROOT), "ls-tree", "-r", "--name-only", "HEAD"], capture_output=True, text=True)
    names = set(out.stdout.splitlines())
    return all(p in names for p in paths)


@unittest.skipUnless(tracked_at_head(PACK_FILES), "release inputs are not committed yet")
class ReleaseBuildTest(unittest.TestCase):
    def build(self, out):
        res = subprocess.run([sys.executable, "-m", "tools.build", "--out-dir", out, "--version", "0.6.0", "--ref", "HEAD",
                              "--verify-reproducible"], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(res.returncode, 0, res.stderr)
        return json.loads(res.stdout)

    def test_core_assets_and_tarballs_twice_bit_identical(self):
        with tempfile.TemporaryDirectory() as a, tempfile.TemporaryDirectory() as b:
            first, second = self.build(a), self.build(b)
            self.assertEqual(first["assets"], second["assets"])
            core = [name for name in sorted(first["assets"]) if not name.endswith(".tgz")]
            self.assertEqual(core, [
                "Gui3-UIUX-Conventions-v0.6.0.RELEASE-INFO.txt", "Gui3-UIUX-Conventions-v0.6.0.zip",
                "SHA256SUMS-v0.6.0.txt", "package-catalog-index-v0.6.0.json",
                "packs/action-pack-polyglot-zero-block-sidecar-v0.6.0.zip"])
            # v0.10.0 (GUI3-LAW-002): one deterministic npm tarball per workspace package is attached as well.
            tarballs = [name for name in first["assets"] if name.endswith(".tgz")]
            self.assertEqual(len(tarballs), len([p for p in (ROOT / "packages").iterdir() if (p / "package.json").is_file()]))
            sums = (Path(a) / "SHA256SUMS-v0.6.0.txt").read_text().splitlines()
            listed = dict(reversed(line.split("  ")) for line in sums)
            for name, digest in first["assets"].items():
                if not name.startswith("SHA256SUMS"):
                    self.assertEqual(listed[Path(name).name], digest)
                    self.assertEqual(hashlib.sha256((Path(a) / name).read_bytes()).hexdigest(), digest)
            index = json.loads((Path(a) / "package-catalog-index-v0.6.0.json").read_text())
            self.assertEqual(index["tag"], "v0.6.0")
            self.assertEqual((index["componentAtlas"]["components"], index["componentAtlas"]["states"]), (16, 50))
            with zipfile.ZipFile(Path(a) / "packs/action-pack-polyglot-zero-block-sidecar-v0.6.0.zip") as zf:
                self.assertEqual(sorted(n.split("/", 1)[1] for n in zf.namelist()), sorted(PACK_FILES))

    def test_release_dir_is_readable_by_the_drive_sync(self):
        from _support import load
        ws = load("tools/ops/gdrive_workspace_sync.py", "_gh_multiagent_gdrive_workspace_sync")
        with tempfile.TemporaryDirectory() as out:
            self.build(out)
            plan = ws.plan(out, "v0.6.0")
            self.assertEqual(sorted(plan["assets"]), ["action_pack", "catalog", "info", "sums", "zip"])
            self.assertEqual(plan["post_files_calls"], 0)
            self.assertEqual(len(plan["docs"]), 3)
            self.assertEqual(plan["archive"]["folder"], "11uJ-c0Z_qauUaq2q3UkWAzMdxPI9l7DO")


if __name__ == "__main__":
    unittest.main()
