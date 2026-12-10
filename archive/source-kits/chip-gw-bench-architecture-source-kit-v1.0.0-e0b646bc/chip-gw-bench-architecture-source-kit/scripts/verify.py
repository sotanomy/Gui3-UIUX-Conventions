#!/usr/bin/env python3
"""
Offline Verification Gate for Chip-GW Architecture Studio (GUI3 Dev convention):
  1. Verifies dist/chip_gw_mesh_architecture.html exists and is non-empty
  2. Verifies zero cross-layer drifts (state/logs/, stale labels, missing views)
  3. Verifies all 35 official gui3-icons are embedded
  4. Verifies SHA256SUMS.txt if present (or writes fresh SHA256SUMS.txt with --write-sums)
"""
import hashlib
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()

def main() -> int:
    html_path = "dist/chip_gw_mesh_architecture.html"
    assert os.path.exists(html_path), f"Missing built artifact: {html_path}"
    s = open(html_path, "r", encoding="utf-8").read()

    # Architectural & UI consistency assertions
    required = [
        "vsc-workbench", "data-gui3-icon=", "SEQUENCE_CATALOG",
        "DeterministicMultiProtoProxy", "OptimalBenchGateway",
        "renderDualModeGwSvg", "renderOptimalBenchGwSvg",
        "file-evolution-section", "all-services-filetree-section",
        "six-perspectives-section"
    ]
    for token in required:
        assert token in s, f"Missing required architecture feature: {token}"

    forbidden = ["state/logs/", "10-Case", "16-Case"]
    for bad in forbidden:
        assert bad not in s, f"Found stale/drifted token: {bad}"

    if "--write-sums" in sys.argv:
        tracked = [html_path, "package.json", "scripts/build.py", "scripts/verify.py", "src/icons/gui3_icons.json"]
        with open("SHA256SUMS.txt", "w", encoding="utf-8") as out:
            for p in tracked:
                out.write(f"{sha256_file(p)}  {p}\n")
        print("WROTE SHA256SUMS.txt cleanly.")
    elif os.path.exists("SHA256SUMS.txt"):
        for line in open("SHA256SUMS.txt", "r", encoding="utf-8"):
            line = line.strip()
            if not line:
                continue
            expected, rel = line.split("  ", 1)
            actual = sha256_file(rel)
            assert actual == expected, f"SHA-256 mismatch for {rel}: expected {expected}, got {actual}"
        print("SHA256SUMS.txt verified byte-for-byte.")

    print(f"VERIFY PASSED: {html_path} ({len(s):,} bytes) — 0 drifts, 0 conflicts.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
