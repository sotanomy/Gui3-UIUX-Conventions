#!/usr/bin/env python3
"""Deterministic zip of the GitHub Pages bundle (`_site/`) for the `gui3-pages-demo-vX.Y.Z.zip` release asset.

    python3 tools/pages/zip_site.py _site build/dist/gui3-pages-demo-v0.8.0.zip [--verify-reproducible]

Entries are sorted, dated 1980-01-01 and stored with mode 0644, so two builds of the same tree are bit-identical.
"""
from __future__ import annotations

import argparse
import hashlib
import io
import sys
import zipfile
from pathlib import Path


def zip_bytes(root: Path) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for path in sorted(p for p in root.rglob("*") if p.is_file()):
            info = zipfile.ZipInfo(path.relative_to(root).as_posix(), date_time=(1980, 1, 1, 0, 0, 0))
            info.external_attr = 0o644 << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            zf.writestr(info, path.read_bytes())
    return buf.getvalue()


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("site", type=Path)
    ap.add_argument("out", type=Path)
    ap.add_argument("--verify-reproducible", action="store_true")
    args = ap.parse_args(argv)
    if not (args.site / "index.html").is_file():
        print(f"{args.site}/index.html is missing; run npm run build:pages first", file=sys.stderr)
        return 2
    data = zip_bytes(args.site)
    if args.verify_reproducible and zip_bytes(args.site) != data:
        print("Pages zip is not reproducible", file=sys.stderr)
        return 1
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_bytes(data)
    print(f"{args.out}: {len(data):,} bytes, SHA-256 {hashlib.sha256(data).hexdigest()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
