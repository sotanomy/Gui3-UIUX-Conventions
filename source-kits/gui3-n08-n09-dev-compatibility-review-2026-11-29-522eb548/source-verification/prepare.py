"""Extract the exact Dev kit into a private working directory."""
import hashlib
import shutil
import sys
import zipfile
from pathlib import Path

BASE = Path(__file__).resolve().parent
WORK = BASE / ".work"
KIT_HASH = "8e5d8d0fd1511c779c16ae19a7dac1e75bdf94b83abf4fcf54f128fe6d74563a"

if len(sys.argv) != 2:
    raise SystemExit('Usage: python prepare.py "<path to original N09 Dev kit ZIP>"')
kit = Path(sys.argv[1])
if hashlib.sha256(kit.read_bytes()).hexdigest() != KIT_HASH:
    raise SystemExit("That ZIP does not match the N09 Dev alpha.1 release.")
if WORK.exists():
    raise SystemExit("Use a fresh copy of this supplement to preserve existing work.")

with zipfile.ZipFile(kit) as archive:
    checksums = {}
    for line in archive.read("SHA256SUMS.txt").decode().splitlines():
        digest, name = line.split(maxsplit=1)
        checksums[name.strip().lstrip("*")] = digest
    for name, digest in checksums.items():
        if hashlib.sha256(archive.read(name)).hexdigest() != digest:
            raise SystemExit("Failed release checksum: " + name)
    for entry in archive.infolist():
        name = entry.filename
        path = Path(name)
        if entry.is_dir() or path.is_absolute() or ".." in path.parts or name not in checksums:
            continue
        if name.startswith("source/gui3-forms/"):
            relative = path.relative_to("source/gui3-forms")
            if relative.parts[0] == "dist":
                continue
            destination = WORK / "source" / relative
        elif name.startswith("packages/") and name.endswith(".tgz"):
            destination = WORK / "vendor" / path.name
        else:
            continue
        destination.parent.mkdir(parents=True, exist_ok=True)
        with archive.open(entry) as src, destination.open("wb") as out:
            shutil.copyfileobj(src, out)
print(f"Verified {len(checksums)} release members. Extracted the source without dist and all eight local tarballs.")
