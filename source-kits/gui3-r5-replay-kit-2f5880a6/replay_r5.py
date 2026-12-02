"""Reassemble the unmodified r5 release and run its own verifier, offline."""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
EXPECTED = {
    "runtime": "72359fb765457c19493fa38a268a6df01273bda0d39bcc8f24e83d897274ea39",
    "bundle": "e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32",
    "source": "11fabd5405cc5c7a0132e56be96ac65192934007e1d2f3a442ba110776190c57",
    "receipt": "b96ee0a8103e9c0e23028feccd541a0b08cdddbcdfbe7a21feb57b59998a7c0a",
    "GUI3-r5-selection.json": "70f03e36ed8216756d96598d191549f5116823fb28cfc7fbe22b1bb8c0695421",
    "GUI3-r5-drive-inventory.json": "a2f15fc7e4141d6f4401adc0379e92f9e46122e0197d8ce9b4f1045529aadd82",
}

def digest(path):
    value = hashlib.sha256()
    with path.open("rb") as stream:
        for part in iter(lambda: stream.read(1 << 20), b""):
            value.update(part)
    return value.hexdigest()

def require_hash(path, expected):
    actual = digest(path)
    if actual != expected:
        raise ValueError(f"{path.name}: expected SHA-256 {expected}, observed {actual}")
    return actual

def locate(downloads, name):
    if Path(name).name != name:
        raise ValueError(f"Unexpected download name: {name}")
    items = [p for p in downloads.rglob(name) if p.is_file()]
    if not items:
        raise FileNotFoundError(f"Download the single file {name} into {downloads} and rerun.")
    if len(items) > 1:
        raise ValueError(f"Keep one copy of {name} in {downloads}.")
    return items[0]

def materialize(record, downloads, release_dir):
    name = record["name"]
    if Path(name).name != name:
        raise ValueError("Invalid release filename")
    target = release_dir / name
    expected = EXPECTED[record["kind"]]
    if record["sha256"] != expected:
        raise ValueError(f"The manifest does not match the pinned {name} checksum.")
    part_results = []
    with tempfile.NamedTemporaryFile(dir=release_dir, delete=False) as out:
        temp = Path(out.name)
    try:
        with temp.open("wb") as out:
            if "parts" not in record:
                original = locate(downloads, name)
                require_hash(original, expected)
                with original.open("rb") as src:
                    shutil.copyfileobj(src, out)
            else:
                for part in record["parts"]:
                    piece = locate(downloads, part["name"])
                    if piece.stat().st_size != part["zipBytes"]:
                        raise ValueError(f"Wrong length for {piece.name}; re-download that piece.")
                    require_hash(piece, part["zipSha256"])
                    with ZipFile(piece) as z:
                        if z.namelist() != ["chunk.bin"] or z.getinfo("chunk.bin").file_size != part["bytes"]:
                            raise ValueError(f"Unexpected contents in {piece.name}")
                        payload = z.read("chunk.bin")
                    if out.tell() != part["offset"] or hashlib.sha256(payload).hexdigest() != part["sha256"]:
                        raise ValueError(f"Wrong chunk digest or offset in {piece.name}")
                    out.write(payload)
                    part_results.append({"piece":piece.name,"sha256":part["zipSha256"]})
        if temp.stat().st_size != record["bytes"]:
            raise ValueError(f"The reassembled {name} has the wrong byte count.")
        require_hash(temp, expected)
        os.replace(temp, target)
    finally:
        if temp.exists():
            temp.unlink()
    return {"name":name,"canonicalDriveId":record["canonicalDriveId"],"bytes":target.stat().st_size,"sha256":expected,"verifiedParts":part_results}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--downloads", required=True, type=Path, help="Folder of individually downloaded ZIP files")
    parser.add_argument("--work", required=True, type=Path, help="Separate writable review folder")
    args = parser.parse_args()
    downloads, work = args.downloads.resolve(), args.work.resolve()
    if not downloads.is_dir() or downloads == work or downloads in work.parents:
        raise ValueError("Use an existing downloads folder and a separate work folder outside it.")
    work.mkdir(parents=True, exist_ok=True)
    release = work / "release"
    release.mkdir(exist_ok=True)
    manifest = json.loads((HERE / "parts-manifest.json").read_text(encoding="utf-8"))
    for name in ("GUI3-r5-selection.json", "GUI3-r5-drive-inventory.json"):
        require_hash(HERE / "controls" / name, EXPECTED[name])
    receipt = HERE / "controls" / manifest["receipt"]["name"]
    require_hash(receipt, EXPECTED["receipt"])
    copied = [materialize(a, downloads, release) for a in manifest["artifacts"]]
    shutil.copyfile(receipt, release / receipt.name)
    proof = {"release":manifest["edition"],"files":copied,"receiptSha256":EXPECTED["receipt"]}
    (work / "transfer-checks.json").write_text(json.dumps(proof,indent=2)+"\n",encoding="utf-8")
    source = release / next(a["name"] for a in manifest["artifacts"] if a["kind"] == "source")
    report = work / "GUI3-0009-03-verifier.json"
    with tempfile.TemporaryDirectory(dir=work) as repo:
        with ZipFile(source) as archive:
            archive.extractall(repo)
        command = [sys.executable,"tools/repository/verify-release.py","--release-dir",str(release),
                   "--selection",str(HERE/"controls/GUI3-r5-selection.json"),
                   "--drive-inventory",str(HERE/"controls/GUI3-r5-drive-inventory.json"),
                   "--run-strict-consumer","--json-out",str(report)]
        run = subprocess.run(command, cwd=repo)
    if run.returncode != 0:
        return run.returncode
    result = json.loads(report.read_text(encoding="utf-8"))
    sections = result["sections"]
    if result["exitCode"] != 0 or len(sections) != 11 or any(v["status"] != "passed" for v in sections.values()):
        raise ValueError(f"Expected all 11 release checks to pass. Inspect {report}.")
    print(f"All 11 sections passed. Review {report} and the transfer-checks.json beside it.")
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, KeyError) as error:
        print(error, file=sys.stderr)
        sys.exit(2)
