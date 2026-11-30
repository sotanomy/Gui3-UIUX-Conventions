#!/usr/bin/env python3
"""Read-only offline release verifier for GUI3 Latest Standard distributions.

Validates a candidate or published GUI3 release offline before publication:
- External SHA-256 checksum receipt (exact 3 entries: runtime ZIP, source ZIP, Git bundle)
- Runtime ZIP complete membership, internal SHA256SUMS.txt & release-manifest.json parity
- Independent selection authority (catches Dev/QA leaks and ordinary unselected files
  even when blessed by a candidate's own release-manifest.json)
- Selected npm tarballs (packed package/package.json name & version, SHA-256, 5 formal pins)
- 13 distinct runnable package-local demo Atlases and START-HERE.html offline relative links
- Approved compatibility exceptions (@gui3/containers@0.1.0-alpha.3 & locked external peers),
  adopted design references (gui3-table-atlas, local + optional external gui3-ui-container-atlas),
  and exclusion of held candidates (@gui3/patterns@0.1.0-alpha.1)
- Repository source ZIP root layout and exact tracked Git blob/tree parity against main and
  the peeled release tag in a fresh offline Git bundle clone inside a scratch directory
- Offline dated Google Drive inventory snapshot (4 release files under releases, consumer
  package parents, and nested @gui3/echarts-offline-bridge folder ownership under gui3-charts
  while counting separate npm identities; marks absent/stale Drive observations unverified)

Exit codes:
  0  Complete match across all required checks
  1  One or more verification checks failed (or stale Drive snapshot)
  2  Missing, unreadable, or unverified required input
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import hashlib
from html.parser import HTMLParser
import importlib.util
import io
import json
import os
from pathlib import Path, PurePosixPath, PureWindowsPath
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from typing import Any
import zipfile

from frozen_selection import verifier_selection

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parents[1]

SHA256_RE = re.compile(r"^[0-9a-f]{64}$")
CHECKSUM_LINE_RE = re.compile(r"^([0-9a-fA-F]{64})\s+\*?([^\r\n]+)$")
DEV_QA_PATH_PATTERNS = (
    re.compile(r"(^|/)verification(/|$)", re.I),
    re.compile(r"offline-entry-checks\.json$", re.I),
    re.compile(r"(^|/)qa(/|$)", re.I),
    re.compile(r"(^|/)raw-evidence(/|$)", re.I),
    re.compile(r"-review-kit(\.zip|/|$)", re.I),
    re.compile(r"-developer-kit(\.zip|/|$)", re.I),
    re.compile(r"smoke-report|qa-report|playwright-report", re.I),
)


def _load_export_release_helper():
    helper_path = HERE / "export-release.py"
    if not helper_path.is_file():
        return None
    spec = importlib.util.spec_from_file_location("gui3_export_release", helper_path)
    if spec is None or spec.loader is None:
        return None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


_EXPORT_HELPER = _load_export_release_helper()


def file_sha256(path: Path) -> str:
    if _EXPORT_HELPER is not None and hasattr(_EXPORT_HELPER, "file_sha256"):
        return _EXPORT_HELPER.file_sha256(path)
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def bytes_sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def is_safe_archive_member(member: str) -> bool:
    if not member or "\\" in member or "\x00" in member:
        return False
    posix = PurePosixPath(member)
    if posix.is_absolute() or ".." in posix.parts or "" in posix.parts:
        return False
    if PureWindowsPath(member).drive:
        return False
    return True


def parse_rfc3339(value: str | None) -> datetime | None:
    if not value or not isinstance(value, str):
        return None
    text = value.strip()
    if text.endswith("Z"):
        text = text[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(text)
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def first_present(mapping: dict[str, Any], *keys: str, default: Any = None) -> Any:
    for key in keys:
        if key in mapping and mapping[key] is not None:
            return mapping[key]
    return default


def extract_drive_id_from_url(value: str | None) -> str | None:
    if not value or not isinstance(value, str):
        return None
    for pattern in (
        r"/folders/([A-Za-z0-9_-]{15,})",
        r"/d/([A-Za-z0-9_-]{15,})",
        r"[?&]id=([A-Za-z0-9_-]{15,})",
    ):
        match = re.search(pattern, value)
        if match:
            return match.group(1)
    if re.fullmatch(r"[A-Za-z0-9_-]{15,}", value.strip()):
        return value.strip()
    return None


class _HTMLInspector(HTMLParser):
    """Collects anchor hrefs and external runtime script/stylesheet URLs from offline HTML."""

    def __init__(self) -> None:
        super().__init__()
        self.anchor_hrefs: list[str] = []
        self.external_runtime_urls: list[str] = []
        self.saw_html_root = False

    def handle_decl(self, decl: str) -> None:
        if decl.lower().startswith("doctype html"):
            self.saw_html_root = True

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        lower = tag.lower()
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        if lower == "html":
            self.saw_html_root = True
        elif lower == "a" and attr_map.get("href"):
            self.anchor_hrefs.append(attr_map["href"])
        elif lower == "script" and attr_map.get("src"):
            src = attr_map["src"].strip()
            if src.startswith(("http://", "https://", "//")):
                self.external_runtime_urls.append(src)
        elif lower == "link":
            rel = attr_map.get("rel", "").lower().split()
            href = attr_map.get("href", "").strip()
            if ("stylesheet" in rel or "modulepreload" in rel) and href.startswith(("http://", "https://", "//")):
                self.external_runtime_urls.append(href)


class Finding:
    def __init__(
        self,
        *,
        layer: str,
        code: str,
        target: str,
        expected: Any,
        observed: Any,
        message: str,
        severity: str = "error",
        classification: str | None = None,
    ) -> None:
        self.layer = layer
        self.code = code
        self.target = target
        self.expected = expected
        self.observed = observed
        self.message = message
        self.severity = severity
        self.classification = classification

    def to_dict(self) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "layer": self.layer,
            "severity": self.severity,
            "code": self.code,
            "target": self.target,
            "expected": self.expected,
            "observed": self.observed,
            "message": self.message,
        }
        if self.classification:
            payload["classification"] = self.classification
        return payload


class NormalizedSelection:
    """Canonical representation of an independent GUI3 release selection JSON."""

    def __init__(self, raw: dict[str, Any], source_path: Path) -> None:
        self.raw = raw
        if raw.get("schemaVersion") == "gui3.release-selection.v1":
            raw = verifier_selection(raw)
        self.source_path = source_path
        self.release_id: str = str(first_present(raw, "release", "releaseId", "baseline", default="unknown"))
        self.repository_tag: str | None = first_present(raw, "repositoryTag", "gitTag", "tag")
        self.previous_repository_tag: str | None = first_present(
            raw, "previousRepositoryTag", "baselineTag", "previousTag"
        )
        git_block = raw.get("git") if isinstance(raw.get("git"), dict) else {}
        if not self.repository_tag:
            self.repository_tag = first_present(git_block, "tag", "repositoryTag", "releaseTag")
        if not self.previous_repository_tag:
            self.previous_repository_tag = first_present(git_block, "previousTag", "baselineTag")
        self.expected_commit: str | None = first_present(
            raw, "expectedCommit", "gitCommit", "commit", default=first_present(git_block, "commit", "expectedCommit")
        )
        self.expected_tree: str | None = first_present(
            raw, "expectedTree", "gitTree", "tree", default=first_present(git_block, "tree", "expectedTree")
        )
        self.min_snapshot_timestamp: str | None = first_present(
            raw, "minSnapshotTimestamp", "releasedAt", "frozenAt"
        )
        self.bookkeeping_files: list[str] = list(
            first_present(raw, "bookkeepingFiles", "bookkeeping", default=["release-manifest.json", "SHA256SUMS.txt"])
        )
        self.require_start_here: bool = bool(first_present(raw, "requireStartHere", default=True))

        # Parse optional top-level formalPins / approvedPins map
        top_pins: dict[str, str] = {}
        raw_pins = first_present(raw, "formalPins", "approvedPins", "maturePins")
        if isinstance(raw_pins, dict):
            top_pins = {str(k): str(v) for k, v in raw_pins.items() if v}
        elif isinstance(raw_pins, list):
            for pin_item in raw_pins:
                if isinstance(pin_item, str) and "@" in pin_item[1:]:
                    idx = pin_item.rfind("@")
                    top_pins[pin_item[:idx]] = pin_item[idx + 1:]
                elif isinstance(pin_item, dict) and pin_item.get("name") and pin_item.get("version"):
                    top_pins[str(pin_item["name"])] = str(pin_item["version"])

        # Parse selected working packages
        raw_pkgs = first_present(
            raw, "packages", "workingPackages", "selectedPackages", "selectedIdentities", "npmPackages", default=[]
        )
        if not isinstance(raw_pkgs, list) or not raw_pkgs:
            raise ValueError("Selection JSON must declare a non-empty 'packages' list.")
        self.packages: list[dict[str, Any]] = []
        for item in raw_pkgs:
            name = item["name"]
            slug = name.split("/", 1)[-1] if name.startswith("@gui3/") else name
            default_dir = f"packages/gui3-{slug}" if not slug.startswith("gui3-") else f"packages/{slug}"
            repo_dir = first_present(item, "repoDirectory", "directory", "path", "repoPath", default=default_dir)
            version = item["version"]
            tarball_member = first_present(
                item,
                "tarballMember",
                "npmArchive",
                "archiveMember",
                "distributionEntry",
                "zipMember",
                "archivePath",
                "archive",
                "member",
                default=f"{repo_dir}/gui3-{slug.removeprefix('gui3-')}-{version}.tgz",
            )
            tarball_sha = first_present(item, "tarballSha256", "packageSha256", "npmSha256", "sha256", "hash")
            if not tarball_sha or not SHA256_RE.match(str(tarball_sha).lower()):
                raise ValueError(f"Selection package {name} lacks a valid 64-hex tarballSha256.")
            formal_pin = first_present(item, "formalPin", "approvedPin", "maturePin", "pin", default=top_pins.get(name))

            demo_raw = first_present(item, "demo", "dedicatedDemoAtlas", "atlas", default={})
            if isinstance(demo_raw, str):
                demo_raw = {"member": demo_raw}
            demo_member = first_present(
                demo_raw,
                "member",
                "path",
                "zipMember",
                default=first_present(item, "demoMember", "atlasMember"),
            )
            demo_sha = first_present(
                demo_raw,
                "sha256",
                "hash",
                "htmlSha256",
                default=first_present(item, "demoSha256", "atlasSha256"),
            )
            if not demo_member or not demo_sha or not SHA256_RE.match(str(demo_sha).lower()):
                raise ValueError(f"Selection package {name} lacks a valid dedicated demo member or sha256.")

            drive_block = item.get("drive") if isinstance(item.get("drive"), dict) else {}
            drive_folder_id = first_present(
                item,
                "driveFolderId",
                "latestFolderId",
                "folderId",
                default=first_present(drive_block, "folderId", "id"),
            ) or extract_drive_id_from_url(first_present(item, "latestFolderUrl", "folderUrl"))
            drive_parent_id = first_present(
                item,
                "driveParentId",
                "expectedParentId",
                "parentId",
                default=first_present(drive_block, "parentId", "expectedParentId"),
            )
            drive_content_folder_id = first_present(
                item,
                "driveContentFolderId",
                "versionFolderId",
                default=first_present(drive_block, "contentFolderId", "versionFolderId", default=drive_folder_id),
            )
            tarball_drive_id = first_present(
                item,
                "tarballDriveId",
                "latestTarballId",
                "latestFileId",
                default=first_present(drive_block, "tarballId", "tarballDriveId"),
            ) or extract_drive_id_from_url(first_present(item, "latestTarballUrl"))
            demo_drive_id = first_present(
                demo_raw,
                "driveId",
                "latestId",
                default=first_present(drive_block, "demoId", "demoDriveId"),
            ) or extract_drive_id_from_url(first_present(demo_raw, "latestUrl", "url"))

            self.packages.append(
                {
                    "name": name,
                    "version": version,
                    "formalPin": formal_pin,
                    "repoDirectory": repo_dir,
                    "tarballMember": tarball_member,
                    "tarballSha256": str(tarball_sha).lower(),
                    "tarballBytes": first_present(item, "tarballBytes", "bytes"),
                    "demo": {
                        "member": demo_member,
                        "sha256": str(demo_sha).lower(),
                        "bytes": first_present(demo_raw, "bytes"),
                        "driveId": demo_drive_id,
                    },
                    "driveFolderId": drive_folder_id,
                    "driveParentId": drive_parent_id,
                    "driveContentFolderId": drive_content_folder_id,
                    "tarballDriveId": tarball_drive_id,
                    "nestedUnderPackage": first_present(
                        item, "nestedUnderPackage", default=first_present(drive_block, "nestedUnderPackage")
                    ),
                }
            )

        self.expected_formal_pin_count: int | None = first_present(
            raw, "expectedFormalPinCount", "formalPinCount", default=(len(top_pins) if top_pins else None)
        )

        # Compatibility archives (e.g. @gui3/containers@0.1.0-alpha.3)
        raw_compat = first_present(raw, "compatibility", "compatibilityPackages", default=[])
        self.compatibility: list[dict[str, Any]] = []
        for item in raw_compat:
            member = first_present(item, "member", "zipMember", "archive", "archivePath", "path", "tarballMember")
            sha = first_present(item, "sha256", "hash", "tarballSha256")
            if not member or not sha:
                raise ValueError("Compatibility entry requires 'member'/'archive' and 'sha256'.")
            self.compatibility.append(
                {
                    "name": item["name"],
                    "version": item["version"],
                    "member": member,
                    "sha256": str(sha).lower(),
                    "bytes": item.get("bytes"),
                    "repoDirectory": first_present(item, "repoDirectory", "directory", "sourcePath"),
                    "usedBy": list(item.get("usedBy", [])),
                    "driveId": first_present(item, "driveId", "fileId")
                    or extract_drive_id_from_url(item.get("driveUrl")),
                    "driveParentId": first_present(item, "driveParentId", "parentId"),
                }
            )

        # Locked external peer tarballs (e.g. react-19.2.0.tgz, tanstack-*.tgz)
        raw_peers = first_present(raw, "lockedExternalPeers", "externalPeers", default=[])
        self.locked_external_peers: list[dict[str, Any]] = []
        if isinstance(raw_peers, dict):
            for k, v in raw_peers.items():
                if isinstance(v, str):
                    self.locked_external_peers.append({"member": k, "sha256": v.lower()})
                elif isinstance(v, dict):
                    self.locked_external_peers.append(
                        {
                            "member": first_present(v, "member", "path", default=k),
                            "sha256": str(v["sha256"]).lower(),
                            "name": v.get("name"),
                            "version": v.get("version"),
                        }
                    )
        elif isinstance(raw_peers, list):
            for item in raw_peers:
                self.locked_external_peers.append(
                    {
                        "member": first_present(item, "member", "path", "archive", "filename"),
                        "sha256": str(item["sha256"]).lower(),
                        "name": item.get("name"),
                        "version": item.get("version"),
                    }
                )

        # Design references (adopted package-nested design guides + optional external exports)
        raw_refs = first_present(raw, "references", "designReferences", default=[])
        self.references: list[dict[str, Any]] = []
        for ref in raw_refs:
            ref_files = []
            for rf in first_present(ref, "files", "members", "assets", default=[]):
                ref_files.append(
                    {
                        "member": first_present(rf, "member", "path"),
                        "filename": first_present(rf, "filename", "title", "name"),
                        "sha256": str(rf["sha256"]).lower() if rf.get("sha256") else None,
                        "bytes": first_present(rf, "bytes", "fileSize"),
                        "role": first_present(rf, "role", default="design_reference"),
                        "optionalExternal": bool(
                            first_present(
                                rf,
                                "optionalExternal",
                                "external",
                                default=(rf.get("inZip") is False or rf.get("location") == "external"),
                            )
                        ),
                        "driveId": first_present(rf, "driveId", "externalId", "id")
                        or extract_drive_id_from_url(rf.get("url")),
                        "driveParentId": first_present(rf, "driveParentId", "parentId", default=ref.get("driveFolderId")),
                    }
                )
            self.references.append(
                {
                    "id": first_present(ref, "id", "key", "name", default="reference"),
                    "ownerPackage": first_present(ref, "ownerPackage", "package"),
                    "version": ref.get("version"),
                    "zipPrefix": first_present(ref, "zipPrefix", "path", "directory"),
                    "driveFolderId": first_present(ref, "driveFolderId", "folderId")
                    or extract_drive_id_from_url(ref.get("driveUrl")),
                    "driveParentId": first_present(ref, "driveParentId", "expectedParentId", "parentId"),
                    "files": ref_files,
                }
            )

        # Held / excluded packages
        raw_held = first_present(raw, "held", "heldPackages", "excludedPackages", default=[])
        self.held: list[dict[str, Any]] = []
        for item in raw_held:
            name = item["name"]
            slug = name.split("/", 1)[-1] if name.startswith("@gui3/") else name
            self.held.append(
                {
                    "name": name,
                    "version": item.get("version"),
                    "tarballSha256": str(item["tarballSha256"]).lower()
                    if item.get("tarballSha256")
                    else (str(item["sha256"]).lower() if item.get("sha256") else None),
                    "forbiddenPrefix": first_present(item, "forbiddenPrefix", default=f"packages/gui3-{slug}"),
                    "driveFolderKey": first_present(item, "driveFolderKey", default=f"gui3-{slug}"),
                    "decisionUrl": item.get("decisionUrl"),
                    "reason": item.get("reason"),
                }
            )

        # Drive expectations (Latest Standard root + releases folder + 4 release files)
        drive_raw = first_present(raw, "drive", "driveExpectations", "releaseDestination", default={})
        self.latest_root_id: str | None = first_present(
            drive_raw, "latestStandardRootId", "latestRootId", "rootId"
        ) or extract_drive_id_from_url(drive_raw.get("latestRootUrl"))
        self.releases_folder_id: str | None = first_present(
            drive_raw, "releasesFolderId", "releaseFolderId", "folderId"
        ) or extract_drive_id_from_url(drive_raw.get("releasesFolderUrl"))
        self.releases_parent_id: str | None = first_present(
            drive_raw, "releasesParentId", "parentId", default=self.latest_root_id
        )
        self.ignored_latest_root_folders: set[str] = set(
            first_present(
                drive_raw,
                "nonPackageFolders",
                "ignoredRootFolders",
                default=["releases", "gui3-plans-specs", "gui3-icons"],
            )
        )
        raw_rel_files = first_present(
            drive_raw, "releaseFiles", "expectedReleaseFiles", default=raw.get("releaseFiles", [])
        )
        self.expected_drive_release_files: list[dict[str, Any]] = []
        if isinstance(raw_rel_files, dict):
            for role, info in raw_rel_files.items():
                if isinstance(info, str):
                    self.expected_drive_release_files.append({"role": role, "filename": info})
                elif isinstance(info, dict):
                    self.expected_drive_release_files.append(
                        {
                            "role": first_present(info, "role", default=role),
                            "filename": first_present(info, "filename", "title", "name"),
                            "driveId": first_present(info, "driveId", "id")
                            or extract_drive_id_from_url(info.get("url")),
                            "bytes": first_present(info, "bytes", "fileSize"),
                            "sha256": str(info["sha256"]).lower() if info.get("sha256") else None,
                        }
                    )
        elif isinstance(raw_rel_files, list):
            for info in raw_rel_files:
                self.expected_drive_release_files.append(
                    {
                        "role": info.get("role"),
                        "filename": first_present(info, "filename", "title", "name"),
                        "driveId": first_present(info, "driveId", "id")
                        or extract_drive_id_from_url(info.get("url")),
                        "bytes": first_present(info, "bytes", "fileSize"),
                        "sha256": str(info["sha256"]).lower() if info.get("sha256") else None,
                    }
                )

        # Build complete expected runtime ZIP member map: member -> spec
        # If raw selection provides an explicit complete member list (`members` / `runtimeMembers` / `entries`),
        # start from it and cross-verify that every package tarball, dedicated demo, compatibility archive,
        # and local reference file is included. Also support `additionalMembers` for concise fixture definitions.
        self.expected_members: dict[str, dict[str, Any]] = {}
        self.complete_runtime_membership: bool = bool(
            first_present(raw, "completeRuntimeMembership", "strictMembership", default=True)
        )

        raw_members = first_present(raw, "members", "runtimeMembers", "expectedMembers", "entries")
        if isinstance(raw_members, dict):
            for m_path, m_info in raw_members.items():
                if isinstance(m_info, str):
                    m_info = {"sha256": m_info}
                if m_info.get("optionalExternal") or m_info.get("external") or m_info.get("inZip") is False:
                    continue
                self.expected_members[m_path] = {
                    "member": m_path,
                    "role": first_present(m_info, "role", "category", default="member"),
                    "sha256": str(first_present(m_info, "sha256", "hash")).lower() if first_present(m_info, "sha256", "hash") else None,
                    "bytes": first_present(m_info, "bytes", "size"),
                    "generated": bool(m_info.get("generated", False)),
                }
        elif isinstance(raw_members, list):
            for m_info in raw_members:
                if isinstance(m_info, str):
                    m_path = m_info
                    m_info = {}
                else:
                    m_path = first_present(m_info, "member", "path", "zipMember", "archivePath")
                if not m_path:
                    continue
                if m_info.get("optionalExternal") or m_info.get("external") or m_info.get("inZip") is False:
                    continue
                self.expected_members[m_path] = {
                    "member": m_path,
                    "role": first_present(m_info, "role", "category", default="member"),
                    "sha256": str(first_present(m_info, "sha256", "hash")).lower() if first_present(m_info, "sha256", "hash") else None,
                    "bytes": first_present(m_info, "bytes", "size"),
                    "generated": bool(m_info.get("generated", False)),
                }

        for extra in first_present(raw, "additionalMembers", "instructionsAndSupport", default=[]):
            if isinstance(extra, str):
                e_path, e_info = extra, {"generated": extra == "START-HERE.html"}
            else:
                e_path = first_present(extra, "member", "path")
                e_info = extra
            if e_path and not e_info.get("optionalExternal"):
                self.expected_members.setdefault(
                    e_path,
                    {
                        "member": e_path,
                        "role": first_present(e_info, "role", default="support"),
                        "sha256": str(e_info["sha256"]).lower() if e_info.get("sha256") else None,
                        "bytes": first_present(e_info, "bytes", "size"),
                        "generated": bool(e_info.get("generated", False)),
                    },
                )

        # Ensure all selected tarballs, demos, compatibility tarballs, local peers, local references,
        # START-HERE.html (when required), and bookkeeping files are registered in expected_members.
        for pkg in self.packages:
            self._merge_member(
                pkg["tarballMember"],
                role="selected_package_tarball",
                sha256=pkg["tarballSha256"],
                size_bytes=pkg.get("tarballBytes"),
            )
            self._merge_member(
                pkg["demo"]["member"],
                role="dedicated_demo_atlas",
                sha256=pkg["demo"]["sha256"],
                size_bytes=pkg["demo"].get("bytes"),
            )
        for comp in self.compatibility:
            self._merge_member(
                comp["member"],
                role="compatibility_tarball",
                sha256=comp["sha256"],
                size_bytes=comp.get("bytes"),
            )
        for peer in self.locked_external_peers:
            if peer.get("member") and "/" in str(peer["member"]):
                self._merge_member(peer["member"], role="locked_external_peer", sha256=peer["sha256"])
        for ref in self.references:
            for rf in ref["files"]:
                if rf.get("member") and not rf["optionalExternal"]:
                    self._merge_member(
                        rf["member"],
                        role=rf["role"],
                        sha256=rf["sha256"],
                        size_bytes=rf.get("bytes"),
                    )
        if self.require_start_here:
            self.expected_members.setdefault(
                "START-HERE.html",
                {"member": "START-HERE.html", "role": "generated_instructions", "sha256": None, "bytes": None, "generated": True},
            )
        for bk in self.bookkeeping_files:
            self.expected_members.setdefault(
                bk,
                {"member": bk, "role": "bookkeeping", "sha256": None, "bytes": None, "generated": True},
            )

    def _merge_member(
        self, member: str, *, role: str, sha256: str | None = None, size_bytes: int | None = None
    ) -> None:
        existing = self.expected_members.get(member)
        if existing is None:
            self.expected_members[member] = {
                "member": member,
                "role": role,
                "sha256": sha256.lower() if sha256 else None,
                "bytes": size_bytes,
                "generated": False,
            }
        else:
            if sha256 and existing.get("sha256") and existing["sha256"] != sha256.lower():
                raise ValueError(f"Conflicting SHA-256 in selection JSON for {member}")
            if sha256 and not existing.get("sha256"):
                existing["sha256"] = sha256.lower()
            if size_bytes is not None and existing.get("bytes") is None:
                existing["bytes"] = size_bytes


def normalize_drive_inventory(raw: dict[str, Any]) -> tuple[str | None, list[dict[str, Any]]]:
    """Normalizes flat or nested Drive inventory JSON into (captured_at, items_list)."""
    captured_at = first_present(
        raw, "capturedAtUtc", "capturedAt", "listingTime", "snapshotTime", "observedAt", "listedAt", "generatedAt", "timestamp"
    )
    items: list[dict[str, Any]] = []
    seen_pairs: set[tuple[str, str | None]] = set()

    def add_item(entry: dict[str, Any], default_parent: str | None = None, *, folder_record: bool = False) -> None:
        if not isinstance(entry, dict):
            raise ValueError("Drive inventory entries must be objects")
        item_id = first_present(entry, "id", "fileId", "driveId", "folderId") or extract_drive_id_from_url(
            entry.get("viewUrl") or entry.get("url")
        )
        title = first_present(entry, "title", "name", "filename")
        parents_val = entry.get("parents")
        parent_id = first_present(entry, "parentId", "parent")
        if isinstance(parents_val, list) and len(parents_val) > 1:
            raise ValueError(f"Ambiguous parent for Drive item {item_id}: {parents_val}")
        if not parent_id and isinstance(parents_val, list) and parents_val:
            parent_id = parents_val[0]
        if not parent_id:
            parent_id = default_parent
        raw_size = first_present(entry, "fileSize", "bytes", "size")
        size_int = int(raw_size) if raw_size is not None and str(raw_size).isdigit() else None
        mime_type = first_present(entry, "mimeType", default="")
        is_folder = folder_record or mime_type == "application/vnd.google-apps.folder" or bool(entry.get("isFolder"))
        trashed = bool(entry.get("trashed", False))
        sha = str(entry["sha256"]).lower() if entry.get("sha256") else None
        modified = first_present(entry, "modifiedTime", "updatedAt")

        if item_id or title:
            key = (str(item_id or title), parent_id)
            # Keep duplicate observations if they represent distinct entries in the raw array so duplicate
            # bridge/package tests are never silently deduplicated!
            normalized = {
                "id": item_id,
                "title": title,
                "parentId": parent_id,
                "mimeType": mime_type,
                "isFolder": is_folder,
                "bytes": size_int,
                "sha256": sha,
                "modifiedTime": modified,
                "etag": entry.get("etag"),
                "exportedRepresentation": entry.get("exportedRepresentation"),
                "trashed": trashed,
            }
            # Avoid duplicating the same container object when traversing both `folders` and `items`,
            # while preserving explicit duplicate entries inside the same array.
            items.append(normalized)
            seen_pairs.add(key)

        for child in entry.get("children", []) if isinstance(entry.get("children"), list) else []:
            add_item(child, default_parent=item_id)
        for child in entry.get("files", []) if isinstance(entry.get("files"), list) else []:
            add_item(child, default_parent=item_id)

    for list_key in ("items", "files", "entries", "observations", "externallyIndexedReferenceFiles"):
        if isinstance(raw.get(list_key), list):
            for obj in raw[list_key]:
                add_item(obj)

    if isinstance(raw.get("folders"), list):
        for folder in raw["folders"]:
            add_item(folder, folder_record=True)
    elif isinstance(raw.get("folders"), dict):
        for f_key, folder in raw["folders"].items():
            if isinstance(folder, dict):
                merged = {"title": f_key, **folder} if "title" not in folder and "name" not in folder else folder
                add_item(merged, folder_record=True)

    if isinstance(raw.get("releases"), dict):
        rel_block = raw["releases"]
        rel_folder_id = first_present(rel_block, "folderId", "id")
        if rel_folder_id and (rel_folder_id, rel_block.get("parentId")) not in seen_pairs:
            add_item(
                {
                    "id": rel_folder_id,
                    "title": first_present(rel_block, "title", "name", default="releases"),
                    "parentId": rel_block.get("parentId"),
                    "mimeType": "application/vnd.google-apps.folder",
                    "children": first_present(rel_block, "files", "items", "children", default=[]),
                }
            )

    return captured_at, [it for it in items if not it["trashed"]]


def parse_checksum_file(path: Path, findings: list[Finding], layer: str) -> list[tuple[str, str]]:
    try:
        text = path.read_text(encoding="utf-8")
    except (OSError, UnicodeError) as exc:
        findings.append(Finding(
            layer=layer, code="UNREADABLE_CHECKSUM_RECEIPT", target=path.name,
            expected="readable UTF-8 checksum receipt", observed=str(exc),
            message="Could not read the checksum receipt.",
        ))
        return []
    entries: list[tuple[str, str]] = []
    seen_names: set[str] = set()
    for lineno, raw_line in enumerate(text.splitlines(), start=1):
        if not raw_line.strip():
            continue
        match = CHECKSUM_LINE_RE.match(raw_line)
        if not match:
            findings.append(
                Finding(
                    layer=layer,
                    code="MALFORMED_CHECKSUM_LINE",
                    target=f"{path.name}:{lineno}",
                    expected="<64-hex-sha256>  <filename>",
                    observed=raw_line,
                    message=f"Malformed SHA-256 checksum line at {path.name}:{lineno}.",
                )
            )
            continue
        digest, name = match.group(1).lower(), match.group(2).strip()
        if not is_safe_archive_member(name) or PurePosixPath(name).name != name or name in {".", ".."}:
            findings.append(Finding(
                layer=layer, code="INVALID_RECEIPT_FILENAME", target=f"{path.name}:{lineno}",
                expected="one direct filename", observed=name,
                message="A release receipt entry must name a file directly in the release directory.",
            ))
            continue
        if name in seen_names:
            findings.append(
                Finding(
                    layer=layer,
                    code="DUPLICATE_CHECKSUM_ENTRY",
                    target=name,
                    expected="1 checksum entry",
                    observed="duplicate checksum entry",
                    message=f"Duplicate filename '{name}' in {path.name}.",
                )
            )
        seen_names.add(name)
        entries.append((digest, name))
    return entries


def classify_receipt_roles(entries: list[tuple[str, str]]) -> dict[str, tuple[str, str]]:
    """Maps external checksum entries to {'runtime_zip', 'repo_zip', 'bundle'}."""
    roles: dict[str, tuple[str, str]] = {}
    zips: list[tuple[str, str]] = []
    for digest, name in entries:
        lower = name.lower()
        if lower.endswith(".bundle") and "bundle" not in roles:
            roles["bundle"] = (digest, name)
        elif lower.endswith(".zip"):
            zips.append((digest, name))
    for digest, name in zips:
        lower = name.lower()
        if ("repository" in lower or "source" in lower or "repo" in lower) and "repo_zip" not in roles:
            roles["repo_zip"] = (digest, name)
        elif "runtime_zip" not in roles:
            roles["runtime_zip"] = (digest, name)
        elif "repo_zip" not in roles:
            roles["repo_zip"] = (digest, name)
    return roles


def classify_unapproved_member(member: str, held_list: list[dict[str, Any]]) -> str:
    for held in held_list:
        prefix = held.get("forbiddenPrefix")
        if prefix and (member == prefix or member.startswith(prefix + "/")):
            return "held_package_artifact"
    for pattern in DEV_QA_PATH_PATTERNS:
        if pattern.search(member):
            return "dev_qa_artifact"
    return "unselected_file"


def read_tgz_package_json(data: bytes) -> dict[str, Any]:
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as archive:
        for candidate in ("package/package.json", "./package/package.json"):
            try:
                extracted = archive.extractfile(candidate)
                if extracted is not None:
                    return json.loads(extracted.read().decode("utf-8"))
            except KeyError:
                continue
        for member in archive.getmembers():
            norm = member.name.lstrip("./")
            if norm.count("/") == 1 and norm.endswith("/package.json") and member.isfile():
                extracted = archive.extractfile(member)
                if extracted is not None:
                    return json.loads(extracted.read().decode("utf-8"))
    raise ValueError("Archive lacks package/package.json")


def verify_outer_receipt(
    *,
    selection: NormalizedSelection,
    checksums_path: Path | None,
    runtime_zip: Path | None,
    repo_zip: Path | None,
    bundle_path: Path | None,
    findings: list[Finding],
) -> tuple[str, dict[str, Any]]:
    if checksums_path is None or not checksums_path.is_file():
        return "blocked", {"reason": "External checksum receipt missing"}

    entries = parse_checksum_file(checksums_path, findings, "outer_receipt")
    if len(entries) != 3:
        findings.append(
            Finding(
                layer="outer_receipt",
                code="OUTER_RECEIPT_ENTRY_MISMATCH",
                target=checksums_path.name,
                expected="exact 3 entries (runtime ZIP, repository ZIP, Git bundle)",
                observed=[name for _, name in entries],
                message="External checksum receipt must name exactly the runtime ZIP, repository ZIP, and Git bundle.",
            )
        )

    roles = classify_receipt_roles(entries)
    expected_roles = {
        "runtime_zip": ("runtime ZIP", runtime_zip),
        "repo_zip": ("repository source ZIP", repo_zip),
        "bundle": ("Git bundle", bundle_path),
    }
    local_downloads = {role: path for role, (_, path) in expected_roles.items()}
    local_downloads["receipt"] = checksums_path
    local_hashes = {
        role: file_sha256(path) for role, path in local_downloads.items()
        if path is not None and path.is_file()
    }
    for spec in selection.expected_drive_release_files:
        role = "receipt" if spec["role"] == "checksums" else spec["role"]
        path = local_downloads.get(role)
        if path is None or not path.is_file():
            continue
        expected = {"filename": spec["filename"], "bytes": spec.get("bytes"), "sha256": spec.get("sha256")}
        actual = {"filename": path.name, "bytes": path.stat().st_size, "sha256": local_hashes[role]}
        if any(value is not None and actual[key] != value for key, value in expected.items()):
            findings.append(Finding(
                layer="outer_receipt", code="FROZEN_DOWNLOAD_MISMATCH", target=path.name,
                expected=expected, observed=actual,
                message="Downloaded file differs from the independent selection.",
            ))
    verified_files: dict[str, Any] = {}
    for role_key, (label, file_path) in expected_roles.items():
        if role_key not in roles:
            findings.append(
                Finding(
                    layer="outer_receipt",
                    code="OUTER_RECEIPT_MISSING_ROLE",
                    target=checksums_path.name,
                    expected=label,
                    observed=[name for _, name in entries],
                    message=f"External checksum receipt does not name a {label}.",
                )
            )
            continue
        expected_sha, receipt_name = roles[role_key]
        info: dict[str, Any] = {"receiptFilename": receipt_name, "expectedSha256": expected_sha}
        if file_path is None or not file_path.is_file():
            info["status"] = "missing_local_file"
            verified_files[role_key] = info
            continue
        if file_path.name != receipt_name:
            findings.append(
                Finding(
                    layer="outer_receipt",
                    code="OUTER_RECEIPT_FILENAME_MISMATCH",
                    target=file_path.name,
                    expected=receipt_name,
                    observed=file_path.name,
                    message=f"Local {label} filename '{file_path.name}' differs from receipt entry '{receipt_name}'.",
                )
            )
        observed_sha = local_hashes[role_key]
        size_bytes = file_path.stat().st_size
        info.update({"localFilename": file_path.name, "observedSha256": observed_sha, "bytes": size_bytes})
        if observed_sha != expected_sha:
            findings.append(
                Finding(
                    layer="outer_receipt",
                    code="OUTER_RECEIPT_HASH_MISMATCH",
                    target=receipt_name,
                    expected=expected_sha,
                    observed=observed_sha,
                    message=f"SHA-256 mismatch for {receipt_name} against external checksum receipt.",
                )
            )
            info["status"] = "failed"
        else:
            info["status"] = "passed"
        verified_files[role_key] = info

    has_outer_errors = any(
        f.layer == "outer_receipt" and f.severity == "error" for f in findings
    )
    all_present = all(p is not None and p.is_file() for p in (runtime_zip, repo_zip, bundle_path))
    status = "failed" if has_outer_errors else ("passed" if all_present else "partial_blocked")
    return status, {"receiptSha256": local_hashes["receipt"], "entries": verified_files}


def verify_runtime_zip(
    *,
    runtime_zip: Path | None,
    selection: NormalizedSelection,
    findings: list[Finding],
) -> dict[str, Any]:
    if runtime_zip is None or not runtime_zip.is_file():
        return {
            "runtime_membership": {"status": "blocked", "reason": "Runtime ZIP unavailable"},
            "runtime_hashes": {"status": "blocked", "reason": "Runtime ZIP unavailable"},
            "packages": {"status": "blocked", "reason": "Runtime ZIP unavailable"},
            "demos": {"status": "blocked", "reason": "Runtime ZIP unavailable"},
            "compatibility": {"status": "blocked", "reason": "Runtime ZIP unavailable"},
            "references": {"status": "blocked", "reason": "Runtime ZIP unavailable"},
            "held_exclusions": {"status": "blocked", "reason": "Runtime ZIP unavailable"},
        }

    try:
        zf = zipfile.ZipFile(runtime_zip, "r")
    except zipfile.BadZipFile as exc:
        findings.append(
            Finding(
                layer="runtime_membership",
                code="INVALID_RUNTIME_ZIP",
                target=runtime_zip.name,
                expected="valid ZIP archive",
                observed=str(exc),
                message=f"Cannot open runtime ZIP '{runtime_zip.name}': {exc}",
            )
        )
        return {k: {"status": "failed"} for k in (
            "runtime_membership", "runtime_hashes", "packages", "demos", "compatibility", "references", "held_exclusions"
        )}

    with zf:
        corrupt_member = zf.testzip()
        if corrupt_member is not None:
            findings.append(
                Finding(
                    layer="runtime_hashes",
                    code="CORRUPT_ZIP_CRC",
                    target=corrupt_member,
                    expected="valid CRC-32",
                    observed="CRC mismatch",
                    message=f"Runtime ZIP CRC check failed at '{corrupt_member}'.",
                )
            )

        file_infos = [info for info in zf.infolist() if not info.is_dir()]
        seen_members: set[str] = set()
        actual_hashes: dict[str, str] = {}
        actual_sizes: dict[str, int] = {}

        for info in file_infos:
            name = info.filename
            if not is_safe_archive_member(name):
                findings.append(
                    Finding(
                        layer="runtime_membership",
                        code="UNSAFE_RUNTIME_MEMBER_PATH",
                        target=name,
                        expected="safe relative POSIX archive path",
                        observed=name,
                        message=f"Unsafe path '{name}' in runtime ZIP.",
                    )
                )
            if name in seen_members:
                findings.append(
                    Finding(
                        layer="runtime_membership",
                        code="DUPLICATE_RUNTIME_MEMBER",
                        target=name,
                        expected="unique archive member",
                        observed="duplicate central-directory member",
                        message=f"Duplicate member '{name}' in runtime ZIP.",
                    )
                )
            seen_members.add(name)
            raw_bytes = zf.read(info)
            actual_hashes[name] = bytes_sha256(raw_bytes)
            actual_sizes[name] = len(raw_bytes)

        # Parse candidate release-manifest.json & SHA256SUMS.txt
        manifest: dict[str, Any] = {}
        manifest_listed_members: set[str] = set()
        if "release-manifest.json" not in seen_members:
            findings.append(
                Finding(
                    layer="runtime_membership",
                    code="MISSING_RELEASE_MANIFEST",
                    target="release-manifest.json",
                    expected="present at runtime ZIP root",
                    observed="missing",
                    message="Runtime ZIP lacks release-manifest.json.",
                )
            )
        else:
            try:
                manifest = json.loads(zf.read("release-manifest.json").decode("utf-8"))
                for list_key in ("files", "members", "entries", "artifacts"):
                    if isinstance(manifest.get(list_key), list):
                        for item in manifest[list_key]:
                            if isinstance(item, str):
                                manifest_listed_members.add(item)
                            elif isinstance(item, dict):
                                m_p = first_present(item, "member", "path", "file", "name")
                                if m_p:
                                    manifest_listed_members.add(m_p)
                                    if item.get("sha256") and m_p in actual_hashes:
                                        if str(item["sha256"]).lower() != actual_hashes[m_p]:
                                            findings.append(
                                                Finding(
                                                    layer="runtime_hashes",
                                                    code="MANIFEST_MEMBER_HASH_MISMATCH",
                                                    target=m_p,
                                                    expected=str(item["sha256"]).lower(),
                                                    observed=actual_hashes[m_p],
                                                    message=f"release-manifest.json hash disagrees with archived bytes for '{m_p}'.",
                                                )
                                            )
                if manifest_listed_members:
                    expected_with_bk = manifest_listed_members | set(selection.bookkeeping_files)
                    if expected_with_bk != seen_members:
                        diff_missing = sorted(expected_with_bk - seen_members)
                        diff_unlisted = sorted(seen_members - expected_with_bk)
                        findings.append(
                            Finding(
                                layer="runtime_hashes",
                                code="MANIFEST_BOOKKEEPING_MISMATCH",
                                target="release-manifest.json",
                                expected=f"manifest entries + {selection.bookkeeping_files} == archive members",
                                observed={"missingFromZip": diff_missing, "unlistedInManifest": diff_unlisted},
                                message="release-manifest.json member inventory disagrees with runtime ZIP members.",
                            )
                        )
            except (UnicodeDecodeError, json.JSONDecodeError) as exc:
                findings.append(
                    Finding(
                        layer="runtime_membership",
                        code="INVALID_RELEASE_MANIFEST_JSON",
                        target="release-manifest.json",
                        expected="valid UTF-8 JSON",
                        observed=str(exc),
                        message=f"Invalid JSON in release-manifest.json: {exc}",
                    )
                )

        # Internal SHA256SUMS.txt verification
        if "SHA256SUMS.txt" not in seen_members:
            findings.append(
                Finding(
                    layer="runtime_hashes",
                    code="MISSING_INTERNAL_SHA256SUMS",
                    target="SHA256SUMS.txt",
                    expected="present at runtime ZIP root",
                    observed="missing",
                    message="Runtime ZIP lacks SHA256SUMS.txt.",
                )
            )
        else:
            sums_text = zf.read("SHA256SUMS.txt").decode("utf-8", errors="replace")
            internal_sums: dict[str, str] = {}
            for lineno, raw_line in enumerate(sums_text.splitlines(), start=1):
                if not raw_line.strip():
                    continue
                match = CHECKSUM_LINE_RE.match(raw_line)
                if not match:
                    findings.append(
                        Finding(
                            layer="runtime_hashes",
                            code="MALFORMED_INTERNAL_CHECKSUM",
                            target=f"SHA256SUMS.txt:{lineno}",
                            expected="<64-hex>  <member>",
                            observed=raw_line,
                            message=f"Malformed line in SHA256SUMS.txt:{lineno}.",
                        )
                    )
                    continue
                digest, m_name = match.group(1).lower(), match.group(2).strip()
                if m_name in internal_sums:
                    findings.append(
                        Finding(
                            layer="runtime_hashes",
                            code="DUPLICATE_INTERNAL_CHECKSUM",
                            target=m_name,
                            expected="1 entry in SHA256SUMS.txt",
                            observed="duplicate entry",
                            message=f"Duplicate entry '{m_name}' in SHA256SUMS.txt.",
                        )
                    )
                internal_sums[m_name] = digest

            expected_sum_targets = seen_members - {"SHA256SUMS.txt"}
            for missing_sum in sorted(expected_sum_targets - set(internal_sums)):
                findings.append(
                    Finding(
                        layer="runtime_hashes",
                        code="MISSING_FROM_INTERNAL_SHA256SUMS",
                        target=missing_sum,
                        expected="listed in SHA256SUMS.txt",
                        observed="omitted from SHA256SUMS.txt",
                        message=f"Archive member '{missing_sum}' is omitted from SHA256SUMS.txt.",
                    )
                )
            for phantom_sum in sorted(set(internal_sums) - expected_sum_targets):
                findings.append(
                    Finding(
                        layer="runtime_hashes",
                        code="PHANTOM_INTERNAL_SHA256SUM",
                        target=phantom_sum,
                        expected="absent or matching archive member",
                        observed="listed in SHA256SUMS.txt without archive member",
                        message=f"SHA256SUMS.txt lists '{phantom_sum}' which is not a hashable member in the ZIP.",
                    )
                )
            for m_name, expected_digest in sorted(internal_sums.items()):
                if m_name in actual_hashes and actual_hashes[m_name] != expected_digest:
                    findings.append(
                        Finding(
                            layer="runtime_hashes",
                            code="INTERNAL_CHECKSUM_MISMATCH",
                            target=m_name,
                            expected=expected_digest,
                            observed=actual_hashes[m_name],
                            message=f"Internal SHA256SUMS.txt mismatch for '{m_name}'.",
                        )
                    )

        # Complete membership check against INDEPENDENT SELECTION (never trusting candidate manifest!)
        expected_member_set = set(selection.expected_members)
        if selection.complete_runtime_membership:
            for extra in sorted(seen_members - expected_member_set):
                classification = classify_unapproved_member(extra, selection.held)
                blessed = extra in manifest_listed_members
                layer = "held_exclusions" if classification == "held_package_artifact" else "runtime_membership"
                code = "HELD_PACKAGE_PRESENT" if classification == "held_package_artifact" else "UNAPPROVED_RUNTIME_MEMBER"
                findings.append(
                    Finding(
                        layer=layer,
                        code=code,
                        target=extra,
                        expected="absent (not in independent selection)",
                        observed={
                            "present": True,
                            "sha256": actual_hashes[extra],
                            "bytes": actual_sizes[extra],
                            "blessedByCandidateManifest": blessed,
                        },
                        classification=classification,
                        message=(
                            f"Unapproved {classification} '{extra}' in runtime ZIP"
                            + (" (blessed by candidate release-manifest.json, rejected by independent selection)." if blessed else ".")
                        ),
                    )
                )

        for missing in sorted(expected_member_set - seen_members):
            spec = selection.expected_members[missing]
            findings.append(
                Finding(
                    layer="runtime_membership",
                    code="MISSING_RUNTIME_MEMBER",
                    target=missing,
                    expected={"present": True, "role": spec["role"], "sha256": spec.get("sha256")},
                    observed="missing",
                    message=f"Expected {spec['role']} member '{missing}' is missing from runtime ZIP.",
                )
            )

        # Verify expected member hashes & byte counts from selection (skipping package/demo/compat/ref
        # duplicates where dedicated checks emit specialized codes below, to keep errors pinpoint-clean)
        specialized_members = (
            {p["tarballMember"] for p in selection.packages}
            | {p["demo"]["member"] for p in selection.packages}
            | {c["member"] for c in selection.compatibility}
            | {rf["member"] for r in selection.references for rf in r["files"] if rf.get("member") and not rf["optionalExternal"]}
        )
        for m_path, spec in sorted(selection.expected_members.items()):
            if m_path in specialized_members or m_path not in actual_hashes:
                continue
            if spec.get("sha256") and actual_hashes[m_path] != spec["sha256"]:
                findings.append(
                    Finding(
                        layer="runtime_hashes",
                        code="SELECTION_MEMBER_HASH_MISMATCH",
                        target=m_path,
                        expected=spec["sha256"],
                        observed=actual_hashes[m_path],
                        message=f"Member '{m_path}' SHA-256 differs from independent selection.",
                    )
                )
            if spec.get("bytes") is not None and actual_sizes[m_path] != int(spec["bytes"]):
                findings.append(
                    Finding(
                        layer="runtime_hashes",
                        code="SELECTION_MEMBER_BYTES_MISMATCH",
                        target=m_path,
                        expected=int(spec["bytes"]),
                        observed=actual_sizes[m_path],
                        message=f"Member '{m_path}' byte count differs from independent selection.",
                    )
                )

        # Held package sweep across ALL paths and ALL .tgz archives in runtime ZIP
        held_by_name = {h["name"]: h for h in selection.held}
        held_by_sha = {h["tarballSha256"]: h for h in selection.held if h.get("tarballSha256")}
        for m_path in sorted(seen_members):
            for h in selection.held:
                prefix = h.get("forbiddenPrefix")
                if prefix and (m_path == prefix or m_path.startswith(prefix + "/")):
                    if not any(f.code == "HELD_PACKAGE_PRESENT" and f.target == m_path for f in findings):
                        findings.append(
                            Finding(
                                layer="held_exclusions",
                                code="HELD_PACKAGE_PRESENT",
                                target=m_path,
                                expected=f"excluded ({h['name']} on QA hold in Dev)",
                                observed=m_path,
                                message=f"Held package path '{m_path}' ({h['name']}) must stay in Dev.",
                            )
                        )

        # Inspect every .tgz archive in the runtime ZIP
        manifest_pkgs = {
            p.get("name"): p for p in manifest.get("workingPackages", []) if isinstance(p, dict) and p.get("name")
        }
        selected_by_member = {p["tarballMember"]: p for p in selection.packages}
        compat_by_member = {c["member"]: c for c in selection.compatibility}
        peer_by_member = {p["member"]: p for p in selection.locked_external_peers if p.get("member") and "/" in p["member"]}
        peer_by_basename = {PurePosixPath(p["member"]).name: p for p in selection.locked_external_peers if p.get("member")}
        ref_tgz_by_member = {
            rf["member"]: rf
            for ref in selection.references
            for rf in ref["files"]
            if rf.get("member") and str(rf["member"]).endswith(".tgz") and not rf["optionalExternal"]
        }

        all_tgz_members = sorted(m for m in seen_members if m.endswith(".tgz"))
        for tgz_member in all_tgz_members:
            raw_tgz = zf.read(tgz_member)
            tgz_sha = actual_hashes[tgz_member]
            try:
                pkg_json = read_tgz_package_json(raw_tgz)
            except Exception as exc:
                findings.append(
                    Finding(
                        layer="packages",
                        code="INVALID_NPM_TARBALL",
                        target=tgz_member,
                        expected="valid npm tarball containing package/package.json",
                        observed=str(exc),
                        message=f"Could not read package/package.json inside '{tgz_member}': {exc}",
                    )
                )
                continue

            obs_name = pkg_json.get("name")
            obs_ver = pkg_json.get("version")
            obs_identity = f"{obs_name}@{obs_ver}"

            if obs_name in held_by_name or tgz_sha in held_by_sha:
                held_info = held_by_name.get(obs_name) or held_by_sha.get(tgz_sha, {})
                findings.append(
                    Finding(
                        layer="held_exclusions",
                        code="HELD_PACKAGE_PRESENT",
                        target=obs_identity,
                        expected=f"excluded (QA hold in Dev; decision={held_info.get('decisionUrl', 'recorded')})",
                        observed={"member": tgz_member, "identity": obs_identity, "sha256": tgz_sha},
                        message=f"Held package '{obs_identity}' found at '{tgz_member}'.",
                    )
                )
                continue

            if tgz_member in selected_by_member or tgz_member in compat_by_member or tgz_member in ref_tgz_by_member:
                continue
            if tgz_member in peer_by_member:
                expected_peer = peer_by_member[tgz_member]
                if tgz_sha != expected_peer["sha256"]:
                    findings.append(
                        Finding(
                            layer="compatibility",
                            code="EXTERNAL_PEER_HASH_MISMATCH",
                            target=tgz_member,
                            expected=expected_peer["sha256"],
                            observed=tgz_sha,
                            message=f"Locked external peer '{tgz_member}' SHA-256 mismatch.",
                        )
                    )
                continue
            basename = PurePosixPath(tgz_member).name
            if PurePosixPath(tgz_member).parts[0] == "compatibility" and basename in peer_by_basename:
                expected_peer = peer_by_basename[basename]
                if tgz_sha != expected_peer["sha256"]:
                    findings.append(
                        Finding(
                            layer="compatibility",
                            code="EXTERNAL_PEER_HASH_MISMATCH",
                            target=tgz_member,
                            expected=expected_peer["sha256"],
                            observed=tgz_sha,
                            message=f"Locked external peer '{tgz_member}' SHA-256 mismatch.",
                        )
                    )
                continue

            findings.append(
                Finding(
                    layer="packages",
                    code="UNAPPROVED_NPM_ARCHIVE",
                    target=tgz_member,
                    expected="absent (not an approved working, compatibility, peer, or reference tarball)",
                    observed={"identity": obs_identity, "sha256": tgz_sha},
                    message=f"Unapproved npm archive '{tgz_member}' ({obs_identity}) in runtime ZIP.",
                )
            )

        # Verify each selected working package & its formal pin
        verified_pkg_identities: list[str] = []
        observed_pins: dict[str, str] = {}
        for pkg in selection.packages:
            expected_id = f"{pkg['name']}@{pkg['version']}"
            t_member = pkg["tarballMember"]
            if pkg.get("formalPin"):
                observed_pins[pkg["name"]] = str(pkg["formalPin"])
                if str(pkg["formalPin"]) != pkg["version"]:
                    findings.append(
                        Finding(
                            layer="packages",
                            code="FORMAL_PIN_MISMATCH",
                            target=pkg["name"],
                            expected=pkg["version"],
                            observed=pkg["formalPin"],
                            message=f"Formal pin for {pkg['name']} disagrees with selected version.",
                        )
                    )
            if t_member not in seen_members:
                findings.append(
                    Finding(
                        layer="packages",
                        code="MISSING_PACKAGE_TARBALL",
                        target=expected_id,
                        expected=t_member,
                        observed="missing",
                        message=f"Selected package tarball '{t_member}' for {expected_id} is missing.",
                    )
                )
                continue

            raw_tgz = zf.read(t_member)
            obs_sha = actual_hashes[t_member]
            if obs_sha != pkg["tarballSha256"]:
                findings.append(
                    Finding(
                        layer="packages",
                        code="PACKAGE_TARBALL_HASH_MISMATCH",
                        target=expected_id,
                        expected=pkg["tarballSha256"],
                        observed=obs_sha,
                        message=f"Tarball SHA-256 mismatch for {expected_id} at '{t_member}'.",
                    )
                )
            try:
                packed_manifest = read_tgz_package_json(raw_tgz)
                obs_id = f"{packed_manifest.get('name')}@{packed_manifest.get('version')}"
                if packed_manifest.get("name") != pkg["name"] or packed_manifest.get("version") != pkg["version"]:
                    findings.append(
                        Finding(
                            layer="packages",
                            code="PACKAGE_IDENTITY_MISMATCH",
                            target=t_member,
                            expected=expected_id,
                            observed=obs_id,
                            message=f"Packed package.json inside '{t_member}' identifies '{obs_id}', expected '{expected_id}'.",
                        )
                    )
                else:
                    verified_pkg_identities.append(obs_id)
            except Exception as exc:
                findings.append(
                    Finding(
                        layer="packages",
                        code="INVALID_NPM_TARBALL",
                        target=t_member,
                        expected=expected_id,
                        observed=str(exc),
                        message=f"Invalid tarball '{t_member}': {exc}",
                    )
                )

            # Cross-check candidate release-manifest.json workingPackages entry
            if manifest_pkgs:
                m_entry = manifest_pkgs.get(pkg["name"])
                if m_entry is None:
                    findings.append(
                        Finding(
                            layer="packages",
                            code="MANIFEST_MISSING_PACKAGE",
                            target=expected_id,
                            expected="present in release-manifest.json workingPackages",
                            observed="missing",
                            message=f"release-manifest.json workingPackages omits '{expected_id}'.",
                        )
                    )
                else:
                    if m_entry.get("version") != pkg["version"] or m_entry.get("npmArchive") != t_member:
                        findings.append(
                            Finding(
                                layer="packages",
                                code="MANIFEST_PACKAGE_METADATA_MISMATCH",
                                target=expected_id,
                                expected={"version": pkg["version"], "npmArchive": t_member},
                                observed={"version": m_entry.get("version"), "npmArchive": m_entry.get("npmArchive")},
                                message=f"release-manifest.json metadata mismatch for '{expected_id}'.",
                            )
                        )
                    if m_entry.get("sha256") and str(m_entry["sha256"]).lower() != pkg["tarballSha256"]:
                        findings.append(
                            Finding(
                                layer="packages",
                                code="MANIFEST_PACKAGE_HASH_MISMATCH",
                                target=expected_id,
                                expected=pkg["tarballSha256"],
                                observed=str(m_entry["sha256"]).lower(),
                                message=f"release-manifest.json tarball hash mismatch for '{expected_id}'.",
                            )
                        )

        if manifest.get("workingPackageCount") is not None and manifest["workingPackageCount"] != len(selection.packages):
            findings.append(
                Finding(
                    layer="packages",
                    code="MANIFEST_PACKAGE_COUNT_MISMATCH",
                    target="release-manifest.json:workingPackageCount",
                    expected=len(selection.packages),
                    observed=manifest.get("workingPackageCount"),
                    message="release-manifest.json workingPackageCount disagrees with independent selection.",
                )
            )
        if selection.expected_formal_pin_count is not None and len(observed_pins) != selection.expected_formal_pin_count:
            findings.append(
                Finding(
                    layer="packages",
                    code="FORMAL_PIN_COUNT_MISMATCH",
                    target="formalPins",
                    expected=selection.expected_formal_pin_count,
                    observed=len(observed_pins),
                    message="Formal maturity pin count disagrees with selection.",
                )
            )

        # Verify dedicated runnable Demo Atlases
        seen_demo_members: dict[str, str] = {}
        ref_prefixes = [r["zipPrefix"].rstrip("/") + "/" for r in selection.references if r.get("zipPrefix")]
        for pkg in selection.packages:
            pkg_id = f"{pkg['name']}@{pkg['version']}"
            demo = pkg["demo"]
            d_member = demo["member"]
            pkg_parent = PurePosixPath(pkg["tarballMember"]).parent
            demo_parent = PurePosixPath(d_member).parent

            if d_member in seen_demo_members:
                findings.append(
                    Finding(
                        layer="demos",
                        code="DUPLICATE_DEDICATED_DEMO",
                        target=d_member,
                        expected=f"distinct demo per package ({pkg_id})",
                        observed=f"shared with {seen_demo_members[d_member]}",
                        message=f"Demo Atlas '{d_member}' is shared across multiple packages.",
                    )
                )
            seen_demo_members[d_member] = pkg_id

            if demo_parent != pkg_parent or not d_member.endswith(".html") or any(d_member.startswith(rp) for rp in ref_prefixes):
                findings.append(
                    Finding(
                        layer="demos",
                        code="DEMO_LOCATION_MISMATCH",
                        target=pkg_id,
                        expected=f"package-local HTML directly under {pkg_parent.as_posix()}/ (outside design references)",
                        observed=d_member,
                        message=f"Dedicated demo '{d_member}' for {pkg_id} must sit beside its package tarball, not in a shared or reference folder.",
                    )
                )

            if d_member not in seen_members:
                findings.append(
                    Finding(
                        layer="demos",
                        code="MISSING_DEDICATED_DEMO",
                        target=pkg_id,
                        expected={"member": d_member, "sha256": demo["sha256"]},
                        observed="missing",
                        message=f"Missing dedicated offline demo '{d_member}' for {pkg_id}.",
                    )
                )
                continue

            if actual_hashes[d_member] != demo["sha256"]:
                findings.append(
                    Finding(
                        layer="demos",
                        code="DEMO_HASH_MISMATCH",
                        target=d_member,
                        expected=demo["sha256"],
                        observed=actual_hashes[d_member],
                        message=f"Dedicated demo '{d_member}' ({pkg_id}) SHA-256 differs from selection.",
                    )
                )

            html_text = zf.read(d_member).decode("utf-8", errors="replace")
            inspector = _HTMLInspector()
            inspector.feed(html_text)
            if not inspector.saw_html_root or len(html_text.strip()) < 32:
                findings.append(
                    Finding(
                        layer="demos",
                        code="INVALID_DEMO_HTML",
                        target=d_member,
                        expected="runnable HTML document",
                        observed=f"{len(html_text)} chars, html_root={inspector.saw_html_root}",
                        message=f"Dedicated demo '{d_member}' is not a valid HTML document.",
                    )
                )
            if inspector.external_runtime_urls:
                findings.append(
                    Finding(
                        layer="demos",
                        code="DEMO_EXTERNAL_NETWORK_DEPENDENCY",
                        target=d_member,
                        expected="zero external script/stylesheet URLs",
                        observed=inspector.external_runtime_urls,
                        message=f"Offline demo '{d_member}' loads external network resources.",
                    )
                )

            if manifest_pkgs and pkg["name"] in manifest_pkgs:
                m_atlas = manifest_pkgs[pkg["name"]].get("dedicatedDemoAtlas")
                if not isinstance(m_atlas, dict) or m_atlas.get("member") != d_member or str(m_atlas.get("sha256", "")).lower() != demo["sha256"]:
                    findings.append(
                        Finding(
                            layer="demos",
                            code="MANIFEST_DEMO_METADATA_MISMATCH",
                            target=pkg_id,
                            expected={"member": d_member, "sha256": demo["sha256"]},
                            observed=m_atlas,
                            message=f"release-manifest.json dedicatedDemoAtlas mismatch for {pkg_id}.",
                        )
                    )

        # Verify START-HERE.html offline relative links
        if "START-HERE.html" in seen_members:
            start_inspector = _HTMLInspector()
            start_inspector.feed(zf.read("START-HERE.html").decode("utf-8", errors="replace"))
            local_targets: set[str] = set()
            for href in start_inspector.anchor_hrefs:
                clean = href.split("#", 1)[0].split("?", 1)[0].strip()
                if not clean or clean.startswith(("http://", "https://", "mailto:", "javascript:", "data:")):
                    continue
                norm_target = PurePosixPath(clean.removeprefix("./")).as_posix()
                local_targets.add(norm_target)
                if norm_target not in seen_members:
                    findings.append(
                        Finding(
                            layer="demos",
                            code="BROKEN_START_HERE_LINK",
                            target="START-HERE.html",
                            expected=f"existing archive member '{norm_target}'",
                            observed="missing target",
                            message=f"START-HERE.html links to missing relative path '{norm_target}'.",
                        )
                    )

        # Verify Compatibility Exceptions (e.g. @gui3/containers@0.1.0-alpha.3)
        for comp in selection.compatibility:
            c_id = f"{comp['name']}@{comp['version']}"
            c_member = comp["member"]
            if c_member not in seen_members:
                findings.append(
                    Finding(
                        layer="compatibility",
                        code="MISSING_COMPATIBILITY_ARCHIVE",
                        target=c_id,
                        expected=c_member,
                        observed="missing",
                        message=f"Required compatibility archive '{c_member}' ({c_id}) is missing.",
                    )
                )
                continue
            if actual_hashes[c_member] != comp["sha256"]:
                findings.append(
                    Finding(
                        layer="compatibility",
                        code="COMPATIBILITY_ARCHIVE_MISMATCH",
                        target=c_member,
                        expected=comp["sha256"],
                        observed=actual_hashes[c_member],
                        message=f"Compatibility archive '{c_member}' SHA-256 mismatch.",
                    )
                )
            try:
                c_pkg = read_tgz_package_json(zf.read(c_member))
                obs_cid = f"{c_pkg.get('name')}@{c_pkg.get('version')}"
                if c_pkg.get("name") != comp["name"] or c_pkg.get("version") != comp["version"]:
                    findings.append(
                        Finding(
                            layer="compatibility",
                            code="COMPATIBILITY_IDENTITY_MISMATCH",
                            target=c_member,
                            expected=c_id,
                            observed=obs_cid,
                            message=f"Compatibility archive '{c_member}' identifies '{obs_cid}', expected '{c_id}'.",
                        )
                    )
            except Exception as exc:
                findings.append(
                    Finding(
                        layer="compatibility",
                        code="COMPATIBILITY_ARCHIVE_MISMATCH",
                        target=c_member,
                        expected=c_id,
                        observed=str(exc),
                        message=f"Invalid compatibility archive '{c_member}': {exc}",
                    )
                )

        # Verify Design Reference Exceptions (local required vs external optional)
        external_optional_refs: list[str] = []
        local_verified_refs: list[str] = []
        for ref in selection.references:
            for rf in ref["files"]:
                rf_member = rf.get("member")
                if rf["optionalExternal"]:
                    ext_label = rf_member or rf.get("filename") or rf.get("driveId") or ref["id"]
                    external_optional_refs.append(str(ext_label))
                    if rf_member and rf_member in seen_members:
                        findings.append(
                            Finding(
                                layer="references",
                                code="UNEXPECTED_EXTERNAL_REFERENCE_IN_ZIP",
                                target=rf_member,
                                expected="external optional download (excluded from runtime ZIP)",
                                observed="present in runtime ZIP",
                                message=f"External-only reference '{rf_member}' was unexpectedly bundled inside runtime ZIP.",
                            )
                        )
                elif rf_member:
                    if rf_member not in seen_members:
                        findings.append(
                            Finding(
                                layer="references",
                                code="REFERENCE_ASSET_MISMATCH",
                                target=rf_member,
                                expected={"present": True, "sha256": rf.get("sha256")},
                                observed="missing",
                                message=f"Required local design reference '{rf_member}' is missing from runtime ZIP.",
                            )
                        )
                    elif rf.get("sha256") and actual_hashes[rf_member] != rf["sha256"]:
                        findings.append(
                            Finding(
                                layer="references",
                                code="REFERENCE_ASSET_MISMATCH",
                                target=rf_member,
                                expected=rf["sha256"],
                                observed=actual_hashes[rf_member],
                                message=f"Design reference '{rf_member}' SHA-256 differs from selection.",
                            )
                        )
                    else:
                        local_verified_refs.append(rf_member)

    def layer_status(layer_name: str) -> str:
        return "failed" if any(f.layer == layer_name and f.severity == "error" for f in findings) else "passed"

    return {
        "runtime_membership": {
            "status": layer_status("runtime_membership"),
            "totalMembers": len(seen_members),
            "expectedMembers": len(selection.expected_members),
            "manifestListedMembers": len(manifest_listed_members),
        },
        "runtime_hashes": {
            "status": layer_status("runtime_hashes"),
            "verifiedMemberHashes": len(actual_hashes),
        },
        "packages": {
            "status": layer_status("packages"),
            "selectedPackageCount": len(selection.packages),
            "verifiedIdentities": verified_pkg_identities,
            "formalPins": observed_pins,
        },
        "demos": {
            "status": layer_status("demos"),
            "distinctDedicatedDemos": len(seen_demo_members),
        },
        "compatibility": {
            "status": layer_status("compatibility"),
            "compatibilityArchives": [c["member"] for c in selection.compatibility],
            "lockedExternalPeerCount": len(selection.locked_external_peers),
        },
        "references": {
            "status": layer_status("references"),
            "localReferenceAssets": local_verified_refs,
            "optionalExternalAssets": external_optional_refs,
        },
        "held_exclusions": {
            "status": layer_status("held_exclusions"),
            "heldIdentitiesChecked": [f"{h['name']}@{h.get('version', '*')}" for h in selection.held],
        },
    }


def _git_clean(cwd: Path, *args: str) -> bytes:
    env = {
        **os.environ,
        "GIT_TERMINAL_PROMPT": "0",
        "GIT_CONFIG_NOSYSTEM": "1",
        "LC_ALL": "C",
    }
    return subprocess.check_output(["git", "-C", str(cwd), *args], env=env, stderr=subprocess.STDOUT)


def compute_zip_git_tree_and_blobs(zip_path: Path, scratch_dir: Path) -> tuple[str, dict[str, tuple[str, str]], list[str]]:
    """Compute Git object IDs from the archive and write inert files for inspection."""
    extract_dir = scratch_dir / "repo-zip-extract"
    extract_dir.mkdir(parents=True, exist_ok=True)
    unsafe_or_forbidden: list[str] = []
    blobs: dict[str, tuple[str, str]] = {}

    # Compute the tracked tree directly from ZIP modes and blob bytes. This also
    # works on Windows filesystems that cannot materialize executable modes or links.
    directories = {(): {}}
    with zipfile.ZipFile(zip_path, "r") as archive:
        for info in archive.infolist():
            if info.is_dir():
                continue
            name = info.filename
            parts = PurePosixPath(name).parts
            if (not is_safe_archive_member(name) or "/".join(parts) != name
                    or any(part.casefold() in {".git", "node_modules"} for part in parts)):
                unsafe_or_forbidden.append(name)
                continue
            for index in range(1, len(parts)):
                ancestor = parts[:index]
                if ancestor in directories:
                    continue
                parent = directories[ancestor[:-1]]
                if ancestor[-1] in parent:
                    raise ValueError(f"File also used as a directory in ZIP: {'/'.join(ancestor)}")
                directories[ancestor] = {}
                parent[ancestor[-1]] = ("40000", None)
            parent = directories[parts[:-1]]
            if parts[-1] in parent:
                raise ValueError(f"Duplicate file or conflicting directory in ZIP: {name}")
            data = archive.read(info)
            mode = info.external_attr >> 16
            if mode & 0o170000 == 0o120000:
                git_mode = "120000"
            else:
                git_mode = "100755" if mode & 0o111 else "100644"
            blob_oid = hashlib.sha1(f"blob {len(data)}\0".encode("ascii") + data).hexdigest()
            parent[parts[-1]] = (git_mode, blob_oid)
            blobs[name] = (git_mode, blob_oid)
            # An input link is data. Never traverse it while inspecting a candidate.
            target = extract_dir.joinpath(*parts)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)

    trees = {}
    for path in sorted(directories, key=len, reverse=True):
        contents = bytearray()
        entries = directories[path].items()
        for key, (mode, oid) in sorted(entries, key=lambda row: row[0].encode() + (b"/" if row[1][0] == "40000" else b"")):
            oid = trees[path + (key,)] if mode == "40000" else oid
            contents.extend(mode.encode() + b" " + key.encode() + b"\0" + bytes.fromhex(oid))
        trees[path] = hashlib.sha1(f"tree {len(contents)}\0".encode("ascii") + contents).hexdigest()
    tree_oid = trees[()]
    return tree_oid, blobs, unsafe_or_forbidden


def verify_git_and_repo_zip(
    *,
    repo_zip: Path | None,
    bundle_path: Path | None,
    selection: NormalizedSelection,
    tag_override: str | None,
    scratch_dir: Path,
    run_root_checks: bool,
    findings: list[Finding],
) -> dict[str, Any]:
    details: dict[str, Any] = {}
    if tag_override and selection.repository_tag and tag_override != selection.repository_tag:
        findings.append(Finding(layer="git_parity", code="UNAPPROVED_TAG_OVERRIDE", target=tag_override,
                                expected=selection.repository_tag, observed=tag_override,
                                message="The requested tag differs from the release selection."))
    tag = selection.repository_tag or tag_override
    if not tag or not str(tag).startswith("release/"):
        findings.append(
            Finding(
                layer="git_parity",
                code="INVALID_RELEASE_TAG",
                target=str(tag),
                expected="tag in release/ namespace (e.g. release/repo-2026-11-30-r4)",
                observed=tag,
                message="Selection or --tag must specify a valid tag under release/.",
            )
        )
        return {"status": "failed"}

    details["tag"] = tag
    zip_blobs: dict[str, tuple[str, str]] | None = None
    zip_tree_oid: str | None = None

    # 1. Inspect Repository Source ZIP root layout, catalog parity, and tree OID
    if repo_zip is not None and repo_zip.is_file():
        try:
            with zipfile.ZipFile(repo_zip, "r") as zf:
                zip_comment = zf.comment.decode("utf-8", errors="replace").strip() if zf.comment else None
            zip_tree_oid, zip_blobs, forbidden_paths = compute_zip_git_tree_and_blobs(repo_zip, scratch_dir)
            details["repoZipTrackedFiles"] = len(zip_blobs)
            details["repoZipTree"] = zip_tree_oid
            if zip_comment:
                details["repoZipComment"] = zip_comment

            if forbidden_paths:
                findings.append(
                    Finding(
                        layer="git_parity",
                        code="REPO_ZIP_FORBIDDEN_PATHS",
                        target=repo_zip.name,
                        expected="no .git/, node_modules/, or unsafe paths",
                        observed=forbidden_paths[:10],
                        message="Repository ZIP contains forbidden .git, node_modules, or unsafe paths.",
                    )
                )

            required_root_paths = ("README.md", "config/package-catalog.json")
            missing_roots = [p for p in required_root_paths if p not in zip_blobs]
            if missing_roots:
                findings.append(
                    Finding(
                        layer="git_parity",
                        code="REPO_ZIP_LAYOUT_MISMATCH",
                        target=repo_zip.name,
                        expected=f"repository-root layout containing {list(required_root_paths)}",
                        observed={"missingRootFiles": missing_roots, "sampleEntries": sorted(zip_blobs)[:5]},
                        message="Repository source ZIP does not open directly on the tracked repository root layout.",
                    )
                )

            if selection.expected_tree and zip_tree_oid != selection.expected_tree:
                findings.append(
                    Finding(
                        layer="git_parity",
                        code="REPO_ZIP_EXPECTED_TREE_MISMATCH",
                        target=repo_zip.name,
                        expected=selection.expected_tree,
                        observed=zip_tree_oid,
                        message="Repository source ZIP Git tree OID differs from selection expectedTree.",
                    )
                )

            # Check held exclusions and config/package-catalog.json parity inside extracted repo ZIP
            extract_dir = scratch_dir / "repo-zip-extract"
            for h in selection.held:
                h_dir = extract_dir / h["forbiddenPrefix"]
                if h_dir.exists():
                    findings.append(
                        Finding(
                            layer="held_exclusions",
                            code="HELD_PACKAGE_IN_SOURCE_REPO",
                            target=h["forbiddenPrefix"],
                            expected=f"absent ({h['name']} held in Dev)",
                            observed="present in repository source ZIP",
                            message=f"Held package directory '{h['forbiddenPrefix']}' present in repository source ZIP.",
                        )
                    )

            catalog_file = extract_dir / "config" / "package-catalog.json"
            if catalog_file.is_file():
                catalog = json.loads(catalog_file.read_text(encoding="utf-8"))
                cat_pkgs = {p["name"]: p for p in catalog.get("packages", []) if isinstance(p, dict) and p.get("name")}
                sel_pkgs = {p["name"]: p for p in selection.packages}
                if set(cat_pkgs) != set(sel_pkgs):
                    findings.append(
                        Finding(
                            layer="git_parity",
                            code="REPO_CATALOG_PARITY_MISMATCH",
                            target="config/package-catalog.json",
                            expected=sorted(sel_pkgs),
                            observed=sorted(cat_pkgs),
                            message="Repository config/package-catalog.json package set differs from independent selection.",
                        )
                    )
                for name, s_pkg in sel_pkgs.items():
                    c_pkg = cat_pkgs.get(name)
                    if not c_pkg:
                        continue
                    if (
                        c_pkg.get("version") != s_pkg["version"]
                        or ("packageSha256" in c_pkg and str(c_pkg["packageSha256"]).lower() != s_pkg["tarballSha256"])
                        or c_pkg.get("approvedPin") != s_pkg["formalPin"]
                        or c_pkg.get("directory") != s_pkg["repoDirectory"]
                    ):
                        findings.append(
                            Finding(
                                layer="git_parity",
                                code="REPO_CATALOG_PARITY_MISMATCH",
                                target=name,
                                expected={
                                    "version": s_pkg["version"],
                                    "packageSha256": s_pkg["tarballSha256"],
                                    "approvedPin": s_pkg["formalPin"],
                                    "directory": s_pkg["repoDirectory"],
                                },
                                observed={
                                    "version": c_pkg.get("version"),
                                    "packageSha256": c_pkg.get("packageSha256"),
                                    "approvedPin": c_pkg.get("approvedPin"),
                                    "directory": c_pkg.get("directory"),
                                },
                                message=f"Repository catalog entry for {name} disagrees with independent selection.",
                            )
                        )

            if run_root_checks and zip_tree_oid == selection.expected_tree and shutil.which("node") and (extract_dir / "tools/repository/package-workflow.mjs").is_file():
                proc = subprocess.run(
                    ["node", "tools/repository/package-workflow.mjs", "check"],
                    cwd=extract_dir,
                    capture_output=True,
                    text=True,
                )
                details["repoZipRootCheckExitCode"] = proc.returncode
                if proc.returncode != 0:
                    findings.append(
                        Finding(
                            layer="git_parity",
                            code="REPO_ROOT_CHECK_FAILED",
                            target="repo_zip:npm_run_check",
                            expected="exit 0",
                            observed=(proc.stderr or proc.stdout).strip(),
                            message="Repository root contract check failed in freshly extracted source ZIP.",
                        )
                    )
        except Exception as exc:
            findings.append(
                Finding(
                    layer="git_parity",
                    code="INVALID_REPO_ZIP",
                    target=repo_zip.name,
                    expected="valid repository source ZIP",
                    observed=str(exc),
                    message=f"Repository source ZIP inspection failed: {exc}",
                )
            )

    # 2. Verify offline Git bundle, main & peeled tag, and exact ZIP-to-Git-tree parity
    if bundle_path is None or not bundle_path.is_file():
        details["bundleStatus"] = "blocked"
        has_err = any(f.layer == "git_parity" and f.severity == "error" for f in findings)
        details["status"] = "failed" if has_err else "blocked"
        return details

    bare_verify = scratch_dir / "bundle-verify.git"
    bare_verify.mkdir(parents=True, exist_ok=True)
    try:
        _git_clean(bare_verify, "init", "--quiet", "--bare", "--initial-branch=main")
        bundle_abs = str(bundle_path.resolve())
        _git_clean(bare_verify, "bundle", "verify", bundle_abs)
        heads_raw = _git_clean(bare_verify, "bundle", "list-heads", bundle_abs).decode("utf-8").splitlines()
        advertised = {line.split(" ", 1)[1]: line.split(" ", 1)[0] for line in heads_raw if " " in line}
        details["advertisedRefs"] = sorted(advertised)
    except subprocess.CalledProcessError as exc:
        findings.append(
            Finding(
                layer="git_parity",
                code="BUNDLE_VERIFY_FAILED",
                target=bundle_path.name,
                expected="self-contained valid Git bundle",
                observed=exc.output.decode("utf-8", errors="replace").strip(),
                message=f"git bundle verify failed on '{bundle_path.name}'.",
            )
        )
        details["status"] = "failed"
        return details

    tag_ref = f"refs/tags/{tag}"
    required_refs = selection.raw.get("gitDelivery", {}).get("requiredAdvertisedRefs", ("HEAD", "refs/heads/main", tag_ref))
    for req_ref in required_refs:
        if req_ref not in advertised:
            findings.append(
                Finding(
                    layer="git_parity",
                    code="BUNDLE_MISSING_REF",
                    target=req_ref,
                    expected="advertised in Git bundle",
                    observed=sorted(advertised),
                    message=f"Git bundle does not advertise required ref '{req_ref}'.",
                )
            )

    clone_dir = scratch_dir / "bundle-clone"
    try:
        _git_clean(scratch_dir, "clone", "--quiet", "--no-hardlinks", bundle_abs, str(clone_dir.resolve()))
        branch_name = _git_clean(clone_dir, "branch", "--show-current").decode("utf-8").strip()
        head_commit = _git_clean(clone_dir, "rev-parse", "HEAD").decode("utf-8").strip()
        main_commit = _git_clean(clone_dir, "rev-parse", "refs/heads/main^{commit}").decode("utf-8").strip()
        peeled_tag_commit = _git_clean(clone_dir, "rev-parse", "--verify", f"{tag_ref}^{{commit}}").decode("utf-8").strip()
        bundle_tree = _git_clean(clone_dir, "rev-parse", f"{peeled_tag_commit}^{{tree}}").decode("utf-8").strip()
        dirty = _git_clean(clone_dir, "status", "--porcelain").decode("utf-8").strip()

        details.update(
            {
                "cloneDefaultBranch": branch_name,
                "mainCommit": main_commit,
                "peeledTagCommit": peeled_tag_commit,
                "bundleTree": bundle_tree,
            }
        )

        if branch_name != "main" or head_commit != main_commit or main_commit != peeled_tag_commit:
            findings.append(
                Finding(
                    layer="git_parity",
                    code="BUNDLE_TAG_MISMATCH",
                    target=tag_ref,
                    expected="default branch 'main', HEAD == refs/heads/main == peeled tag commit",
                    observed={"branch": branch_name, "HEAD": head_commit, "main": main_commit, "peeledTag": peeled_tag_commit},
                    message=f"Bundle clone ref mismatch between main ({main_commit}) and peeled {tag_ref} ({peeled_tag_commit}).",
                )
            )
        if dirty:
            findings.append(
                Finding(
                    layer="git_parity",
                    code="BUNDLE_DIRTY_CLONE",
                    target=bundle_path.name,
                    expected="clean working tree on fresh clone",
                    observed=dirty,
                    message="Fresh offline bundle clone produced unexpected working tree modifications.",
                )
            )
        if selection.expected_commit and peeled_tag_commit != selection.expected_commit:
            findings.append(
                Finding(
                    layer="git_parity",
                    code="BUNDLE_EXPECTED_COMMIT_MISMATCH",
                    target=tag_ref,
                    expected=selection.expected_commit,
                    observed=peeled_tag_commit,
                    message=f"Peeled tag {tag_ref} commit differs from selection expectedCommit.",
                )
            )
        if selection.expected_tree and bundle_tree != selection.expected_tree:
            findings.append(
                Finding(
                    layer="git_parity",
                    code="BUNDLE_EXPECTED_TREE_MISMATCH",
                    target=tag_ref,
                    expected=selection.expected_tree,
                    observed=bundle_tree,
                    message=f"Tagged Git tree differs from selection expectedTree.",
                )
            )
        if selection.previous_repository_tag:
            prev_ref = f"refs/tags/{selection.previous_repository_tag}"
            if prev_ref not in advertised:
                findings.append(
                    Finding(
                        layer="git_parity",
                        code="BUNDLE_MISSING_BASELINE_TAG",
                        target=prev_ref,
                        expected="advertised ancestor tag in bundle",
                        observed=sorted(advertised),
                        message=f"Bundle omits previous release lineage tag '{prev_ref}'.",
                    )
                )
            else:
                anc = subprocess.run(
                    ["git", "-C", str(clone_dir), "merge-base", "--is-ancestor", prev_ref, peeled_tag_commit],
                    capture_output=True,
                )
                if anc.returncode != 0:
                    findings.append(
                        Finding(
                            layer="git_parity",
                            code="BUNDLE_LINEAGE_MISMATCH",
                            target=prev_ref,
                            expected=f"ancestor of {tag_ref}",
                            observed="non-ancestor / unrelated history",
                            message=f"Tag {tag_ref} does not descend from {prev_ref}.",
                        )
                    )

        if run_root_checks and bundle_tree == selection.expected_tree and shutil.which("node") and (clone_dir / "tools/repository/package-workflow.mjs").is_file():
            proc = subprocess.run(
                ["node", "tools/repository/package-workflow.mjs", "check"],
                cwd=clone_dir,
                capture_output=True,
                text=True,
            )
            details["bundleCloneRootCheckExitCode"] = proc.returncode
            if proc.returncode != 0:
                findings.append(
                    Finding(
                        layer="git_parity",
                        code="BUNDLE_ROOT_CHECK_FAILED",
                        target="bundle_clone:npm_run_check",
                        expected="exit 0",
                        observed=(proc.stderr or proc.stdout).strip(),
                        message="Repository root contract check failed in fresh bundle clone.",
                    )
                )

        # Compare Repository ZIP against the tagged Git commit in the offline clone!
        # Reuses tools/repository/export-release.py's verify_zip and reports exact per-path blob/mode diffs.
        if repo_zip is not None and repo_zip.is_file() and zip_blobs is not None:
            git_tracked: dict[str, tuple[str, str]] = {}
            for rec in _git_clean(clone_dir, "ls-tree", "-rz", peeled_tag_commit).split(b"\0"):
                if not rec:
                    continue
                fields, raw_path = rec.split(b"\t", 1)
                mode_b, kind_b, oid_b = fields.split()
                path_str = os.fsdecode(raw_path)
                if kind_b != b"blob":
                    findings.append(
                        Finding(
                            layer="git_parity",
                            code="UNSUPPORTED_GIT_TREE_ENTRY",
                            target=path_str,
                            expected="materialized Git blob",
                            observed=kind_b.decode(),
                            message=f"Git tree contains non-blob entry at '{path_str}'.",
                        )
                    )
                    continue
                git_tracked[path_str] = (mode_b.decode(), oid_b.decode())

            helper_error: str | None = None
            if _EXPORT_HELPER is not None and hasattr(_EXPORT_HELPER, "verify_zip"):
                try:
                    _EXPORT_HELPER.verify_zip(clone_dir, peeled_tag_commit, repo_zip.resolve())
                except Exception as exc:
                    helper_error = str(exc)

            missing_in_zip = sorted(set(git_tracked) - set(zip_blobs))
            extra_in_zip = sorted(set(zip_blobs) - set(git_tracked))
            changed_paths: list[tuple[str, str, str]] = []
            mode_mismatches: list[tuple[str, str, str]] = []
            for p_name in sorted(set(git_tracked) & set(zip_blobs)):
                g_mode, g_oid = git_tracked[p_name]
                z_mode, z_oid = zip_blobs[p_name]
                if g_oid != z_oid:
                    changed_paths.append((p_name, g_oid, z_oid))
                elif g_mode != z_mode:
                    mode_mismatches.append((p_name, g_mode, z_mode))

            for p_name in missing_in_zip:
                findings.append(
                    Finding(
                        layer="git_parity",
                        code="REPO_ZIP_GIT_TREE_MISMATCH",
                        target=p_name,
                        expected={"gitTree": bundle_tree, "gitBlob": git_tracked[p_name][1]},
                        observed="missing from repository source ZIP",
                        message=f"Tracked path '{p_name}' in {tag_ref} is missing from repository source ZIP.",
                    )
                )
            for p_name in extra_in_zip:
                findings.append(
                    Finding(
                        layer="git_parity",
                        code="REPO_ZIP_GIT_TREE_MISMATCH",
                        target=p_name,
                        expected="absent (not in tagged Git tree " + bundle_tree + ")",
                        observed={"zipTree": zip_tree_oid, "zipBlob": zip_blobs[p_name][1]},
                        message=f"Repository source ZIP contains untracked path '{p_name}' absent from {tag_ref}.",
                    )
                )
            for p_name, g_oid, z_oid in changed_paths:
                findings.append(
                    Finding(
                        layer="git_parity",
                        code="REPO_ZIP_GIT_TREE_MISMATCH",
                        target=p_name,
                        expected={"gitTree": bundle_tree, "gitBlob": g_oid},
                        observed={"zipTree": zip_tree_oid, "zipBlob": z_oid},
                        message=f"Repository source ZIP bytes differ from {tag_ref} at '{p_name}'.",
                    )
                )
            for p_name, g_mode, z_mode in mode_mismatches:
                findings.append(
                    Finding(
                        layer="git_parity",
                        code="REPO_ZIP_MODE_MISMATCH",
                        target=p_name,
                        expected=g_mode,
                        observed=z_mode,
                        message=f"Executable/symlink mode differs between {tag_ref} and source ZIP at '{p_name}'.",
                    )
                )
            if helper_error and not (missing_in_zip or extra_in_zip or changed_paths):
                findings.append(
                    Finding(
                        layer="git_parity",
                        code="REPO_ZIP_GIT_TREE_MISMATCH",
                        target=repo_zip.name,
                        expected=bundle_tree,
                        observed=helper_error,
                        message=f"export-release.py verify_zip reported mismatch: {helper_error}",
                    )
                )
            details["zipMatchesBundleTag"] = not (missing_in_zip or extra_in_zip or changed_paths or mode_mismatches or helper_error)
    except subprocess.CalledProcessError as exc:
        findings.append(
            Finding(
                layer="git_parity",
                code="BUNDLE_CLONE_FAILED",
                target=bundle_path.name,
                expected=f"clean clone resolving {tag_ref}",
                observed=exc.output.decode("utf-8", errors="replace").strip(),
                message=f"Offline clone/ref verification failed on '{bundle_path.name}'.",
            )
        )

    has_err = any(f.layer == "git_parity" and f.severity == "error" for f in findings)
    details["status"] = "failed" if has_err else ("passed" if repo_zip and repo_zip.is_file() else "blocked")
    return details


def verify_drive_snapshot(
    *,
    drive_inventory_path: Path | None,
    selection: NormalizedSelection,
    receipt_details: dict[str, Any],
    checksums_path: Path | None,
    max_age_hours: float | None,
    findings: list[Finding],
) -> dict[str, Any]:
    live_note = {
        "status": "unverified",
        "mode": "offline_no_credentials",
        "detail": "Offline verifier performs zero live Google Drive API requests; Drive checks use the supplied dated snapshot.",
    }
    if drive_inventory_path is None:
        findings.append(
            Finding(
                layer="drive_snapshot",
                severity="unverified",
                code="DRIVE_INVENTORY_UNVERIFIED",
                target="--drive-inventory",
                expected="dated read-only Drive inventory snapshot JSON",
                observed="absent",
                message="Drive inventory snapshot was not supplied; Drive parents and releases folder remain unverified.",
            )
        )
        return {"status": "unverified", "reason": "absent", "liveDriveObservation": live_note}

    if not drive_inventory_path.is_file():
        findings.append(
            Finding(
                layer="inputs",
                code="MISSING_REQUIRED_INPUT",
                target=str(drive_inventory_path),
                expected="existing Drive inventory JSON file",
                observed="missing",
                message=f"Drive inventory file '{drive_inventory_path}' does not exist.",
            )
        )
        return {"status": "unverified", "reason": "missing_file", "liveDriveObservation": live_note}

    try:
        raw = json.loads(drive_inventory_path.read_text(encoding="utf-8"))
        if not isinstance(raw, dict):
            raise ValueError("Drive inventory must be an object")
        for key in ("items", "files", "entries", "observations", "externallyIndexedReferenceFiles"):
            if key in raw and not isinstance(raw[key], list):
                raise ValueError(f"Drive inventory field {key} must be an array")
        captured_at_str, items = normalize_drive_inventory(raw)
    except (OSError, ValueError, TypeError) as error:
        findings.append(Finding(
            layer="inputs", code="INVALID_DRIVE_INVENTORY", target=str(drive_inventory_path),
            expected="dated Drive inventory with identifiable entries", observed=str(error),
            message="The supplied Drive snapshot could not be read.",
        ))
        return {"status": "unverified", "reason": "invalid_file", "liveDriveObservation": live_note}
    captured_dt = parse_rfc3339(captured_at_str)

    stale_reasons: list[str] = []
    if captured_dt is None:
        stale_reasons.append(f"missing or invalid RFC3339 capturedAt ({captured_at_str!r})")
    else:
        if selection.min_snapshot_timestamp:
            min_dt = parse_rfc3339(selection.min_snapshot_timestamp)
            if min_dt and captured_dt < min_dt:
                stale_reasons.append(
                    f"capturedAt {captured_at_str} predates selection minSnapshotTimestamp {selection.min_snapshot_timestamp}"
                )
        if max_age_hours is not None:
            age_hours = (datetime.now(timezone.utc) - captured_dt).total_seconds() / 3600.0
            if age_hours > max_age_hours:
                stale_reasons.append(f"snapshot age {age_hours:.2f}h exceeds --max-snapshot-age-hours {max_age_hours}")

    # Check if any release artifact inside the snapshot has a modifiedTime newer than capturedAt
    releases_folder_id = selection.releases_folder_id
    if captured_dt is not None and releases_folder_id:
        for it in items:
            if it.get("modifiedTime"):
                mod_dt = parse_rfc3339(it["modifiedTime"])
                if mod_dt is None:
                    stale_reasons.append(f"invalid modification time for {it['id']}: {it['modifiedTime']}")
                elif captured_dt < mod_dt:
                    stale_reasons.append(
                        f"capturedAt {captured_at_str} is older than '{it['title']}' modifiedTime {it['modifiedTime']}"
                    )

    if stale_reasons:
        findings.append(
            Finding(
                layer="drive_snapshot",
                severity="unverified",
                code="DRIVE_INVENTORY_UNVERIFIED",
                target=str(drive_inventory_path.name),
                expected="fresh dated RFC3339 snapshot >= release artifact timestamps",
                observed="; ".join(stale_reasons),
                message="Drive inventory snapshot is stale or undated: " + "; ".join(stale_reasons),
            )
        )

    by_id: dict[str, list[dict[str, Any]]] = {}
    by_parent: dict[str | None, list[dict[str, Any]]] = {}
    for it in items:
        if it.get("id"):
            by_id.setdefault(it["id"], []).append(it)
        by_parent.setdefault(it.get("parentId"), []).append(it)

    # 1. Verify releases folder parent & exact 4 release files
    if releases_folder_id:
        if releases_folder_id not in by_id:
            findings.append(Finding(
                layer="drive_snapshot", code="DRIVE_RELEASES_FOLDER_MISSING", target=releases_folder_id,
                expected=selection.releases_parent_id, observed="missing",
                message="The registered releases folder is absent from the Drive snapshot.",
            ))
        elif selection.releases_parent_id:
            release_rows = by_id[releases_folder_id]
            obs_rel_parents = {entry.get("parentId") for entry in release_rows}
            if len(release_rows) != 1 or not release_rows[0]["isFolder"] or obs_rel_parents != {selection.releases_parent_id}:
                findings.append(
                    Finding(
                        layer="drive_snapshot",
                        code="DRIVE_RELEASES_PARENT_MISMATCH",
                        target=releases_folder_id,
                        expected=selection.releases_parent_id,
                        observed=[{"parent": row["parentId"], "isFolder": row["isFolder"]} for row in release_rows],
                        message=f"Drive releases folder '{releases_folder_id}' has unexpected parent.",
                    )
                )

        actual_release_children = by_parent.get(releases_folder_id, [])
        # Build expected 4 release files from selection or external receipt + checksums filename
        expected_rel_specs = list(selection.expected_drive_release_files)
        if not expected_rel_specs and receipt_details.get("entries"):
            for r_key, r_info in receipt_details["entries"].items():
                expected_rel_specs.append(
                    {
                        "role": r_key,
                        "filename": r_info["receiptFilename"],
                        "driveId": None,
                        "bytes": r_info.get("bytes"),
                        "sha256": r_info.get("expectedSha256"),
                    }
                )
            if checksums_path is not None:
                expected_rel_specs.append(
                    {
                        "role": "checksums",
                        "filename": checksums_path.name,
                        "driveId": None,
                        "bytes": checksums_path.stat().st_size if checksums_path.is_file() else None,
                        "sha256": receipt_details.get("receiptSha256"),
                    }
                )

        if expected_rel_specs:
            expected_names = {s["filename"] for s in expected_rel_specs if s.get("filename")}
            observed_names = [c["title"] for c in actual_release_children if c.get("title")]
            if len(actual_release_children) != 4 or set(observed_names) != expected_names:
                extra_items = [
                    {"id": c.get("id"), "title": c.get("title")}
                    for c in actual_release_children
                    if c.get("title") not in expected_names
                ]
                missing_names = sorted(expected_names - set(observed_names))
                # Also catch duplicate titles inside releases folder
                findings.append(
                    Finding(
                        layer="drive_snapshot",
                        code="DRIVE_RELEASES_MEMBERSHIP_MISMATCH",
                        target=releases_folder_id,
                        expected=sorted(expected_names),
                        observed={"count": len(actual_release_children), "files": observed_names, "extra": extra_items, "missing": missing_names},
                        message=f"Drive releases folder '{releases_folder_id}' must contain exactly the 4 current release files.",
                    )
                )

            child_by_title = {c["title"]: c for c in actual_release_children if c.get("title")}
            for spec in expected_rel_specs:
                fname = spec.get("filename")
                if not fname or fname not in child_by_title:
                    continue
                obs = child_by_title[fname]
                if spec.get("driveId") and obs.get("id") != spec["driveId"]:
                    findings.append(
                        Finding(
                            layer="drive_snapshot",
                            code="DRIVE_RELEASE_FILE_MISMATCH",
                            target=fname,
                            expected=spec["driveId"],
                            observed=obs.get("id"),
                            message=f"Drive ID mismatch in releases folder for '{fname}'.",
                        )
                    )
                if spec.get("bytes") is not None and obs.get("bytes") != int(spec["bytes"]):
                    findings.append(
                        Finding(
                            layer="drive_snapshot",
                            code="DRIVE_RELEASE_FILE_MISMATCH",
                            target=obs.get("id") or fname,
                            expected=int(spec["bytes"]),
                            observed=obs.get("bytes"),
                            message=f"Drive byte size mismatch for '{fname}' ({obs.get('id')}).",
                        )
                    )
                if spec.get("sha256") and obs.get("sha256") != spec["sha256"]:
                    findings.append(
                        Finding(
                            layer="drive_snapshot",
                            code="DRIVE_RELEASE_FILE_MISMATCH",
                            target=obs.get("id") or fname,
                            expected=spec["sha256"],
                            observed=obs.get("sha256"),
                            message=f"Drive recorded SHA-256 mismatch for '{fname}' ({obs.get('id')}).",
                        )
                    )

        # Check if any expected release file ID was placed under the wrong parent folder!
        for spec in expected_rel_specs:
            did = spec.get("driveId")
            if did and did in by_id:
                for obs in by_id[did]:
                    if obs.get("parentId") != releases_folder_id:
                        findings.append(
                            Finding(
                                layer="drive_snapshot",
                                code="DRIVE_RELEASES_PARENT_MISMATCH",
                                target=did,
                                expected=releases_folder_id,
                                observed=obs.get("parentId"),
                                message=f"Release file '{obs.get('title')}' ({did}) has wrong Drive parent.",
                            )
                        )

    # 2. Verify Consumer Package Folders & Nested Bridge Ownership
    plans_specs_ids = {
        it["id"]
        for it in items
        if it.get("isFolder") and it.get("title") == "gui3-plans-specs" and it.get("parentId") == selection.latest_root_id
    }

    for pkg in selection.packages:
        pkg_id = f"{pkg['name']}@{pkg['version']}"
        folder_id = pkg.get("driveFolderId")
        expected_parent = pkg.get("driveParentId") or selection.latest_root_id
        is_bridge = pkg["name"] == "@gui3/echarts-offline-bridge" or bool(pkg.get("nestedUnderPackage"))
        slug_folder = PurePosixPath(pkg["repoDirectory"]).name

        # Detect duplicate folders for the same package key outside gui3-plans-specs
        matching_folders = [
            it
            for it in items
            if it.get("isFolder")
            and it.get("title") == slug_folder
            and it.get("parentId") not in plans_specs_ids
        ]
        if len(matching_folders) > 1:
            findings.append(
                Finding(
                    layer="drive_snapshot",
                    code="DRIVE_DUPLICATE_PACKAGE_OBSERVATION",
                    target=folder_id or slug_folder,
                    expected=f"single Drive folder under {expected_parent}",
                    observed=[{"id": m.get("id"), "parentId": m.get("parentId")} for m in matching_folders],
                    message=f"Duplicate Drive folders observed for '{slug_folder}' ({pkg_id}).",
                )
            )

        if folder_id:
            obs_entries = by_id.get(folder_id, [])
            if not obs_entries:
                findings.append(
                    Finding(
                        layer="drive_snapshot",
                        code="DRIVE_PACKAGE_FOLDER_MISSING",
                        target=folder_id,
                        expected={"package": pkg_id, "parentId": expected_parent},
                        observed="missing from Drive snapshot",
                        message=f"Registered Drive folder '{folder_id}' for {pkg_id} is missing from snapshot.",
                    )
                )
                continue
            if len(obs_entries) > 1:
                findings.append(
                    Finding(
                        layer="drive_snapshot",
                        code="DRIVE_DUPLICATE_PACKAGE_OBSERVATION",
                        target=folder_id,
                        expected=f"1 observation with parentId={expected_parent}",
                        observed=[{"id": o.get("id"), "parentId": o.get("parentId")} for o in obs_entries],
                        message=f"Drive folder '{folder_id}' ({pkg_id}) appears multiple times in snapshot.",
                    )
                )
            for obs_folder in obs_entries:
                if not obs_folder["isFolder"] or obs_folder.get("title") != slug_folder:
                    findings.append(Finding(
                        layer="drive_snapshot", code="DRIVE_PACKAGE_FOLDER_MISMATCH", target=folder_id,
                        expected={"folder": slug_folder}, observed={"title": obs_folder.get("title"), "isFolder": obs_folder["isFolder"]},
                        message=f"Registered folder for {pkg_id} has the wrong name or type.",
                    ))
                if expected_parent and obs_folder.get("parentId") != expected_parent:
                    err_code = "DRIVE_BRIDGE_PARENT_MISMATCH" if is_bridge else "DRIVE_PACKAGE_PARENT_MISMATCH"
                    findings.append(
                        Finding(
                            layer="drive_snapshot",
                            code=err_code,
                            target=folder_id,
                            expected=expected_parent,
                            observed=obs_folder.get("parentId"),
                            message=f"Drive folder '{folder_id}' ({pkg_id}) has parent '{obs_folder.get('parentId')}', expected '{expected_parent}'.",
                        )
                    )

            # Verify selected tarball & dedicated demo exist under the package's content folder in Drive
            content_parent = pkg.get("driveContentFolderId") or folder_id
            pkg_children = by_parent.get(content_parent, [])
            tarball_name = PurePosixPath(pkg["tarballMember"]).name
            demo_name = PurePosixPath(pkg["demo"]["member"]).name

            # Also check if a duplicate tarball for this package was filed under another folder!
            all_tarball_matches = [it for it in items if not it.get("isFolder") and it.get("title") == tarball_name]
            if len(all_tarball_matches) > 1:
                findings.append(
                    Finding(
                        layer="drive_snapshot",
                        code="DRIVE_DUPLICATE_PACKAGE_OBSERVATION",
                        target=tarball_name,
                        expected=f"single tarball in {content_parent}",
                        observed=[{"id": m.get("id"), "parentId": m.get("parentId")} for m in all_tarball_matches],
                        message=f"Duplicate tarball '{tarball_name}' observed in multiple Drive locations.",
                    )
                )

            if pkg_children or by_id:
                t_obs = (
                    by_id.get(pkg["tarballDriveId"], [None])[0]
                    if pkg.get("tarballDriveId")
                    else next((c for c in pkg_children if c.get("title") == tarball_name), None)
                )
                if t_obs is None:
                    findings.append(
                        Finding(
                            layer="drive_snapshot",
                            code="DRIVE_PACKAGE_ASSET_MISSING",
                            target=pkg.get("tarballDriveId") or tarball_name,
                            expected={"title": tarball_name, "parentId": content_parent},
                            observed="missing",
                            message=f"Selected tarball '{tarball_name}' ({pkg_id}) missing from Drive folder '{content_parent}'.",
                        )
                    )
                elif t_obs.get("parentId") != content_parent:
                    findings.append(
                        Finding(
                            layer="drive_snapshot",
                            code="DRIVE_PACKAGE_PARENT_MISMATCH",
                            target=t_obs.get("id") or tarball_name,
                            expected=content_parent,
                            observed=t_obs.get("parentId"),
                            message=f"Selected tarball '{tarball_name}' has wrong Drive parent.",
                        )
                    )

                d_drive_id = pkg["demo"].get("driveId")
                d_obs = (
                    by_id.get(d_drive_id, [None])[0]
                    if d_drive_id
                    else next((c for c in pkg_children if c.get("title") == demo_name), None)
                )
                if d_obs is None:
                    findings.append(
                        Finding(
                            layer="drive_snapshot",
                            code="DRIVE_PACKAGE_ASSET_MISSING",
                            target=d_drive_id or demo_name,
                            expected={"title": demo_name, "parentId": content_parent},
                            observed="missing",
                            message=f"Dedicated demo '{demo_name}' ({pkg_id}) missing from Drive folder '{content_parent}'.",
                        )
                    )
                elif d_obs.get("parentId") != content_parent:
                    findings.append(
                        Finding(
                            layer="drive_snapshot",
                            code="DRIVE_PACKAGE_PARENT_MISMATCH",
                            target=d_obs.get("id") or demo_name,
                            expected=content_parent,
                            observed=d_obs.get("parentId"),
                            message=f"Dedicated demo '{demo_name}' has wrong Drive parent.",
                        )
                    )

    # 3. Verify Adopted Design Reference Folders & Compatibility Tarball in Drive
    for comp in selection.compatibility:
        if comp.get("driveId") and comp.get("driveParentId"):
            c_obs = by_id.get(comp["driveId"], [])
            if not c_obs:
                findings.append(
                    Finding(
                        layer="drive_snapshot",
                        code="DRIVE_COMPATIBILITY_ASSET_MISSING",
                        target=comp["driveId"],
                        expected={"parentId": comp["driveParentId"], "member": comp["member"]},
                        observed="missing",
                        message=f"Compatibility tarball Drive ID '{comp['driveId']}' missing from snapshot.",
                    )
                )
            elif c_obs[0].get("parentId") != comp["driveParentId"]:
                findings.append(
                    Finding(
                        layer="drive_snapshot",
                        code="DRIVE_COMPATIBILITY_PARENT_MISMATCH",
                        target=comp["driveId"],
                        expected=comp["driveParentId"],
                        observed=c_obs[0].get("parentId"),
                        message=f"Compatibility tarball '{comp['driveId']}' has wrong Drive parent.",
                    )
                )

    for ref in selection.references:
        rf_folder = ref.get("driveFolderId")
        rf_parent = ref.get("driveParentId")
        if rf_folder:
            r_obs = by_id.get(rf_folder, [])
            if not r_obs:
                findings.append(
                    Finding(
                        layer="drive_snapshot",
                        code="DRIVE_REFERENCE_FOLDER_MISSING",
                        target=rf_folder,
                        expected={"reference": ref["id"], "parentId": rf_parent},
                        observed="missing",
                        message=f"Design reference Drive folder '{rf_folder}' ({ref['id']}) missing from snapshot.",
                    )
                )
            elif rf_parent and r_obs[0].get("parentId") != rf_parent:
                findings.append(
                    Finding(
                        layer="drive_snapshot",
                        code="DRIVE_REFERENCE_PARENT_MISMATCH",
                        target=rf_folder,
                        expected=rf_parent,
                        observed=r_obs[0].get("parentId"),
                        message=f"Design reference folder '{rf_folder}' ({ref['id']}) has wrong Drive parent.",
                    )
                )
        for asset in ref["files"]:
            a_id = asset.get("driveId")
            a_parent = asset.get("driveParentId") or rf_folder
            if a_id:
                a_obs = by_id.get(a_id, [])
                if not a_obs:
                    findings.append(
                        Finding(
                            layer="drive_snapshot",
                            code="DRIVE_REFERENCE_ASSET_MISSING",
                            target=a_id,
                            expected={"filename": asset.get("filename") or asset.get("member"), "parentId": a_parent},
                            observed="missing",
                            message=f"Reference asset '{a_id}' missing from Drive snapshot.",
                        )
                    )
                elif a_parent and a_obs[0].get("parentId") != a_parent:
                    findings.append(
                        Finding(
                            layer="drive_snapshot",
                            code="DRIVE_REFERENCE_PARENT_MISMATCH",
                            target=a_id,
                            expected=a_parent,
                            observed=a_obs[0].get("parentId"),
                            message=f"Reference asset '{a_id}' has wrong Drive parent.",
                        )
                    )

    # Frozen inventories carry further source IDs, names and independent digests for
    # package guides, source archives, icons and adopted design references.
    expected_drive_entries = [
        entry for entry in selection.raw.get("expectedRuntimeEntries", [])
        if entry.get("driveId") and entry.get("driveParentId")
    ]
    ui_reference = selection.raw.get("uiContainerReferenceRule", {})
    listed_ids = {entry["driveId"] for entry in expected_drive_entries}
    for key in ("includedInteractiveHtml", "includedEditableSource", "optionalExternalStaticExport"):
        asset = ui_reference.get(key)
        if asset and asset["driveId"] not in listed_ids:
            expected_drive_entries.append({**asset, "driveParentId": ui_reference["folderId"]})
    expected_by_parent: dict[str, set[str]] = {}
    for entry in expected_drive_entries:
        identifier, parent = entry["driveId"], entry["driveParentId"]
        expected_by_parent.setdefault(parent, set()).add(identifier)
        matches = by_id.get(identifier, [])
        if len(matches) != 1:
            findings.append(Finding(
                layer="drive_snapshot", code="DRIVE_SELECTED_FILE_COUNT", target=identifier,
                expected=1, observed=len(matches), message=f"Expected one observation of {entry['filename']}.",
            ))
            continue
        observed = matches[0]
        fields = {"title": entry["filename"], "parentId": parent, "isFolder": False}
        if entry.get("sourceKind") == "drive_native_google_doc":
            fields["etag"] = entry.get("nativeDocEtag")
            exported = observed.get("exportedRepresentation") or {}
            expected_export = entry.get("exportedPlainTextSha256")
            if expected_export and exported.get("sha256") != expected_export:
                findings.append(Finding(
                    layer="drive_snapshot", code="DRIVE_NATIVE_EXPORT_MISMATCH", target=identifier,
                    expected=expected_export, observed=exported.get("sha256"),
                    message="The observed native document export differs from the selected source revision.",
                ))
        else:
            fields.update({"sha256": entry.get("sha256"), "bytes": entry.get("bytes")})
        for field, expected in fields.items():
            if expected is not None and observed.get(field) != expected:
                findings.append(Finding(
                    layer="drive_snapshot", code="DRIVE_SELECTED_FILE_MISMATCH", target=identifier,
                    expected={field: expected}, observed={field: observed.get(field)},
                    message=f"{entry['filename']} has an unexpected Drive {field}.",
                ))

    # Only package/reference file locations are closed sets. The Latest root also
    # contains governance and navigation documents owned elsewhere.
    for parent, expected_ids in expected_by_parent.items():
        if parent == selection.latest_root_id:
            continue
        for observed in by_parent.get(parent, []):
            if not observed["isFolder"] and observed["id"] not in expected_ids:
                findings.append(Finding(
                    layer="drive_snapshot", code="DRIVE_UNSELECTED_OWNER_FILE", target=observed["id"] or observed["title"],
                    expected=f"approved child of {parent}", observed=observed["title"],
                    message=f"Unselected file {observed['title']} in consumer folder {parent}.",
                ))

    # 4. Held packages must NOT appear as consumer folders or tarballs in Latest Standard
    for held in selection.held:
        h_key = held["driveFolderKey"]
        for it in items:
            if it.get("parentId") in plans_specs_ids:
                continue
            title = str(it.get("title") or "")
            if title == h_key or (title.startswith(h_key + "-") and title.endswith(".tgz")):
                findings.append(
                    Finding(
                        layer="drive_snapshot",
                        code="DRIVE_HELD_PACKAGE_PRESENT",
                        target=it.get("id") or title,
                        expected=f"excluded from Latest Standard ({held['name']} on QA hold)",
                        observed={"id": it.get("id"), "title": title, "parentId": it.get("parentId")},
                        message=f"Held package item '{title}' ({it.get('id')}) found in Latest Standard Drive snapshot.",
                    )
                )

    has_error = any(f.layer == "drive_snapshot" and f.severity == "error" for f in findings)
    is_unverified = any(f.layer == "drive_snapshot" and f.severity == "unverified" for f in findings)
    status = "failed" if has_error else ("unverified" if is_unverified else "passed")
    return {
        "status": status,
        "observationMode": "offline_snapshot",
        "capturedAt": captured_at_str,
        "observedItemCount": len(items),
        "liveDriveObservation": live_note,
    }


def run_strict_consumer_replay(runtime_zip: Path | None, findings: list[Finding]) -> dict[str, Any]:
    if runtime_zip is None or not runtime_zip.is_file():
        return {"status": "blocked", "reason": "Runtime ZIP unavailable"}
    replay_script = REPO_ROOT / "tools/gui3-release/r3/compatibility/strict-consumer/replay.py"
    if not replay_script.is_file():
        return {"status": "blocked", "reason": f"Missing {replay_script}"}
    proc = subprocess.run(
        [sys.executable, str(replay_script), str(runtime_zip.resolve())],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        findings.append(
            Finding(
                layer="strict_consumer_replay",
                code="STRICT_CONSUMER_REPLAY_FAILED",
                target=runtime_zip.name,
                expected="exit 0 from offline strict-consumer shared-host replay",
                observed=(proc.stderr or proc.stdout).strip(),
                message="Strict shared-host consumer replay failed on runtime ZIP.",
            )
        )
        return {"status": "failed", "exitCode": proc.returncode}
    return {"status": "passed", "exitCode": 0}


def build_arg_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--release-dir", "--dir", dest="release_dir", type=Path, help="Directory holding the 4 release downloads")
    p.add_argument("--runtime-zip", type=Path, help="Working consumer runtime ZIP")
    p.add_argument("--repo-zip", "--source-zip", dest="repo_zip", type=Path, help="Repository-root source ZIP")
    p.add_argument("--bundle", "--git-bundle", dest="bundle", type=Path, help="Self-contained repository Git bundle")
    p.add_argument("--checksums", "--sha256", "--receipt", dest="checksums", type=Path, help="External .sha256 checksum receipt")
    p.add_argument("--selection", required=True, type=Path, help="Independently frozen release selection JSON")
    p.add_argument("--drive-inventory", type=Path, help="Dated read-only Google Drive inventory snapshot JSON")
    p.add_argument("--tag", help="Expected Git release tag override (e.g. release/repo-2026-11-30-r4)")
    p.add_argument("--json-out", "--report", dest="json_out", type=Path, help="Path to write machine-readable JSON report")
    p.add_argument(
        "--allow-unverified-drive",
        action="store_true",
        help="Compatibility option. Incomplete Drive evidence always returns a nonzero status.",
    )
    p.add_argument("--max-snapshot-age-hours", type=float, help="Optional maximum age in hours for Drive inventory capturedAt")
    p.add_argument("--skip-root-checks", action="store_true", help="Skip running node package-workflow.mjs check inside scratch copies")
    p.add_argument("--run-strict-consumer", action="store_true", help="Also execute offline strict-consumer shared-host replay")
    p.add_argument("--scratch-root", type=Path, help="Optional parent directory for temporary scratch extraction/clone")
    return p


def resolve_inputs_from_dir(
    args: argparse.Namespace, selection: NormalizedSelection, findings: list[Finding]
) -> tuple[Path | None, Path | None, Path | None, Path | None]:
    paths = {"runtime_zip": args.runtime_zip, "repo_zip": args.repo_zip,
             "bundle": args.bundle, "receipt": args.checksums}
    rel_dir = args.release_dir
    if rel_dir is not None:
        if not rel_dir.is_dir():
            findings.append(Finding(
                layer="inputs", code="MISSING_REQUIRED_INPUT", target=str(rel_dir),
                expected="existing release directory", observed="missing or not a directory",
                message=f"Release directory '{rel_dir}' does not exist.",
            ))
        else:
            for path in paths.values():
                if path is not None and path.parent.resolve() != rel_dir.resolve():
                    findings.append(Finding(
                        layer="inputs", code="INPUT_OUTSIDE_RELEASE_DIR", target=str(path),
                        expected=str(rel_dir.resolve()), observed=str(path.parent.resolve()),
                        message="Use a file in the release directory, or pass all four paths without --release-dir.",
                    ))
            # The independent selection identifies the current delivery even among stale downloads.
            for spec in selection.expected_drive_release_files:
                role = "receipt" if spec["role"] == "checksums" else spec["role"]
                filename = spec["filename"]
                if role in paths and paths[role] is None and filename:
                    if not is_safe_archive_member(filename) or PurePosixPath(filename).name != filename:
                        findings.append(Finding(
                            layer="inputs", code="INVALID_SELECTION_FILENAME", target=str(filename),
                            expected="direct release filename", observed=filename,
                            message="Invalid release filename in the independent selection.",
                        ))
                        continue
                    paths[role] = rel_dir / filename
            if paths["receipt"] is None:
                candidates = sorted(rel_dir.glob("*.sha256"))
                if len(candidates) == 1:
                    paths["receipt"] = candidates[0]
                else:
                    findings.append(Finding(
                        layer="inputs", code="AMBIGUOUS_RELEASE_INPUT" if candidates else "MISSING_REQUIRED_INPUT",
                        target=str(rel_dir / "*.sha256"), expected="one named checksum receipt",
                        observed=[p.name for p in candidates],
                        message="Select the checksum receipt explicitly when its name is not pinned.",
                    ))
            receipt = paths["receipt"]
            if receipt is not None and receipt.is_file() and any(path is None for path in paths.values()):
                roles = classify_receipt_roles(parse_checksum_file(receipt, [], "outer_receipt"))
                for role, (_, filename) in roles.items():
                    if paths[role] is None:
                        paths[role] = rel_dir / filename
            if all(path is not None for path in paths.values()):
                permitted = {p.name for p in paths.values()}
                for item in sorted(rel_dir.iterdir()):
                    if item.name not in permitted:
                        findings.append(Finding(
                            layer="outer_receipt", code="EXTRA_RELEASE_DIR_ARTIFACT", target=item.name,
                            expected="absent", observed=item.name,
                            message=f"Unexpected entry '{item.name}' in the release directory.",
                        ))
    return paths["runtime_zip"], paths["repo_zip"], paths["bundle"], paths["receipt"]


def main(argv: list[str] | None = None) -> int:
    parser = build_arg_parser()
    args = parser.parse_args(argv)
    findings: list[Finding] = []

    if args.json_out is not None:
        output = args.json_out.resolve()
        explicit = [args.selection, args.drive_inventory, args.runtime_zip, args.repo_zip,
                    args.bundle, args.checksums]
        if args.release_dir is not None and args.release_dir.is_dir():
            if output.is_relative_to(args.release_dir.resolve()):
                print("--json-out must be outside the release directory.", file=sys.stderr)
                return 2
            explicit.extend(args.release_dir.iterdir())
        if any(p is not None and (output == p.resolve() or
                (output.exists() and p.exists() and output.samefile(p))) for p in explicit):
            print(f"Refusing to overwrite an input with --json-out: {output}", file=sys.stderr)
            return 2

    if not args.selection.is_file():
        findings.append(
            Finding(
                layer="inputs",
                code="MISSING_REQUIRED_INPUT",
                target=str(args.selection),
                expected="existing independent selection JSON",
                observed="missing",
                message=f"Selection file '{args.selection}' does not exist.",
            )
        )
        return _emit_and_exit(args, None, findings, {}, True)

    try:
        selection = NormalizedSelection(json.loads(args.selection.read_text(encoding="utf-8")), args.selection)
    except Exception as exc:
        findings.append(
            Finding(
                layer="inputs",
                code="INVALID_SELECTION_JSON",
                target=str(args.selection),
                expected="valid GUI3 selection JSON",
                observed=str(exc),
                message=f"Invalid selection JSON '{args.selection}': {exc}",
            )
        )
        return _emit_and_exit(args, None, findings, {}, True)

    runtime_zip, repo_zip, bundle_path, checksums_path = resolve_inputs_from_dir(args, selection, findings)

    required_files = [
        ("--runtime-zip", runtime_zip),
        ("--repo-zip", repo_zip),
        ("--bundle", bundle_path),
        ("--checksums", checksums_path),
    ]
    for flag_name, f_path in required_files:
        if f_path is None:
            findings.append(
                Finding(
                    layer="inputs",
                    code="MISSING_REQUIRED_INPUT",
                    target=flag_name,
                    expected="file path supplied explicitly or via --release-dir",
                    observed="omitted",
                    message=f"Required input {flag_name} was not provided.",
                )
            )
        elif not f_path.is_file():
            findings.append(
                Finding(
                    layer="inputs",
                    code="MISSING_REQUIRED_INPUT",
                    target=str(f_path),
                    expected=f"existing file for {flag_name}",
                    observed="missing",
                    message=f"Required input file '{f_path}' ({flag_name}) was not found.",
                )
            )

    # Guard against --json-out clobbering any input file!
    existing_inputs = [
        p.resolve()
        for p in (args.selection, args.drive_inventory, runtime_zip, repo_zip, bundle_path, checksums_path)
        if p is not None and p.is_file()
    ]
    if args.json_out is not None and args.json_out.exists() and args.json_out.resolve() in existing_inputs:
        print(f"Refusing to overwrite input file with --json-out: {args.json_out}", file=sys.stderr)
        return 2

    # Record input fingerprints before running checks to prove strict read-only execution
    pre_fingerprints = {
        str(p): (p.stat().st_size, file_sha256(p)) for p in existing_inputs
    }

    sections: dict[str, Any] = {}
    scratch_parent = args.scratch_root.resolve() if args.scratch_root else None
    if scratch_parent:
        scratch_parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="gui3-verify-release-", dir=scratch_parent) as tmp:
        scratch_dir = Path(tmp)

        outer_status, outer_details = verify_outer_receipt(
            selection=selection,
            checksums_path=checksums_path,
            runtime_zip=runtime_zip,
            repo_zip=repo_zip,
            bundle_path=bundle_path,
            findings=findings,
        )
        sections["outer_receipt"] = {"status": outer_status, **outer_details}

        try:
            sections.update(verify_runtime_zip(runtime_zip=runtime_zip, selection=selection, findings=findings))
        except (ValueError, TypeError, AttributeError, KeyError, OSError, EOFError, RuntimeError, zipfile.BadZipFile) as exc:
            findings.append(Finding(layer="runtime_membership", code="INVALID_RUNTIME_CONTENT",
                                    target=str(runtime_zip), expected="readable runtime ZIP and manifest",
                                    observed=str(exc), message="The candidate archive could not be inspected."))
            sections["runtime_membership"] = {"status": "failed"}

        sections["git_parity"] = verify_git_and_repo_zip(
            repo_zip=repo_zip,
            bundle_path=bundle_path,
            selection=selection,
            tag_override=args.tag,
            scratch_dir=scratch_dir,
            run_root_checks=not args.skip_root_checks,
            findings=findings,
        )

        sections["drive_snapshot"] = verify_drive_snapshot(
            drive_inventory_path=args.drive_inventory,
            selection=selection,
            receipt_details=outer_details,
            checksums_path=checksums_path,
            max_age_hours=args.max_snapshot_age_hours,
            findings=findings,
        )

        if args.run_strict_consumer and not findings:
            sections["strict_consumer_replay"] = run_strict_consumer_replay(runtime_zip, findings)
        else:
            sections["strict_consumer_replay"] = {
                "status": "untested",
                "detail": ("Replay requires successful file and selection checks." if args.run_strict_consumer else
                           "Pass --run-strict-consumer to execute offline strict shared-host npm replay."),
            }

    # Re-verify every input file remained byte-identical
    inputs_untouched = True
    for p_str, (before_size, before_sha) in pre_fingerprints.items():
        p = Path(p_str)
        if not p.is_file() or p.stat().st_size != before_size or file_sha256(p) != before_sha:
            inputs_untouched = False
            findings.append(
                Finding(
                    layer="inputs",
                    code="INPUT_FILE_MUTATED",
                    target=p_str,
                    expected={"bytes": before_size, "sha256": before_sha},
                    observed="modified during verification",
                    message=f"Read-only violation: input '{p_str}' changed during verification.",
                )
            )

    input_meta = {
        "selection": {"path": str(args.selection), "sha256": file_sha256(args.selection)},
        "runtimeZip": _input_record(runtime_zip),
        "repoZip": _input_record(repo_zip),
        "bundle": _input_record(bundle_path),
        "checksums": _input_record(checksums_path),
        "driveInventory": _input_record(args.drive_inventory),
    }
    return _emit_and_exit(args, selection, findings, sections, inputs_untouched, input_meta)


def _input_record(path: Path | None) -> dict[str, Any]:
    if path is None:
        return {"supplied": False, "exists": False}
    if not path.is_file():
        return {"supplied": True, "path": str(path), "exists": False}
    return {
        "supplied": True,
        "path": str(path),
        "exists": True,
        "bytes": path.stat().st_size,
        "sha256": file_sha256(path),
    }


def _emit_and_exit(
    args: argparse.Namespace,
    selection: NormalizedSelection | None,
    findings: list[Finding],
    sections: dict[str, Any],
    inputs_untouched: bool,
    input_meta: dict[str, Any] | None = None,
) -> int:
    input_errors = [f for f in findings if f.layer == "inputs" and f.severity == "error"]
    content_errors = [f for f in findings if f.layer != "inputs" and f.severity == "error"]
    unverified_drive = [f for f in findings if f.layer == "drive_snapshot" and f.severity == "unverified"]

    if content_errors:
        exit_code = 1
        overall = "failed"
    elif input_errors:
        exit_code = 2
        overall = "missing_input"
    elif unverified_drive:
        # Absent Drive snapshot -> exit 2 (missing required input); stale snapshot -> exit 1
        is_absent = any(f.observed == "absent" for f in unverified_drive)
        exit_code = 2 if is_absent else 1
        overall = "unverified_drive"
    else:
        exit_code = 0
        overall = "passed"

    report = {
        "schemaVersion": "gui3-release-verification/v1",
        "overallStatus": overall,
        "exitCode": exit_code,
        "release": selection.release_id if selection else None,
        "inputsUntouched": inputs_untouched,
        "environment": {
            "python": sys.version.split()[0],
            "platform": sys.platform,
        },
        "inputs": input_meta or {},
        "sections": sections,
        "findingCount": len(findings),
        "findings": [f.to_dict() for f in findings],
    }

    if args.json_out is not None:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    # Concise CLI output
    rel_label = selection.release_id if selection else "unknown"
    print(f"GUI3 release verification [{rel_label}]: {overall.upper()} (exit {exit_code})")
    for sec_name, sec_info in sections.items():
        st = sec_info.get("status", "unknown") if isinstance(sec_info, dict) else str(sec_info)
        print(f"  - {sec_name}: {st}")
    for f in findings:
        tag = f.severity.upper()
        print(
            f"[{tag}] {f.code} | target={f.target} | expected={json.dumps(f.expected)} | observed={json.dumps(f.observed)} | {f.message}"
        )
    return exit_code


if __name__ == "__main__":
    sys.exit(main())
