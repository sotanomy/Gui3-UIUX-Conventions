"""Stage archived GUI3 deliveries and verify the files served by GitHub Releases."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
REPO = os.environ.get("GITHUB_REPOSITORY", "duongtu-codex/Gui3-UIUX-Conventions")


def gh_json(*args):
    return json.loads(subprocess.check_output(["gh", *args], text=True))


def release_at(tag, commit):
    release = gh_json("release", "view", tag, "--repo", REPO, "--json", "isDraft,targetCommitish,assets,tagName")
    ref = "refs/tags/" + tag
    matches = gh_json("api", f"repos/{REPO}/git/matching-refs/tags/{quote(tag)}")
    if any(item["ref"] == ref for item in matches):
        target = gh_json("api", f"repos/{REPO}/commits/{quote(ref, safe='')}")["sha"]
    elif release["isDraft"]:
        # GitHub can defer creating a draft's tag until publication.
        target = release["targetCommitish"]
    else:
        raise ValueError(f"Missing published tag {tag}")
    if release["tagName"] != tag or target != commit:
        raise ValueError(f"The GitHub release must point to {tag} at {commit}")
    return release


def download(tag, directory):
    subprocess.run(["gh", "release", "download", tag, "--repo", REPO, "--dir", directory], check=True)


def restore_archive(record, files, directory):
    sha = record.get("archiveCommit")
    if not sha:
        raise ValueError("This edition has no archived delivery. Verify its GitHub Release downloads.")
    with tempfile.TemporaryDirectory() as bare:
        git = ["git", "-C", bare, "-c", "credential.https://github.com.helper=!gh auth git-credential"]
        subprocess.run([*git, "init", "--quiet", "--bare"], check=True)
        subprocess.run([*git, "remote", "add", "origin", f"https://github.com/{REPO}.git"], check=True)
        subprocess.run([*git, "fetch", "--quiet", "--no-tags", "--depth=1", "--filter=blob:none", "origin", sha], check=True)
        for role, entry in files.items():
            name = entry["filename"]
            if role == "checksumReceipt":
                shutil.copyfile(ROOT / "archive/latest-standard/releases" / name, directory / name)
            else:
                with (directory / name).open("xb") as out:
                    subprocess.run([*git, "cat-file", "blob", f"{sha}:archives/{name}"], stdout=out, check=True)


def check_files(directory, files):
    expected = {entry["filename"] for entry in files.values()}
    found = {p.name for p in directory.iterdir()}
    if found != expected:
        raise ValueError(f"Release assets differ. Missing {sorted(expected - found)}, extra {sorted(found - expected)}")
    for entry in files.values():
        path = directory / entry["filename"]
        if path.is_symlink() or not path.is_file() or path.stat().st_size != entry["bytes"]:
            raise ValueError(f"Unexpected file or byte count for {path.name}")
        digest = hashlib.sha256()
        with path.open("rb") as stream:
            for block in iter(lambda: stream.read(1024 * 1024), b""):
                digest.update(block)
        if digest.hexdigest() != entry["sha256"]:
            raise ValueError(f"SHA-256 mismatch for {path.name}")


def check_served_digests(release, files):
    """Compare the SHA-256 that GitHub recorded for each asset, when reported, with Control."""
    reported = {asset["name"]: asset.get("digest") for asset in release.get("assets", [])}
    for entry in files.values():
        digest = reported.get(entry["filename"])
        if digest and digest != "sha256:" + entry["sha256"]:
            raise ValueError(f"GitHub reports {digest} for {entry['filename']}, not the Control digest.")
    return reported


def write_summary(path, operation, edition, record, tag, commit, files, reported=None):
    """Append a Markdown record that ties the verified downloads to Control and the tested revision."""
    site = f"{os.environ.get('GITHUB_SERVER_URL', 'https://github.com')}/{REPO}"
    revision = os.environ.get("GITHUB_SHA")
    control = lambda p: f"[`{p}`]({site}/blob/{revision}/{p})" if revision else f"`{p}`"
    if operation == "verify":
        source = (f"Downloads from GitHub Release [`{tag}`]({site}/releases/tag/{tag}). "
                  f"The tag resolves to [`{commit}`]({site}/commit/{commit}).")
    else:
        source = (f"Downloads restored from archive commit `{record['archiveCommit']}` "
                  f"for tag `{tag}` at [`{commit}`]({site}/commit/{commit}).")
    lines = [f"### {edition} · {operation} passed", "", source,
             f"Compared with the Control selection {control(record['selection'])} and Drive inventory "
             f"{control(record['driveInventory'])}" + (f" at `{revision}`." if revision else "."), ""]
    columns = ["Download", "Bytes", "SHA-256"] + (["GitHub digest"] if reported is not None else [])
    lines += ["| " + " | ".join(columns) + " |", "| --- | ---: | --- |" + (" --- |" if reported is not None else "")]
    for entry in files.values():
        row = [f"`{entry['filename']}`", str(entry["bytes"]), f"`{entry['sha256']}`"]
        if reported is not None:
            row.append("matches" if reported.get(entry["filename"]) else "not reported")
        lines.append("| " + " | ".join(row) + " |")
    lines += ["", "Each file matched Control. The offline verifier passed, including a clean bundle clone "
              "and the strict consumer replay."]
    with path.open("a", encoding="utf-8") as out:
        print("\n".join(lines), file=out)


def upload_draft(tag, commit, directory, files):
    check_files(directory, files)
    release = release_at(tag, commit)
    if not release["isDraft"]:
        raise ValueError("Only a draft release can receive archived assets.")
    expected = {entry["filename"] for entry in files.values()}
    existing = {asset["name"] for asset in release["assets"]}
    if existing - expected:
        raise ValueError("The draft contains assets outside the Control selection.")
    # Leave existing attachments in place on retry and verify their served bytes.
    missing = sorted(expected - existing)
    if missing:
        subprocess.run(["gh", "release", "upload", tag, "--repo", REPO, *[directory / name for name in missing]], check=True)
    with tempfile.TemporaryDirectory() as tmp:
        download(tag, Path(tmp))
        check_files(Path(tmp), files)
    print(f"Verified all {len(expected)} assets on the GitHub draft for {tag}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation", choices=["verify", "stage-archive", "upload-draft"])
    parser.add_argument("edition", help="Edition registered in config/github-releases.json")
    parser.add_argument("directory", type=Path, help="Empty download directory, or verified assets for upload-draft")
    parser.add_argument("--report", type=Path, help="Offline verifier JSON output outside the asset directory")
    parser.add_argument("--summary", type=Path, help="Append a Markdown record, such as $GITHUB_STEP_SUMMARY")
    args = parser.parse_args()
    records = json.loads((ROOT / "config/github-releases.json").read_text())
    if args.edition not in records:
        parser.error(f"Unknown edition. Registered editions: {', '.join(records)}")
    record = records[args.edition]
    selection = ROOT / record["selection"]
    frozen = json.loads(selection.read_text())
    files = frozen["releaseDownloads"]["files"]
    if frozen["releaseId"] != args.edition or set(files) != {"runtimeZip", "repositoryZip", "gitBundle", "checksumReceipt"}:
        raise ValueError("The edition and its four downloads must match the frozen selection.")
    for entry in files.values():
        name = entry["filename"]
        if not name or name in (".", "..") or Path(name).name != name or "\\" in name:
            raise ValueError(f"Expected a portable asset filename, got {name!r}")
    tag, commit = frozen["gitDelivery"]["releaseTag"], frozen["gitDelivery"]["commitOid"]
    directory = args.directory.resolve()
    if args.operation == "upload-draft":
        upload_draft(tag, commit, directory, files)
        return
    directory.mkdir(parents=True, exist_ok=True)
    if any(directory.iterdir()):
        raise ValueError("Use an empty directory for the four selected downloads.")
    reported = None
    if args.operation == "stage-archive":
        restore_archive(record, files, directory)
    else:
        reported = check_served_digests(release_at(tag, commit), files)
        download(tag, directory)
    check_files(directory, files)
    command = [sys.executable, ROOT / "tools/repository/verify-release.py", "--release-dir", directory,
               "--selection", selection, "--drive-inventory", ROOT / record["driveInventory"], "--run-strict-consumer"]
    if args.report:
        command.extend(["--json-out", args.report.resolve()])
    verifier_env = os.environ.copy()
    for key in ("GH_TOKEN", "GITHUB_TOKEN"):
        verifier_env.pop(key, None)
    subprocess.run(command, check=True, env=verifier_env)
    if args.summary:
        write_summary(args.summary, args.operation, args.edition, record, tag, commit, files, reported)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        sys.exit(str(error))
