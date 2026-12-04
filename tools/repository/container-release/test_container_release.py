"""Regression tests for container-release.py with offline fixtures.

Run from the repository root:
    python3 -m unittest discover -s tools/repository/container-release -p 'test_*.py'
"""

from __future__ import annotations

import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile

HERE = Path(__file__).resolve().parent
TOOL = HERE / "container-release.py"
CONTRACT = json.loads((HERE / "containers-0.1.0.json").read_text("utf-8"))
NAMES = {a["role"]: a["name"] for a in CONTRACT["assets"]}
HAVE_NPM = shutil.which("npm") is not None and shutil.which("node") is not None


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


tool = load("container_release", TOOL)
fixtures = load("container_release_fixtures", HERE / "fixtures.py")


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def refresh_checksums(directory: Path):
    payloads = [n for n in (a["name"] for a in CONTRACT["assets"]) if n != NAMES["checksums"]]
    (directory / NAMES["checksums"]).write_text("".join(f"{sha(directory / n)}  {n}\n" for n in payloads))


def rewrite_zip(path: Path, mutate):
    """Change members, then refresh RELEASE.json, SHA256SUMS.txt and the external receipt to match."""
    with zipfile.ZipFile(path) as archive:
        files = {n: archive.read(n) for n in archive.namelist()}
    mutate(files)
    manifest = json.loads(files["RELEASE.json"])
    manifest["members"] = {n: hashlib.sha256(b).hexdigest() for n, b in sorted(files.items()) if n not in tool.GENERATED}
    files["RELEASE.json"] = tool.json_bytes(manifest)
    files["SHA256SUMS.txt"] = tool.sums_text(files)
    path.write_bytes(tool.write_zip(files))
    refresh_checksums(path.parent)


@unittest.skipUnless(HAVE_NPM, "Node.js and npm are required to pack the fixtures")
class ContainerReleaseTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp(prefix="gui3-container-release-test-"))
        cls.fx = fixtures.build(cls.tmp / "fixture", HERE / "containers-0.1.0.json")
        cls.revision = cls.fx["revision"]
        result = cls.run_tool("assemble", *cls.assemble_args(cls.tmp / "release"))
        assert result.returncode == 0, result.stdout + result.stderr
        cls.assets = cls.tmp / "release" / "assets"
        cls.receipt = cls.tmp / "release" / "receipt.json"

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp, ignore_errors=True)

    @staticmethod
    def run_tool(*args, env=None):
        return subprocess.run([sys.executable, str(TOOL), *map(str, args)], capture_output=True, text=True,
                              env={**os.environ, **(env or {})})

    @classmethod
    def assemble_args(cls, out, **override):
        fx = {**cls.fx, **override}
        args = ["--repo", fx["repo"], "--revision", fx.get("at", cls.revision), "--package", fx["package"],
                "--atlas-dir", fx["atlas"], "--out", out]
        for page_id, path in fx["pages"].items():
            args += ["--page", f"{page_id}={path}"]
        for directory in fx.get("peer_dirs", [fx["peers"]]):
            args += ["--peers", directory]
        return args

    def workdir(self):
        path = Path(tempfile.mkdtemp(dir=self.tmp))
        return path

    def copy_assets(self):
        target = self.workdir() / "assets"
        shutil.copytree(self.assets, target)
        return target

    def verify(self, assets, *extra, revision=None):
        return self.run_tool("verify", "--assets", assets, "--revision", revision or self.revision, *extra)

    def assertFails(self, result, check, text):
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        lines = [l for l in result.stdout.splitlines() if l.startswith(f"FAIL {check}")]
        self.assertTrue(lines, f"expected FAIL {check}:\n{result.stdout}")
        self.assertIn(text, "\n".join(lines))

    def assertRejected(self, result, text):
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertIn(text, result.stderr)

    # A1 ------------------------------------------------------------------

    def test_assembles_the_eight_named_files_before_the_tag_exists(self):
        self.assertEqual(sorted(p.name for p in self.assets.iterdir()), sorted(NAMES.values()))
        receipt = json.loads(self.receipt.read_text())
        self.assertEqual(receipt["revision"], self.revision)
        self.assertEqual([a["name"] for a in receipt["assets"]], [NAMES[r] for r in tool.ROLES])
        for asset in receipt["assets"]:
            self.assertEqual(asset["sha256"], sha(self.assets / asset["name"]))
        listed = (self.assets / NAMES["checksums"]).read_text().splitlines()
        self.assertEqual(len(listed), 7)
        self.assertEqual(len({line.split()[0] for line in listed}), 7)
        if shutil.which("sha256sum"):
            fresh = self.copy_assets()
            check = subprocess.run(["sha256sum", "-c", NAMES["checksums"]], cwd=fresh, capture_output=True, text=True)
            self.assertEqual(check.returncode, 0, check.stdout + check.stderr)

    def test_runtime_opens_from_start_here_with_local_links(self):
        with zipfile.ZipFile(self.assets / NAMES["runtime"]) as archive:
            names = set(archive.namelist())
            start = archive.read("START-HERE.html").decode()
            self.assertEqual(archive.read(CONTRACT["runtime"]["package_member"]), (self.assets / NAMES["package"]).read_bytes())
            self.assertEqual(archive.read(CONTRACT["runtime"]["atlas_member"]), (self.assets / NAMES["atlas-html"]).read_bytes())
        for page in CONTRACT["runtime"]["pages"]:
            self.assertIn(page["member"], names)
            self.assertIn(f'href="{page["member"]}"', start)
        self.assertIn(f'href="{CONTRACT["runtime"]["atlas_member"]}"', start)
        self.assertIn(sha(self.assets / NAMES["package"]), start)
        self.assertIn(self.revision, start)
        self.assertNotIn("{{", start)
        self.assertNotIn("http", start.lower().replace("http-equiv", ""))

    def test_source_kit_carries_package_peers_locks_notices_and_rebuilds_offline(self):
        with zipfile.ZipFile(self.assets / NAMES["source-kit"]) as archive:
            names = set(archive.namelist())
            manifest = json.loads(archive.read("RELEASE.json"))
            readme = archive.read("README.md").decode()
        for member in ("vendor/gui3-containers-0.1.0.tgz", "vendor/gui3-fixture-peer-1.0.0.tgz", "demo/package-lock.json",
                       "nested-activity-atlas/package-lock.json", "qa/package-lock.json", "NOTICE.md", "README.md",
                       "source/gui3-containers/package.json", "lint-toolchain/vendor/fixture-lint-1.0.0.tgz"):
            self.assertIn(member, names)
        for excluded in ("README.md", "START-HERE.html", "atlas/preview.txt"):
            self.assertNotIn("development/gui3-containers/" + excluded, names)
        self.assertNotIn("atlas/preview.txt", names)
        self.assertNotIn("START-HERE.html", names)
        self.assertEqual(manifest["optional_missing"], ["vendor/fixture-qa-tool-1.0.0.tgz"])
        self.assertIn("- `qa/`: `vendor/fixture-qa-tool-1.0.0.tgz`", readme)
        self.assertNotIn("{{", readme)
        result = self.verify(self.assets, "--receipt", self.receipt, "--rebuild")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("PASS rebuild", result.stdout)

    def test_bundle_clones_the_supplied_revision(self):
        work = self.workdir()
        subprocess.run(["git", "clone", "--quiet", self.assets / NAMES["bundle"], work / "clone"], check=True)
        head = subprocess.run(["git", "-C", work / "clone", "rev-parse", "HEAD"], capture_output=True, text=True, check=True)
        self.assertEqual(head.stdout.strip(), self.revision)

    # A2 ------------------------------------------------------------------

    def test_verify_rejects_missing_extra_and_renamed_files(self):
        assets = self.copy_assets()
        (assets / NAMES["atlas-html-zip"]).unlink()
        self.assertFails(self.verify(assets), "asset-set", f"missing {NAMES['atlas-html-zip']}")
        assets = self.copy_assets()
        (assets / "notes.txt").write_text("extra")
        self.assertFails(self.verify(assets), "asset-set", "unexpected notes.txt")
        assets = self.copy_assets()
        (assets / NAMES["runtime"]).rename(assets / "GUI3-Containers-0.1.0-Runtime.zip")
        result = self.verify(assets)
        self.assertFails(result, "asset-set", f"missing {NAMES['runtime']}")
        self.assertFails(result, "asset-set", "unexpected GUI3-Containers-0.1.0-Runtime.zip")

    def test_verify_rejects_corrupt_files_and_a_rewritten_receipt(self):
        assets = self.copy_assets()
        data = bytearray((assets / NAMES["runtime"]).read_bytes())
        data[len(data) // 2] ^= 0xFF
        (assets / NAMES["runtime"]).write_bytes(bytes(data))
        self.assertFails(self.verify(assets), "checksums", f"{NAMES['runtime']} has SHA-256")
        refresh_checksums(assets)
        result = self.verify(assets, "--receipt", self.receipt)
        self.assertFails(result, "runtime", "")
        self.assertFails(result, "receipt", NAMES["runtime"])

    def test_verify_rejects_a_wrong_version_package(self):
        assets = self.copy_assets()
        source, packed = self.workdir(), self.workdir()
        with zipfile.ZipFile(self.assets / NAMES["source-kit"]) as archive:
            for name in archive.namelist():
                if name.startswith("source/gui3-containers/"):
                    target = source / name[len("source/gui3-containers/"):]
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_bytes(archive.read(name))
        manifest = json.loads((source / "package.json").read_text())
        manifest["version"] = "0.1.0-alpha.5"
        (source / "package.json").write_text(json.dumps(manifest))
        subprocess.run(["npm", "run", "build"], cwd=source, check=True, capture_output=True)
        tarball = fixtures.npm_pack(source, packed, {**os.environ, "npm_config_update_notifier": "false"})
        shutil.copy2(tarball, assets / NAMES["package"])
        refresh_checksums(assets)
        result = self.verify(assets)
        self.assertFails(result, "package", "packs @gui3/containers@0.1.0-alpha.5")
        self.assertFails(result, "runtime", "differs from gui3-containers-0.1.0.tgz")
        self.assertFails(result, "source-kit", "differs from gui3-containers-0.1.0.tgz")

    def test_verify_rejects_wrong_version_atlas_files(self):
        assets = self.copy_assets()
        html = (assets / NAMES["atlas-html"]).read_text().replace("0.9.0", "0.8.1")
        (assets / NAMES["atlas-html"]).write_text(html)
        with zipfile.ZipFile(assets / NAMES["atlas-source"]) as archive:
            files = {n: archive.read(n) for n in archive.namelist()}
        files["VERSION"] = b"0.8.1\n"
        (assets / NAMES["atlas-source"]).write_bytes(tool.write_zip(files))
        refresh_checksums(assets)
        result = self.verify(assets)
        self.assertFails(result, "atlas-html", "does not embed Atlas version 0.9.0")
        self.assertFails(result, "atlas-html", "links ui-container-atlas-v0.8.1, not 0.9.0")
        self.assertFails(result, "atlas-source", "VERSION is not 0.9.0")
        self.assertFails(result, "atlas-source", "differ from packages/gui3-containers/gui3-ui-container-atlas")
        self.assertFails(result, "runtime", "differs from ui-container-atlas-v0.9.0.html")

    def test_verify_rejects_a_bundle_at_the_wrong_commit(self):
        assets = self.copy_assets()
        (assets / NAMES["bundle"]).unlink()
        tool.make_bundle(Path(self.fx["repo"]), self.fx["base"], "main", assets / NAMES["bundle"])
        refresh_checksums(assets)
        result = self.verify(assets)
        self.assertFails(result, "bundle", f"expected HEAD and refs/heads/main at {self.revision}")
        self.assertFails(result, "revision", "Git parity checks cannot run")
        result = self.verify(self.assets, revision=self.fx["base"])
        self.assertFails(result, "bundle", f"expected HEAD and refs/heads/main at {self.fx['base']}")
        self.assertFails(result, "runtime", "records revision")

    def test_verify_rejects_runtime_links_that_leave_the_zip(self):
        assets = self.copy_assets()

        def mutate(files):
            start = files["START-HERE.html"].decode()
            start = start.replace("</main>", '<p><a href="missing.html">gone</a> <img src="https://example.com/x.png" alt=""></p></main>')
            files["START-HERE.html"] = start.encode()
        rewrite_zip(assets / NAMES["runtime"], mutate)
        result = self.verify(assets)
        self.assertFails(result, "runtime", "links to missing missing.html")
        self.assertFails(result, "runtime", "loads img src=https://example.com/x.png from the network")

    def test_verify_rejects_kit_sources_that_are_not_at_the_revision(self):
        assets = self.copy_assets()

        def mutate(files):
            files["source/gui3-containers/src/styles.css"] += b"/* edited */\n"
            files["demo/extra.js"] = b"// not in Git\n"
            files["vendor/unused-1.0.0.tgz"] = b"not referenced"
        rewrite_zip(assets / NAMES["source-kit"], mutate)
        result = self.verify(assets)
        self.assertFails(result, "source-kit", "source/gui3-containers/src/styles.css differs from packages/gui3-containers/src/styles.css")
        self.assertFails(result, "source-kit", "demo/extra.js, which is not at the revision")
        self.assertFails(result, "source-kit", "unreferenced tarball vendor/unused-1.0.0.tgz")

    def test_interrupted_run_resumes_from_the_same_staged_bytes(self):
        out = self.workdir() / "release"
        result = self.run_tool("assemble", *self.assemble_args(out), env={tool.STOP_AFTER: "bundle"})
        self.assertEqual(result.returncode, 3, result.stdout + result.stderr)
        (staging,) = out.glob(".staging-*")
        staged = sha(staging / NAMES["bundle"])
        self.assertFalse((out / "assets").exists())
        result = self.run_tool("assemble", *self.assemble_args(out))
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn(f"reused {NAMES['bundle']}", result.stdout)
        self.assertEqual(sha(out / "assets" / NAMES["bundle"]), staged)
        again = self.run_tool("assemble", *self.assemble_args(out))
        self.assertEqual(again.returncode, 0, again.stdout + again.stderr)
        self.assertIn("8 files unchanged", again.stdout)
        self.assertEqual(json.loads((out / "receipt.json").read_text())["assets"], json.loads(self.receipt.read_text())["assets"])

    def test_github_release_metadata_and_tag_commit(self):
        sizes = {n: (self.assets / n).stat().st_size for n in NAMES.values()}
        release = {"tag_name": CONTRACT["tag"], "draft": False, "prerelease": False,
                   "assets": [{"name": n, "size": sizes[n], "digest": "sha256:" + sha(self.assets / n), "state": "uploaded"}
                              for n in NAMES.values()]}
        path = self.workdir() / "release.json"
        path.write_text(json.dumps(release))
        result = self.verify(self.assets, "--github-release", path, "--tag-commit", self.revision)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        release["draft"] = True
        release["assets"][0]["size"] += 1
        release["assets"].append({"name": "extra.zip", "size": 1})
        path.write_text(json.dumps(release))
        result = self.verify(self.assets, "--github-release", path, "--tag-commit", self.fx["base"])
        self.assertFails(result, "github-release", "draft and prerelease both false")
        self.assertFails(result, "github-release", f"{release['assets'][0]['name']} is")
        self.assertFails(result, "github-release", "unexpected asset extra.zip")
        self.assertFails(result, "tag", f"resolves to {self.fx['base']}")

    # A3 ------------------------------------------------------------------

    def test_the_tag_must_resolve_to_the_revision_when_it_exists(self):
        repo = self.workdir() / "repo"
        shutil.copytree(self.fx["repo"], repo)
        subprocess.run(["git", "-C", repo, "tag", CONTRACT["tag"], self.fx["base"]], check=True)
        self.assertRejected(self.run_tool("assemble", *self.assemble_args(self.workdir(), repo=str(repo))),
                            f"{CONTRACT['tag']} already resolves to {self.fx['base']}")
        subprocess.run(["git", "-C", repo, "tag", "-f", CONTRACT["tag"], self.revision], check=True, capture_output=True)
        out = self.workdir()
        result = self.run_tool("assemble", *self.assemble_args(out, repo=str(repo)))
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("the tag already resolves to this revision", result.stdout)
        for name in NAMES.values():
            if name != NAMES["bundle"]:
                self.assertEqual(sha(out / "assets" / name), sha(self.assets / name), name)

    def test_assemble_rejects_missing_or_mismatched_inputs(self):
        out = self.workdir()
        self.assertRejected(self.run_tool("assemble", *self.assemble_args(out, peer_dirs=[str(self.workdir())])),
                            "Peer tarball gui3-fixture-peer-1.0.0.tgz for ., demo, nested-activity-atlas, qa is not in --peers")
        peers = self.workdir()
        shutil.copytree(self.fx["peers"], peers, dirs_exist_ok=True)
        shutil.copy2(Path(self.fx["extra"]) / "fixture-qa-tool-1.0.0.tgz", peers / "fixture-lint-1.0.0.tgz")
        self.assertRejected(self.run_tool("assemble", *self.assemble_args(out, peer_dirs=[str(peers)])),
                            "lint-toolchain/vendor/fixture-lint-1.0.0.tgz does not match the integrity")
        page = self.workdir() / "activity.html"
        page.write_text(Path(self.fx["pages"]["activity-bar"]).read_text().replace(sha(self.fx["package"]), "0" * 64))
        self.assertRejected(self.run_tool("assemble", *self.assemble_args(out, pages={**self.fx["pages"], "activity-bar": str(page)})),
                            "does not embed the package SHA-256")
        page.write_text(Path(self.fx["pages"]["capture-workbench"]).read_text().replace(
            "<title>", '<script src="https://cdn.example/react.js"></script><title>'))
        self.assertRejected(self.run_tool("assemble", *self.assemble_args(out, pages={**self.fx["pages"], "capture-workbench": str(page)})),
                            "loads script src=https://cdn.example/react.js from the network")
        atlas = self.workdir()
        shutil.copy2(Path(self.fx["atlas"]) / NAMES["atlas-html"], atlas)
        result = self.run_tool("assemble", *self.assemble_args(out, atlas=str(atlas)))
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn(NAMES["atlas-html-zip"], result.stderr)
        result = self.run_tool("assemble", *self.assemble_args(out, at=self.revision[:12]))
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn("full 40- or 64-character", result.stderr)
        self.assertEqual(list(Path(out).iterdir()), [])

    def test_assemble_rejects_atlas_source_from_another_revision(self):
        atlas = self.workdir()
        shutil.copytree(self.fx["atlas"], atlas, dirs_exist_ok=True)
        with zipfile.ZipFile(atlas / NAMES["atlas-source"]) as archive:
            files = {n: archive.read(n) for n in archive.namelist()}
        files["src/main.tsx"] = b"export const atlas = false;\n"
        (atlas / NAMES["atlas-source"]).write_bytes(tool.write_zip(files))
        self.assertRejected(self.run_tool("assemble", *self.assemble_args(self.workdir(), atlas=str(atlas))),
                            "1 files that differ from packages/gui3-containers/gui3-ui-container-atlas")

    def test_assemble_rejects_a_shallow_clone(self):
        clone = self.workdir() / "shallow"
        subprocess.run(["git", "clone", "--quiet", "--depth", "1", "file://" + self.fx["repo"], clone], check=True)
        self.assertRejected(self.run_tool("assemble", *self.assemble_args(self.workdir(), repo=str(clone))), "shallow clone")

    def test_assemble_rejects_consumers_locked_to_another_package_version(self):
        stale = fixtures.build(self.tmp / "stale-fixture", HERE / "containers-0.1.0.json", consumer_version="0.1.0-alpha.5")
        result = self.run_tool("assemble", *self.assemble_args(self.workdir(), **stale, at=stale["revision"]))
        self.assertRejected(result, "demo/package.json installs @gui3/containers from file:../vendor/gui3-containers-0.1.0-alpha.5.tgz; "
                                    "expected file:../vendor/gui3-containers-0.1.0.tgz")
        self.assertIn("names @gui3/containers 0.1.0-alpha.5, not 0.1.0", result.stderr)

    def test_rebuild_detects_a_page_that_the_kit_does_not_reproduce(self):
        page = self.workdir() / "capture.html"
        page.write_text(Path(self.fx["pages"]["capture-workbench"]).read_text().replace("</main>", "<!-- hand edit --></main>"))
        out = self.workdir()
        result = self.run_tool("assemble", *self.assemble_args(out, pages={**self.fx["pages"], "capture-workbench": str(page)}))
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        result = self.verify(out / "assets", "--rebuild")
        self.assertFails(result, "rebuild", "demo/dist/capture-workbench.html differs from runtime")


class FixtureHelperTest(unittest.TestCase):
    def test_pack_reads_the_npm_10_and_npm_12_json_formats(self):
        manifest = {"id": "@gui3/fixture-peer@1.0.0", "name": "@gui3/fixture-peer", "filename": "gui3-fixture-peer-1.0.0.tgz"}
        self.assertEqual(fixtures.packed_filename([manifest]), "gui3-fixture-peer-1.0.0.tgz")
        self.assertEqual(fixtures.packed_filename({"@gui3/fixture-peer": manifest}), "gui3-fixture-peer-1.0.0.tgz")
        for reply in ([], [manifest, manifest], {"error": {"code": "ENOENT", "summary": "no such file"}}, "gui3.tgz"):
            with self.subTest(reply=reply), self.assertRaisesRegex(RuntimeError, "not one packed package"):
                fixtures.packed_filename(reply)


if __name__ == "__main__":
    unittest.main()
