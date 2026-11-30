#!/usr/bin/env python3
"""Preview or apply a GUI3 release-source package to the root of a local Git worktree."""

import argparse
import contextlib
from dataclasses import dataclass
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import tempfile
import unicodedata


INVENTORY = ".gui3-source-inventory.json"
FORMAT = "gui3-source-inventory-v1"
RESERVED = {".git", "node_modules", "__pycache__"}
DEVICE = re.compile(r"(?:con|conin\$|conout\$|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\..*)?", re.I)
SHA = re.compile(r"[a-f0-9]{64}")


class SyncError(Exception):
    pass


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise SyncError("Repeated JSON key: " + key)
        result[key] = value
    return result


def portable_name(name):
    return unicodedata.normalize("NFC", name).casefold()


def check_name(name):
    parts = name.split("/")
    for part in parts:
        # These macOS-ignorable characters can otherwise disguise .git on HFS+.
        key = re.sub("[\u200c-\u200f\u202a-\u202e\u206a-\u206f\ufeff]", "", portable_name(part))
        if (not part or part.endswith((" ", ".")) or key in RESERVED
                or re.fullmatch(r"\.?git~[0-9]+", key)
                or DEVICE.fullmatch(part) or any(c in '<>:"\\|?*' or ord(c) < 32 for c in part)):
            raise SyncError("Unsafe or nonportable release path: " + repr(name))
    if portable_name(parts[0]) == INVENTORY:
        raise SyncError("The release payload cannot own " + INVENTORY)


def read_manifest(path, inventory=False, raw=None):
    data = json.loads(path.read_bytes() if raw is None else raw, object_pairs_hook=unique_keys)
    if not isinstance(data, dict) or (inventory and data.get("format") != FORMAT):
        raise SyncError("Unrecognized manifest: " + str(path))
    release = data.get("release")
    stream = data.get("stream", "gui3-uiux-conventions")
    files = data.get("files")
    if not all(isinstance(s, str) and s.strip() for s in (release, stream)):
        raise SyncError("Both release and stream must have names in " + str(path))
    if not isinstance(files, dict) or not files:
        raise SyncError("Missing file-to-SHA-256 mapping in " + str(path))
    spellings = {}
    for name, digest in files.items():
        check_name(name)
        if not isinstance(digest, str) or not SHA.fullmatch(digest):
            raise SyncError("Invalid SHA-256 for " + name)
        parts = name.split("/")
        for depth in range(1, len(parts) + 1):
            prefix = "/".join(parts[:depth])
            if spellings.setdefault(portable_name(prefix), prefix) != prefix:
                raise SyncError("Case or Unicode path collision: " + name)
            if depth != len(parts) and prefix in files:
                raise SyncError("File/directory path collision: " + name)
    result = {"format": FORMAT, "release": release, "stream": stream, "files": files}
    if inventory and "removed" in data:
        removed = data["removed"]
        if not isinstance(removed, dict):
            raise SyncError("Invalid removed-file inventory")
        for name, value in removed.items():
            check_name(name)
            if name in files or not isinstance(value, str) or not SHA.fullmatch(value):
                raise SyncError("Invalid removed-file record: " + name)
        result["removed"] = removed
    return result


def digest_bytes(content):
    return hashlib.sha256(content).hexdigest()


def checked_type(path):
    """lstat rejects symlinks, Windows junctions and special files even if dangling."""
    try:
        s = path.lstat()
    except FileNotFoundError:
        return "missing"
    if stat.S_ISLNK(s.st_mode) or getattr(s, "st_file_attributes", 0) & 0x400:
        raise SyncError("Link or reparse point blocks import: " + str(path))
    if stat.S_ISREG(s.st_mode):
        return "file"
    if stat.S_ISDIR(s.st_mode):
        return "directory"
    raise SyncError("Special file blocks import: " + str(path))


def verify_payload(source, files):
    if checked_type(source) != "directory":
        raise SyncError("Missing source/ directory beside this script")
    seen = set()
    for base, dirs, names in os.walk(source, onerror=lambda err: fail(str(err))):
        for directory in dirs:
            checked_type(Path(base, directory))
        for name in names:
            path = Path(base, name)
            rel = path.relative_to(source).as_posix()
            if rel not in files or checked_type(path) != "file":
                raise SyncError("Unexpected source payload entry: " + rel)
            if digest_bytes(path.read_bytes()) != files[rel]:
                raise SyncError("Source checksum mismatch: " + rel)
            seen.add(rel)
    missing = set(files) - seen
    if missing:
        raise SyncError("Missing source file: " + min(missing))


def fail(message):
    raise SyncError(message)


def git(repo, *args):
    p = subprocess.run(["git", "--no-optional-locks", "-C", str(repo), *args],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if p.returncode:
        raise SyncError(p.stderr.decode(errors="replace").strip())
    return p.stdout


def tracked_state(repo):
    entries = {}
    for raw in git(repo, "ls-files", "-v", "--stage", "-z").split(b"\0"):
        if raw:
            fields, path = raw.split(b"\t", 1)
            tag, mode, _, stage = fields.split()
            entries[os.fsdecode(path)] = (tag == b"H" and stage == b"0" and
                                          mode in {b"100644", b"100755"})
    modified = {}
    for raw in git(repo, "status", "--porcelain=v1", "--no-renames",
                   "--untracked-files=no", "-z").split(b"\0"):
        if raw:
            modified[os.fsdecode(raw[3:])] = raw[:2]
    return entries, modified


class Destination:
    def __init__(self, root):
        self.root = root
        self.names = {}

    def locate(self, relative):
        base = self.root
        parts = relative.split("/")
        for i, part in enumerate(parts):
            if base not in self.names:
                spellings = {}
                for entry in base.iterdir() if base.is_dir() else ():
                    key = portable_name(entry.name)
                    if key in spellings:
                        spellings[key] = "(ambiguous case/Unicode spelling)"
                    else:
                        spellings[key] = entry.name
                self.names[base] = spellings
            actual = self.names[base].get(portable_name(part), part)
            if actual != part:
                raise SyncError("Conflicting spelling already in repo: " + str(base / actual))
            base = base / part
            kind = checked_type(base)
            if i < len(parts) - 1:
                if kind not in {"missing", "directory"} or os.path.lexists(base / ".git"):
                    raise SyncError("Path crosses a file or nested worktree: " + str(base))
            elif kind not in {"missing", "file"}:
                raise SyncError("Directory occupies release file path: " + str(base))
        return base


def known_hashes(content, clean_tracked):
    hashes = {digest_bytes(content)}
    # Git for Windows can check out LF blobs as CRLF. Accept only a uniform
    # line-ending conversion on a clean tracked text file.
    if clean_tracked and b"\x00" not in content:
        if b"\r" not in content and b"\n" in content:
            hashes.add(digest_bytes(content.replace(b"\n", b"\r\n")))
        elif b"\r\n" in content:
            lf = content.replace(b"\r\n", b"\n")
            if b"\r" not in lf and content.count(b"\r\n") == content.count(b"\n"):
                hashes.add(digest_bytes(lf))
    return hashes


@dataclass
class Change:
    action: str
    name: str
    before: str = ""


def plan_changes(repo, current, previous, adopt, tracked, dirty):
    dest = Destination(repo)
    changes = []
    current_files = current["files"]
    tracked_spellings = {}
    for name in tracked:
        parts = name.split("/")
        for depth in range(1, len(parts) + 1):
            prefix = "/".join(parts[:depth])
            tracked_spellings.setdefault(portable_name(prefix), set()).add(prefix)
    for name in sorted(set(current_files) | set(previous)):
        old = previous.get(name)
        new = current_files.get(name)
        path = dest.locate(name)
        parts = name.split("/")
        prefixes = ["/".join(parts[:i]) for i in range(1, len(parts) + 1)]
        if any(tracked_spellings.get(portable_name(p), {p}) != {p} for p in prefixes):
            raise SyncError("A differently spelled path is already tracked in this repo: " + name)
        if any(prefix in tracked for prefix in prefixes[:-1]):
            raise SyncError("A tracked file or submodule occupies a parent of " + name)
        if tracked.get(name) is False:
            changes.append(Change("CONFLICT tracked special/sparse file", name))
            continue
        exists = path.exists()
        raw = path.read_bytes() if exists else None
        observed = digest_bytes(raw) if exists else ""
        clean = name in tracked and name not in dirty
        matches = known_hashes(raw, clean) if exists else set()
        if new in matches or (new is None and not exists):
            continue
        if name in dirty:
            action = "CONFLICT staged or edited"
        elif not exists:
            action = "CONFLICT managed file locally removed" if old else "ADD"
        elif old in matches:
            action = "UPDATE" if new else "REMOVE"
        elif old is None and adopt and clean:
            action = "ADOPT"
        else:
            action = "CONFLICT different existing file"
        changes.append(Change(action, name, observed))
    return changes


def atomic_write(path, content, mode=None):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, prefix=".gui3-tmp-", delete=False) as temp:
        tmp = Path(temp.name)
    try:
        tmp.write_bytes(content)
        if mode is not None:
            tmp.chmod(mode)
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


@contextlib.contextmanager
def apply_lock(repo):
    lock = Path(os.fsdecode(git(repo, "rev-parse", "--git-path", "gui3-source-import.lock").rstrip(b"\n\r")))
    if not lock.is_absolute():
        lock = repo / lock
    try:
        with lock.open("x", encoding="ascii") as f:
            f.write(str(os.getpid()))
    except FileExistsError:
        raise SyncError("Import lock exists: " + str(lock) + ". Remove it only after confirming the previous import has exited.")
    try:
        yield
    finally:
        lock.unlink()


def export_pathspec(repo, output, current, prior, tracked, dirty, changes):
    if prior is None or prior["release"] != current["release"] or prior["files"] != current["files"] or changes:
        raise SyncError("Apply this release and resolve any reported differences before exporting its pathspec.")
    # The receipt remembers the old digest for files removed on import. The
    # index supplies the bytes that a deletion would replace when committed.
    paths = set()
    for name in [*current["files"], INVENTORY]:
        status = dirty.get(name, b"  ")
        if status[:1] != b" " and (status[1:] != b" " or name not in tracked):
            raise SyncError("Resolve the existing staged change at " + name + " before exporting.")
        if name not in tracked or name in dirty:
            paths.add(name)
    dest = Destination(repo)
    for name, digest in prior.get("removed", {}).items():
        if name not in tracked:
            continue
        if dest.locate(name).exists() or dirty.get(name) != b" D":
            raise SyncError("Retired path has other local changes: " + name)
        if digest not in known_hashes(git(repo, "show", ":" + name), True):
            raise SyncError("Index differs from retired release file: " + name)
        paths.add(name)
    out = output.absolute()
    if out.resolve().is_relative_to(repo) or out.resolve().is_relative_to(Path(__file__).resolve().parent / "source"):
        raise SyncError("Choose a pathspec destination outside the worktree and source/ tree")
    content = b"".join(os.fsencode(name) + b"\0" for name in sorted(paths))
    if os.path.lexists(out):
        if checked_type(out) != "file" or out.read_bytes() != content:
            raise SyncError("Pathspec destination already exists with different contents. Choose a new file.")
    else:
        with out.open("xb") as f:
            f.write(content)
    print(f"Wrote a NUL-delimited pathspec with {len(paths)} paths to {out}. Git's index is unchanged.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True, help="root of an existing local Git worktree (git init an empty directory first)")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--apply", action="store_true", help="write the conflict-free changes shown in the preview")
    mode.add_argument("--write-pathspec", type=Path, metavar="FILE", help="after apply, write a NUL-delimited list of release-only changes for git add")
    parser.add_argument("--adopt-tracked", action="store_true", help="first import only: also replace different clean tracked files at release paths")
    args = parser.parse_args()
    base = Path(__file__).resolve().parent
    source = base / "source"
    repo = args.repo.resolve(strict=True)
    top = Path(os.fsdecode(git(repo, "rev-parse", "--show-toplevel").rstrip(b"\n\r"))).resolve()
    if repo != top:
        raise SyncError("--repo must point at the root of the Git worktree")
    if base == repo or base.is_relative_to(repo) or repo.is_relative_to(base):
        raise SyncError("Extract the release into a directory separate from the target worktree")
    current = read_manifest(base / "release-source.json")
    verify_payload(source, current["files"])
    print("Verified", len(current["files"]), "source files for", current["release"])
    with apply_lock(repo) if args.apply else contextlib.nullcontext():
        receipt = Destination(repo).locate(INVENTORY)
        before = receipt.read_bytes() if receipt.exists() else None
        prior = read_manifest(receipt, inventory=True) if before is not None else None
        if prior and prior["stream"] != current["stream"]:
            raise SyncError("This worktree has an inventory for another release stream")
        if prior and args.adopt_tracked:
            raise SyncError("--adopt-tracked applies only to a first import")
        tracked, dirty = tracked_state(repo)
        same = prior is not None and all(prior[k] == current[k] for k in current)
        if args.write_pathspec and not same:
            raise SyncError("Apply this release before exporting its pathspec.")
        if (INVENTORY in dirty and not same) or tracked.get(INVENTORY) is False:
            raise SyncError("The tracked " + INVENTORY + " has pending changes. Review and commit or resolve them first.")
        changes = plan_changes(repo, current, prior["files"] if prior else {}, args.adopt_tracked, tracked, dirty)
        for change in changes:
            print(f"{change.action:36} {change.name}")
        if any(c.action.startswith("CONFLICT") for c in changes):
            raise SyncError("Resolve conflicting paths and preview again. No source files were written.")
        if args.write_pathspec:
            export_pathspec(repo, args.write_pathspec, current, prior, tracked, dirty, changes)
            return
        removed = {c.name: prior["files"][c.name] for c in changes if c.action == "REMOVE" and c.name in tracked}
        if prior:
            removed.update({p: h for p, h in prior.get("removed", {}).items()
                            if p not in current["files"] and p in tracked and p in dirty})
        if removed:
            current["removed"] = removed
        receipt_bytes = (json.dumps(current, ensure_ascii=False, sort_keys=True, indent=2) + "\n").encode()
        receipt_differs = not same
        if receipt_differs:
            print(f"{'RECORD':36} {INVENTORY}")
        if args.apply:
            destination = Destination(repo)
            for change in changes:
                target = destination.locate(change.name)
                actual = digest_bytes(target.read_bytes()) if target.exists() else ""
                if actual != change.before:
                    raise SyncError("Target changed during import: " + change.name + ". Review changes and run again.")
                if change.action == "REMOVE":
                    target.unlink()
                else:
                    src = source / change.name
                    data = src.read_bytes()
                    if digest_bytes(data) != current["files"][change.name]:
                        raise SyncError("Release payload changed during import: " + change.name)
                    mode = stat.S_IMODE(target.stat().st_mode) if target.exists() else stat.S_IMODE(src.stat().st_mode)
                    atomic_write(target, data, mode)
            if receipt_differs:
                if (receipt.read_bytes() if receipt.exists() else None) != before:
                    raise SyncError("Inventory changed during import. Review the worktree and retry.")
                atomic_write(receipt, receipt_bytes, 0o644)
        print(f"{'Applied' if args.apply else 'Previewed'} {len(changes)} source change(s).",
              "Review git status before committing." if args.apply else "Supply --apply to write them.")


if __name__ == "__main__":
    try:
        main()
    except (SyncError, OSError, ValueError) as exc:
        print("Import stopped:", exc, file=sys.stderr)
        sys.exit(1)
