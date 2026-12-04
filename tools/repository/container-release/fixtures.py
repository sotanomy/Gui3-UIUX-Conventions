#!/usr/bin/env python3
"""Build a small offline rehearsal of the Containers release inputs.

The fixture mirrors the repository paths named by the release contract and uses the
same producers as the real release: `npm pack` for every tarball, npm lockfiles for the
consumers, the consumers' own build scripts for the two workbench pages and Git for the
revision. It writes, under --out:

  repo/       a Git repository with a base commit and a release commit
  peers/      peer tarballs for --peers (the optional QA tool is left out on purpose)
  extra/      the optional QA tool tarball, and any stale package tarball
  package/    the packed release tarball
  pages/      capture-workbench.html and activity-bar.html built from that tarball
  atlas/      the three Atlas downloads plus an older file that assemble must ignore

It prints a JSON description of these paths and both revisions. Node.js and npm are
required; nothing is downloaded.
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
NPM_FLAGS = ["--offline", "--ignore-scripts", "--no-audit", "--no-fund"]


def run(cmd, cwd, env=None):
    process = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, env=env)
    if process.returncode:
        raise RuntimeError(f"{' '.join(map(str, cmd))} failed in {cwd}:\n{process.stdout}\n{process.stderr}")
    return process.stdout


def write(root: Path, files: dict):
    for name, content in files.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content if isinstance(content, str) else json.dumps(content, indent=2) + "\n", "utf-8")


def packed_filename(reply) -> str:
    """Return the tarball name that `npm pack --json` reports for one package.

    npm 10 prints an array of packed manifests. npm 12 prints an object keyed by package name.
    """
    entries = reply if isinstance(reply, list) else list(reply.values()) if isinstance(reply, dict) else []
    if len(entries) != 1 or not isinstance(entries[0], dict) or not isinstance(entries[0].get("filename"), str):
        raise RuntimeError(f"npm pack --json reported {json.dumps(reply)[:400]}, not one packed package")
    return entries[0]["filename"]


def npm_pack(source: Path, dest: Path, env) -> Path:
    dest.mkdir(parents=True, exist_ok=True)
    reply = json.loads(run(["npm", "pack", str(source), "--json", "--pack-destination", str(dest), *NPM_FLAGS], source, env))
    return dest / packed_filename(reply)


def package_files(version: str) -> dict:
    return {
        "package.json": {
            "name": "@gui3/containers", "version": version, "type": "module",
            "description": "Fixture of the GUI3 container package",
            "exports": {".": {"types": "./dist/index.d.ts", "import": "./dist/index.js"}, "./styles.css": "./src/styles.css",
                        "./registry": "./registry/containers.registry.json"},
            "files": ["dist", "src/styles.css", "registry", "README.md"],
            "peerDependencies": {"@gui3/fixture-peer": "1.0.0"},
            "scripts": {"build": "node scripts/build.mjs"},
        },
        "scripts/build.mjs": (
            "import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';\n"
            "const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));\n"
            "mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });\n"
            "writeFileSync(new URL('../dist/index.js', import.meta.url), `export const containersVersion = ${JSON.stringify(version)};\\n`);\n"
            "writeFileSync(new URL('../dist/index.d.ts', import.meta.url), 'export declare const containersVersion: string;\\n');\n"),
        "src/index.ts": "export const containersVersion: string = 'see package.json';\n",
        "src/styles.css": ".gui3-frame{display:grid}\n",
        "registry/containers.registry.json": {"schemaVersion": 1, "package": "@gui3/containers", "version": version, "entries": []},
        "README.md": "# @gui3/containers fixture\n",
        "AGENTS.md": "Fixture package instructions.\n",
    }


def consumer(name, deps, build=None):
    files = {"package.json": {"name": name, "version": "1.0.0", "private": True, "type": "module", "dependencies": deps}}
    if build:
        files["package.json"]["scripts"] = {"build": "node build.mjs", "typecheck": "node typecheck.mjs"}
        files["build.mjs"] = build
        files["typecheck.mjs"] = ("import { existsSync } from 'node:fs';\n"
                                  "if (!existsSync(new URL('node_modules/@gui3/containers/dist/index.d.ts', import.meta.url))) process.exit(1);\n")
    return files


CAPTURE_BUILD = """import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const { version } = JSON.parse(read('node_modules/@gui3/containers/package.json'));
const notices = read('node_modules/@gui3/fixture-peer/LICENSE');
const html = '<!doctype html>\\n<html lang="en"><head><meta charset="utf-8"><title>Capture workbench</title>'
  + '<style>body{margin:0}</style></head><body><main><span class="package-tag">containers <span>' + version + '</span></span>'
  + '<a href="../vendor/gui3-containers-' + version + '.tgz">Package</a></main>'
  + '<script>const CONTAINER_VERSION=' + JSON.stringify(version) + ';</script>'
  + '<script type="text/plain" id="third-party-notices">' + notices + '</script></body></html>\\n';
mkdirSync(new URL('dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('dist/capture-workbench.html', import.meta.url), html);
"""

ACTIVITY_BUILD = """import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const read = path => readFileSync(new URL(path, import.meta.url));
const { version } = JSON.parse(read('node_modules/@gui3/containers/package.json'));
const digest = createHash('sha256').update(read('../vendor/gui3-containers-' + version + '.tgz')).digest('hex');
const html = '<!DOCTYPE html>\\n<html lang="en"><head><meta charset="utf-8"><title>Nested activity bars</title></head>'
  + '<body><dl><dt>Identity</dt><dd><code>@gui3/containers@' + version + '</code></dd><dt>SHA-256</dt><dd><code>' + digest
  + '</code></dd></dl><script type="text/plain" id="third-party-notices">' + read('node_modules/@gui3/fixture-peer/LICENSE')
  + '</script></body></html>\\n';
mkdirSync(new URL('dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('dist/activity-bar-' + version + '.html', import.meta.url), html);
"""


def build(out: Path, contract_path: Path, consumer_version: str | None = None) -> dict:
    contract = json.loads(contract_path.read_text("utf-8"))
    version, atlas_version = contract["package"]["version"], contract["atlas"]["version"]
    consumer_version = consumer_version or version
    assets = {a["role"]: a["name"] for a in contract["assets"]}
    out = Path(out).resolve()
    if out.exists():
        shutil.rmtree(out)
    repo, peers, extra, package_dir, pages, atlas = (out / n for n in ("repo", "peers", "extra", "package", "pages", "atlas"))
    work = Path(tempfile.mkdtemp(prefix="gui3-container-fixture-"))
    env = {**os.environ, "npm_config_cache": str(work / "npm-cache"), "npm_config_update_notifier": "false"}
    try:
        for name, version_ in (("fixture-peer", "1.0.0"), ("fixture-lint", "1.0.0"), ("fixture-qa-tool", "1.0.0")):
            source = work / name
            write(source, {"package.json": {"name": "@gui3/" + name if name == "fixture-peer" else name, "version": version_,
                                            "license": "MIT", "main": "index.js"},
                           "index.js": f"module.exports = {name!r};\n", "LICENSE": f"MIT License for {name} fixture.\n"})
            npm_pack(source, extra if name == "fixture-qa-tool" else peers, env)

        package_source = {f"packages/gui3-containers/{k}": v for k, v in package_files(version).items()}
        atlas_root = "packages/gui3-containers/gui3-ui-container-atlas/"
        atlas_files = {
            "VERSION": atlas_version + "\n",
            "package.json": {"name": "ui-container-atlas", "version": atlas_version, "private": True, "type": "module"},
            "package-lock.json": {"name": "ui-container-atlas", "version": atlas_version, "lockfileVersion": 3, "requires": True,
                                  "packages": {"": {"name": "ui-container-atlas", "version": atlas_version}}},
            "THIRD-PARTY-NOTICES.md": "# Atlas fixture notices\n",
            "README.md": "# UI Container Atlas fixture\n",
            "src/main.tsx": "export const atlas = true;\n",
        }
        dev = "development/gui3-containers/"
        archive = f"file:../vendor/gui3-containers-{consumer_version}.tgz"
        peer = "file:../vendor/gui3-fixture-peer-1.0.0.tgz"
        tree = {
            "NOTICE.md": "# Fixture notice\n",
            "README.md": "# Fixture repository\n",
            **package_source,
            **{atlas_root + k: v for k, v in atlas_files.items()},
            dev + "README.md": "Development notes for the checkout. Excluded from the kit.\n",
            dev + "START-HERE.html": "<!doctype html><html><body>checkout index</body></html>\n",
            dev + "atlas/preview.txt": "built preview, excluded\n",
            dev + "refresh-atlas.mjs": "// copies built pages in the checkout\n",
            **{dev + k: v for k, v in consumer("fixture-offline-build", {"@gui3/fixture-peer": "file:vendor/gui3-fixture-peer-1.0.0.tgz"}).items()},
            **{dev + "demo/" + k: v for k, v in consumer("fixture-demo", {"@gui3/containers": archive, "@gui3/fixture-peer": peer}, CAPTURE_BUILD).items()},
            **{dev + "nested-activity-atlas/" + k: v for k, v in consumer("fixture-activity", {"@gui3/containers": archive, "@gui3/fixture-peer": peer}, ACTIVITY_BUILD).items()},
            **{dev + "qa/" + k: v for k, v in consumer("fixture-qa", {"@gui3/containers": archive, "@gui3/fixture-peer": peer,
                                                                       "fixture-qa-tool": "file:../vendor/fixture-qa-tool-1.0.0.tgz"}).items()},
            **{dev + "lint-toolchain/" + k: v for k, v in consumer("fixture-lint-toolchain", {"fixture-lint": "file:vendor/fixture-lint-1.0.0.tgz"}).items()},
        }
        write(repo, tree)

        # Producer 1: npm pack of the package source, after its build script.
        packing = work / "pack"
        shutil.copytree(repo / "packages/gui3-containers", packing, ignore=shutil.ignore_patterns("gui3-ui-container-atlas"))
        run(["npm", "run", "build"], packing, env)
        tarball = npm_pack(packing, package_dir, env)
        assert tarball.name == assets["package"], tarball.name
        if consumer_version != version:
            stale = work / "stale"
            shutil.copytree(packing, stale)
            manifest = json.loads((stale / "package.json").read_text())
            manifest["version"] = consumer_version
            (stale / "package.json").write_text(json.dumps(manifest, indent=2) + "\n")
            npm_pack(stale, extra, env)

        # Producer 2: npm lockfiles and the consumers' own builds against the packed tarball.
        staged = work / "dev"
        shutil.copytree(repo / dev, staged)
        (staged / "vendor").mkdir()
        (staged / "lint-toolchain/vendor").mkdir(parents=True)
        for tgz in [*peers.glob("*.tgz"), *extra.glob("*.tgz"), tarball]:
            shutil.copy2(tgz, staged / ("lint-toolchain/vendor" if tgz.name.startswith("fixture-lint") else "vendor") / tgz.name)
        for name in (".", "demo", "nested-activity-atlas", "qa", "lint-toolchain"):
            run(["npm", "install", "--package-lock-only", *NPM_FLAGS], staged / name, env)
            shutil.copy2(staged / name / "package-lock.json", repo / dev / name / "package-lock.json")
        pages.mkdir()
        for name, page in (("demo", "capture-workbench"), ("nested-activity-atlas", "activity-bar")):
            run(["npm", "ci", "--strict-peer-deps", *NPM_FLAGS], staged / name, env)
            run(["npm", "run", "build"], staged / name, env)
            (built,) = (staged / name / "dist").glob("*.html")
            shutil.copy2(built, pages / f"{page}.html")

        # Producer 3: Git. A base commit, then the release commit with a change outside every archive.
        run(["git", "init", "--quiet", "--initial-branch=main"], repo)
        run(["git", "config", "user.name", "Fixture"], repo)
        run(["git", "config", "user.email", "fixture@example.invalid"], repo)
        run(["git", "add", "-A"], repo)
        run(["git", "commit", "--quiet", "-m", "Fixture base"], repo)
        base = run(["git", "rev-parse", "HEAD"], repo).strip()
        (repo / "README.md").write_text("# Fixture repository\n\nRelease commit.\n")
        run(["git", "commit", "--quiet", "-am", "Fixture release"], repo)
        revision = run(["git", "rev-parse", "HEAD"], repo).strip()

        # Atlas downloads in the layout of dist/downloads, plus a historical file.
        atlas.mkdir()
        (atlas / assets["atlas-html"]).write_text(
            '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="atlas-distribution" content="standalone">'
            f'<title>UI Container Atlas</title></head><body><a href="https://atlas.example/downloads/ui-container-atlas-v{atlas_version}-source.zip">'
            f'Source</a><script>const version={json.dumps(atlas_version)};</script></body></html>\n')
        with zipfile.ZipFile(atlas / assets["atlas-html-zip"], "w") as z:
            z.writestr("index.html", '<!doctype html><html><head><meta name="atlas-distribution" content="offline-html"></head>'
                                     '<body><script src="assets/index-fixture.js"></script></body></html>\n')
            z.writestr("assets/index-fixture.js", f"const version={json.dumps(atlas_version)};\n")
            z.writestr("html/index.html", "<!doctype html><html><body>catalog</body></html>\n")
        with zipfile.ZipFile(atlas / assets["atlas-source"], "w") as z:
            for name in sorted(atlas_files):
                z.write(repo / atlas_root / name, name)
        (atlas / "ui-container-atlas-v0.8.1.html").write_text("<!doctype html><html><body>historical</body></html>\n")
    finally:
        shutil.rmtree(work, ignore_errors=True)
    return {"repo": str(repo), "base": base, "revision": revision, "package": str(tarball), "peers": str(peers),
            "extra": str(extra), "atlas": str(atlas),
            "pages": {"capture-workbench": str(pages / "capture-workbench.html"), "activity-bar": str(pages / "activity-bar.html")}}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--contract", default=HERE / "containers-0.1.0.json", type=Path)
    parser.add_argument("--consumer-version", help="make the consumers lock a different package version")
    args = parser.parse_args()
    print(json.dumps(build(args.out, args.contract, args.consumer_version), indent=2))


if __name__ == "__main__":
    sys.exit(main())
