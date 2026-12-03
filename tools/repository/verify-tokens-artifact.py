"""Verify a GUI3 Tokens build artifact against GitHub and Git without changing either.

Give the ID (or URL) of a Repository checks run and the revision it should have built: the main
commit for a push, or the PR head or test-merge commit for a pull request. The verifier reads the
run, its Build and pack Tokens job log and the artifact metadata with `gh api`, downloads the
artifact ZIP unless --zip names a saved copy, and fetches only the commits and trees it needs into
a temporary bare repository. It sends only GET requests and writes nothing outside a temporary
directory, apart from the --json report.

Exit status 0 means every check passed, 1 means at least one check failed or an input was
unavailable, and 2 means the command line was invalid.
"""

import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from urllib.parse import quote
import zipfile

REPO = os.environ.get("GITHUB_REPOSITORY", "duongtu-codex/Gui3-UIUX-Conventions")
WORKFLOW = ".github/workflows/check.yml"
BUILD_JOB = "Build and pack Tokens"
SCHEMA = "gui3-tokens-build/v1"
PACKAGE_PATH = "packages/gui3-tokens"
ZIP_MEMBERS_MAX = 64 * 1024 * 1024
SHA = re.compile(r"[0-9a-f]{40}")
STAMP = re.compile(r"^\ufeff?\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z ?")
UPLOAD_DIGEST = re.compile(r"SHA256 digest of uploaded artifact zip is ([0-9a-f]{64})")
UPLOAD_DONE = re.compile(r"Artifact (\S+) has been successfully uploaded! Final size is (\d+) bytes\. Artifact ID is (\d+)")
RUN_URL = re.compile(r"/actions/runs/(\d+)")


class Unavailable(Exception):
    """An input the verification needs is missing. The message says what to do instead."""


class ApiError(Exception):
    def __init__(self, path, status, message):
        super().__init__(f"GET {path}: {message}")
        self.status = status


class GitHub:
    """Read-only REST access through the authenticated GitHub CLI."""

    def __init__(self, repo):
        self.repo = repo

    def get(self, path, accept="application/vnd.github+json", binary=False):
        try:
            result = subprocess.run(["gh", "api", "--method", "GET", "-H", f"Accept: {accept}", path],
                                    capture_output=True)
        except FileNotFoundError:
            raise Unavailable("The GitHub CLI is not installed. Install gh and run `gh auth login`, or set GH_TOKEN.")
        if result.returncode:
            # gh can include a signed redirect URL in stderr. Only report the status.
            status = re.search(rb"\bHTTP (\d{3})\b", result.stderr)
            code = int(status.group(1)) if status else None
            raise ApiError(path, code, f"HTTP {code}" if code else f"gh exited with status {result.returncode}")
        return result.stdout if binary else result.stdout.decode("utf-8-sig", errors="replace")

    def json(self, path):
        return json.loads(self.get(f"repos/{self.repo}/{path}"))

    def run(self, run_id):
        return self.json(f"actions/runs/{run_id}")

    def jobs(self, run_id):
        return self.json(f"actions/runs/{run_id}/jobs?per_page=100")["jobs"]

    def artifacts(self, run_id):
        return self.json(f"actions/runs/{run_id}/artifacts?per_page=100")["artifacts"]

    def job_log(self, job_id):
        try:
            return self.get(f"repos/{self.repo}/actions/jobs/{job_id}/logs")
        except ApiError:
            # gh can read the same job from the run log archive when the job redirect fails.
            result = subprocess.run(["gh", "run", "view", "--repo", self.repo, "--job", str(job_id), "--log"],
                                    capture_output=True)
            if result.returncode:
                raise
            rows = (line.split("\t", 2) for line in result.stdout.decode("utf-8-sig", errors="replace").splitlines())
            log = [row[2] for row in rows if len(row) == 3 and row[0] == BUILD_JOB]
            if not log:
                raise
            return "\n".join(log)

    def artifact_zip(self, artifact_id):
        return self.get(f"repos/{self.repo}/actions/artifacts/{artifact_id}/zip", binary=True)

    def compare(self, base, head):
        return self.json(f"compare/{quote(base)}...{quote(head)}?per_page=1")

    def pulls_for(self, sha):
        return self.json(f"commits/{sha}/pulls")

    def pull(self, number):
        return self.json(f"pulls/{number}")

    def resolve(self, revision):
        path = f"repos/{self.repo}/commits/{quote(revision, safe='')}"
        return self.get(path, accept="application/vnd.github.sha").strip()

    def runs_for(self, sha):
        return self.json(f"actions/workflows/{Path(WORKFLOW).name}/runs?head_sha={sha}&per_page=10")["workflow_runs"]


class Git:
    """A temporary bare repository that fetches only the commits and trees it is asked about."""

    def __init__(self, url, directory):
        self.url, self.dir = url, str(directory)
        self.env = {**os.environ, "GIT_TERMINAL_PROMPT": "0"}
        Path(directory).mkdir(parents=True)
        self.git("init", "--quiet", "--bare")
        self.git("remote", "add", "origin", url)
        self.git("config", "credential.https://github.com.helper", "!gh auth git-credential")

    def run(self, *args, check=True, text=True):
        return subprocess.run(["git", "-C", self.dir, *args], capture_output=True, text=text, env=self.env, check=check)

    def git(self, *args):
        return self.run(*args).stdout

    def fetch(self, *commits):
        missing = [sha for sha in dict.fromkeys(commits) if self.run("cat-file", "-e", f"{sha}^{{commit}}", check=False).returncode]
        if not missing:
            return
        result = self.run("fetch", "--quiet", "--no-tags", "--depth=1", "--filter=blob:none", "origin", *missing, check=False)
        if result.returncode:
            raise Unavailable(f"Git could not fetch {', '.join(missing)} (exit {result.returncode}). "
                              "Check that gh is authenticated for this repository and that the commit still exists.")

    def commit(self, sha):
        """Read tree and parents from the raw commit object, which also works in a shallow fetch."""
        header = self.git("cat-file", "commit", sha).split("\n\n", 1)[0].splitlines()
        tree = next(line.split()[1] for line in header if line.startswith("tree "))
        return tree, [line.split()[1] for line in header if line.startswith("parent ")]

    def path_tree(self, sha, path):
        result = self.run("rev-parse", "--verify", "--quiet", f"{sha}:{path}", check=False)
        return result.stdout.strip() or None

    def merge_tree(self, base, head, merge_base):
        """Return (tree, None) for a clean merge, or (None, reason) when Git cannot reproduce it."""
        result = self.run("merge-tree", "--write-tree", f"--merge-base={merge_base}", base, head, check=False)
        if result.returncode == 0:
            return result.stdout.split()[0], None
        if result.returncode == 1:
            return None, "the merge has conflicts"
        if result.returncode == 129 and "unknown option" in result.stderr and "merge-base" in result.stderr:
            return None, "git merge-tree needs Git 2.40 or later"
        return None, f"git merge-tree failed with exit status {result.returncode}"

    def archive(self, sha, path):
        return self.run("archive", "--format=tar", f"{sha}:{path}", text=False).stdout


class Report:
    def __init__(self):
        self.checks, self.facts = [], {}

    def add(self, name, ok, passed, failed):
        self.checks.append({"check": name, "result": "pass" if ok else "fail", "detail": passed if ok else failed})
        return ok

    def note(self, name, detail):
        self.checks.append({"check": name, "result": "note", "detail": detail})

    @property
    def failures(self):
        return [check for check in self.checks if check["result"] == "fail"]


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def parse_run(value):
    if value.isdigit():
        return int(value)
    match = RUN_URL.search(value)
    return int(match.group(1)) if match else None


def parse_log(text):
    """Return the build records and the upload-artifact report printed in a build job log."""
    lines = [STAMP.sub("", line, count=1) for line in text.splitlines()]
    records, start = [], None
    for index, line in enumerate(lines):
        if line == "{":
            start = index
        elif line == "}" and start is not None:
            try:
                value = json.loads("\n".join(lines[start:index + 1]))
            except ValueError:
                value = None
            if isinstance(value, dict) and value.get("schema") == SCHEMA:
                records.append(value)
            start = None
    upload = {}
    for line in lines:
        if match := UPLOAD_DIGEST.fullmatch(line):
            upload["digest"] = "sha256:" + match.group(1)
        elif match := UPLOAD_DONE.fullmatch(line):
            upload.update(name=match.group(1), size=int(match.group(2)), id=int(match.group(3)))
    return records, upload


def parse_sums(data):
    sums = {}
    for line in data.decode("utf-8", errors="replace").splitlines():
        if line.strip():
            digest, _, name = line.partition(" ")
            sums[name.lstrip(" *")] = digest.lower()
    return sums


def describe_compare(github, base, head):
    """Say how `head` relates to `base` in words a maintainer can act on."""
    try:
        status = github.compare(base, head)
    except ApiError:
        return f"GitHub could not compare {base} with {head}."
    if status["status"] == "ahead":
        return f"{head} is {status['ahead_by']} commit(s) newer than {base}, so this run is stale."
    if status["status"] == "behind":
        return f"{head} is {status['behind_by']} commit(s) older than {base}, so this run built a later revision."
    if status["status"] == "identical":
        return f"{head} and {base} are the same commit."
    return f"{head} and {base} are on diverged histories."


def check_shape(record):
    """Refuse a record whose identifiers are not plain SHAs or whose filename is not a bare name."""
    pr, package = record.get("pullRequest"), record.get("package") or {}
    commits = [record.get("builtCommit"), record.get("builtTree"), record.get("packageTree"), *record.get("parents", [])]
    if pr:
        commits += [pr.get("head"), pr.get("baseAtTestMerge"), pr.get("baseAtEvent")]
    bad = [value for value in commits if not (isinstance(value, str) and SHA.fullmatch(value))]
    name = package.get("file")
    if not (isinstance(name, str) and re.fullmatch(r"[A-Za-z0-9._-]+\.tgz", name)):
        bad.append(name)
    if not (isinstance(package.get("sha256"), str) and re.fullmatch(r"[0-9a-f]{64}", package["sha256"])):
        bad.append(package.get("sha256"))
    if bad or (pr and not isinstance(pr.get("number"), int)) or not record.get("parents"):
        raise Unavailable(f"The build record in the job log is malformed ({bad or 'missing parents or PR number'}). "
                          "Verify a run whose log holds the record written by the build workflow.")


def resolve_expected(github, revision):
    if SHA.fullmatch(revision):
        return revision
    try:
        sha = github.resolve(revision)
    except ApiError as error:
        raise Unavailable(f"GitHub could not resolve the expected revision {revision!r}: {error}")
    if not SHA.fullmatch(sha):
        raise Unavailable(f"GitHub resolved {revision!r} to {sha!r}, which is not a commit SHA.")
    return sha


def load_build(report, github, run_id):
    try:
        run = github.run(run_id)
    except ApiError as error:
        raise Unavailable(f"Run {run_id} is not readable in {github.repo}: {error}. Check the run ID and --repo.")
    report.facts["run"] = {key: run.get(key) for key in ("id", "html_url", "event", "head_branch", "head_sha",
                                                          "run_attempt", "status", "conclusion")}
    report.add("Workflow run", run.get("path") == WORKFLOW and run["repository"]["full_name"] == github.repo
               and run["status"] == "completed",
               f"{run['html_url']} · {run['event']} on {run['head_branch']} at {run['head_sha']} · "
               f"attempt {run['run_attempt']} · {run['status']}/{run['conclusion']}",
               f"Run {run_id} is {run.get('path')} in {run['repository']['full_name']} with status {run['status']}. "
               f"Use a completed run of {WORKFLOW} in {github.repo}.")
    if run["conclusion"] != "success":
        report.note("Run conclusion", f"The run concluded {run['conclusion']}. Only the build job must succeed.")
    jobs = [job for job in github.jobs(run_id) if job["name"] == BUILD_JOB]
    if len(jobs) != 1:
        raise Unavailable(f"Run {run_id} has {len(jobs)} '{BUILD_JOB}' jobs in its latest attempt, not one.")
    job = jobs[0]
    report.add("Build job", job["conclusion"] == "success",
               f"{job['html_url']} · attempt {job['run_attempt']} · success",
               f"{job['html_url']} concluded {job['conclusion']}. A failed build has no verified artifact.")
    try:
        log = github.job_log(job["id"])
    except ApiError as error:
        raise Unavailable(f"The log of job {job['id']} is unavailable ({error.status or error}). It holds the build "
                          f"record outside the artifact. Re-run the build job (`gh run rerun {run_id} --job {job['id']}`) "
                          "or verify a newer run of the same revision.")
    records, upload = parse_log(log)
    if not records:
        raise Unavailable(f"The log of job {job['id']} has no {SCHEMA} record. This run's {WORKFLOW} predates the "
                          "'Record the built revision and digest' step, so nothing outside the artifact names its "
                          "tarball digest. Verify a run of a revision whose workflow has that step.")
    if len(records) > 1:
        raise Unavailable(f"The log of job {job['id']} prints {len(records)} {SCHEMA} records. Expected exactly one.")
    record = records[0]
    check_shape(record)
    report.add("Build record", record.get("run") == {"id": run_id, "attempt": job["run_attempt"]}
               and record.get("repository") == github.repo and record.get("event") == run["event"],
               f"The job log records run {run_id} attempt {job['run_attempt']}, {record['event']}, {record.get('ref')}",
               f"The job log record names run {record.get('run')}, {record.get('repository')} and event "
               f"{record.get('event')}, not run {run_id} attempt {job['run_attempt']}, {github.repo}, {run['event']}.")
    return run, job, record, upload


def find_artifact(report, github, run, job, record, upload):
    name = "gui3-tokens-" + record["builtCommit"]
    artifacts = github.artifacts(run["id"])
    matches = [item for item in artifacts if item["name"] == name]
    if len(matches) != 1:
        raise Unavailable(f"Run {run['id']} has {len(matches)} artifacts named {name}; found "
                          f"{sorted(item['name'] for item in artifacts) or 'none'}. Expected one.")
    artifact = matches[0]
    owner = artifact.get("workflow_run") or {}
    digest = artifact.get("digest")
    report.facts["artifact"] = {"id": artifact["id"], "name": name, "digest": digest, "bytes": artifact["size_in_bytes"],
                                "expired": bool(artifact.get("expired")), "expires_at": artifact.get("expires_at"),
                                "url": f"{run['html_url']}/artifacts/{artifact['id']}"}
    report.add("Artifact metadata", bool(digest) and owner.get("id") == run["id"] and owner.get("head_sha") == run["head_sha"],
               f"{name} · ID {artifact['id']} · {artifact['size_in_bytes']} bytes · GitHub digest {digest}",
               f"Artifact {artifact['id']} reports digest {digest!r} and run {owner.get('id')} at {owner.get('head_sha')}. "
               "GitHub must report a digest (actions/upload-artifact v4 or later) for this run.")
    report.add("Upload record in the job log", upload == {"digest": digest, "name": name, "size": artifact["size_in_bytes"],
                                                         "id": artifact["id"]},
               f"The upload step logged {digest} for artifact ID {artifact['id']}",
               f"The upload step logged {upload or 'nothing'}, but GitHub reports {digest}, {name}, "
               f"{artifact['size_in_bytes']} bytes, ID {artifact['id']}.")
    return artifact


def check_zip(report, data, artifact, record, source, repo):
    actual = "sha256:" + sha256(data)
    report.facts["zip"] = {"source": source, "digest": actual, "bytes": len(data)}
    report.add("Artifact ZIP digest", actual == artifact["digest"] and len(data) == artifact["size_in_bytes"],
               f"{source} hashes to {actual} ({len(data)} bytes), GitHub's digest for artifact {artifact['id']}",
               f"{source} hashes to {actual} ({len(data)} bytes), but GitHub recorded {artifact['digest']} "
               f"({artifact['size_in_bytes']} bytes) for artifact {artifact['id']}. The download is damaged or belongs "
               f"to another run. Download it again with `gh api repos/{repo}/actions/artifacts/{artifact['id']}/zip "
               "> artifact.zip`.")
    package = record["package"]
    try:
        archive = zipfile.ZipFile(io.BytesIO(data))
        members = archive.infolist()
    except zipfile.BadZipFile as error:
        report.add("ZIP contents", False, "", f"The download is not a readable ZIP: {error}.")
        return
    names = sorted(member.filename for member in members)
    expected = sorted(["SHA256SUMS", "build-info.json", package["file"]])
    if not report.add("ZIP contents", names == expected and all(m.file_size <= ZIP_MEMBERS_MAX and not m.is_dir() for m in members),
                      f"{', '.join(names)}", f"The ZIP holds {names}, not {expected}."):
        return
    try:
        inner = json.loads(archive.read("build-info.json"))
        tarball = archive.read(package["file"])
        sums = parse_sums(archive.read("SHA256SUMS"))
    except (zipfile.BadZipFile, ValueError) as error:
        report.add("ZIP members", False, "", f"A ZIP member is unreadable: {error}. Download the artifact again.")
        return
    changed = sorted(key for key in set(inner) | set(record) if inner.get(key) != record.get(key))
    report.add("build-info.json", not changed, "equals the record printed in the job log",
               f"build-info.json differs from the job log record in {', '.join(changed)}. "
               "The artifact was built for a different run or revision, or was edited.")
    digest = sha256(tarball)
    inner_ok = sums == {package["file"]: digest}
    report.facts["tarball"] = {"file": package["file"], "sha256": digest, "bytes": len(tarball)}
    if inner_ok:
        replaced = ("SHA256SUMS matches it, so the tarball was replaced and its inner checksum rewritten. "
                    "Discard this download.")
    else:
        replaced = "SHA256SUMS does not match it either, so the tarball is damaged. Download the artifact again."
    report.add("Tarball against the job log", digest == package["sha256"] and len(tarball) == package["bytes"],
               f"{package['file']} SHA-256 {digest} ({len(tarball)} bytes) equals the record outside the artifact",
               f"{package['file']} hashes to {digest} ({len(tarball)} bytes), not the {package['sha256']} "
               f"({package['bytes']} bytes) recorded in the job log. {replaced}")
    report.add("Inner SHA256SUMS", inner_ok,
               "matches the tarball (it travels with the tarball, so only the job log record can reveal a replacement)",
               f"SHA256SUMS lists {sums}, but the tarball hashes to {digest}. The artifact is damaged.")
    try:
        with tarfile.open(fileobj=io.BytesIO(tarball), mode="r:gz") as tar:
            manifest = json.load(tar.extractfile("package/package.json"))
        packed = (manifest.get("name"), manifest.get("version"))
    except (tarfile.TarError, KeyError, ValueError, AttributeError) as error:
        packed = (None, f"unreadable: {error}")
    filename = f"{str(packed[0]).lstrip('@').replace('/', '-')}-{packed[1]}.tgz"
    report.add("Packed manifest", packed == (package["name"], package["version"]) and filename == package["file"],
               f"package/package.json is {packed[0]}@{packed[1]}",
               f"The tarball holds {packed[0]}@{packed[1]}, but the record names "
               f"{package['name']}@{package['version']} in {package['file']}.")


def check_git(report, github, git, run, record, expected):
    built, pr = record["builtCommit"], record.get("pullRequest")
    commits = [built] + ([pr["head"]] if pr else [])
    git.fetch(*commits)
    tree, parents = git.commit(built)
    report.add("Built commit", tree == record["builtTree"] and parents == record["parents"],
               f"Git commit {built} has tree {tree} and parents {', '.join(parents)}",
               f"Git commit {built} has tree {tree} and parents {parents}, but the record names "
               f"{record['builtTree']} and {record['parents']}.")
    subtree = git.path_tree(built, PACKAGE_PATH)
    report.add("Tokens subtree", subtree == record["packageTree"],
               f"{built}:{PACKAGE_PATH} is {subtree}",
               f"{built}:{PACKAGE_PATH} is {subtree}, but the record names {record['packageTree']}.")
    if pr:
        check_pull_request(report, github, git, run, record, parents)
    else:
        check_push(report, github, run, record)
    accepted = {built: "GitHub test merge" if pr else "built commit"}
    if pr:
        accepted[pr["head"]] = f"PR #{pr['number']} head"
    if expected in accepted:
        report.add("Expected revision", True, f"{expected} is the {accepted[expected]} of run {run['id']}", "")
    else:
        compared = pr["head"] if pr else built
        try:
            runs = [f"{item['id']} ({item['event']}, {item['conclusion'] or item['status']})" for item in github.runs_for(expected)]
        except ApiError:
            runs = []
        report.add("Expected revision", False, "",
                   f"Run {run['id']} built {built}" + (f" for PR #{pr['number']} head {pr['head']}" if pr else "") +
                   f", not the expected {expected}. {describe_compare(github, compared, expected)} "
                   f"Runs of {Path(WORKFLOW).name} for {expected}: {', '.join(runs) or 'none'}.")


def check_push(report, github, run, record):
    built = record["builtCommit"]
    report.add("Run revision", built == run["head_sha"] and record.get("ref") == f"refs/heads/{run['head_branch']}",
               f"{run['event']} run of {record['ref']} at {built}",
               f"The record names {record.get('ref')} at {built}, but GitHub ran {run['event']} on "
               f"refs/heads/{run['head_branch']} at {run['head_sha']}.")
    try:
        branch = github.compare(built, run["head_branch"])
    except ApiError as error:
        report.add("On branch", False, "", f"GitHub could not compare {built} with {run['head_branch']}: {error}")
        return
    report.facts["revision"] = {"kind": "branch", "branch": run["head_branch"], "commit": built}
    report.add("On branch", branch["status"] in ("ahead", "identical"),
               f"{built} is on {run['head_branch']}" + ("" if branch["status"] == "identical"
                                                         else f", {branch['ahead_by']} commit(s) behind its tip"),
               f"{built} is not in the history of {run['head_branch']} ({branch['status']}). The branch was rewritten "
               "after this run.")


def check_pull_request(report, github, git, run, record, parents):
    built, pr = record["builtCommit"], record["pullRequest"]
    head, base = pr["head"], pr["baseAtTestMerge"]
    report.facts["revision"] = {"kind": "pull_request", "number": pr["number"], "testMerge": built,
                                "head": head, "base": base}
    report.add("PR head", head == run["head_sha"] and parents == [base, head],
               f"Test merge {built} has parents base {base} and PR #{pr['number']} head {head}, the head GitHub ran",
               f"Test merge {built} has parents {parents}; the record names base {base} and head {head}, and GitHub "
               f"ran head {run['head_sha']}. Only a test merge whose second parent is the run's head is that PR's build.")
    if pr["baseAtEvent"] != base:
        report.note("Base moved", f"The event reported base {pr['baseAtEvent']}; GitHub merged into {base}.")
    try:
        numbers = [item["number"] for item in github.pulls_for(head)]
        pull = github.pull(pr["number"])
    except ApiError as error:
        report.add("Pull request", False, "", f"GitHub could not read PR #{pr['number']} for {head}: {error}")
        return
    report.add("Pull request", pr["number"] in numbers and pull["head"]["ref"] == run["head_branch"]
               and pull["base"]["repo"]["full_name"] == github.repo,
               f"#{pr['number']} {pull['head']['ref']} → {pull['base']['ref']} contains {head}",
               f"PR #{pr['number']} ({pull['head']['ref']} → {pull['base']['ref']}) is not listed for {head} "
               f"(listed: {numbers}) or is not this run's branch {run['head_branch']}. The PR branch was rewritten "
               "after this run; verify a run of its current head.")
    try:
        on_base = github.compare(base, pull["base"]["ref"])
        merge_base = github.compare(base, head)["merge_base_commit"]["sha"]
    except ApiError as error:
        report.add("Test merge base", False, "", f"GitHub could not compare {base}: {error}")
        return
    report.add("Test merge base", on_base["status"] in ("ahead", "identical"),
               f"{base} is on {pull['base']['ref']}",
               f"{base} is not in the history of {pull['base']['ref']} ({on_base['status']}).")
    git.fetch(base, merge_base)
    merged, reason = git.merge_tree(base, head, merge_base)
    if merged is None and "Git 2.40" in reason:
        report.note("Test merge tree", f"Not recomputed: {reason}.")
    else:
        report.add("Test merge tree", merged == record["builtTree"],
                   f"Merging {head} into {base} from merge base {merge_base} reproduces tree {merged}",
                   f"Merging {head} into {base} from merge base {merge_base} gives {merged or reason}, not the built "
                   f"tree {record['builtTree']}.")


def portable(member, path):
    """Extract like a checkout with umask 022, as on the hosted runner."""
    member = tarfile.data_filter(member, path)
    if member.isdir():
        return member.replace(mode=0o755, deep=False)
    return member.replace(mode=0o755 if member.mode & 0o100 else 0o644, deep=False)


def rebuild_tarball(git, commit, workdir):
    """Build and pack the Tokens subtree of `commit` in `workdir`. Runs that commit's build script."""
    package, out = workdir / "package", workdir / "out"
    package.mkdir()
    out.mkdir()
    with tarfile.open(fileobj=io.BytesIO(git.archive(commit, PACKAGE_PATH))) as tar:
        tar.extractall(package, filter=portable)
    npm = shutil.which("npm") or "npm"
    previous = os.umask(0o022)
    try:
        subprocess.run(["node", "scripts/build.mjs"], cwd=package, check=True, capture_output=True)
        subprocess.run([npm, "pack", str(package), "--offline", "--ignore-scripts", "--cache", str(workdir / "npm-cache"),
                        "--pack-destination", str(out)], cwd=workdir, check=True, capture_output=True)
    finally:
        os.umask(previous)
    (tarball,) = out.glob("*.tgz")
    return tarball.read_bytes()


def toolchain():
    version = lambda *command: subprocess.run(command, capture_output=True, text=True, check=True).stdout.strip()
    return {"node": version("node", "--version"), "npm": version(shutil.which("npm") or "npm", "--version")}


def check_rebuild(report, git, record, workdir, rebuild):
    package, recorded = record["package"], record["toolchain"]
    try:
        local = toolchain()
        data = rebuild(git, record["builtCommit"], workdir)
    except subprocess.CalledProcessError as error:
        report.add("Rebuilt tarball", False, "", f"{Path(error.cmd[0]).name} exited with status {error.returncode}. "
                   f"Check the build using Node {recorded['node']} and npm {recorded['npm']}.")
        return
    except (OSError, ValueError) as error:
        report.add("Rebuilt tarball", False, "", f"The rebuild failed: {error}")
        return
    digest = sha256(data)
    same = local == recorded
    report.add("Rebuilt tarball", digest == package["sha256"],
               f"Building and packing {record['packageTree']} with Node {local['node']} and npm {local['npm']} "
               f"reproduces {digest}",
               f"Building and packing {record['packageTree']} with Node {local['node']} and npm {local['npm']} gives "
               f"{digest}, not {package['sha256']}." + ("" if same else
               f" The run used Node {recorded['node']} and npm {recorded['npm']}; rebuild with those versions."))


def verify(run_id, expected, github, open_git, zip_path=None, rebuild=None):
    """Run every check and return the report. `open_git(directory)` returns a Git in a new empty directory."""
    report = Report()
    try:
        report.facts["expected"] = sha = resolve_expected(github, expected)
        if sha != expected:
            report.note("Expected revision input", f"{expected} resolves to {sha} on GitHub")
        run, job, record, upload = load_build(report, github, run_id)
        report.facts["record"] = record
        artifact = find_artifact(report, github, run, job, record, upload)
        if zip_path:
            data, source = Path(zip_path).read_bytes(), str(zip_path)
        elif artifact.get("expired"):
            raise Unavailable(f"Artifact {artifact['name']} (ID {artifact['id']}) expired at {artifact.get('expires_at')}, "
                              "so GitHub no longer serves its ZIP. Check a copy saved before then with --zip, re-run the "
                              f"build job (`gh run rerun {run_id} --job {job['id']}`) or verify a newer run of the same "
                              "revision.")
        else:
            try:
                data = github.artifact_zip(artifact["id"])
            except ApiError as error:
                raise Unavailable(f"GitHub did not serve artifact {artifact['id']} ({error.status or error}). "
                                  + ("It has expired. " if error.status == 410 else
                                     f"Download the ZIP from {run['html_url']}/artifacts/{artifact['id']} and retry "
                                     "with --zip <file>. ")
                                  + f"Re-run the build job (`gh run rerun {run_id} --job {job['id']}`) or verify a "
                                  "newer run of the same revision.")
            source = f"artifact {artifact['id']} download"
        check_zip(report, data, artifact, record, source, github.repo)
        with tempfile.TemporaryDirectory(prefix="gui3-tokens-verify-") as temporary:
            git = open_git(Path(temporary, "repository.git"))
            check_git(report, github, git, run, record, sha)
            if rebuild and report.failures:
                report.note("Rebuilt tarball", "Skipped because verification of the artifact or revision failed.")
            elif rebuild:
                workdir = Path(temporary, "rebuild")
                workdir.mkdir()
                check_rebuild(report, git, record, workdir, rebuild)
    except Unavailable as error:
        report.add("Inputs", False, "", str(error))
    except subprocess.CalledProcessError as error:
        report.add("Inputs", False, "", f"{Path(error.cmd[0]).name} exited with status {error.returncode}. "
                   "Check local tool versions and read access to the repository.")
    except (ApiError, OSError, KeyError, TypeError, ValueError) as error:
        report.add("Inputs", False, "", f"Verification stopped: {type(error).__name__}: {error}")
    return report


def summary(report):
    facts = report.facts
    revision, artifact, tarball = facts.get("revision"), facts.get("artifact"), facts.get("tarball")
    if report.failures or not (revision and artifact and tarball):
        return f"NOT VERIFIED: {len(report.failures)} check(s) failed."
    if revision["kind"] == "pull_request":
        built = (f"GitHub test merge {revision['testMerge']} of PR #{revision['number']} head {revision['head']} "
                 f"into base {revision['base']}")
    else:
        built = f"{revision['branch']} commit {revision['commit']}"
    return (f"VERIFIED: run {facts['run']['id']} built {built}. Artifact {artifact['name']} (ID {artifact['id']}, "
            f"ZIP {artifact['digest']}) holds {tarball['file']} with SHA-256 {tarball['sha256']}.")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("run", help="Run ID or URL of a Repository checks run")
    parser.add_argument("expected", help="Revision the run should have built: a full commit SHA (main commit, PR head or "
                                         "test merge), or a branch or tag that GitHub resolves")
    parser.add_argument("--repo", default=REPO, help=f"OWNER/NAME (default {REPO})")
    parser.add_argument("--zip", type=Path, help="Check this saved artifact ZIP instead of downloading it")
    parser.add_argument("--rebuild", action="store_true",
                        help="Also build and pack the recorded Tokens subtree in a temporary directory and compare the "
                             "tarball. This runs scripts/build.mjs from the built commit with the local Node and npm.")
    parser.add_argument("--json", type=Path, help="Also write the report as JSON to this path")
    args = parser.parse_args(argv)
    run_id = parse_run(args.run)
    if run_id is None:
        parser.error(f"Expected a run ID or a URL containing /actions/runs/<id>, got {args.run!r}")
    github = GitHub(args.repo)
    report = verify(run_id, args.expected, github, lambda directory: Git(f"https://github.com/{args.repo}.git", directory),
                    args.zip, rebuild_tarball if args.rebuild else None)
    width = max(len(check["check"]) for check in report.checks)
    for check in report.checks:
        print(f"{check['result'].upper():4}  {check['check']:<{width}}  {check['detail']}")
    print(summary(report))
    if args.json:
        args.json.write_text(json.dumps({"verified": not report.failures, "checks": report.checks, **report.facts},
                                        indent=2) + "\n")
    return 1 if report.failures else 0


if __name__ == "__main__":
    sys.exit(main())
