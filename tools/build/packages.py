"""Deterministic npm-style tarballs for every workspace package (GUI3-LAW-002).

    python3 -m tools.build.packages --ref HEAD [--out-dir DIR]     pack all catalog packages from the tracked tree
    python3 -m tools.build.packages --ref HEAD --write-catalog      record packedSha256/packedTarSha256 in the catalog
    python3 -m tools.build.packages --ref HEAD --check              fail when a recorded digest no longer matches

Each tarball holds `package/<path>` for the files npm would publish (package.json, README*, LICENSE*, NOTICE* and the
`files` entries; every tracked file when `files` is absent), read from git blobs at the ref, sorted, with fixed mode,
owner and mtime, then gzip-compressed with mtime 0. `packedTarSha256` (the uncompressed tar) is the portable identity;
`packedSha256` is the digest of the .tgz release asset built by `python3 -m tools.build`.
"""
from __future__ import annotations

import argparse
import gzip
import hashlib
import io
import json
import re
import subprocess
import sys
import tarfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOG = "config/package-catalog.json"
MTIME = 499162500  # 1985-10-26T08:15:00Z, the fixed timestamp npm pack uses
ALWAYS = re.compile(r"^(?:package\.json|README[^/]*|LICEN[CS]E[^/]*|NOTICE[^/]*)$", re.I)
NEVER = re.compile(r"(?:^|/)(?:node_modules|\.git)(?:/|$)|(?:^|/)package-lock\.json$")


def git(*args: str) -> bytes:
    return subprocess.run(["git", "-C", str(ROOT), *args], check=True, capture_output=True).stdout


def tree(ref: str, prefix: str) -> list[tuple[str, int]]:
    out = []
    for line in git("ls-tree", "-r", "-z", "--full-tree", ref, "--", prefix).split(b"\0"):
        if not line:
            continue
        meta, path = line.split(b"\t", 1)
        mode, kind, _ = meta.split()
        if kind == b"blob" and mode in (b"100644", b"100755"):
            out.append((path.decode(), 0o755 if mode == b"100755" else 0o644))
    return sorted(out)


def blob(ref: str, path: str) -> bytes:
    return git("show", f"{ref}:{path}")


def published(rel: str, files: list[str] | None) -> bool:
    if NEVER.search(rel):
        return False
    if ALWAYS.match(rel) or files is None:
        return True
    for entry in files:
        entry = entry.strip("./").rstrip("/") if entry not in (".", "./") else ""
        if not entry or rel == entry or rel.startswith(entry + "/"):
            return True
    return False


def tarball_name(name: str, version: str) -> str:
    return f"{name.lstrip('@').replace('/', '-')}-{version}.tgz"


def pack(ref: str, directory: str) -> tuple[bytes, bytes, list[str]]:
    """(tgz, tar, files) for the package directory at ref."""
    manifest = json.loads(blob(ref, f"{directory}/package.json"))
    files = manifest.get("files")
    entries = [(path[len(directory) + 1:], mode) for path, mode in tree(ref, directory)]
    chosen = [(rel, mode) for rel, mode in entries if published(rel, files)]
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w", format=tarfile.USTAR_FORMAT) as tf:
        for rel, mode in chosen:
            data = blob(ref, f"{directory}/{rel}")
            info = tarfile.TarInfo(f"package/{rel}")
            info.size, info.mode, info.mtime = len(data), mode, MTIME
            info.uid = info.gid = 0
            info.uname = info.gname = ""
            tf.addfile(info, io.BytesIO(data))
    tar = buf.getvalue()
    out = io.BytesIO()
    with gzip.GzipFile(fileobj=out, mode="wb", compresslevel=9, mtime=0, filename="") as gz:
        gz.write(tar)
    return out.getvalue(), tar, [rel for rel, _ in chosen]


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def pack_all(ref: str) -> list[dict]:
    catalog = json.loads(blob(ref, CATALOG))
    out = []
    for p in catalog["packages"]:
        tgz, tar, files = pack(ref, p["directory"])
        out.append({"name": p["name"], "version": p["version"], "directory": p["directory"], "file": tarball_name(p["name"], p["version"]),
                    "files": len(files), "bytes": len(tgz), "sha256": sha256(tgz), "tarSha256": sha256(tar), "data": tgz})
    return out


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="python3 -m tools.build.packages", description=__doc__.splitlines()[0])
    parser.add_argument("--ref", default="HEAD")
    parser.add_argument("--out-dir")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--write-catalog", action="store_true")
    mode.add_argument("--check", action="store_true")
    args = parser.parse_args(argv)
    ref = git("rev-parse", args.ref).decode().strip()
    packs = pack_all(ref)
    if args.out_dir:
        out = Path(args.out_dir)
        out.mkdir(parents=True, exist_ok=True)
        for p in packs:
            (out / p["file"]).write_bytes(p["data"])
    path = ROOT / CATALOG
    catalog = json.loads(path.read_text(encoding="utf-8"))
    by_name = {p["name"]: p for p in packs}
    if args.write_catalog:
        for entry in catalog["packages"]:
            p = by_name[entry["name"]]
            entry["packedTarSha256"], entry["packedSha256"] = p["tarSha256"], p["sha256"]
            if not entry.get("packageSha256"):
                entry["packageSha256"] = p["sha256"]
        path.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    problems, warnings = [], []
    if args.check:
        for entry in catalog["packages"]:
            p = by_name.get(entry["name"])
            if p is None or entry.get("packedTarSha256") != p["tarSha256"]:
                problems.append(f"{entry['name']}: packed tarball changed (run python3 -m tools.build.packages --write-catalog)")
            elif entry.get("packedSha256") != p["sha256"]:
                warnings.append(f"{entry['name']}: same tar, different gzip stream (zlib build differs)")
            if not re.fullmatch(r"[0-9a-f]{64}", entry.get("packageSha256") or ""):
                problems.append(f"{entry['name']}: packageSha256 is null or invalid")
    print(json.dumps({"ref": ref, "packages": len(packs), "problems": problems, "warnings": warnings,
                      "tarballs": {p["file"]: p["sha256"] for p in packs}}, indent=2))
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
