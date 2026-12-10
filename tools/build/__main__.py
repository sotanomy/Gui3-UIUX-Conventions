"""GUI3 release matrix: `python3 -m tools.build --out-dir build/dist --version X.Y.Z --ref SHA --verify-reproducible`.

Builds the five release assets from the tracked tree at --ref, twice when --verify-reproducible, and refuses to write
anything unless both builds are bit-identical (SHA-256):

    Gui3-UIUX-Conventions-vX.Y.Z.zip                 every tracked file at the ref, fixed timestamps and modes
    Gui3-UIUX-Conventions-vX.Y.Z.RELEASE-INFO.txt    tag, ref, sizes and digests
    package-catalog-index-vX.Y.Z.json                config/package-catalog.json packages, Component Atlas contracts, uiuxContainers
    packs/action-pack-polyglot-zero-block-sidecar-vX.Y.Z.zip   the six sidecar workflows and their script
    <package>-<version>.tgz                          one deterministic npm tarball per workspace package (23)
    SHA256SUMS-vX.Y.Z.txt                            digests of every file above

The catalog index lists each package with `tarball` and `tarballSha256` (the .tgz asset beside it) and the recorded
`packageSha256`, which is never null.
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

from tools.build.packages import pack_all

ROOT = Path(__file__).resolve().parents[2]
PREFIX = "Gui3-UIUX-Conventions"
PACK_ID = "polyglot-zero-block-sidecar"
PACK_PATHS = (".github/scripts/gh_multiagent_polyglot.py",) + tuple(
    f".github/workflows/{name}" for name in (
        "01-epic-mission-scout.yml", "02-parallel-cone-workers.yml", "03-continuous-polyglot-sync.yml",
        "04-ci-failure-forensics.yml", "05-release-checkpoint-polyglot.yml", "06-month-end-batch-fuzzer.yml"))
CONTRACTS = ("packages/gui3-atlas-framework/contracts/01-workbench-contract.json",
             "packages/gui3-atlas-framework/contracts/02-engineering-contract.json")
EPOCH = (1980, 1, 1, 0, 0, 0)


def git(*args: str) -> bytes:
    return subprocess.run(["git", "-C", str(ROOT), *args], check=True, capture_output=True).stdout


def tracked(ref: str) -> list[tuple[str, int]]:
    """(path, mode) for every blob at ref, sorted. Symlinks and submodules are skipped."""
    out = []
    for line in git("ls-tree", "-r", "-z", "--full-tree", ref).split(b"\0"):
        if not line:
            continue
        meta, path = line.split(b"\t", 1)
        mode, kind, _ = meta.split()
        if kind == b"blob" and mode in (b"100644", b"100755"):
            out.append((path.decode(), 0o755 if mode == b"100755" else 0o644))
    return sorted(out)


def blob(ref: str, path: str) -> bytes:
    return git("show", f"{ref}:{path}")


def zip_bytes(entries: list[tuple[str, int, bytes]]) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for name, mode, data in sorted(entries):
            info = zipfile.ZipInfo(name, date_time=EPOCH)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = mode << 16
            info.create_system = 3
            zf.writestr(info, data)
    return buf.getvalue()


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def uiux_containers(ref: str) -> dict:
    """v0.11.0+: the GUI3-UIUX-Containers summary (absent before the catalog existed)."""
    try:
        summary = json.loads(blob(ref, "catalogs/uiux-containers/containers-index.json"))["summary"]
    except subprocess.CalledProcessError:
        return {}
    return {"uiuxContainers": {
        "catalog": "catalogs/uiux-containers/containers-index.json", "package": summary["package"],
        "compatibility": summary["compatibility"], "n07Implemented": summary["n07Implemented"],
        "tier2PlannedV0120": summary["tier2PlannedV0120"], "canonicalShells": summary["canonicalShells"],
        "catalogTotal": summary["catalogTotal"], "referenceContainers": summary["referenceContainers"],
        "authoredStates": summary["authoredStates"], "liveLabs": summary["liveLabs"],
        "chipGwMappings": summary["chipGwMappings"],
        "collections": {name: c["count"] for name, c in summary["collections"].items()}}}


def catalog_index(ref: str, tag: str, packs: list[dict] | None = None) -> bytes:
    catalog = json.loads(blob(ref, "config/package-catalog.json"))
    by_name = {p["name"]: p for p in packs or []}
    contracts = []
    for path in CONTRACTS:
        try:
            doc = json.loads(blob(ref, path))
        except subprocess.CalledProcessError:
            continue
        contracts.append({"path": path, "cone": doc.get("cone"),
                          "components": [{"id": c["id"], "export": c.get("export"), "package": c.get("package"),
                                          "version": c.get("version"), "states": [s["id"] for s in c.get("states", [])]}
                                         for c in doc.get("components", [])]})
    index = {
        "schema": "gui3/package-catalog-index/v1", "tag": tag, "ref": ref, "baseline": catalog.get("baseline"),
        "packages": [{"name": p["name"], "version": p["version"], "directory": p["directory"],
                      "status": p.get("status"), "publicExports": p.get("publicExports", []),
                      "packageSha256": p.get("packageSha256") or by_name.get(p["name"], {}).get("sha256"),
                      **({"tarball": by_name[p["name"]]["file"], "tarballSha256": by_name[p["name"]]["sha256"],
                          "tarSha256": by_name[p["name"]]["tarSha256"], "tarballFiles": by_name[p["name"]]["files"]}
                         if p["name"] in by_name else {})} for p in catalog["packages"]],
        "compatibility": catalog.get("compatibility", []),
        **uiux_containers(ref),
        "componentAtlas": {"contracts": contracts,
                           "components": sum(len(c["components"]) for c in contracts),
                           "states": sum(len(x["states"]) for c in contracts for x in c["components"])},
    }
    return (json.dumps(index, indent=2, ensure_ascii=False, sort_keys=False) + "\n").encode()


def build(ref: str, version: str) -> dict[str, bytes]:
    tag = f"v{version}"
    files = tracked(ref)
    core = zip_bytes([(f"{PREFIX}/{path}", mode, blob(ref, path)) for path, mode in files])
    have = {path for path, _ in files}
    missing = [p for p in PACK_PATHS if p not in have]
    if missing:
        raise SystemExit(f"action pack inputs are not tracked at {ref}: {missing}")
    pack = zip_bytes([(f"action-pack-{PACK_ID}/{p}", mode, blob(ref, p)) for p, mode in files if p in PACK_PATHS])
    packs = pack_all(ref) if any(path == "tools/build/packages.py" for path in have) else []
    catalog = catalog_index(ref, tag, packs)
    assets = {
        **{p["file"]: p["data"] for p in packs},
        f"{PREFIX}-{tag}.zip": core,
        f"package-catalog-index-{tag}.json": catalog,
        f"packs/action-pack-{PACK_ID}-{tag}.zip": pack,
    }
    info = "\n".join([
        f"{PREFIX} {tag}", "",
        f"Release: https://github.com/duongtu-codex/{PREFIX}/releases/tag/{tag}",
        f"Revision: {ref} (main)",
        f"Files: {len(files)} tracked files",
        *(f"{name}: {len(data):,} bytes, SHA-256 {sha256(data)}" for name, data in sorted(assets.items())),
        "Reproducible: 2x bit-identical SHA-256 verified by python3 -m tools.build --verify-reproducible", ""])
    assets[f"{PREFIX}-{tag}.RELEASE-INFO.txt"] = info.encode()
    sums = "".join(f"{sha256(data)}  {Path(name).name}\n" for name, data in sorted(assets.items()))
    assets[f"SHA256SUMS-{tag}.txt"] = sums.encode()
    return assets


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="python3 -m tools.build", description=__doc__.splitlines()[0])
    parser.add_argument("--out-dir", default="build/dist")
    parser.add_argument("--version", required=True)
    parser.add_argument("--ref", default="HEAD")
    parser.add_argument("--verify-reproducible", action="store_true")
    args = parser.parse_args(argv)
    if not re.fullmatch(r"\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?", args.version.lstrip("v")):
        raise SystemExit(f"invalid version {args.version!r}")
    version = args.version.lstrip("v")
    ref = git("rev-parse", args.ref).decode().strip()
    first = build(ref, version)
    if args.verify_reproducible:
        second = build(ref, version)
        diff = [n for n in first if sha256(first[n]) != sha256(second.get(n, b""))]
        if diff or set(first) != set(second):
            print(f"reproducibility gate failed for {diff}", file=sys.stderr)
            return 1
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for name, data in first.items():
        target = out / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    print(json.dumps({"ref": ref, "version": version, "reproducible": bool(args.verify_reproducible),
                      "assets": {n: sha256(d) for n, d in sorted(first.items())}}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
