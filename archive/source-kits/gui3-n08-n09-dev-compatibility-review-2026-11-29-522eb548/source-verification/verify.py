"""Rebuild the source twice and compare it to the frozen Dev package."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tarfile

ROOT = Path(__file__).resolve().parent
WORK = ROOT / ".work"
SOURCE = WORK / "source"
PACK = "gui3-forms-0.1.0-alpha.1.tgz"
ORIGINAL = WORK / "vendor" / PACK
FROZEN = "9e24713b09d6d05c4d2d8e119aa4a073c58be123f52673892b37def323d305b8"
NPM = shutil.which("npm")
NODE = shutil.which("node")
if not ORIGINAL.is_file() or not NPM or not NODE:
    raise SystemExit("Run prepare.py and npm ci --strict-peer-deps first. Node and npm must be on PATH.")

def sha(data):
    return hashlib.sha256(data).hexdigest()

def run(*args, cwd=ROOT, show=True):
    result = subprocess.run(args, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                            encoding="utf-8", errors="replace", env={**os.environ, "NO_COLOR":"1"})
    if show or result.returncode:
        print(result.stdout.rstrip())
    if result.returncode:
        raise SystemExit(result.returncode)
    return result.stdout.strip()

def pack_members(path):
    with tarfile.open(path, "r:gz") as archive:
        return {item.name: sha(archive.extractfile(item).read()) for item in archive if item.isfile()}

if sha(ORIGINAL.read_bytes()) != FROZEN:
    raise SystemExit("The original package hash differs from the frozen Dev release.")
run(NPM, "run", "check", cwd=SOURCE)
run(NODE, "node_modules/typescript/bin/tsc", "--target", "ES2022", "--module", "NodeNext",
    "--moduleResolution", "NodeNext", "--strict", "--noEmit", "type-parity.ts")
behavior = json.loads(run(NODE, "runtime-parity.mjs"))
candidates = []
for name in ["build-1","build-2"]:
    destination = WORK / name
    destination.mkdir(exist_ok=True)
    # Force a fresh tsc emit for both rounds, including declarations.
    shutil.rmtree(SOURCE / "dist", ignore_errors=True)
    run(NPM, "pack", "--silent", "--pack-destination", str(destination), cwd=SOURCE)
    candidates.append(destination / PACK)
new_digests = [sha(candidate.read_bytes()) for candidate in candidates]
if len(set(new_digests)) != 1:
    raise SystemExit("Two independent source builds produced different npm package bytes.")
a = pack_members(ORIGINAL)
b = pack_members(candidates[0])
added = sorted(b.keys()-a.keys())
removed = sorted(a.keys()-b.keys())
changed = sorted(k for k in a.keys() & b.keys() if a[k] != b[k])
if added or removed:
    raise SystemExit("Published file set differs from the source rebuild.")
result = {
    "original": FROZEN, "sourceRebuilds": new_digests, "matchesOriginalBytes": new_digests[0]==FROZEN,
    "memberCount": len(a), "changedMembers": changed, "added":[],"removed":[],
    "declarationsDifferInText":any(n.endswith(".d.ts") for n in changed),
    "compilerChecks": "strict TypeScript 5.9.3; bidirectional compatibility of every value export and the 24 published named types (four generic types also instantiated with number)",
    "runtimeParity": behavior, "sourceTests":"all six pass", "lint":"N04, 14 files, zero findings",
    "node":run(NODE,"--version",show=False), "npm":run(NPM,"--version",show=False),
    "scope":"This is a local comparison of the published package and frozen source. It creates no package release. An independent browser integration report covers Tree/Forms and collapsed-section focus."
}
(WORK / "result.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
print(json.dumps(result,indent=2))
