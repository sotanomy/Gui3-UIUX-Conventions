#!/usr/bin/env python3
"""Export a committed GUI3 repository release as a root-level ZIP and a cloneable Git bundle."""

import argparse
import hashlib
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import zipfile


def git(repo, *args):
    cmd = ["git", "-C", str(repo), *map(str, args)]
    return subprocess.check_output(cmd)


def file_sha256(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_zip(repo, commit, path):
    """Check every archived byte against the named commit, including binary files."""
    object_format = git(repo, "rev-parse", "--show-object-format").decode().strip()
    tracked = {}
    for record in git(repo, "ls-tree", "-rz", commit).split(b"\0"):
        if not record:
            continue
        fields, name = record.split(b"\t", 1)
        mode, kind, oid = fields.split()
        if kind != b"blob":
            raise ValueError("Archive requires materialized files; found a Git submodule at " + os.fsdecode(name))
        tracked[os.fsdecode(name)] = oid.decode()
    with zipfile.ZipFile(path) as archive:
        entries = [entry for entry in archive.infolist() if not entry.is_dir()]
        if len(entries) != len(tracked) or {e.filename for e in entries} != set(tracked):
            raise ValueError("Archive paths differ from the committed tree. Check export-ignore attributes.")
        for entry in entries:
            h = hashlib.new(object_format, f"blob {entry.file_size}\0".encode("ascii"))
            with archive.open(entry) as f:
                for chunk in iter(lambda: f.read(1024 * 1024), b""):
                    h.update(chunk)
            if h.hexdigest() != tracked[entry.filename]:
                raise ValueError("Archive bytes differ from commit at " + entry.filename)
    return len(tracked)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--repo", default=".", type=Path, help="repository containing the release tag")
    p.add_argument("--tag", required=True, help="published release tag, e.g. release/repo-2026-11-30-r3.1")
    p.add_argument("--baseline-tag", required=True, help="previous release tag from the same published history")
    p.add_argument("--include-tag", action="append", default=[], help="additional reachable release tag to advertise")
    p.add_argument("--out", required=True, type=Path, help="directory for the three release files")
    p.add_argument("--name", required=True, help="filename stem for .zip, .bundle and .sha256")
    args = p.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*", args.name):
        p.error("--name must be a portable filename stem")
    repo, out = args.repo.resolve(strict=True), args.out.resolve()
    object_format = git(repo, "rev-parse", "--show-object-format").decode().strip()
    tags = list(dict.fromkeys([args.baseline_tag, *args.include_tag, args.tag]))
    refs = []
    for tag in tags:
        if not tag.startswith("release/"):
            p.error("Use the release/ namespace for every exported tag")
        ref = "refs/tags/" + tag
        git(repo, "check-ref-format", ref)
        git(repo, "rev-parse", "--verify", ref + "^{commit}")
        refs.append(ref)
    release_ref = "refs/tags/" + args.tag
    commit = git(repo, "rev-parse", "--verify", release_ref + "^{commit}").decode().strip()
    for ref in refs:
        git(repo, "merge-base", "--is-ancestor", ref, commit)
    historical_roots = set(git(repo, "rev-list", "--max-parents=0", refs[0]).splitlines())
    current_roots = set(git(repo, "rev-list", "--max-parents=0", commit).splitlines())
    if current_roots != historical_roots:
        raise ValueError("The release introduces an unrelated history. Publish from the dedicated release lineage.")
    out.mkdir(parents=True, exist_ok=True)
    names = [args.name + suffix for suffix in (".zip", ".bundle", ".sha256")]
    with tempfile.TemporaryDirectory(prefix=".gui3-export-", dir=out) as directory:
        temp = Path(directory)
        archive, bundle, checks = [temp / n for n in names]
        # A separate bare repo gives the portable bundle a known HEAD and no
        # extra branch names, remote-tracking refs, hooks, reflogs or local config.
        git(temp, "init", "--quiet", "--bare", "--initial-branch=main", "--object-format=" + object_format, "publish.git")
        publish = temp / "publish.git"
        git(publish, "fetch", "--quiet", "--no-tags", str(repo), *[f"{ref}:{ref}" for ref in refs])
        git(publish, "update-ref", "refs/heads/main", commit)
        git(publish, "archive", "--format=zip", "--output", archive, commit)
        count = verify_zip(publish, commit, archive)
        git(publish, "bundle", "create", bundle, "HEAD", "refs/heads/main", *refs)
        git(temp, "init", "--quiet", "--bare", "--initial-branch=main", "--object-format=" + object_format, "verify.git")
        git(temp / "verify.git", "bundle", "verify", bundle)
        advertised = {line.split(b" ", 1)[1].decode() for line in git(publish, "bundle", "list-heads", bundle).splitlines()}
        if advertised != {"HEAD", "refs/heads/main", *refs}:
            raise ValueError("Bundle advertised unexpected refs")
        git(temp, "clone", "--quiet", bundle, "clone")
        clone = temp / "clone"
        if git(clone, "branch", "--show-current").strip() != b"main" or git(clone, "rev-parse", "HEAD").decode().strip() != commit:
            raise ValueError("Plain clone did not check out the intended main commit")
        if git(clone, "status", "--porcelain"):
            raise ValueError("The fresh clone has unexpected working tree changes")
        for ref in refs:
            if git(clone, "rev-parse", ref).strip() != git(repo, "rev-parse", ref).strip():
                raise ValueError("Release tag changed in clone: " + ref)
        checks.write_bytes("".join(f"{file_sha256(f)}  {f.name}\n" for f in [archive, bundle]).encode())
        for name in names:
            dest = out / name
            if dest.exists() and file_sha256(dest) != file_sha256(temp / name):
                raise ValueError("Different output already exists at " + str(dest))
        for name in names:
            dest = out / name
            if not dest.exists():
                (temp / name).replace(dest)
    print(f"Verified {count} committed files and cloneable main at {commit}.")
    for name in names:
        print(out / name)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        sys.exit(str(exc))
