"""Verify the GUI3 Dev package lock using the five original developer kit ZIPs."""
import argparse
import hashlib
import io
import json
import sys
import tarfile
import zipfile
from pathlib import Path, PurePosixPath


def digest(data):
    return hashlib.sha256(data).hexdigest()


def read_npm_identity(data):
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as archive:
        manifests = [entry for entry in archive if entry.name == "package/package.json"]
        if len(manifests) != 1 or not manifests[0].isfile():
            raise ValueError("expected one regular package/package.json")
        package = json.load(archive.extractfile(manifests[0]))
        if not isinstance(package, dict):
            raise ValueError("package/package.json must be an object")
        name, version = package.get("name"), package.get("version")
        if not isinstance(name, str) or not name or not isinstance(version, str) or not version:
            raise ValueError("missing npm name or version")
        return f"{name}@{version}"


def inspect_kit(kit_path, spec, packages, variants, errors):
    node = spec["node"]
    result = {"file": spec["filename"], "occurrences": []}

    def problem(message):
        errors.append(f"{node}: {message}")

    if not kit_path.is_file():
        problem(f"missing kit {kit_path.name}")
        return result
    data = kit_path.read_bytes()
    result["sha256"] = digest(data)
    if result["sha256"] != spec["sha256"]:
        problem(f"outer ZIP SHA-256 differs: {result['sha256']}")
    expected = spec["occurrences"]
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            seen = set()
            for member in archive.infolist():
                path = member.filename
                if member.is_dir() or not path.lower().endswith((".tgz", ".tar.gz")):
                    continue
                if path in seen:
                    problem(f"duplicate ZIP entry {path}")
                seen.add(path)
                if path not in expected:
                    problem(f"unexpected npm archive {path}")
                try:
                    blob = archive.read(member)
                    identity = read_npm_identity(blob)
                    sha = digest(blob)
                except (OSError, EOFError, UnicodeError, tarfile.TarError, ValueError, KeyError) as exc:
                    problem(f"{path}: invalid npm archive ({exc})")
                    continue
                result["occurrences"].append({"path": path, "identity": identity, "sha256": sha})
                variants.setdefault(identity, {}).setdefault(sha, []).append(f"{node}/{path}")
                if path in expected and expected[path] != identity:
                    problem(f"{path}: expected {expected[path]}, found {identity}")
                if identity not in packages:
                    problem(f"{path}: unrecognized identity {identity}")
                elif sha != packages[identity]["sha256"]:
                    problem(f"{path}: {identity} differs from its locked SHA-256")
            for missing in sorted(set(expected) - seen):
                problem(f"missing npm archive {missing}")
    except (OSError, EOFError, zipfile.BadZipFile, RuntimeError) as exc:
        problem(f"unreadable ZIP ({exc})")
    return result


def verify(lock, inputs):
    if lock["format"] != 1:
        raise ValueError("unsupported manifest format")
    packages, errors, variants, kits = lock["packages"], [], {}, []
    for spec in lock["kits"]:
        filename = spec["filename"]
        if PurePosixPath(filename).name != filename or "\\" in filename:
            raise ValueError("kit filename must be a basename")
        kits.append(inspect_kit(inputs / filename, spec, packages, variants, errors))
    for identity, by_hash in sorted(variants.items()):
        if len(by_hash) > 1:
            locations = "; ".join(f"{sha} at {', '.join(paths)}" for sha, paths in by_hash.items())
            errors.append(f"SAME IDENTITY, DIFFERENT BYTES: {identity}: {locations}")
    for identity in sorted(set(packages) - set(variants)):
        errors.append(f"locked identity absent from inputs: {identity}")
    return {"ok": not errors, "kits_checked": sum("sha256" in kit for kit in kits),
            "occurrences": sum(len(kit["occurrences"]) for kit in kits),
            "unique_identities": len(variants), "errors": errors, "kits": kits}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kit_directory", type=Path, help="directory containing the five named ZIPs")
    parser.add_argument("--manifest", type=Path, default=Path(__file__).with_name("compatibility-lock.json"))
    parser.add_argument("--json", type=Path, help="write detailed result and measured digests")
    opts = parser.parse_args()
    try:
        result = verify(json.loads(opts.manifest.read_text(encoding="utf-8")), opts.kit_directory)
        if opts.json:
            opts.json.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    except (OSError, ValueError, TypeError, KeyError) as exc:
        print(f"Could not complete check: {exc}", file=sys.stderr)
        return 2
    print(f"{'PASS' if result['ok'] else 'FAIL'}: {result['kits_checked']} kit ZIPs, "
          f"{result['occurrences']} embedded npm archives, {result['unique_identities']} name/version IDs")
    for error in result["errors"]:
        print(error, file=sys.stderr)
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
