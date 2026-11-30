"""Restore precisely the local build inputs in the current package Atlas manifest."""

import argparse
import hashlib
import io
import json
import sys
from contextlib import ExitStack
from pathlib import Path
from zipfile import ZipFile


def restore_inputs(distribution, root):
    manifest = json.loads((root / "release-inputs.json").read_text(encoding="utf-8"))
    pending = {}
    with ExitStack() as stack:
        archive = stack.enter_context(ZipFile(distribution))
        nested = {}
        for relative, spec in manifest.items():
            path = (root / relative).resolve()
            if not path.is_relative_to(root) or path == root:
                raise ValueError(f"Input outside demo directory: {relative}")
            parent = archive
            members = spec["members"]
            if len(members) == 2:
                container = members[0]
                if container not in nested:
                    nested[container] = stack.enter_context(ZipFile(io.BytesIO(archive.read(container))))
                parent = nested[container]
            elif len(members) != 1:
                raise ValueError(f"Invalid source path for {relative}")
            data = parent.read(members[-1])
            if hashlib.sha256(data).hexdigest() != spec["sha256"]:
                raise ValueError(f"Checksum mismatch for {relative}")
            if path.exists():
                if path.read_bytes() != data:
                    raise ValueError(f"Existing file differs: {relative}")
            else:
                pending[path] = data
    for path, data in pending.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("xb") as output:
            output.write(data)
    print(f"Verified {len(manifest)} release inputs, restored {len(pending)} files in {root.name}.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("distribution", type=Path, help="The GUI3 working release r3 ZIP")
    args = parser.parse_args()
    try:
        restore_inputs(args.distribution, Path.cwd().resolve())
    except (OSError, ValueError, KeyError) as error:
        sys.exit(str(error))
