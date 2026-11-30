#!/usr/bin/env python3
"""Restore exact GUI3 r3 build assets alongside their editable sources. Standard library only."""
import argparse
from collections import Counter
from contextlib import contextmanager
import errno
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tempfile
from zipfile import BadZipFile, ZipFile

MANIFEST = Path(__file__).with_name("r3-release-assets.json")
DEVICE = re.compile(r"(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\..*)?", re.I)


def check_path(name):
    for part in name.split("/"):
        if (not part or part.casefold() in {".", "..", ".git", "node_modules"}
                or part.endswith((" ", ".")) or DEVICE.fullmatch(part)
                or any(ord(ch) < 32 or ch in '<>:"\\|?*' for ch in part)):
            raise ValueError(f"Unsafe repository path {name!r}")


def file_kind(path):
    try:
        info = path.lstat()
    except FileNotFoundError:
        return "missing"
    if stat.S_ISLNK(info.st_mode) or getattr(info, "st_file_attributes", 0) & 0x400:
        raise ValueError(f"Refusing a symbolic link or junction at {path}")
    if stat.S_ISDIR(info.st_mode):
        return "directory"
    if stat.S_ISREG(info.st_mode):
        return "file"
    raise ValueError(f"Refusing a special file at {path}")


def destination(root, name, create=False):
    path = root
    for component in name.split("/")[:-1]:
        path = path / component
        kind = file_kind(path)
        if kind == "missing" and create:
            path.mkdir(exist_ok=True)
            kind = file_kind(path)
        if kind not in {"missing", "directory"}:
            raise ValueError(f"A file blocks directory {path}")
        if kind == "directory" and os.path.lexists(path / ".git"):
            raise ValueError(f"Refusing to enter nested Git worktree {path}")
    return root / name


def stream_hash(stream):
    sha = hashlib.sha256()
    for data in iter(lambda: stream.read(1024 * 1024), b""):
        sha.update(data)
    return sha.hexdigest()


def correct(path, row):
    kind = file_kind(path)
    if kind == "missing":
        return False
    if kind != "file":
        raise ValueError(f"Expected a regular file at {path}")
    with path.open("rb") as stream:
        matches = path.stat().st_size == row["bytes"] and stream_hash(stream) == row["sha256"]
    if not matches:
        raise ValueError(f"Existing file differs from the release. Preserved {path}")
    return True


def publish(temporary, target, row):
    # The hard link publishes a completely written file without replacing a racing writer.
    try:
        os.link(temporary, target)
        return True
    except FileExistsError:
        if correct(target, row):
            return False
        raise
    except OSError as error:
        if error.errno not in {errno.EXDEV, errno.EPERM, errno.EACCES, errno.ENOTSUP, errno.ENOSYS}:
            raise
    # FAT and some network shares do not support hard links. Exclusive creation
    # still protects pre-existing files. A failed copy removes its own partial output.
    try:
        out = target.open("xb")
    except FileExistsError:
        if correct(target, row):
            return False
        raise
    try:
        with out, temporary.open("rb") as stream:
            shutil.copyfileobj(stream, out)
    except BaseException:
        target.unlink(missing_ok=True)
        raise
    return True


@contextmanager
def zip_assets(path, archive):
    with path.open("rb") as stream:
        if os.fstat(stream.fileno()).st_size != archive["bytes"] or stream_hash(stream) != archive["sha256"]:
            raise ValueError("Archive size or SHA-256 differs from the pinned source companion")
        stream.seek(0)
        with ZipFile(stream) as z:
            counts = Counter(z.namelist())
            def read(name, row):
                member = archive["entryPrefix"] + name
                if counts[member] != 1:
                    raise ValueError(f"Missing or duplicate archive entry {member}")
                info = z.getinfo(member)
                if info.is_dir() or stat.S_ISLNK(info.external_attr >> 16) or info.file_size != row["bytes"]:
                    raise ValueError(f"Invalid archive entry {member}")
                return z.read(info)
            yield read


@contextmanager
def git_assets(repo, baseline):
    git = ["git", "--no-replace-objects", "-c", "protocol.allow=never", "-C", str(repo)]
    env = dict(os.environ, GIT_NO_LAZY_FETCH="1")
    ref, commit = baseline["ref"], baseline["commit"]
    def resolve(spec):
        result = subprocess.run(git + ["rev-parse", "--verify", "--quiet", spec + "^{commit}"],
                                env=env, capture_output=True)
        return result.stdout.decode("ascii").strip() if result.returncode == 0 else None
    tagged = resolve(ref)
    if tagged and tagged != commit:
        raise ValueError(f"Tag {ref} points to {tagged}, expected {commit}")
    if not tagged and resolve(commit) != commit:
        raise ValueError(f"Git baseline {commit} unavailable. Clone the full release bundle or supply --archive.")
    tree = subprocess.run(git + ["ls-tree", "-r", "-z", commit], env=env, capture_output=True, check=True)
    blobs = {}
    for entry in tree.stdout.split(b"\0"):
        if entry:
            metadata, name = entry.split(b"\t", 1)
            mode, kind, oid = metadata.split()
            if kind == b"blob" and mode in {b"100644", b"100755"}:
                blobs[name.decode("utf-8")] = oid
    process = subprocess.Popen(git + ["cat-file", "--batch"], env=env,
                               stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    try:
        def read(name, row):
            oid = blobs.get(name)
            if oid is None:
                raise ValueError(f"Missing regular file in the baseline tree: {name}")
            process.stdin.write(oid + b"\n")
            process.stdin.flush()
            reply = process.stdout.readline().split()
            if len(reply) != 3 or reply[:2] != [oid, b"blob"] or int(reply[2]) != row["bytes"]:
                raise ValueError(f"Invalid or unavailable baseline blob for {name}")
            data = process.stdout.read(row["bytes"])
            if process.stdout.read(1) != b"\n":
                raise ValueError(f"Incomplete baseline blob for {name}")
            return data
        yield read
    finally:
        process.stdin.close()
        process.stdout.close()
        process.wait()


def run(args):
    manifest = json.loads(MANIFEST.read_bytes())
    archive = manifest["archive"]
    root = args.repo.resolve(strict=True)
    if not root.is_dir():
        raise ValueError(f"Expected a repository directory at {root}")
    if manifest["schemaVersion"] != 1 or archive["entryPrefix"] != "source/":
        raise ValueError("Unrecognized release asset manifest")
    prefixes = [prefix.rstrip("/") for prefix in args.prefix]
    for prefix in prefixes:
        check_path(prefix)
        if not any(p == prefix or p.startswith(prefix + "/") for p in manifest["files"]):
            raise ValueError(f"No recorded assets under {prefix}")
    rows = {p: r for p, r in manifest["files"].items() if not prefixes
            or any(p == prefix or p.startswith(prefix + "/") for prefix in prefixes)}
    missing = []
    for name, row in rows.items():
        check_path(name)
        if not correct(destination(root, name), row):
            missing.append(name)
    if args.check:
        print(f"{len(rows) - len(missing)} verified, {len(missing)} missing")
        for name in missing:
            print("MISSING", name)
        return 1 if missing else 0
    source = zip_assets(args.archive, archive) if args.archive else git_assets(root, manifest["gitBaseline"])
    restored = 0
    with source as read, tempfile.TemporaryDirectory(prefix="gui3-restore-") as tmp:
        prepared = {}
        # Read and hash all selected inputs before creating anything in the worktree.
        for index, (name, row) in enumerate(rows.items()):
            data = read(name, row)
            if len(data) != row["bytes"] or hashlib.sha256(data).hexdigest() != row["sha256"]:
                raise ValueError(f"Release asset checksum mismatch for {name}")
            if name in missing:
                prepared[name] = Path(tmp) / str(index)
                prepared[name].write_bytes(data)
        for name, staged in prepared.items():
            target = destination(root, name, create=True)
            if not correct(target, rows[name]):
                restored += int(publish(staged, target, rows[name]))
        for name, row in rows.items():
            if not correct(destination(root, name), row):
                raise ValueError(f"Restored file missing: {name}")
    print(f"{len(rows)} assets verified, {restored} restored, {len(rows) - restored} already present")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=Path(__file__).resolve().parents[2],
                        help="Repository root; defaults to the root containing this tool")
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--from-git", action="store_true", help="Read the pinned r3 commit from this checkout (default)")
    source.add_argument("--archive", type=Path, help="Read the original r3 source ZIP instead")
    parser.add_argument("--check", action="store_true", help="Check on-disk hashes; no changes or archive required")
    parser.add_argument("--prefix", action="append", default=[], help="Select a repository-relative path (repeatable)")
    try:
        sys.exit(run(parser.parse_args()))
    except (OSError, KeyError, ValueError, BadZipFile, subprocess.CalledProcessError) as err:
        sys.exit(f"Asset restore failed: {err}")
