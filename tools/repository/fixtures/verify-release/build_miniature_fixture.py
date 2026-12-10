#!/usr/bin/env python3
"""Deterministic offline builder for miniature GUI3 v6 release verification fixtures.

Constructs a small, realistic GUI3 release directory exercising every v6 release rule:
- 4 selected npm identities (@gui3/charts@0.1.0 [formal pin], @gui3/echarts-offline-bridge@5.6.1
  [nested Drive folder under Charts, independent ZIP/Git path], @gui3/containers@0.1.0-alpha.4,
  and @gui3/table@0.1.0-alpha.2) + 4 distinct package-local offline Demo Atlases
- Shared-host compatibility tarball (compatibility/gui3-containers-0.1.0-alpha.3.tgz) and
  locked external peer (compatibility/react-19.2.0.tgz)
- Adopted design references: gui3-table/gui3-table-atlas (including recipe .tgz) and
  gui3-containers/gui3-ui-container-atlas (local HTML + editable source ZIP; optional full static
  export external on Drive)
- Held candidate rule (@gui3/patterns@0.1.0-alpha.1 excluded)
- Tracked Git lineage exported via tools/repository/export-release.py (.zip + .bundle),
  external 3-entry .sha256 receipt, selection-miniature.json, and drive-inventory-miniature.json
- Optional historical r3 archive (with verification/offline-entry-checks.json) to verify
  tools/gui3-release/r3/verification/check-package-atlases.py compatibility and clean-r4 failure.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parents[3]


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def make_deterministic_tgz(pkg_manifest: dict, extra_files: dict[str, bytes] | None = None) -> bytes:
    files = {"package/package.json": (json.dumps(pkg_manifest, indent=2) + "\n").encode("utf-8")}
    if extra_files:
        for rel_path, content in sorted(extra_files.items()):
            files[f"package/{rel_path.lstrip('/')}"] = content

    tar_buf = io.BytesIO()
    with tarfile.open(fileobj=tar_buf, mode="w") as tf:
        for name in sorted(files):
            payload = files[name]
            info = tarfile.TarInfo(name=name)
            info.size = len(payload)
            info.mtime = 1764460800  # 2025-11-30T00:00:00Z deterministic timestamp
            info.mode = 0o644
            info.uid = 0
            info.gid = 0
            info.uname = ""
            info.gname = ""
            tf.addfile(info, io.BytesIO(payload))

    gz_buf = io.BytesIO()
    with gzip.GzipFile(filename="", mode="wb", fileobj=gz_buf, mtime=1764460800) as gz:
        gz.write(tar_buf.getvalue())
    return gz_buf.getvalue()


def make_deterministic_zip(entries: dict[str, tuple[bytes, int]]) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for member in sorted(entries):
            payload, mode = entries[member]
            zi = zipfile.ZipInfo(member, date_time=(2026, 11, 30, 11, 28, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED
            zi.external_attr = (mode & 0xFFFF) << 16
            zf.writestr(zi, payload)
    return buf.getvalue()


def build_runtime_zip_bytes(member_payloads: dict[str, bytes], manifest_obj: dict) -> bytes:
    """Packs content members + release-manifest.json + SHA256SUMS.txt into a deterministic ZIP."""
    all_files = dict(member_payloads)
    manifest_bytes = (json.dumps(manifest_obj, indent=2) + "\n").encode("utf-8")
    all_files["release-manifest.json"] = manifest_bytes
    sums_lines = [
        f"{sha256_bytes(all_files[m])}  {m}\n" for m in sorted(all_files) if m != "SHA256SUMS.txt"
    ]
    all_files["SHA256SUMS.txt"] = "".join(sums_lines).encode("utf-8")
    return make_deterministic_zip({k: (v, 0o100644) for k, v in all_files.items()})


def build_fixture(out_dir: Path, *, include_r3_legacy: bool = True) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    release_dir = out_dir / "release"
    release_dir.mkdir(parents=True, exist_ok=True)

    # 1. Build selected working package tarballs & dedicated offline demo Atlases
    pkg_specs = [
        {
            "key": "gui3-charts",
            "name": "@gui3/charts",
            "version": "0.1.0",
            "status": "Mature pin",
            "formalPin": "0.1.0",
            "node": "N11",
            "tarballMember": "packages/gui3-charts/gui3-charts-0.1.0.tgz",
            "demoMember": "packages/gui3-charts/GUI3-Charts-Atlas-0.1.0.html",
            "driveFolderId": "1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7",
            "driveParentId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
            "driveContentFolderId": "1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7",
            "tarballDriveId": "1fMefAlWIAe71_C4e3B3Mjoa_mpkSZwMC",
            "demoDriveId": "1yfIm3rTp4MQlURIWw9Qe5p16XGZ3UX2C",
            "peers": {"@gui3/containers": "0.1.0-alpha.3"},
        },
        {
            "key": "gui3-echarts-offline-bridge",
            "name": "@gui3/echarts-offline-bridge",
            "version": "5.6.1",
            "status": "Scoped SVG acceptance",
            "formalPin": None,
            "node": None,
            "tarballMember": "packages/gui3-echarts-offline-bridge/gui3-echarts-offline-bridge-5.6.1.tgz",
            "demoMember": "packages/gui3-echarts-offline-bridge/GUI3-ECharts-Offline-Bridge-Atlas-5.6.1.html",
            "driveFolderId": "1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M",
            "driveParentId": "1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7",
            "driveContentFolderId": "1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M",
            "tarballDriveId": "1Kc4PlzjlbytBP4LOOP6vHlw6jZ2N0hJi",
            "demoDriveId": "1q-IaMzNkyTMsp3n262IMFEV8K531udM5",
            "nestedUnderPackage": "@gui3/charts",
            "peers": {},
        },
        {
            "key": "gui3-containers",
            "name": "@gui3/containers",
            "version": "0.1.0-alpha.4",
            "status": "Selected working alpha",
            "formalPin": None,
            "node": "N07",
            "tarballMember": "packages/gui3-containers/gui3-containers-0.1.0-alpha.4.tgz",
            "demoMember": "packages/gui3-containers/GUI3-N07-Container-Atlas-0.1.0-alpha.4.html",
            "driveFolderId": "103baJvkfLOTnhwLK5DUJRhLZAzXQjrQh",
            "driveParentId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
            "driveContentFolderId": "1jJSMAOHMd1evvY2Hv2i3FCzBwX5Y2Fgk",
            "tarballDriveId": "1qrguDFqwV1MNNcgBjnyxrZqZl3_H7jwN",
            "demoDriveId": "1isM4kDihSvZAJWnvqF_aM_b4_fYyfU1b",
            "peers": {},
        },
        {
            "key": "gui3-table",
            "name": "@gui3/table",
            "version": "0.1.0-alpha.2",
            "status": "Selected working alpha",
            "formalPin": None,
            "node": "N10",
            "tarballMember": "packages/gui3-table/gui3-table-0.1.0-alpha.2.tgz",
            "demoMember": "packages/gui3-table/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html",
            "driveFolderId": "1MNoRYVJw79Z1OhaeJHTrlZPszDNNsul1",
            "driveParentId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
            "driveContentFolderId": "1MNoRYVJw79Z1OhaeJHTrlZPszDNNsul1",
            "tarballDriveId": "1R-Y-IDWP4vZ0_8GDgh98LUT4krFrVaeg",
            "demoDriveId": "1T4eeMGjJOsYUg_tqVuiMtNtKTBqp3qKB",
            "peers": {"@gui3/containers": "0.1.0-alpha.3"},
        },
    ]

    runtime_members: dict[str, bytes] = {}
    manifest_working_pkgs: list[dict] = []
    selection_pkgs: list[dict] = []

    for p in pkg_specs:
        pkg_json = {
            "name": p["name"],
            "version": p["version"],
            "exports": {".": "./index.js", "./package.json": "./package.json"},
            "peerDependencies": p["peers"],
        }
        tgz_bytes = make_deterministic_tgz(pkg_json, {"index.js": f"export const pkg = '{p['name']}@{p['version']}';\n".encode()})
        tgz_sha = sha256_bytes(tgz_bytes)

        demo_html = (
            f"<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\">"
            f"<title>{p['name']} {p['version']} Offline Demo Atlas</title></head>"
            f"<body><h1>{p['name']}@{p['version']}</h1><p>Tarball SHA-256: {tgz_sha}</p></body></html>\n"
        ).encode("utf-8")
        demo_sha = sha256_bytes(demo_html)

        runtime_members[p["tarballMember"]] = tgz_bytes
        runtime_members[p["demoMember"]] = demo_html

        manifest_working_pkgs.append(
            {
                "name": p["name"],
                "version": p["version"],
                "npmArchive": p["tarballMember"],
                "sha256": tgz_sha,
                "dedicatedDemoAtlas": {
                    "member": p["demoMember"],
                    "version": p["version"],
                    "sha256": demo_sha,
                    "tarballSha256": tgz_sha,
                    "sourceId": f"dev-{p['key']}",
                    "latestId": p["demoDriveId"],
                    "devUrl": f"https://drive.google.com/file/d/dev-{p['key']}/view",
                    "latestUrl": f"https://drive.google.com/file/d/{p['demoDriveId']}/view",
                },
            }
        )
        selection_pkgs.append(
            {
                "name": p["name"],
                "version": p["version"],
                "formalPin": p["formalPin"],
                "repoDirectory": f"packages/{p['key']}",
                "tarballMember": p["tarballMember"],
                "tarballSha256": tgz_sha,
                "tarballBytes": len(tgz_bytes),
                "tarballDriveId": p["tarballDriveId"],
                "driveFolderId": p["driveFolderId"],
                "driveParentId": p["driveParentId"],
                "driveContentFolderId": p["driveContentFolderId"],
                "nestedUnderPackage": p.get("nestedUnderPackage"),
                "demo": {
                    "member": p["demoMember"],
                    "sha256": demo_sha,
                    "bytes": len(demo_html),
                    "driveId": p["demoDriveId"],
                },
            }
        )

    # 2. Compatibility & Locked External Peer archives
    compat_tgz = make_deterministic_tgz(
        {"name": "@gui3/containers", "version": "0.1.0-alpha.3", "exports": {".": "./index.js"}},
        {"index.js": b"export const compat = '0.1.0-alpha.3';\n"},
    )
    compat_member = "compatibility/gui3-containers-0.1.0-alpha.3.tgz"
    runtime_members[compat_member] = compat_tgz
    compat_guide = b"# Shared-workbench compatibility guide (Containers 0.1.0-alpha.3)\n"
    runtime_members["compatibility/SHARED-WORKBENCH-COMPATIBILITY.md"] = compat_guide

    react_peer_tgz = make_deterministic_tgz({"name": "react", "version": "19.2.0"}, {"index.js": b"export default {};\n"})
    react_peer_member = "compatibility/react-19.2.0.tgz"
    runtime_members[react_peer_member] = react_peer_tgz

    # 3. Adopted Design References (local required + optional external UI Container static export)
    table_ref_html = b"<!doctype html><html><head><title>Table Atlas 2.7.3 Reference</title></head><body>Reference</body></html>\n"
    table_ref_tgz = make_deterministic_tgz(
        {"name": "table-atlas-configured-table", "version": "2.7.3"},
        {"ConfiguredTable.tsx": b"export const ConfiguredTable = () => null;\n"},
    )
    ui_cont_html = b"<!doctype html><html><head><title>UI Container Atlas 0.8.1</title></head><body>Interactive Reference</body></html>\n"
    ui_cont_src_zip = make_deterministic_zip({"README.md": (b"# UI Container Atlas 0.8.1 Source\n", 0o100644)})

    runtime_members["packages/gui3-table/gui3-table-atlas/Table-Atlas-2.7.3.html"] = table_ref_html
    runtime_members["packages/gui3-table/gui3-table-atlas/table-atlas-configured-table-2.7.3.tgz"] = table_ref_tgz
    runtime_members["packages/gui3-containers/gui3-ui-container-atlas/ui-container-atlas-v0.8.1.html"] = ui_cont_html
    runtime_members["packages/gui3-containers/gui3-ui-container-atlas/ui-container-atlas-v0.8.1-source.zip"] = ui_cont_src_zip

    # 4. START-HERE.html offline launcher linking to all dedicated demos & local references
    demo_links = "\n".join(
        f'<li><a href="{p["demoMember"]}">{p["name"]}@{p["version"]}</a></li>' for p in pkg_specs
    )
    start_here = (
        "<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><title>GUI3 Latest Standard Start Here</title></head>\n"
        f"<body><h1>GUI3 Miniature Release</h1><ul>{demo_links}</ul>\n"
        "<p><a href=\"packages/gui3-containers/gui3-ui-container-atlas/ui-container-atlas-v0.8.1.html\">UI Container Atlas</a> | "
        "<a href=\"https://drive.google.com/file/d/1kZNGvYdpCBHsW7SLVZmyx2VZ7vBkUzzK/view\">Optional full static export</a></p>\n"
        "</body></html>\n"
    ).encode("utf-8")
    runtime_members["START-HERE.html"] = start_here

    manifest_entries = [
        {"member": m, "bytes": len(b), "sha256": sha256_bytes(b)} for m, b in sorted(runtime_members.items())
    ]
    manifest_obj = {
        "release": "2026-11-30-r4-miniature",
        "workingPackageCount": len(pkg_specs),
        "workingPackages": manifest_working_pkgs,
        "files": manifest_entries,
    }

    runtime_zip_name = "GUI3-Latest-Standard-Working-Release-2026-11-30-r4-miniature.zip"
    runtime_zip_path = release_dir / runtime_zip_name
    runtime_zip_bytes = build_runtime_zip_bytes(runtime_members, manifest_obj)
    runtime_zip_path.write_bytes(runtime_zip_bytes)
    runtime_zip_sha = sha256_bytes(runtime_zip_bytes)

    r3_legacy_path = out_dir / "GUI3-Legacy-r3-Sample.zip"
    if include_r3_legacy:
        r3_members = dict(runtime_members)
        r3_rows = [
            {
                "package": p["key"],
                "file": Path(p["demoMember"]).name,
                "status": "pass",
                "sha256": sha256_bytes(runtime_members[p["demoMember"]]),
            }
            for p in pkg_specs
        ]
        r3_members["verification/offline-entry-checks.json"] = (json.dumps({"rows": r3_rows}, indent=2) + "\n").encode()
        r3_manifest = dict(manifest_obj)
        r3_manifest["files"] = [
            {"member": m, "bytes": len(b), "sha256": sha256_bytes(b)} for m, b in sorted(r3_members.items())
        ]
        r3_legacy_path.write_bytes(build_runtime_zip_bytes(r3_members, r3_manifest))

    held_patterns_tgz = make_deterministic_tgz(
        {"name": "@gui3/patterns", "version": "0.1.0-alpha.1"},
        {"index.js": b"export const MasterDetail = null;\n"},
    )
    held_patterns_sha = sha256_bytes(held_patterns_tgz)
    (out_dir / "held-gui3-patterns-0.1.0-alpha.1.tgz").write_bytes(held_patterns_tgz)

    # 5. Build miniature Git repository lineage & export .zip + .bundle via tools/repository/export-release.py
    repo_stem = "GUI3-UIUX-Conventions-Repository-2026-11-30-r4-miniature"
    with tempfile.TemporaryDirectory(prefix="gui3-mini-git-") as tmp_git:
        src_repo = Path(tmp_git) / "repo"
        src_repo.mkdir()
        env = {**os.environ, "GIT_CONFIG_NOSYSTEM": "1", "GIT_TERMINAL_PROMPT": "0"}
        subprocess.run(["git", "-C", str(src_repo), "init", "--quiet", "--initial-branch=main"], check=True, env=env)
        # Synthetic commits and lightweight tags must work without an operator signing key.
        for setting in ("commit.gpgSign", "tag.gpgSign", "tag.forceSignAnnotated"):
            subprocess.run(["git", "-C", str(src_repo), "config", setting, "false"], check=True, env=env)
        subprocess.run(["git", "-C", str(src_repo), "config", "user.name", "GUI3 Release Bot"], check=True, env=env)
        subprocess.run(["git", "-C", str(src_repo), "config", "user.email", "release@gui3.local"], check=True, env=env)

        (src_repo / "README.md").write_text("# GUI3 Miniature Conventions (r3.1)\n", encoding="utf-8")
        (src_repo / "package.json").write_text(
            json.dumps(
                {
                    "name": "gui3-uiux-conventions",
                    "private": True,
                    "scripts": {"check": "node tools/repository/package-workflow.mjs check"},
                },
                indent=2,
            )
            + "\n",
            encoding="utf-8",
        )
        subprocess.run(["git", "-C", str(src_repo), "add", "-A"], check=True, env=env)
        subprocess.run(["git", "-C", str(src_repo), "commit", "--quiet", "-m", "Release r3.1"], check=True, env=env)
        subprocess.run(["git", "-C", str(src_repo), "tag", "release/repo-2026-11-30-r3.1"], check=True, env=env)

        (src_repo / "README.md").write_text("# GUI3 Miniature Conventions (r4)\n", encoding="utf-8")
        (src_repo / "tools" / "repository").mkdir(parents=True, exist_ok=True)
        shutil.copy2(REPO_ROOT / "tools/repository/package-workflow.mjs", src_repo / "tools/repository/package-workflow.mjs")

        catalog_pkgs = []
        for p, s_pkg in zip(pkg_specs, selection_pkgs):
            p_dir = src_repo / "packages" / p["key"]
            p_dir.mkdir(parents=True, exist_ok=True)
            (p_dir / "index.js").write_text(f"export const name = '{p['name']}';\n", encoding="utf-8")
            (p_dir / "package.json").write_text(
                json.dumps(
                    {
                        "name": p["name"],
                        "version": p["version"],
                        "exports": {".": "./index.js", "./package.json": "./package.json"},
                        "peerDependencies": p["peers"],
                    },
                    indent=2,
                )
                + "\n",
                encoding="utf-8",
            )
            if p["node"]:
                (p_dir / "node.graph.json").write_text(
                    json.dumps({"id": p["node"], "package": p["name"]}, indent=2) + "\n", encoding="utf-8"
                )
            cat_entry = {
                "name": p["name"],
                "version": p["version"],
                "status": p["status"],
                "directory": f"packages/{p['key']}",
                "approvedPin": p["formalPin"],
                "packageSha256": s_pkg["tarballSha256"],
                "publicExports": [".", "./package.json"],
                "gui3Peers": p["peers"],
            }
            if p["node"]:
                cat_entry["node"] = p["node"]
            catalog_pkgs.append(cat_entry)

        compat_src_dir = src_repo / "archive" / "compatibility" / "gui3-containers-0.1.0-alpha.3"
        compat_src_dir.mkdir(parents=True, exist_ok=True)
        (compat_src_dir / "package.json").write_text(
            json.dumps({"name": "@gui3/containers", "version": "0.1.0-alpha.3"}, indent=2) + "\n", encoding="utf-8"
        )

        (src_repo / "config").mkdir(exist_ok=True)
        (src_repo / "config" / "package-catalog.json").write_text(
            json.dumps(
                {
                    "baseline": "2026-11-30-r4-miniature",
                    "repositoryTag": "release/repo-2026-11-30-r4",
                    "previousRepositoryTag": "release/repo-2026-11-30-r3.1",
                    "runtimeArchive": runtime_zip_name,
                    "packages": catalog_pkgs,
                    "compatibility": [
                        {
                            "name": "@gui3/containers",
                            "version": "0.1.0-alpha.3",
                            "archive": compat_member,
                            "sha256": sha256_bytes(compat_tgz),
                            "usedBy": ["@gui3/charts", "@gui3/table"],
                            "directory": "archive/compatibility/gui3-containers-0.1.0-alpha.3",
                        }
                    ],
                    "held": [
                        {
                            "node": "N12",
                            "name": "@gui3/patterns",
                            "version": "0.1.0-alpha.1",
                            "reason": "QA hold in Dev",
                            "decisionUrl": "https://drive.google.com/file/d/1iJXHWsTTlXNTGuO0IDHEP-rxpdqbZP9T/view",
                        }
                    ],
                },
                indent=2,
            )
            + "\n",
            encoding="utf-8",
        )

        subprocess.run(["git", "-C", str(src_repo), "add", "-A"], check=True, env=env)
        subprocess.run(["git", "-C", str(src_repo), "commit", "--quiet", "-m", "Release r4 miniature"], check=True, env=env)
        subprocess.run(["git", "-C", str(src_repo), "tag", "release/repo-2026-11-30-r4"], check=True, env=env)
        r4_commit = subprocess.check_output(["git", "-C", str(src_repo), "rev-parse", "HEAD"], env=env).decode().strip()
        r4_tree = subprocess.check_output(["git", "-C", str(src_repo), "rev-parse", "HEAD^{tree}"], env=env).decode().strip()

        export_out = Path(tmp_git) / "exported"
        subprocess.run(
            [
                sys.executable,
                str(REPO_ROOT / "tools/repository/export-release.py"),
                "--repo",
                str(src_repo),
                "--baseline-tag",
                "release/repo-2026-11-30-r3.1",
                "--tag",
                "release/repo-2026-11-30-r4",
                "--out",
                str(export_out),
                "--name",
                repo_stem,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
        )
        repo_zip_name = f"{repo_stem}.zip"
        bundle_name = f"{repo_stem}.bundle"
        shutil.copy2(export_out / repo_zip_name, release_dir / repo_zip_name)
        shutil.copy2(export_out / bundle_name, release_dir / bundle_name)

    repo_zip_path = release_dir / repo_zip_name
    bundle_path = release_dir / bundle_name
    repo_zip_sha = sha256_bytes(repo_zip_path.read_bytes())
    bundle_sha = sha256_bytes(bundle_path.read_bytes())

    checksums_name = "GUI3-Latest-Standard-2026-11-30-r4-miniature.sha256"
    checksums_path = release_dir / checksums_name
    checksums_bytes = (
        f"{runtime_zip_sha}  {runtime_zip_name}\n"
        f"{repo_zip_sha}  {repo_zip_name}\n"
        f"{bundle_sha}  {bundle_name}\n"
    ).encode("utf-8")
    checksums_path.write_bytes(checksums_bytes)
    checksums_sha = sha256_bytes(checksums_bytes)

    selection_obj = {
        "schemaVersion": "gui3-selection/v1",
        "release": "2026-11-30-r4-miniature",
        "repositoryTag": "release/repo-2026-11-30-r4",
        "previousRepositoryTag": "release/repo-2026-11-30-r3.1",
        "expectedCommit": r4_commit,
        "expectedTree": r4_tree,
        "minSnapshotTimestamp": "2026-11-30T11:28:13Z",
        "expectedFormalPinCount": 1,
        "completeRuntimeMembership": True,
        "bookkeepingFiles": ["release-manifest.json", "SHA256SUMS.txt"],
        "packages": selection_pkgs,
        "compatibility": [
            {
                "name": "@gui3/containers",
                "version": "0.1.0-alpha.3",
                "member": compat_member,
                "sha256": sha256_bytes(compat_tgz),
                "bytes": len(compat_tgz),
                "repoDirectory": "compatibility/gui3-containers-0.1.0-alpha.3",
                "usedBy": ["@gui3/charts", "@gui3/table"],
                "driveId": "1iZVd0OgGReGnDla2Ko--J81e5-sazYaV",
                "driveParentId": "103baJvkfLOTnhwLK5DUJRhLZAzXQjrQh",
            }
        ],
        "lockedExternalPeers": [
            {
                "name": "react",
                "version": "19.2.0",
                "member": react_peer_member,
                "sha256": sha256_bytes(react_peer_tgz),
            }
        ],
        "references": [
            {
                "id": "gui3-table-atlas",
                "ownerPackage": "@gui3/table",
                "version": "2.7.3",
                "zipPrefix": "packages/gui3-table/gui3-table-atlas",
                "driveFolderId": "1wPM3XNqiDS9xlfwwr0KfMLg6VNEdDn1O",
                "driveParentId": "1MNoRYVJw79Z1OhaeJHTrlZPszDNNsul1",
                "files": [
                    {
                        "member": "packages/gui3-table/gui3-table-atlas/Table-Atlas-2.7.3.html",
                        "sha256": sha256_bytes(table_ref_html),
                        "driveId": "1Va87P376kRf2zttET8MlkhlW9hB067Bs",
                    },
                    {
                        "member": "packages/gui3-table/gui3-table-atlas/table-atlas-configured-table-2.7.3.tgz",
                        "sha256": sha256_bytes(table_ref_tgz),
                        "driveId": "1FdWl3hmOdNDoekRogliU7ghtx_-N273E",
                    },
                ],
            },
            {
                "id": "gui3-ui-container-atlas",
                "ownerPackage": "@gui3/containers",
                "version": "0.8.1",
                "zipPrefix": "packages/gui3-containers/gui3-ui-container-atlas",
                "driveFolderId": "1dy9NrIduyayCxjOypHiSu1d2Xn9L7H1l",
                "driveParentId": "103baJvkfLOTnhwLK5DUJRhLZAzXQjrQh",
                "files": [
                    {
                        "member": "packages/gui3-containers/gui3-ui-container-atlas/ui-container-atlas-v0.8.1.html",
                        "sha256": sha256_bytes(ui_cont_html),
                        "driveId": "1HmmbaVa-dN9b-NfckbrkApLr5VbgpWYk",
                    },
                    {
                        "member": "packages/gui3-containers/gui3-ui-container-atlas/ui-container-atlas-v0.8.1-source.zip",
                        "sha256": sha256_bytes(ui_cont_src_zip),
                        "driveId": "1KH0livG0BJ3c9GmTBnwpWo27Z2mgGdk9",
                    },
                    {
                        "filename": "ui-container-atlas-v0.8.1-html.zip",
                        "optionalExternal": True,
                        "sha256": "33d45fd25df57116e26674dc7a45cf600ec2f0e25344c6c180de95dab198a834",
                        "bytes": 25962112,
                        "driveId": "1kZNGvYdpCBHsW7SLVZmyx2VZ7vBkUzzK",
                    },
                ],
            },
        ],
        "held": [
            {
                "name": "@gui3/patterns",
                "version": "0.1.0-alpha.1",
                "tarballSha256": held_patterns_sha,
                "forbiddenPrefix": "packages/gui3-patterns",
                "driveFolderKey": "gui3-patterns",
                "decisionUrl": "https://drive.google.com/file/d/1iJXHWsTTlXNTGuO0IDHEP-rxpdqbZP9T/view",
            }
        ],
        "members": [
            {
                "member": "START-HERE.html",
                "role": "generated_instructions",
                "sha256": sha256_bytes(start_here),
                "bytes": len(start_here),
                "generated": True,
            },
            {
                "member": "compatibility/SHARED-WORKBENCH-COMPATIBILITY.md",
                "role": "compatibility_guide",
                "sha256": sha256_bytes(compat_guide),
                "bytes": len(compat_guide),
            },
        ],
        "drive": {
            "latestStandardRootId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
            "releasesFolderId": "1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM",
            "releasesParentId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
            "releaseFiles": [
                {
                    "role": "runtime_zip",
                    "filename": runtime_zip_name,
                    "driveId": "1WTOvfksg_pFUWskTmP7z6NP0gIZZPZxO",
                    "bytes": len(runtime_zip_bytes),
                    "sha256": runtime_zip_sha,
                },
                {
                    "role": "repo_zip",
                    "filename": repo_zip_name,
                    "driveId": "16gphmlB051Q_r2I0ppPjEtKbuExsCQMC",
                    "bytes": repo_zip_path.stat().st_size,
                    "sha256": repo_zip_sha,
                },
                {
                    "role": "bundle",
                    "filename": bundle_name,
                    "driveId": "1a1V0EXuRfc5N2UKzGhaev2HqzV7h224_",
                    "bytes": bundle_path.stat().st_size,
                    "sha256": bundle_sha,
                },
                {
                    "role": "checksums",
                    "filename": checksums_name,
                    "driveId": "1s1Oci0fCBXqMGAk1MWYf5QhJ8m7KH4Kp",
                    "bytes": len(checksums_bytes),
                    "sha256": checksums_sha,
                },
            ],
        },
    }
    selection_path = out_dir / "selection-miniature.json"
    selection_path.write_text(json.dumps(selection_obj, indent=2) + "\n", encoding="utf-8")

    drive_items = [
        {
            "id": "1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM",
            "title": "releases",
            "parentId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
            "mimeType": "application/vnd.google-apps.folder",
            "modifiedTime": "2026-11-30T06:59:27.539Z",
        },
        {
            "id": "1MBuoJuhYVL7c-zF_8RDiF15J5jlFuBpi",
            "title": "gui3-plans-specs",
            "parentId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
            "mimeType": "application/vnd.google-apps.folder",
            "modifiedTime": "2026-11-29T09:24:00.399Z",
        },
        {
            "id": "1XA34ADSwkwLzFtFHUEodiOlGKIciUHS4",
            "title": "gui3-patterns",
            "parentId": "1MBuoJuhYVL7c-zF_8RDiF15J5jlFuBpi",
            "mimeType": "application/vnd.google-apps.folder",
            "modifiedTime": "2026-11-29T09:24:30.379Z",
        },
        {
            "id": "1WTOvfksg_pFUWskTmP7z6NP0gIZZPZxO",
            "title": runtime_zip_name,
            "parentId": "1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM",
            "mimeType": "application/zip",
            "fileSize": str(len(runtime_zip_bytes)),
            "sha256": runtime_zip_sha,
            "modifiedTime": "2026-11-30T11:28:02.318Z",
        },
        {
            "id": "16gphmlB051Q_r2I0ppPjEtKbuExsCQMC",
            "title": repo_zip_name,
            "parentId": "1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM",
            "mimeType": "application/zip",
            "fileSize": str(repo_zip_path.stat().st_size),
            "sha256": repo_zip_sha,
            "modifiedTime": "2026-11-30T11:19:15.042Z",
        },
        {
            "id": "1a1V0EXuRfc5N2UKzGhaev2HqzV7h224_",
            "title": bundle_name,
            "parentId": "1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM",
            "mimeType": "application/octet-stream",
            "fileSize": str(bundle_path.stat().st_size),
            "sha256": bundle_sha,
            "modifiedTime": "2026-11-30T11:19:35.777Z",
        },
        {
            "id": "1s1Oci0fCBXqMGAk1MWYf5QhJ8m7KH4Kp",
            "title": checksums_name,
            "parentId": "1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM",
            "mimeType": "text/plain",
            "fileSize": str(len(checksums_bytes)),
            "sha256": checksums_sha,
            "modifiedTime": "2026-11-30T11:28:13.200Z",
        },
        {
            "id": "1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7",
            "title": "gui3-charts",
            "parentId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
            "mimeType": "application/vnd.google-apps.folder",
        },
        {
            "id": "1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M",
            "title": "gui3-echarts-offline-bridge",
            "parentId": "1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7",
            "mimeType": "application/vnd.google-apps.folder",
        },
        {
            "id": "103baJvkfLOTnhwLK5DUJRhLZAzXQjrQh",
            "title": "gui3-containers",
            "parentId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
            "mimeType": "application/vnd.google-apps.folder",
        },
        {
            "id": "1jJSMAOHMd1evvY2Hv2i3FCzBwX5Y2Fgk",
            "title": "0.1.0-alpha.4",
            "parentId": "103baJvkfLOTnhwLK5DUJRhLZAzXQjrQh",
            "mimeType": "application/vnd.google-apps.folder",
        },
        {
            "id": "1MNoRYVJw79Z1OhaeJHTrlZPszDNNsul1",
            "title": "gui3-table",
            "parentId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
            "mimeType": "application/vnd.google-apps.folder",
        },
        {
            "id": "1iZVd0OgGReGnDla2Ko--J81e5-sazYaV",
            "title": "gui3-containers-0.1.0-alpha.3.tgz",
            "parentId": "103baJvkfLOTnhwLK5DUJRhLZAzXQjrQh",
            "mimeType": "application/gzip",
        },
        {
            "id": "1wPM3XNqiDS9xlfwwr0KfMLg6VNEdDn1O",
            "title": "gui3-table-atlas",
            "parentId": "1MNoRYVJw79Z1OhaeJHTrlZPszDNNsul1",
            "mimeType": "application/vnd.google-apps.folder",
        },
        {
            "id": "1Va87P376kRf2zttET8MlkhlW9hB067Bs",
            "title": "Table-Atlas-2.7.3.html",
            "parentId": "1wPM3XNqiDS9xlfwwr0KfMLg6VNEdDn1O",
            "mimeType": "text/html",
        },
        {
            "id": "1FdWl3hmOdNDoekRogliU7ghtx_-N273E",
            "title": "table-atlas-configured-table-2.7.3.tgz",
            "parentId": "1wPM3XNqiDS9xlfwwr0KfMLg6VNEdDn1O",
            "mimeType": "application/gzip",
        },
        {
            "id": "1dy9NrIduyayCxjOypHiSu1d2Xn9L7H1l",
            "title": "gui3-ui-container-atlas",
            "parentId": "103baJvkfLOTnhwLK5DUJRhLZAzXQjrQh",
            "mimeType": "application/vnd.google-apps.folder",
        },
        {
            "id": "1HmmbaVa-dN9b-NfckbrkApLr5VbgpWYk",
            "title": "ui-container-atlas-v0.8.1.html",
            "parentId": "1dy9NrIduyayCxjOypHiSu1d2Xn9L7H1l",
            "mimeType": "text/html",
        },
        {
            "id": "1KH0livG0BJ3c9GmTBnwpWo27Z2mgGdk9",
            "title": "ui-container-atlas-v0.8.1-source.zip",
            "parentId": "1dy9NrIduyayCxjOypHiSu1d2Xn9L7H1l",
            "mimeType": "application/zip",
        },
        {
            "id": "1kZNGvYdpCBHsW7SLVZmyx2VZ7vBkUzzK",
            "title": "ui-container-atlas-v0.8.1-html.zip",
            "parentId": "1dy9NrIduyayCxjOypHiSu1d2Xn9L7H1l",
            "mimeType": "application/zip",
            "fileSize": "25962112",
        },
    ]
    for p in pkg_specs:
        drive_items.append(
            {
                "id": p["tarballDriveId"],
                "title": Path(p["tarballMember"]).name,
                "parentId": p["driveContentFolderId"],
                "mimeType": "application/gzip",
            }
        )
        drive_items.append(
            {
                "id": p["demoDriveId"],
                "title": Path(p["demoMember"]).name,
                "parentId": p["driveContentFolderId"],
                "mimeType": "text/html",
            }
        )

    drive_inv_path = out_dir / "drive-inventory-miniature.json"
    drive_inv_path.write_text(
        json.dumps(
            {
                "schemaVersion": "gui3-drive-inventory/v1",
                "capturedAt": "2026-11-30T12:00:00Z",
                "rootFolderId": "1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK",
                "items": drive_items,
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    return {
        "releaseDir": str(release_dir),
        "runtimeZip": str(runtime_zip_path),
        "repoZip": str(repo_zip_path),
        "bundle": str(bundle_path),
        "checksums": str(checksums_path),
        "selection": str(selection_path),
        "driveInventory": str(drive_inv_path),
        "r3LegacyZip": str(r3_legacy_path) if include_r3_legacy else None,
        "heldPatternsTarball": str(out_dir / "held-gui3-patterns-0.1.0-alpha.1.tgz"),
        "commit": r4_commit,
        "tree": r4_tree,
    }


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--out", required=True, type=Path, help="Output directory for generated miniature fixture")
    p.add_argument("--no-r3-legacy", action="store_true", help="Skip generating historical r3 sample ZIP")
    args = p.parse_args()
    summary = build_fixture(args.out.resolve(), include_r3_legacy=not args.no_r3_legacy)
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
