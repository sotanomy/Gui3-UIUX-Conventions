#!/usr/bin/env python3
"""Integrate a GUI3 Git bundle in a separate review worktree of an existing repository."""
import argparse
import os
from pathlib import Path
import re
import subprocess
import sys


def call(repo, *args, capture=False, check=True):
    cmd = ["git", "-C", str(repo), *map(str, args)]
    return subprocess.run(cmd, check=check, stdout=subprocess.PIPE if capture else None)


def quiet(repo, *args):
    return call(repo, *args, capture=True).stdout.strip()


def valid_ref(tag):
    if not tag.startswith("release/"):
        raise ValueError("Select a tag in the release/ namespace")
    return "refs/tags/" + tag


def has_commit(repo):
    return call(repo, "rev-parse", "--verify", "--quiet", "HEAD^{commit}", capture=True, check=False).returncode == 0


def common_history(repo, left, right):
    result = call(repo, "merge-base", left, right, capture=True, check=False)
    if result.returncode not in (0, 1):
        result.check_returncode()
    return result.returncode == 0


def paths_at(repo, ref):
    return set(call(repo, "ls-tree", "-rz", "--name-only", ref, capture=True).stdout.rstrip(b"\0").split(b"\0"))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--repo", type=Path, required=True, help="root of an existing Git checkout; local changes are allowed")
    p.add_argument("--bundle", type=Path, required=True)
    p.add_argument("--tag", required=True, help="release tag to integrate")
    p.add_argument("--baseline-tag", help="for a checkout that already imported this exact source baseline without Git history")
    p.add_argument("--review", type=Path, help="new path for a separate worktree (default: a sibling directory)")
    p.add_argument("--branch", help="new local branch for the review (default: review/gui3-<tag name>)")
    args = p.parse_args()
    repo, bundle = args.repo.resolve(strict=True), args.bundle.resolve(strict=True)
    if Path(os.fsdecode(quiet(repo, "rev-parse", "--show-toplevel"))).resolve() != repo:
        p.error("--repo must be the root of a local Git worktree")
    tag_ref = valid_ref(args.tag)
    base_ref = valid_ref(args.baseline_tag) if args.baseline_tag else None
    refs = list(dict.fromkeys(ref for ref in (base_ref, tag_ref) if ref))
    for ref in refs:
        quiet(repo, "check-ref-format", ref)
    label = re.sub(r"[^a-zA-Z0-9._-]", "-", args.tag.split("/")[-1])
    branch = args.branch or "review/gui3-" + label
    quiet(repo, "check-ref-format", "--branch", branch)
    review = (args.review or repo.parent / (repo.name + "-review-" + label)).resolve()
    if review.exists() or review.is_relative_to(repo) or repo.is_relative_to(review):
        p.error("--review must be an unused directory outside the original checkout")
    if call(repo, "show-ref", "--verify", "--quiet", "refs/heads/" + branch, check=False).returncode == 0:
        p.error("The review branch exists. Inspect it, or choose an unused --branch and --review")
    available = {line.split(b" ", 1)[1].decode() for line in call(repo, "bundle", "list-heads", bundle, capture=True).stdout.splitlines()}
    if not set(refs).issubset(available):
        p.error("The bundle does not advertise the requested release tag(s)")
    for ref in sorted(available - set(refs)):
        if ref.startswith(("refs/tags/release/source-", "refs/tags/release/repo-")):
            quiet(repo, "check-ref-format", ref)
            refs.append(ref)
    call(repo, "bundle", "verify", bundle, capture=True)
    call(repo, "fetch", "--quiet", "--atomic", "--no-tags", bundle, *[f"{r}:{r}" for r in refs])
    if base_ref:
        call(repo, "merge-base", "--is-ancestor", base_ref, tag_ref)
    original = quiet(repo, "rev-parse", "HEAD").decode() if has_commit(repo) else None
    related = bool(original and common_history(repo, original, tag_ref))
    if original and not related and base_ref:
        overlap = len(paths_at(repo, original) & paths_at(repo, base_ref))
        if not overlap:
            p.error("No baseline paths are tracked in this checkout. Omit --baseline-tag for a first import.")
        print(f"Using the explicitly selected prior import as merge base; {overlap} tracked paths share its layout.", flush=True)
    call(repo, "worktree", "add", "-b", branch, review, original or tag_ref)
    print(f"Review worktree: {review}\nReview branch: {branch}", flush=True)
    if original:
        if not related and base_ref:
            call(review, "merge", "--allow-unrelated-histories", "-s", "ours", "--no-edit",
                 "-m", "Record previously imported GUI3 baseline " + args.baseline_tag, base_ref)
        merge_args = [] if related or base_ref else ["--allow-unrelated-histories"]
        result = call(review, "merge", "--no-edit", *merge_args, tag_ref, check=False)
        if result.returncode:
            print("The merge needs attention in the review worktree. Run git status there. "
                  "For conflicts, resolve and stage each intended path, then run git merge --continue. "
                  "Use git merge --abort there to discard the active merge.", file=sys.stderr)
            return result.returncode
        print(f'Review release changes: git -C "{review}" diff --stat {original} HEAD')
    print(f'Review the result and finish or set aside your local edits. From the original branch, '
          f'run git merge --ff-only {branch} to adopt the reviewed result.')
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        sys.exit(str(exc))
