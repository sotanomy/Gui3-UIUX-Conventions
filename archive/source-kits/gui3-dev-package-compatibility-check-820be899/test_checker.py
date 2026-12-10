"""Exercise the CLI with a clean baseline and three isolated changes to copied kits."""
import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile

here = Path(__file__).resolve().parent


def call_check(kits, expected_code, diagnostic=None):
    run = subprocess.run([sys.executable, str(here / "check.py"), str(kits)], capture_output=True, text=True)
    assert run.returncode == expected_code, (run.stdout, run.stderr)
    if diagnostic is not None:
        assert diagnostic in run.stderr, run.stderr


def change_one(source, dest, victim, mode):
    with ZipFile(source) as original, ZipFile(dest, "w") as changed:
        for member in original.infolist():
            data = original.read(member)
            if member.filename == victim:
                if mode == "repack":
                    # Change the gzip mtime field only. TAR content and npm identity still decode.
                    data = data[:4] + bytes([data[4] ^ 1]) + data[5:]
                else:
                    member.filename = member.filename.replace("vendor/", "old-vendor/")
            changed.writestr(member, data)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("kit_directory", type=Path)
    opt = ap.parse_args()
    lock = json.loads((here / "compatibility-lock.json").read_text(encoding="utf-8"))
    target = next(k for k in lock["kits"] if k["node"] == "N06")["filename"]
    victim = "lab/vendor/gui3-primitives-0.1.0-alpha.2.tgz"
    with tempfile.TemporaryDirectory() as scratch:
        work = Path(scratch)
        for k in lock["kits"]:
            shutil.copyfile(opt.kit_directory / k["filename"], work / k["filename"])
        call_check(work, 0)
        print("PASS: original five kits")
        change_one(opt.kit_directory / target, work / target, victim, "repack")
        call_check(work, 1, "SAME IDENTITY, DIFFERENT BYTES: @gui3/primitives@0.1.0-alpha.2")
        print("PASS: recompressed duplicate retains npm identity and is rejected")
        change_one(opt.kit_directory / target, work / target, victim, "rename")
        call_check(work, 1, "missing npm archive " + victim)
        print("PASS: renamed embedded tarball is rejected")
        (work / target).unlink()
        call_check(work, 1, "missing kit " + target)
        print("PASS: missing developer kit is rejected")


if __name__ == "__main__":
    main()
