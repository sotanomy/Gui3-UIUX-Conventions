"""Verify the frozen GUI3 Dev package routes against the selected runtime ZIP.

Run python verify-package-routes.py --help for the full command.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path
from zipfile import BadZipFile, ZipFile


def digest(stream):
    sha = hashlib.sha256()
    length = 0
    for chunk in iter(lambda: stream.read(1024 * 1024), b""):
        sha.update(chunk)
        length += len(chunk)
    return length, sha.hexdigest()


def verify(routes, archive, dev_dir):
    checks = []

    def record(label, expected, actual):
        checks.append({"check": label, "expected": expected, "actual": actual, "ok": actual == expected})

    def identity(spec):
        return [spec["bytes"], spec["sha256"]]

    def member(zipped, scope, spec):
        try:
            with zipped.open(spec["zipMember"]) as stream:
                actual = list(digest(stream))
        except KeyError:
            actual = None
        record(scope, identity(spec), actual)

    with archive.open("rb") as stream:
        record("runtime ZIP", identity(routes["runtime"]), list(digest(stream)))
    with ZipFile(archive) as zipped:
        names = zipped.namelist()
        record("ZIP member names are unique", len(names), len(set(names)))
        packages = routes["packages"]
        record("selected package identities are unique", len(packages), len({row["name"] for row in packages}))
        for row in packages:
            key = row["name"]
            for kind in ("installer", "atlas"):
                spec = row[kind]
                member(zipped, f"{key} {kind} in ZIP", spec)
                if dev_dir is not None:
                    file = dev_dir / spec["devFilename"]
                    actual = None
                    if file.is_file():
                        with file.open("rb") as stream:
                            actual = list(digest(stream))
                    record(f"{key} {kind} in Dev", identity(spec), actual)
        for entry in routes["compatibility"]:
            member(zipped, entry["name"] + " host compatibility", entry)
        selected = {row["name"] for row in packages}
        for held in routes["held"]:
            record(held["name"] + " excluded from selected packages", True, held["name"] not in selected)
    return checks


def main():
    options = argparse.ArgumentParser(description=__doc__)
    options.add_argument("routes", type=Path, help="package-routes.r5.json from the Dev tooling folder")
    options.add_argument("runtime", type=Path, help="original GUI3 working release r5 ZIP")
    options.add_argument("--dev-dir", type=Path, help="also verify the 26 downloaded Dev files, saved under their original Drive names")
    args = options.parse_args()
    try:
        routes = json.loads(args.routes.read_text(encoding="utf-8"))
        checks = verify(routes, args.runtime, args.dev_dir)
        failures = [check for check in checks if not check["ok"]]
        result = {"status": "HOLD" if failures else "MATCH", "checks": len(checks), "failed": failures}
    except (OSError, ValueError, KeyError, TypeError, BadZipFile) as error:
        result = {"status": "HOLD", "error": str(error)}
    print(json.dumps(result, ensure_ascii=False, sort_keys=True))
    return 0 if result["status"] == "MATCH" else 1


if __name__ == "__main__":
    sys.exit(main())
