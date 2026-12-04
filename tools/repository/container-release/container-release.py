#!/usr/bin/env python3
"""Assemble and verify the eight-file GUI3 Containers component release.

assemble  Stage the eight GitHub Release files named by a release contract for one
          full Git revision. The inputs are the packed npm tarball, the two built
          workbench pages, the three UI Container Atlas downloads and a folder of
          peer tarballs. The command checks every input, stages the files, verifies
          the staged set, moves it to OUT/assets and writes OUT/receipt.json. A rerun
          after an interruption reuses the staged bytes that still match.
verify    Read eight staged or downloaded files offline. It checks the exact file
          set and the .sha256 receipt, package and Atlas versions, archive members,
          the Git bundle at the advertised revision, and the source kit and Atlas
          source against that revision. Optionally it compares a JSON receipt and
          GitHub's release metadata and rebuilds the source kit offline with npm.

Exit status: 0 verified, 1 a check failed, 2 invalid command line or unusable input.
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import html
from html.parser import HTMLParser
import io
import json
import os
from pathlib import Path, PurePosixPath, PureWindowsPath
import posixpath
import re
import shutil
import stat
import subprocess
import sys
import tarfile
import tempfile
from urllib.parse import quote, unquote, urlsplit
import zipfile
import zlib

HERE = Path(__file__).resolve().parent
DEFAULT_CONTRACT = HERE / "containers-0.1.0.json"
START_TEMPLATE = HERE / "START-HERE.template.html"
README_TEMPLATE = HERE / "SOURCE-README.template.md"
ROLES = ("package", "runtime", "source-kit", "bundle", "atlas-html", "atlas-html-zip", "atlas-source", "checksums")
STAGE_ORDER = ("package", "atlas-html", "atlas-html-zip", "atlas-source", "bundle", "runtime", "source-kit", "checksums")
GENERATED = ("RELEASE.json", "SHA256SUMS.txt")
ZIP_DATE = (1980, 1, 1, 0, 0, 0)
# Test hook: stop after staging this role, as if the run had been interrupted.
STOP_AFTER = "GUI3_CONTAINER_RELEASE_STOP_AFTER"
FULL_SHA = re.compile(r"[0-9a-f]{40}|[0-9a-f]{64}")
SEMVER = r"\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]*[0-9A-Za-z])?(?:\+[0-9A-Za-z.-]*[0-9A-Za-z])?"
CHECKSUM_LINE = re.compile(r"([0-9a-f]{64}) [ *]([^\r\n]+)")
NPM_FLAGS = ("--offline", "--strict-peer-deps", "--ignore-scripts", "--no-audit", "--no-fund")


class InputError(Exception):
    """A required input is missing or unreadable (exit status 2)."""


class Rejected(Exception):
    """Inputs or outputs fail the contract (exit status 1)."""

    def __init__(self, problems):
        self.problems = [problems] if isinstance(problems, str) else list(problems)
        super().__init__("\n".join(self.problems))


class GitError(RuntimeError):
    pass


# ---------------------------------------------------------------- utilities

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def file_sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with Path(path).open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def portable(name: str) -> bool:
    if not isinstance(name, str) or not name or "\\" in name or re.search(r"[\x00-\x1f\x7f:]", name):
        return False
    path = PurePosixPath(name)
    return not path.is_absolute() and not PureWindowsPath(name).drive and all(p not in ("", ".", "..") for p in name.split("/"))


def write_atomic(dest: Path, data: bytes) -> None:
    tmp = dest.with_name(".tmp-" + dest.name)
    tmp.write_bytes(data)
    os.replace(tmp, dest)


def git(cwd, *args, input=None, env=None) -> bytes:
    process = subprocess.run(["git", "-C", str(cwd), *map(str, args)], input=input, capture_output=True,
                             env={**os.environ, **(env or {})})
    if process.returncode:
        message = process.stderr.decode("utf-8", "replace").strip() or "exit status %d" % process.returncode
        raise GitError("git " + " ".join(map(str, args[:3])) + ": " + message)
    return process.stdout


def object_format(revision: str) -> str:
    return "sha256" if len(revision) == 64 else "sha1"


def json_bytes(value) -> bytes:
    return (json.dumps(value, indent=2, ensure_ascii=False) + "\n").encode("utf-8")


def parse_json(data: bytes, what: str):
    try:
        return json.loads(data.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise Rejected(f"{what} is not valid JSON: {error}") from None


def sri_matches(integrity: str, data: bytes) -> bool:
    for token in integrity.split():
        algorithm, _, value = token.partition("-")
        if algorithm in ("sha512", "sha384", "sha256", "sha1"):
            if base64.b64encode(hashlib.new(algorithm, data).digest()).decode() == value:
                return True
    return False


# ---------------------------------------------------------------- contract

class Contract:
    def __init__(self, path):
        self.path = Path(path)
        try:
            raw = self.path.read_bytes()
        except OSError as error:
            raise InputError(f"Cannot read contract {self.path}: {error}") from None
        self.sha256 = sha256(raw)
        data = json.loads(raw)
        if data.get("schema") != "gui3-container-release-contract/v1":
            raise InputError("Unsupported release contract schema in " + str(self.path))
        self.data = data
        self.release, self.title, self.tag = data["release"], data["title"], data["tag"]
        self.repository, self.branch = data["repository"], data["bundle_branch"]
        self.pkg, self.atlas, self.runtime, self.kit = data["package"], data["atlas"], data["runtime"], data["source_kit"]
        self.version, self.atlas_version = self.pkg["version"], self.atlas["version"]
        roles = [a["role"] for a in data["assets"]]
        if sorted(roles) != sorted(ROLES):
            raise InputError("The contract must name exactly one asset for each role: " + ", ".join(ROLES))
        self.assets = {a["role"]: a["name"] for a in data["assets"]}
        self.order = [a["name"] for a in data["assets"]]
        if len(set(self.order)) != len(self.order) or not all(portable(n) and "/" not in n for n in self.order):
            raise InputError("Contract asset names must be distinct portable filenames")
        self.payloads = [n for n in self.order if n != self.assets["checksums"]]
        archive = self.assets["package"]
        suffix = f"-{self.version}.tgz"
        if not archive.endswith(suffix):
            raise InputError(f"The package asset must end with {suffix}")
        self.archive_prefix = archive[: -len(suffix)]
        self.pages = {p["id"]: p for p in self.runtime["pages"]}
        members = [p["member"] for p in self.runtime["pages"]] + [self.runtime["atlas_member"], self.runtime["package_member"]]
        members += [f["member"] for f in self.runtime["files"]] + [f["member"] for f in self.kit["files"]] + [self.kit["package_member"]]
        if not all(portable(m) for m in members):
            raise InputError("Contract members must be portable relative paths")
        self.package_tree = next((t for t in self.kit["trees"] if t["from"] == self.pkg["source"]), None)
        if not self.package_tree:
            raise InputError("The source kit must map the package source directory")

    def mentions(self, text: str):
        """Return the package versions a page names through its npm identity or archive name."""
        found = set(m.group(1) for m in re.finditer(re.escape(self.pkg["name"]) + "@(" + SEMVER + ")", text))
        found.update(m.group(1) for m in re.finditer(re.escape(self.archive_prefix) + "-(" + SEMVER + r")\.tgz", text))
        return found

    def atlas_mentions(self, text: str):
        pattern = re.escape(self.atlas["name"]) + "-v(" + SEMVER + r")(?:-(?:source|html)\.zip|\.html)"
        return set(m.group(1) for m in re.finditer(pattern, text))


# ---------------------------------------------------------------- Git trees

class Tree:
    """Read files of one commit through git ls-tree and cat-file."""

    def __init__(self, repo, revision):
        self.repo, self.revision = Path(repo), revision
        self.format = object_format(revision)
        self.id = git(self.repo, "rev-parse", "--verify", revision + "^{tree}").decode().strip()
        self._cache = {}

    def entries(self, prefix: str) -> dict:
        """Map each regular file at or below prefix to its blob id."""
        if prefix not in self._cache:
            out = git(self.repo, "ls-tree", "-r", "-z", "--full-tree", self.revision, "--", prefix)
            found, problems = {}, []
            for record in out.split(b"\0"):
                if not record:
                    continue
                meta, name = record.split(b"\t", 1)
                mode, kind, oid = meta.decode().split()
                path = name.decode("utf-8", "surrogateescape")
                if path != prefix and not path.startswith(prefix + "/"):
                    continue
                if kind != "blob" or mode not in ("100644", "100755"):
                    problems.append(f"{path} is a Git {kind} with mode {mode}; release archives need regular files")
                    continue
                found[path] = oid
            if problems:
                raise Rejected(problems)
            self._cache[prefix] = found
        return self._cache[prefix]

    def blob_id(self, data: bytes) -> str:
        return hashlib.new(self.format, b"blob %d\0" % len(data) + data).hexdigest()

    def read(self, oids) -> dict:
        oids = list(dict.fromkeys(oids))
        if not oids:
            return {}
        out = git(self.repo, "cat-file", "--batch", input=("\n".join(oids) + "\n").encode())
        blobs, offset = {}, 0
        for oid in oids:
            end = out.index(b"\n", offset)
            header = out[offset:end].decode().split()
            if len(header) != 3 or header[1] != "blob":
                raise GitError("cannot read blob " + oid)
            size = int(header[2])
            blobs[oid] = out[end + 1:end + 1 + size]
            offset = end + 1 + size + 1
        return blobs


def mapped_members(contract: Contract, tree: Tree, trees, files) -> dict:
    """Return {member: (repository path, blob id)} for the Git-derived part of an archive."""
    result = {}
    for mapping in trees:
        base = mapping["from"].strip("/")
        for path, oid in tree.entries(base).items():
            rel = path[len(base) + 1:]
            if any(rel == ex or rel.startswith(ex.rstrip("/") + "/") for ex in mapping.get("exclude", [])):
                continue
            member = posixpath.join(mapping["to"], rel) if mapping["to"] else rel
            if member in result:
                raise Rejected(f"Two repository files map to {member}")
            result[member] = (path, oid)
    for item in files:
        entries = tree.entries(item["from"])
        if item["from"] not in entries:
            raise Rejected(f"{item['from']} is missing at {tree.revision}")
        if item["member"] in result:
            raise Rejected(f"Two repository files map to {item['member']}")
        result[item["member"]] = (item["from"], entries[item["from"]])
    return result


# ---------------------------------------------------------------- archives

def read_zip(data: bytes, what: str) -> dict:
    try:
        archive = zipfile.ZipFile(io.BytesIO(data))
    except zipfile.BadZipFile as error:
        raise Rejected(f"{what} is not a readable ZIP: {error}") from None
    files, problems = {}, []
    with archive:
        for info in archive.infolist():
            if info.is_dir():
                continue
            name = info.filename
            if not portable(name):
                problems.append(f"{what} has an unsafe member name {name!r}")
                continue
            if stat.S_ISLNK(info.external_attr >> 16):
                problems.append(f"{what} stores {name} as a symbolic link")
                continue
            if info.flag_bits & 0x1:
                problems.append(f"{what} encrypts {name}")
                continue
            if name in files:
                problems.append(f"{what} repeats {name}")
                continue
            try:
                files[name] = archive.read(info)
            except (zipfile.BadZipFile, OSError, EOFError, zlib.error) as error:
                problems.append(f"{what} member {name} is damaged: {error}")
    if problems:
        raise Rejected(problems)
    return files


def write_zip(entries: dict) -> bytes:
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for name in sorted(entries, key=lambda n: n.encode("utf-8")):
            if not portable(name):
                raise Rejected(f"Unsafe archive member {name!r}")
            info = zipfile.ZipInfo(name, ZIP_DATE)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | 0o644) << 16
            archive.writestr(info, entries[name])
    return buffer.getvalue()


def read_tgz(data: bytes, what: str) -> dict:
    files, problems = {}, []
    try:
        with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as archive:
            for member in archive.getmembers():
                if member.isdir():
                    continue
                if not member.isfile():
                    problems.append(f"{what} stores {member.name} as a link or device")
                    continue
                if not portable(member.name) or member.name in files:
                    problems.append(f"{what} has an unsafe or repeated member {member.name!r}")
                    continue
                files[member.name] = archive.extractfile(member).read()
    except (tarfile.TarError, OSError, EOFError) as error:
        raise Rejected(f"{what} is not a readable npm tarball: {error}") from None
    if problems:
        raise Rejected(problems)
    return files


# ---------------------------------------------------------------- content checks

class PageScan(HTMLParser):
    RESOURCE_ATTRS = {"script": ("src",), "img": ("src", "srcset"), "iframe": ("src",), "frame": ("src",),
                      "source": ("src", "srcset"), "video": ("src", "poster"), "audio": ("src",), "track": ("src",),
                      "embed": ("src",), "object": ("data",), "link": ("href",), "input": ("src",)}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.resources, self.anchors, self.metas, self.styles = [], [], {}, []
        self._style = False

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "meta" and values.get("name"):
            self.metas.setdefault(values["name"].lower(), []).append(values.get("content") or "")
        if tag == "a" and values.get("href") is not None:
            self.anchors.append(values["href"])
        for attr in self.RESOURCE_ATTRS.get(tag, ()):
            value = values.get(attr)
            if value:
                parts = value.split(",") if attr == "srcset" else [value]
                self.resources.extend((tag, attr, p.strip().split(" ")[0]) for p in parts if p.strip())
        if tag == "style":
            self._style = True

    def handle_endtag(self, tag):
        if tag == "style":
            self._style = False

    def handle_data(self, data):
        if self._style:
            self.styles.append(data)


SCHEME = re.compile(r"^\s*(?:[a-zA-Z][a-zA-Z0-9+.-]*:|//)")
CSS_REMOTE = re.compile(r"(?i)(?:url\(\s*['\"]?\s*(?!data:|blob:|#)(?:[a-z][a-z0-9+.-]*:|//)|@import\s+['\"](?:[a-z][a-z0-9+.-]*:)?//)")


def is_remote(url: str) -> bool:
    return bool(SCHEME.match(url)) and not url.strip().lower().startswith(("data:", "blob:"))


def scan_html(data: bytes, what: str):
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        raise Rejected(f"{what} is not UTF-8 text") from None
    if not re.search(r"(?i)<html[\s>]", text):
        raise Rejected(f"{what} is not an HTML document")
    scan = PageScan()
    scan.feed(text)
    scan.close()
    problems = [f"{what} loads {tag} {attr}={url} from the network" for tag, attr, url in scan.resources if is_remote(url)]
    problems += [f"{what} imports a stylesheet resource from the network" for css in scan.styles if CSS_REMOTE.search(css)]
    return text, scan, problems


def check_page(contract: Contract, page: dict, data: bytes, package_sha: str, what: str) -> list:
    try:
        text, _, problems = scan_html(data, what)
    except Rejected as error:
        return error.problems
    allowed = {contract.version, *contract.pkg.get("also_mentioned", [])}
    for version in sorted(contract.mentions(text) - allowed):
        problems.append(f"{what} names {contract.pkg['name']} {version}, not {contract.version}")
    markers = (f"{contract.pkg['name']}@{contract.version}", f"{contract.archive_prefix}-{contract.version}.tgz",
               json.dumps(contract.version))
    if not any(marker in text for marker in markers):
        problems.append(f"{what} does not identify {contract.pkg['name']} {contract.version}")
    if page.get("embeds_package_sha256") and package_sha not in text:
        problems.append(f"{what} does not embed the package SHA-256 {package_sha}; build it from this tarball")
    element = contract.runtime.get("notices_element_id")
    if element and not re.search(r"""\sid=["']?""" + re.escape(element) + r"""["'\s>]""", text):
        problems.append(f"{what} lacks its embedded #{element} block")
    return problems


def check_package(contract: Contract, data: bytes) -> list:
    what = contract.assets["package"]
    try:
        files = read_tgz(data, what)
    except Rejected as error:
        return error.problems
    problems = []
    if any(not name.startswith("package/") for name in files):
        problems.append(f"{what} has members outside package/")
    for name in contract.pkg["required_members"]:
        if name not in files:
            problems.append(f"{what} lacks {name}")
    if "package/package.json" in files:
        try:
            manifest = parse_json(files["package/package.json"], what + " package.json")
            if (manifest.get("name"), manifest.get("version")) != (contract.pkg["name"], contract.version):
                problems.append(f"{what} packs {manifest.get('name')}@{manifest.get('version')}, "
                                f"expected {contract.pkg['name']}@{contract.version}")
        except Rejected as error:
            problems += error.problems
    registry = contract.pkg.get("registry_member")
    if registry and registry in files:
        problems += check_registry(contract, files[registry], f"{what} {registry}")
    return problems


def check_registry(contract: Contract, data: bytes, what: str) -> list:
    try:
        registry = parse_json(data, what)
    except Rejected as error:
        return error.problems
    if (registry.get("package"), registry.get("version")) != (contract.pkg["name"], contract.version):
        return [f"{what} records {registry.get('package')}@{registry.get('version')}, expected "
                f"{contract.pkg['name']}@{contract.version}"]
    return []


def check_atlas_html(contract: Contract, data: bytes) -> list:
    what = contract.assets["atlas-html"]
    try:
        text, scan, problems = scan_html(data, what)
    except Rejected as error:
        return error.problems
    if "standalone" not in scan.metas.get("atlas-distribution", []):
        problems.append(f"{what} is not the standalone Atlas build")
    problems += atlas_version_problems(contract, [text], what)
    return problems


def atlas_version_problems(contract: Contract, texts, what: str) -> list:
    problems = []
    if not any(json.dumps(contract.atlas_version) in text for text in texts):
        problems.append(f"{what} does not embed Atlas version {contract.atlas_version}")
    for version in sorted(set().union(*(contract.atlas_mentions(t) for t in texts)) - {contract.atlas_version}):
        problems.append(f"{what} links {contract.atlas['name']}-v{version}, not {contract.atlas_version}")
    return problems


def check_atlas_html_zip(contract: Contract, data: bytes) -> list:
    what = contract.assets["atlas-html-zip"]
    try:
        files = read_zip(data, what)
    except Rejected as error:
        return error.problems
    problems = []
    if "index.html" not in files or "html/index.html" not in files:
        return [f"{what} lacks index.html or html/index.html"]
    try:
        text, scan, found = scan_html(files["index.html"], what + " index.html")
        problems += found
        if "offline-html" not in scan.metas.get("atlas-distribution", []):
            problems.append(f"{what} index.html is not marked as the offline HTML collection")
    except Rejected as error:
        return problems + error.problems
    scripts = [files[n].decode("utf-8", "replace") for n in sorted(files) if n.startswith("assets/") and n.endswith(".js")]
    if not scripts:
        problems.append(f"{what} has no workbench scripts under assets/")
    problems += atlas_version_problems(contract, [text, *scripts], what)
    return problems


def check_atlas_source(contract: Contract, data: bytes, tree: Tree | None) -> tuple[list, str]:
    what = contract.assets["atlas-source"]
    try:
        files = read_zip(data, what)
    except Rejected as error:
        return error.problems, ""
    problems, version = [], contract.atlas_version
    if files.get("VERSION", b"").decode("utf-8", "replace").strip() != version:
        problems.append(f"{what} VERSION is not {version}")
    for name in ("package.json", "package-lock.json"):
        try:
            manifest = parse_json(files[name], f"{what} {name}") if name in files else None
        except Rejected as error:
            problems += error.problems
            continue
        root = (manifest or {}).get("packages", {}).get("", {}) if name == "package-lock.json" else {}
        if not manifest or manifest.get("name") != contract.atlas["name"] or manifest.get("version") != version \
                or (name == "package-lock.json" and root.get("version") != version):
            problems.append(f"{what} {name} does not record {contract.atlas['name']} {version}")
    if "THIRD-PARTY-NOTICES.md" not in files:
        problems.append(f"{what} lacks THIRD-PARTY-NOTICES.md")
    detail = ""
    if tree is not None:
        entries = tree.entries(contract.atlas["source"])
        outside = [n for n in sorted(files) if entries.get(contract.atlas["source"] + "/" + n) != tree.blob_id(files[n])]
        if outside:
            problems.append(f"{what} has {len(outside)} files that differ from {contract.atlas['source']} at "
                            f"{tree.revision}, first {', '.join(outside[:3])}")
        detail = f"{len(files)} files equal to {contract.atlas['source']} at the revision"
    return problems, detail


# ---------------------------------------------------------------- source kit consumers

def consumer_refs(contract: Contract, get) -> tuple[dict, list]:
    """Read consumer manifests and lockfiles. Return the vendored tarballs they need."""
    kit, problems, refs = contract.kit, [], {}
    package_member = kit["package_member"]

    def reference(consumer, base, spec, required, what):
        member = posixpath.normpath(posixpath.join(base, spec)) if base else posixpath.normpath(spec)
        if not portable(member) or not member.endswith(".tgz"):
            problems.append(f"{what} must install a .tgz inside the kit, found file:{spec}")
            return None
        record = refs.setdefault(member, {"required": False, "users": set(), "integrity": []})
        record["required"] |= required
        record["users"].add(consumer)
        return record

    consumers = [(c, True) for c in kit["required_consumers"]] + [(c, False) for c in kit["optional_consumers"]]
    for consumer, required in consumers:
        base = "" if consumer == "." else consumer
        data = get(posixpath.join(base, "package.json"))
        if data is None:
            problems.append(f"Consumer {consumer} has no package.json")
            continue
        manifest = parse_json(data, f"{consumer}/package.json")
        deps = {}
        for field in ("dependencies", "devDependencies", "optionalDependencies"):
            deps.update(manifest.get(field) or {})
        uses_package = False
        for name, spec in sorted(deps.items()):
            if not isinstance(spec, str) or not spec.startswith("file:"):
                if required or name == contract.pkg["name"]:
                    problems.append(f"{consumer}/package.json installs {name} from {spec!r}; an offline kit needs file: tarballs")
                continue
            record = reference(consumer, base, spec[5:], required, f"{consumer}/package.json {name}")
            if name == contract.pkg["name"]:
                uses_package = True
                target = posixpath.normpath(posixpath.join(base, spec[5:]))
                if target != package_member:
                    expected = posixpath.relpath(package_member, base or ".")
                    problems.append(f"{consumer}/package.json installs {name} from {spec}; expected file:{expected}")
        if consumer in kit.get("package_consumers", []) and not uses_package:
            problems.append(f"{consumer}/package.json does not install {contract.pkg['name']}")
        lock_data = get(posixpath.join(base, "package-lock.json"))
        if lock_data is None:
            if required:
                problems.append(f"Consumer {consumer} has no package-lock.json")
            continue
        lock = parse_json(lock_data, f"{consumer}/package-lock.json")
        for key, entry in sorted((lock.get("packages") or {}).items()):
            if not key or entry.get("link"):
                continue
            resolved = entry.get("resolved") or ""
            if not resolved.startswith("file:"):
                if required:
                    problems.append(f"{consumer}/package-lock.json resolves {key} from {resolved or 'the registry'}")
                continue
            record = reference(consumer, base, resolved[5:], required, f"{consumer}/package-lock.json {key}")
            if record is not None and entry.get("integrity"):
                record["integrity"].append((consumer, key, entry["integrity"]))
    return refs, problems


def check_vendor(refs: dict, get) -> list:
    problems = []
    for member, record in sorted(refs.items()):
        data = get(member)
        if data is None:
            if record["required"]:
                problems.append(f"{member} is required by {', '.join(sorted(record['users']))} but is not in the kit")
            continue
        for consumer, key, integrity in record["integrity"]:
            if not sri_matches(integrity, data):
                problems.append(f"{member} does not match the integrity that {consumer}/package-lock.json locks for {key}")
    return problems


def rebuild_steps(contract: Contract, pack_destination: str):
    rebuild = contract.kit["rebuild"]
    steps = [["npm", *([] if c == "." else ["--prefix", c]), "ci", *NPM_FLAGS] for c in rebuild["install"]]
    package_dir = rebuild["package"]["directory"]
    steps += [["npm", "--prefix", package_dir, "run", s] for s in rebuild["package"]["scripts"]]
    steps.append(["npm", "pack", "./" + package_dir, "--offline", "--ignore-scripts", "--pack-destination", pack_destination])
    for page in rebuild["pages"]:
        steps += [["npm", "--prefix", page["consumer"], "run", s] for s in page["scripts"]]
    return steps


# ---------------------------------------------------------------- composition

def release_manifest(contract, kind, tree, package_sha, atlas_sha, entries, extra=None) -> bytes:
    value = {
        "schema": "gui3-container-release-manifest/v1",
        "kind": kind,
        "release": contract.release,
        "title": contract.title,
        "repository": contract.repository,
        "tag": contract.tag,
        "revision": tree.revision,
        "tree": tree.id,
        "package": {"name": contract.pkg["name"], "version": contract.version,
                    "archive": contract.assets["package"], "sha256": package_sha},
        "atlas": {"name": contract.atlas["name"], "version": contract.atlas_version,
                  "html": contract.assets["atlas-html"], "sha256": atlas_sha},
        **(extra or {}),
        "members": {name: sha256(entries[name]) for name in sorted(entries) if name not in GENERATED},
    }
    return json_bytes(value)


def sums_text(entries: dict) -> bytes:
    return "".join(f"{sha256(entries[n])}  {n}\n" for n in sorted(entries) if n != "SHA256SUMS.txt").encode()


def render(template: str, values: dict) -> str:
    def substitute(match):
        if match.group(1) not in values:
            raise InputError("Template placeholder has no value: " + match.group(1))
        return values[match.group(1)]
    rendered = re.sub(r"\{\{([a-z0-9_]+)\}\}", substitute, template)
    if "{{" in rendered:
        raise InputError("Template has an unreadable placeholder near " + rendered[rendered.index("{{"):][:40])
    return rendered


def href(member: str) -> str:
    return quote(member, safe="/")


def compose_runtime(contract, tree, pages, package, atlas_html) -> dict:
    esc = html.escape
    package_sha, atlas_sha = sha256(package), sha256(atlas_html)
    runtime = contract.runtime
    entries = {page["member"]: pages[page["id"]] for page in runtime["pages"]}
    entries[runtime["atlas_member"]] = atlas_html
    entries[runtime["package_member"]] = package
    git_files = mapped_members(contract, tree, [], runtime["files"])
    blobs = tree.read(oid for _, oid in git_files.values())
    for member, (_, oid) in git_files.items():
        entries[member] = blobs[oid]
    links = "\n".join(f'<li><a href="{esc(href(p["member"]))}">{esc(p["label"])}</a><span>{esc(p["description"])}</span></li>'
                      for p in runtime["pages"])
    notices = " · ".join(f'<a href="{esc(href(f["member"]))}">{esc(f["member"])}</a>' for f in runtime["files"])
    entries["START-HERE.html"] = render(START_TEMPLATE.read_text("utf-8"), {
        "title": esc(contract.title), "release": esc(contract.release), "revision": tree.revision, "tag": esc(contract.tag),
        "page_links": links, "atlas_href": esc(href(runtime["atlas_member"])), "atlas_version": esc(contract.atlas_version),
        "package_href": esc(href(runtime["package_member"])), "package_archive": esc(contract.assets["package"]),
        "package_name": esc(contract.pkg["name"]), "package_version": esc(contract.version),
        "package_sha256": package_sha, "notice_links": notices,
    }).encode("utf-8")
    if set(entries) & set(GENERATED):
        raise Rejected("Runtime members collide with RELEASE.json or SHA256SUMS.txt")
    entries["RELEASE.json"] = release_manifest(contract, "runtime", tree, package_sha, atlas_sha, entries)
    entries["SHA256SUMS.txt"] = sums_text(entries)
    return entries


def compose_kit(contract, tree, package, atlas_html, peers: dict) -> tuple[dict, dict]:
    kit = contract.kit
    git_members = mapped_members(contract, tree, kit["trees"], kit["files"])
    blobs = tree.read(oid for _, oid in git_members.values())
    entries = {member: blobs[oid] for member, (_, oid) in git_members.items()}
    reserved = {"README.md", *GENERATED, kit["package_member"]}
    if reserved & set(entries):
        raise Rejected("Repository files collide with generated kit records: " + ", ".join(sorted(reserved & set(entries))))
    refs, problems = consumer_refs(contract, entries.get)
    included, optional_missing = [], []
    for member, record in sorted(refs.items()):
        if member == kit["package_member"]:
            entries[member] = package
            continue
        source = peers.get(posixpath.basename(member))
        if source is None:
            if record["required"]:
                problems.append(f"Peer tarball {posixpath.basename(member)} for {', '.join(sorted(record['users']))} "
                                "is not in --peers")
            else:
                optional_missing.append(member)
            continue
        entries[member] = source.read_bytes()
        included.append(member)
    if kit["package_member"] not in entries:
        problems.append(f"No consumer installs {kit['package_member']}")
    problems += check_vendor(refs, entries.get)
    if problems:
        raise Rejected(problems)
    package_dir = contract.package_tree["to"]
    rows = "\n".join(f"| `{c}/` | Locked consumer{' (optional inputs)' if c in kit['optional_consumers'] else ''} |"
                     for c in kit["required_consumers"] + kit["optional_consumers"] if c != ".")
    root_note = "| `package.json`, `package-lock.json` | The offline build environment for the package |"
    commands = "\n".join(" ".join(step) for step in rebuild_steps(contract, "rebuilt"))
    optional = ""
    if optional_missing:
        groups = {}
        for member in optional_missing:
            groups.setdefault(", ".join(f"`{u}/`" for u in sorted(refs[member]["users"])), []).append(member)
        lines = [f"- {users}: " + (", ".join(f"`{m}`" for m in members) if len(members) <= 5 else
                                   f"{len(members)} tarballs under `{posixpath.dirname(members[0])}/`")
                 for users, members in sorted(groups.items())]
        optional = ("## Optional inputs not included\n\nThese tarballs are locked by optional consumers but are not "
                    "redistributed in this kit. `RELEASE.json` lists each path under `optional_missing`. Add them "
                    "before installing those consumers.\n\n" + "\n".join(lines))
    entries["README.md"] = render(README_TEMPLATE.read_text("utf-8"), {
        "title": contract.title, "package_name": contract.pkg["name"], "package_version": contract.version,
        "revision": tree.revision, "tag": contract.tag, "consumer_rows": root_note + "\n" + rows,
        "package_archive": contract.assets["package"], "atlas_version": contract.atlas_version,
        "rebuild_commands": commands, "optional_inputs": optional, "package_dir": package_dir,
    }).encode("utf-8")
    extra = {"optional_missing": optional_missing}
    entries["RELEASE.json"] = release_manifest(contract, "source-kit", tree, sha256(package), sha256(atlas_html), entries, extra)
    entries["SHA256SUMS.txt"] = sums_text(entries)
    return entries, {"peers": {posixpath.basename(m): sha256(entries[m]) for m in included}, "optional_missing": optional_missing}


# ---------------------------------------------------------------- bundle

def bundle_header(path: Path):
    with Path(path).open("rb") as handle:
        head = handle.read(1 << 16)
    text = head.split(b"\n\n", 1)[0].decode("utf-8", "replace").split("\n")
    if text[0] not in ("# v2 git bundle", "# v3 git bundle"):
        raise Rejected(f"{Path(path).name} is not a Git bundle")
    prerequisites = [line for line in text[1:] if line.startswith("-")]
    heads = {}
    for line in text[1:]:
        if line and not line.startswith(("-", "@")):
            oid, _, ref = line.partition(" ")
            heads[ref] = oid
    return prerequisites, heads


def verify_bundle(path: Path, revision: str, branch: str, work: Path) -> tuple[Path, str]:
    """Clone the bundle into work/clone and return it. Raise Rejected on any mismatch."""
    name = Path(path).name
    prerequisites, heads = bundle_header(path)
    if prerequisites:
        raise Rejected(f"{name} depends on {len(prerequisites)} commits outside the bundle")
    expected = {"HEAD": revision, "refs/heads/" + branch: revision}
    if heads != expected:
        shown = ", ".join(f"{ref} {oid[:12]}" for ref, oid in sorted(heads.items())) or "nothing"
        raise Rejected(f"{name} advertises {shown}; expected HEAD and refs/heads/{branch} at {revision}")
    empty = work / "empty.git"
    try:
        git(work, "init", "--quiet", "--bare", "--object-format=" + object_format(revision), empty)
        git(empty, "bundle", "verify", "--quiet", Path(path).resolve())
        clone = work / "clone"
        git(work, "clone", "--quiet", Path(path).resolve(), clone)
        head = git(clone, "rev-parse", "HEAD").decode().strip()
        current = git(clone, "symbolic-ref", "--short", "HEAD").decode().strip()
        dirty = git(clone, "status", "--porcelain")
    except GitError as error:
        raise Rejected(f"{name} cannot be verified and cloned: {error}") from None
    if head != revision or current != branch or dirty:
        raise Rejected(f"{name} clones {current} at {head}; expected {branch} at {revision}")
    return clone, f"complete history; a fresh clone checks out {branch} at {revision}"


def make_bundle(repo: Path, revision: str, branch: str, dest: Path) -> None:
    objects = Path(git(repo, "rev-parse", "--path-format=absolute", "--git-path", "objects").decode().strip())
    with tempfile.TemporaryDirectory(prefix=".bundle-", dir=dest.parent) as work:
        publish = Path(work) / "publish.git"
        # A bare repository that borrows the objects through alternates advertises only
        # the release branch: no remotes, hooks, reflogs, tags or local configuration.
        git(work, "init", "--quiet", "--bare", "--object-format=" + object_format(revision), publish)
        (publish / "objects" / "info" / "alternates").write_text(str(objects) + "\n")
        git(publish, "update-ref", "refs/heads/" + branch, revision)
        git(publish, "symbolic-ref", "HEAD", "refs/heads/" + branch)
        tmp = Path(work) / dest.name
        git(publish, "bundle", "create", "--quiet", tmp, "HEAD", "refs/heads/" + branch)
        os.replace(tmp, dest)


# ---------------------------------------------------------------- verification

class Report:
    def __init__(self):
        self.checks = []

    def add(self, check_id, problems, detail=""):
        problems = [problems] if isinstance(problems, str) else list(problems)
        self.checks.append({"id": check_id, "ok": not problems, "detail": "; ".join(problems) if problems else detail})

    @property
    def passed(self):
        return bool(self.checks) and all(c["ok"] for c in self.checks)

    def print(self, stream=sys.stdout):
        for check in self.checks:
            print(("PASS " if check["ok"] else "FAIL ") + check["id"] + (": " + check["detail"] if check["detail"] else ""), file=stream)


def guarded(report, check_id, function, *args):
    try:
        result = function(*args)
    except Rejected as error:
        report.add(check_id, error.problems)
        return None
    except Exception as error:  # a malformed download must fail its check, not stop the report
        report.add(check_id, f"{type(error).__name__}: {error}")
        return None
    return result


def verify(contract: Contract, files: dict, revision: str, *, extras=(), receipt=None, github=None,
           tag_commit=None, rebuild=False) -> Report:
    report = Report()
    names = contract.assets
    data, sizes, digests = {}, {}, {}
    missing = [names[r] for r in ROLES if r not in files or not Path(files[r]).is_file()]
    report.add("asset-set", [f"missing {n}" for n in missing] + [f"unexpected {n}" for n in sorted(extras)],
               f"exactly the {len(ROLES)} contract files")
    for role, path in files.items():
        if Path(path).is_file():
            sizes[role], digests[role] = Path(path).stat().st_size, file_sha256(path)
            if role != "bundle":
                data[role] = Path(path).read_bytes()

    def checksums():
        if "checksums" not in data:
            raise Rejected("no checksum receipt")
        text = data["checksums"].decode("utf-8")
        if not text.endswith("\n") or "\r" in text:
            raise Rejected(f"{names['checksums']} must use LF line endings and end with a newline")
        listed, problems = {}, []
        for line in text[:-1].split("\n"):
            match = CHECKSUM_LINE.fullmatch(line)
            if not match:
                raise Rejected(f"{names['checksums']} has an unreadable line {line!r}")
            if match.group(2) in listed:
                problems.append(f"{match.group(2)} is listed twice")
            listed[match.group(2)] = match.group(1)
        expected = set(contract.payloads)
        problems += [f"{n} is not listed" for n in sorted(expected - set(listed))]
        problems += [f"{n} is not a release payload" for n in sorted(set(listed) - expected)]
        role_of = {v: k for k, v in names.items()}
        for name, digest in sorted(listed.items()):
            role = role_of.get(name)
            if role in digests and digests[role] != digest:
                problems.append(f"{name} has SHA-256 {digests[role]}, the receipt lists {digest}")
        values = [digests[role_of[n]] for n in contract.payloads if role_of[n] in digests]
        if len(set(values)) != len(values):
            problems.append("two payloads have the same SHA-256")
        if problems:
            raise Rejected(problems)
        return f"{len(listed)} distinct payload digests match"
    result = guarded(report, "checksums", checksums)
    if result:
        report.add("checksums", [], result)

    package_sha = digests.get("package", "")
    if "package" in data:
        report.add("package", check_package(contract, data["package"]),
                   f"{contract.pkg['name']}@{contract.version}, {sizes['package']} bytes")

    work = tempfile.TemporaryDirectory(prefix="gui3-container-verify-")
    tree = None
    try:
        if "bundle" in files and Path(files["bundle"]).is_file():
            outcome = guarded(report, "bundle", verify_bundle, Path(files["bundle"]), revision, contract.branch, Path(work.name))
            if outcome:
                clone, detail = outcome
                tree = Tree(clone, revision)
                report.add("bundle", [], detail)
        if tree is None:
            report.add("revision", f"no verified clone of {revision}; Git parity checks cannot run")

        if receipt is not None:
            report.add("receipt", guarded_list(check_receipt, contract, receipt, revision, tree, sizes, digests),
                       "revision, tree, sizes and digests match")
        runtime_files = None
        if "runtime" in data:
            runtime_files = guarded(report, "runtime", read_zip, data["runtime"], names["runtime"])
            if runtime_files is not None:
                report.add("runtime", guarded_list(check_runtime, contract, runtime_files, revision, tree, data, digests),
                           f"{len(runtime_files)} members; START-HERE.html links resolve inside the ZIP")
        if "source-kit" in data:
            kit_files = guarded(report, "source-kit", read_zip, data["source-kit"], names["source-kit"])
            if kit_files is not None:
                outcome = guarded(report, "source-kit", check_kit, contract, kit_files, revision, tree, data, digests)
                if outcome is not None:
                    report.add("source-kit", *outcome)
                if rebuild:
                    report.add("rebuild", guarded_list(check_rebuild, contract, kit_files, runtime_files, data.get("package")),
                               "offline npm install, package pack and both workbench builds reproduce the release")
        elif rebuild:
            report.add("rebuild", "no source kit to rebuild")
        if "atlas-html" in data:
            report.add("atlas-html", check_atlas_html(contract, data["atlas-html"]), f"standalone Atlas {contract.atlas_version}")
        if "atlas-html-zip" in data:
            report.add("atlas-html-zip", check_atlas_html_zip(contract, data["atlas-html-zip"]),
                       f"offline HTML collection for Atlas {contract.atlas_version}")
        if "atlas-source" in data:
            outcome = guarded(report, "atlas-source", check_atlas_source, contract, data["atlas-source"], tree)
            if outcome is not None:
                report.add("atlas-source", outcome[0], outcome[1] or f"Atlas {contract.atlas_version} source")
        if github is not None:
            report.add("github-release", guarded_list(check_github, contract, github, sizes, digests), "published asset names, sizes and digests match")
        if tag_commit is not None:
            report.add("tag", [] if tag_commit == revision else f"{contract.tag} resolves to {tag_commit}, not {revision}",
                       f"{contract.tag} resolves to {revision}")
    finally:
        work.cleanup()
    return report


def guarded_list(function, *args) -> list:
    try:
        return function(*args)
    except Rejected as error:
        return error.problems
    except Exception as error:  # a malformed download must fail its check, not stop the report
        return [f"{type(error).__name__}: {error}"]


def check_records(contract, files, kind, revision, tree, data, digests, what) -> list:
    problems = []
    if "RELEASE.json" not in files or "SHA256SUMS.txt" not in files:
        return [f"{what} lacks RELEASE.json or SHA256SUMS.txt"]
    manifest = parse_json(files["RELEASE.json"], what + " RELEASE.json")
    expected = {"kind": kind, "release": contract.release, "tag": contract.tag, "revision": revision}
    for key, value in expected.items():
        if manifest.get(key) != value:
            problems.append(f"{what} RELEASE.json records {key} {manifest.get(key)!r}, expected {value!r}")
    if tree is not None and manifest.get("tree") != tree.id:
        problems.append(f"{what} RELEASE.json records tree {manifest.get('tree')}, the bundle has {tree.id}")
    package, atlas = manifest.get("package") or {}, manifest.get("atlas") or {}
    if package.get("version") != contract.version or package.get("sha256") != digests.get("package"):
        problems.append(f"{what} RELEASE.json does not identify this {contract.assets['package']}")
    if atlas.get("version") != contract.atlas_version or atlas.get("sha256") != digests.get("atlas-html"):
        problems.append(f"{what} RELEASE.json does not identify this {contract.assets['atlas-html']}")
    members = {n: sha256(b) for n, b in files.items() if n not in GENERATED}
    if manifest.get("members") != members:
        problems.append(f"{what} RELEASE.json members differ from the archive")
    if files["SHA256SUMS.txt"] != sums_text(files):
        problems.append(f"{what} SHA256SUMS.txt differs from its members")
    return problems


def check_runtime(contract, files, revision, tree, data, digests) -> list:
    runtime, what = contract.runtime, contract.assets["runtime"]
    expected = {"START-HERE.html", *GENERATED, runtime["atlas_member"], runtime["package_member"]}
    expected |= {p["member"] for p in runtime["pages"]} | {f["member"] for f in runtime["files"]}
    problems = [f"{what} lacks {n}" for n in sorted(expected - set(files))]
    problems += [f"{what} has unexpected {n}" for n in sorted(set(files) - expected)]
    if problems:
        return problems
    problems += check_records(contract, files, "runtime", revision, tree, data, digests, what)
    if files[runtime["package_member"]] != data.get("package"):
        problems.append(f"{what} {runtime['package_member']} differs from {contract.assets['package']}")
    if files[runtime["atlas_member"]] != data.get("atlas-html"):
        problems.append(f"{what} {runtime['atlas_member']} differs from {contract.assets['atlas-html']}")
    for page in runtime["pages"]:
        problems += check_page(contract, page, files[page["member"]], digests.get("package", ""), f"{what} {page['member']}")
    if tree is not None:
        for member, (path, oid) in mapped_members(contract, tree, [], runtime["files"]).items():
            if tree.blob_id(files[member]) != oid:
                problems.append(f"{what} {member} differs from {path} at the revision")
    try:
        _, scan, found = scan_html(files["START-HERE.html"], what + " START-HERE.html")
    except Rejected as error:
        return problems + error.problems
    problems += found
    targets = set()
    for link in scan.anchors + [url for _, _, url in scan.resources]:
        if link.startswith("#"):
            continue
        if is_remote(link):
            problems.append(f"{what} START-HERE.html links to {link}; every route must open from disk")
            continue
        target = posixpath.normpath(unquote(urlsplit(link).path))
        if target not in files:
            problems.append(f"{what} START-HERE.html links to missing {link}")
        targets.add(target)
    required = {p["member"] for p in runtime["pages"]} | {runtime["atlas_member"]}
    problems += [f"{what} START-HERE.html does not link {n}" for n in sorted(required - targets)]
    return problems


def check_kit(contract, files, revision, tree, data, digests) -> tuple[list, str]:
    kit, what = contract.kit, contract.assets["source-kit"]
    problems = []
    try:
        problems += check_records(contract, files, "source-kit", revision, tree, data, digests, what)
    except Rejected as error:
        problems += error.problems
    if "README.md" not in files or revision.encode() not in files.get("README.md", b""):
        problems.append(f"{what} README.md does not name the revision")
    if files.get(kit["package_member"]) != data.get("package"):
        problems.append(f"{what} {kit['package_member']} differs from {contract.assets['package']}")
    package_json = posixpath.join(contract.package_tree["to"], "package.json")
    try:
        manifest = parse_json(files[package_json], what + " " + package_json) if package_json in files else {}
    except Rejected as error:
        problems += error.problems
        manifest = {}
    if (manifest.get("name"), manifest.get("version")) != (contract.pkg["name"], contract.version):
        problems.append(f"{what} {package_json} is {manifest.get('name')}@{manifest.get('version')}, "
                        f"expected {contract.pkg['name']}@{contract.version}")
    registry = contract.pkg.get("registry_member", "").replace("package/", contract.package_tree["to"] + "/", 1)
    if registry and registry in files:
        problems += check_registry(contract, files[registry], f"{what} {registry}")
    try:
        refs, found = consumer_refs(contract, files.get)
        problems += found + check_vendor(refs, files.get)
    except Rejected as error:
        problems += error.problems
        refs = {}
    manifest_records = {}
    try:
        manifest_records = parse_json(files.get("RELEASE.json", b"{}"), what + " RELEASE.json")
    except Rejected:
        pass
    optional_missing = set(manifest_records.get("optional_missing") or [])
    generated = {"README.md", *GENERATED}
    tarballs = {n for n in files if n.endswith(".tgz") and n not in generated}
    problems += [f"{what} has unreferenced tarball {n}" for n in sorted(tarballs - set(refs))]
    absent = {m for m, r in refs.items() if not r["required"] and m not in files}
    if absent != optional_missing:
        problems.append(f"{what} RELEASE.json optional_missing does not match the absent optional tarballs")
    detail = f"{len(files)} members, {len(tarballs)} vendored tarballs"
    if tree is not None:
        try:
            expected = mapped_members(contract, tree, kit["trees"], kit["files"])
        except Rejected as error:
            return problems + error.problems, detail
        sourced = {n for n in files if n not in generated and n not in tarballs}
        problems += [f"{what} lacks {n} from the revision" for n in sorted(set(expected) - sourced)]
        problems += [f"{what} has {n}, which is not at the revision" for n in sorted(sourced - set(expected))]
        changed = [n for n in sorted(sourced & set(expected)) if tree.blob_id(files[n]) != expected[n][1]]
        problems += [f"{what} {n} differs from {expected[n][0]} at the revision" for n in changed]
        detail += f"; {len(expected)} source files equal the revision"
    return problems, detail


def check_receipt(contract, receipt, revision, tree, sizes, digests) -> list:
    problems = []
    expected = {"schema": "gui3-container-release-receipt/v1", "release": contract.release, "tag": contract.tag, "revision": revision}
    for key, value in expected.items():
        if receipt.get(key) != value:
            problems.append(f"receipt {key} is {receipt.get(key)!r}, expected {value!r}")
    if tree is not None and receipt.get("tree") != tree.id:
        problems.append(f"receipt tree is {receipt.get('tree')}, the bundle has {tree.id}")
    listed = {a.get("role"): a for a in receipt.get("assets") or []}
    if set(listed) != set(ROLES) or len(receipt.get("assets") or []) != len(ROLES):
        problems.append("receipt does not list exactly the eight release files")
    for role, asset in sorted(listed.items()):
        if asset.get("name") != contract.assets.get(role):
            problems.append(f"receipt names {asset.get('name')} for {role}")
        elif role in sizes and (asset.get("size"), asset.get("sha256")) != (sizes[role], digests[role]):
            problems.append(f"{asset['name']} is {sizes[role]} bytes {digests[role]}, the receipt records "
                            f"{asset.get('size')} bytes {asset.get('sha256')}")
    return problems


def check_github(contract, release, sizes, digests) -> list:
    problems = []
    if release.get("tag_name") != contract.tag:
        problems.append(f"GitHub release tag is {release.get('tag_name')}, expected {contract.tag}")
    if release.get("draft") is not False or release.get("prerelease") is not False:
        problems.append("GitHub release must be published with draft and prerelease both false")
    assets = {a.get("name"): a for a in release.get("assets") or []}
    role_of = {v: k for k, v in contract.assets.items()}
    problems += [f"GitHub release lacks {n}" for n in contract.order if n not in assets]
    problems += [f"GitHub release has unexpected asset {n}" for n in sorted(set(assets) - set(contract.order))]
    for name, asset in sorted(assets.items()):
        role = role_of.get(name)
        if role not in sizes:
            continue
        if asset.get("state", "uploaded") != "uploaded":
            problems.append(f"GitHub asset {name} is {asset.get('state')}")
        if asset.get("size") != sizes[role]:
            problems.append(f"GitHub asset {name} is {asset.get('size')} bytes, the local file {sizes[role]}")
        if asset.get("digest") and asset["digest"] != "sha256:" + digests[role]:
            problems.append(f"GitHub asset {name} reports {asset['digest']}, the local file sha256:{digests[role]}")
    return problems


def check_rebuild(contract, kit_files, runtime_files, package) -> list:
    npm = shutil.which("npm")
    if not npm:
        return ["npm is not on PATH; install Node.js 22.13 or later to rebuild"]
    problems = []
    with tempfile.TemporaryDirectory(prefix="gui3-container-rebuild-") as work:
        root = Path(work) / "kit"
        for name, content in kit_files.items():
            target = root / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content)
        packed = Path(work) / "packed"
        packed.mkdir()
        env = {**os.environ, "npm_config_cache": str(Path(work) / "npm-cache"), "npm_config_update_notifier": "false",
               "npm_config_audit": "false", "npm_config_fund": "false"}
        env.pop("npm_config_prefix", None)
        pages = {p["consumer"]: p for p in contract.kit["rebuild"]["pages"]}
        for step in rebuild_steps(contract, str(packed)):
            process = subprocess.run([npm, *step[1:]], cwd=root, env=env, capture_output=True, text=True)
            if process.returncode:
                tail = (process.stdout + process.stderr).strip().splitlines()[-6:]
                return [f"`{' '.join(step)}` failed: " + " | ".join(tail)]
        tarballs = list(packed.glob("*.tgz"))
        if len(tarballs) != 1:
            problems.append(f"npm pack produced {len(tarballs)} tarballs")
        elif package is not None:
            rebuilt, released = read_tgz(tarballs[0].read_bytes(), "rebuilt package"), read_tgz(package, "release package")
            differ = sorted(n for n in set(rebuilt) | set(released) if rebuilt.get(n) != released.get(n))
            if differ:
                problems.append(f"the rebuilt package differs from {contract.assets['package']} in {', '.join(differ[:5])}")
        for consumer, page in pages.items():
            outputs = sorted((root / consumer / "dist").glob("*.html"))
            if len(outputs) != 1:
                problems.append(f"{consumer} build wrote {len(outputs)} HTML pages to dist/, expected one")
                continue
            member = contract.pages[page["page"]]["member"]
            if runtime_files is not None and runtime_files.get(member) != outputs[0].read_bytes():
                problems.append(f"{consumer}/dist/{outputs[0].name} differs from runtime {member} "
                                f"({sha256(outputs[0].read_bytes())[:12]} vs {sha256(runtime_files.get(member, b''))[:12]})")
    return problems


# ---------------------------------------------------------------- assemble

def resolve_repo(path) -> Path:
    try:
        top = git(path, "rev-parse", "--show-toplevel").decode().strip()
    except GitError as error:
        raise InputError(f"{path} is not a Git checkout: {error}") from None
    return Path(top)


def check_revision(repo: Path, revision: str, contract: Contract) -> str:
    if not FULL_SHA.fullmatch(revision):
        raise InputError("--revision must be the full 40- or 64-character commit SHA of the tested revision")
    if git(repo, "rev-parse", "--is-shallow-repository").strip() == b"true":
        raise Rejected(f"{repo} is a shallow clone; fetch the complete history so the bundle needs no prerequisites")
    try:
        resolved = git(repo, "rev-parse", "--verify", "--quiet", revision + "^{commit}").decode().strip()
    except GitError:
        raise InputError(f"Commit {revision} is not in {repo}; fetch it first") from None
    if resolved != revision:
        raise InputError(f"{revision} does not name a commit")
    process = subprocess.run(["git", "-C", str(repo), "rev-parse", "--verify", "--quiet", f"refs/tags/{contract.tag}^{{commit}}"],
                             capture_output=True, text=True)
    if process.returncode == 0:
        tagged = process.stdout.strip()
        if tagged != revision:
            raise Rejected(f"{contract.tag} already resolves to {tagged}, not {revision}; publish the tested revision under a new tag")
        return "the tag already resolves to this revision"
    return "the tag does not exist yet"


def peer_index(directories) -> dict:
    index = {}
    for directory in directories:
        directory = Path(directory)
        if not directory.is_dir():
            raise InputError(f"--peers {directory} is not a directory")
        for path in sorted(directory.glob("*.tgz")):
            if path.name in index and file_sha256(index[path.name]) != file_sha256(path):
                raise Rejected(f"Two different {path.name} tarballs are in --peers")
            index.setdefault(path.name, path)
    return index


def read_input(path, what) -> bytes:
    try:
        return Path(path).read_bytes()
    except OSError as error:
        raise InputError(f"Cannot read {what} {path}: {error}") from None


def assemble(args) -> int:
    contract = Contract(args.contract)
    repo = resolve_repo(args.repo)
    revision = args.revision.strip().lower()
    tag_state = check_revision(repo, revision, contract)
    tree = Tree(repo, revision)
    package = read_input(args.package, "--package")
    pages = {}
    for item in args.page:
        page_id, _, path = item.partition("=")
        if page_id not in contract.pages or not path:
            raise InputError(f"Use --page ID=PATH with one of: {', '.join(contract.pages)}")
        pages[page_id] = read_input(path, f"--page {page_id}")
    if set(pages) != set(contract.pages):
        raise InputError("Supply --page for each workbench: " + ", ".join(sorted(set(contract.pages) - set(pages))))
    atlas = {role: read_input(Path(args.atlas_dir) / contract.assets[role], "Atlas download")
             for role in ("atlas-html", "atlas-html-zip", "atlas-source")}
    peers = peer_index(args.peers)

    problems = check_package(contract, package)
    for page_id, content in pages.items():
        problems += check_page(contract, contract.pages[page_id], content, sha256(package), f"--page {page_id}")
    problems += check_atlas_html(contract, atlas["atlas-html"]) + check_atlas_html_zip(contract, atlas["atlas-html-zip"])
    problems += check_atlas_source(contract, atlas["atlas-source"], tree)[0]
    try:
        kit, kit_inputs = compose_kit(contract, tree, package, atlas["atlas-html"], peers)
        runtime = compose_runtime(contract, tree, pages, package, atlas["atlas-html"])
    except Rejected as error:
        problems += error.problems
    if problems:
        raise Rejected(problems)

    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    final, staging = out / "assets", out / f".staging-{revision[:12]}"
    staging.mkdir(exist_ok=True)
    for leftover in staging.glob(".tmp-*"):
        leftover.unlink()
    for leftover in staging.glob(".bundle-*"):
        shutil.rmtree(leftover, ignore_errors=True)
    print(f"Assembling {contract.release} for {revision} ({tag_state}) in {staging}")
    contents = {"package": package, **atlas}
    archives = {"runtime": runtime, "source-kit": kit}
    stop = os.environ.get(STOP_AFTER)
    for role in STAGE_ORDER:
        dest = staging / contract.assets[role]
        reused = False
        if role in contents:
            reused = dest.is_file() and file_sha256(dest) == sha256(contents[role])
            if not reused:
                write_atomic(dest, contents[role])
        elif role == "bundle":
            if dest.is_file():
                with tempfile.TemporaryDirectory(prefix="gui3-container-bundle-") as work:
                    try:
                        verify_bundle(dest, revision, contract.branch, Path(work))
                        reused = True
                    except Rejected:
                        reused = False
            if not reused:
                make_bundle(repo, revision, contract.branch, dest)
        elif role in archives:
            if dest.is_file():
                try:
                    reused = read_zip(dest.read_bytes(), dest.name) == archives[role]
                except Rejected:
                    reused = False
            if not reused:
                write_atomic(dest, write_zip(archives[role]))
        else:
            text = "".join(f"{file_sha256(staging / n)}  {n}\n" for n in contract.payloads).encode()
            reused = dest.is_file() and dest.read_bytes() == text
            if not reused:
                write_atomic(dest, text)
        print(f"{'reused' if reused else 'staged'} {dest.name} {dest.stat().st_size} bytes {file_sha256(dest)}")
        if stop == role:
            print(f"Stopped after {role} because {STOP_AFTER} is set. Rerun the same command to resume.")
            return 3

    staged = {role: staging / contract.assets[role] for role in ROLES}
    extras = [p.name for p in staging.iterdir() if p.name not in contract.order]
    report = verify(contract, staged, revision, extras=extras)
    report.print()
    if not report.passed:
        print(f"NOT VERIFIED {contract.release}: the staged files stay in {staging}")
        return 1
    if final.exists():
        current = {p.name: file_sha256(p) for p in final.iterdir()}
        wanted = {n: file_sha256(staging / n) for n in contract.order}
        if current != wanted:
            raise Rejected(f"{final} already holds a different release set; remove it or choose another --out")
        shutil.rmtree(staging)
        state = "unchanged"
    else:
        os.replace(staging, final)
        state = "assembled"
    receipt = {
        "schema": "gui3-container-release-receipt/v1",
        "release": contract.release,
        "title": contract.title,
        "repository": contract.repository,
        "tag": contract.tag,
        "revision": revision,
        "tree": tree.id,
        "bundle": {"branch": contract.branch, "heads": ["HEAD", "refs/heads/" + contract.branch]},
        "package": {"name": contract.pkg["name"], "version": contract.version},
        "atlas": {"name": contract.atlas["name"], "version": contract.atlas_version},
        "contract_sha256": contract.sha256,
        "assets": [{"role": role, "name": contract.assets[role], "size": (final / contract.assets[role]).stat().st_size,
                    "sha256": file_sha256(final / contract.assets[role])} for role in ROLES],
        "checksums": {"name": contract.assets["checksums"], "covers": contract.payloads},
        "inputs": {"pages": {page_id: sha256(content) for page_id, content in sorted(pages.items())}, **kit_inputs},
    }
    write_atomic(out / "receipt.json", json_bytes(receipt))
    print(f"VERIFIED {contract.release} at {revision}: {len(ROLES)} files {state} in {final}")
    print(f"Receipt: {out / 'receipt.json'}")
    return 0


def run_verify(args) -> int:
    contract = Contract(args.contract)
    revision = args.revision.strip().lower()
    if not FULL_SHA.fullmatch(revision):
        raise InputError("--revision must be the full commit SHA")
    directory = Path(args.assets)
    if not directory.is_dir():
        raise InputError(f"--assets {directory} is not a directory")
    files = {role: directory / name for role, name in contract.assets.items()}
    extras = [p.name for p in directory.iterdir() if p.name not in contract.order]

    def load(path, what):
        if path is None:
            return None
        try:
            return json.loads(Path(path).read_text("utf-8"))
        except (OSError, json.JSONDecodeError) as error:
            raise InputError(f"Cannot read {what} {path}: {error}") from None
    tag_commit = args.tag_commit.strip().lower() if args.tag_commit else None
    report = verify(contract, files, revision, extras=extras, receipt=load(args.receipt, "--receipt"),
                    github=load(args.github_release, "--github-release"), tag_commit=tag_commit, rebuild=args.rebuild)
    report.print()
    failed = [c for c in report.checks if not c["ok"]]
    if args.json_out:
        Path(args.json_out).write_text(json.dumps({"release": contract.release, "revision": revision, "verified": report.passed,
                                                   "checks": report.checks}, indent=2) + "\n", "utf-8")
    if report.passed:
        print(f"VERIFIED {contract.release} at {revision}: {len(report.checks)} checks passed")
        return 0
    print(f"NOT VERIFIED {contract.release}: {len(failed)} of {len(report.checks)} checks failed")
    return 1


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    a = commands.add_parser("assemble", help="stage, verify and receipt the eight release files")
    a.add_argument("--contract", default=DEFAULT_CONTRACT, type=Path, help="release contract JSON")
    a.add_argument("--repo", default=".", type=Path, help="complete (non-shallow) Git checkout containing the revision")
    a.add_argument("--revision", required=True, help="full SHA of the tested default-branch commit")
    a.add_argument("--package", required=True, type=Path, help="npm pack output for the package")
    a.add_argument("--page", action="append", default=[], metavar="ID=PATH", help="built workbench page; repeat per contract page")
    a.add_argument("--atlas-dir", required=True, type=Path, help="Atlas dist/downloads directory holding the three Atlas files")
    a.add_argument("--peers", action="append", default=[], type=Path, help="directory of peer tarballs; repeatable")
    a.add_argument("--out", required=True, type=Path, help="output directory; receives assets/ and receipt.json")
    v = commands.add_parser("verify", help="check eight staged or downloaded release files offline")
    v.add_argument("--contract", default=DEFAULT_CONTRACT, type=Path, help="release contract JSON")
    v.add_argument("--assets", required=True, type=Path, help="directory that holds exactly the eight files")
    v.add_argument("--revision", required=True, help="full SHA the release must advertise")
    v.add_argument("--receipt", type=Path, help="receipt.json written by assemble")
    v.add_argument("--github-release", type=Path, help="JSON from gh api repos/OWNER/REPO/releases/tags/TAG")
    v.add_argument("--tag-commit", help="commit the published tag resolves to, e.g. from gh api .../commits/TAG --jq .sha")
    v.add_argument("--rebuild", action="store_true", help="also rebuild the source kit offline with npm")
    v.add_argument("--json-out", type=Path, help="write the check results as JSON")
    args = parser.parse_args(argv)
    try:
        return assemble(args) if args.command == "assemble" else run_verify(args)
    except InputError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    except Rejected as error:
        for problem in error.problems:
            print(f"REJECTED {problem}", file=sys.stderr)
        return 1
    except GitError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
