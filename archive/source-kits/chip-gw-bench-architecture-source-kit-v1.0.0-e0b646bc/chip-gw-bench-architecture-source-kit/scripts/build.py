#!/usr/bin/env python3
"""
Deterministic Offline Builder for Chip-GW & Multi-Service Bench Architecture Studio.
Runs all 17 modular source layers in order to generate dist/chip_gw_mesh_architecture.html
and updates SHA256SUMS.txt. Zero external network or npm dependencies required.
"""
import glob
import hashlib
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

def main() -> int:
    os.makedirs("dist", exist_ok=True)
    layers = sorted(glob.glob("src/layers/*.py"))
    print(f"Building Chip-GW Architecture Studio from {len(layers)} modular layers...")
    for script in layers:
        print(f"  -> {script}")
        res = subprocess.run([sys.executable, script], capture_output=True, text=True)
        if res.returncode != 0:
            print(f"FAILED in {script}:\n{res.stdout}\n{res.stderr}", file=sys.stderr)
            return res.returncode
        if res.stdout.strip():
            print("     " + res.stdout.strip().replace("\n", "\n     "))

    tmp_file = "dist/.chip_gw_mesh_architecture.html.tmp"
    if os.path.exists(tmp_file):
        os.remove(tmp_file)

    out_path = "dist/chip_gw_mesh_architecture.html"
    digest = hashlib.sha256(open(out_path, "rb").read()).hexdigest()
    size = os.path.getsize(out_path)
    print(f"\nBUILD COMPLETE: {out_path} ({size:,} bytes) SHA-256: {digest}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
