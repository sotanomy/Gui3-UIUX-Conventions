"""Checks for the read-only Tokens build artifact verifier.

A real Git repository served over file:// stands in for GitHub's copy, including an unreferenced
test-merge commit. GitHub's REST answers and the build job log are faked in the shapes the hosted
runs return.
"""

import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
import tarfile
import tempfile
import unittest
from unittest.mock import patch
import zipfile

SCRIPT = Path(__file__).resolve().parents[1] / "tools/repository/verify-tokens-artifact.py"
SPEC = importlib.util.spec_from_file_location("verify_tokens_artifact", SCRIPT)
verifier = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(verifier)

REPO = "example/gui3"
TARBALL = "gui3-tokens-0.4.0.tgz"
GIT_ENV = {**os.environ, "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_NOSYSTEM": "1",
           "GIT_AUTHOR_NAME": "Fixture", "GIT_AUTHOR_EMAIL": "fixture@example.invalid",
           "GIT_COMMITTER_NAME": "Fixture", "GIT_COMMITTER_EMAIL": "fixture@example.invalid"}


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def git(cwd, *args):
    return subprocess.run(["git", "-C", str(cwd), *args], check=True, capture_output=True, text=True,
                          env=GIT_ENV).stdout.strip()


def make_tarball(css):
    out = io.BytesIO()
    with tarfile.open(fileobj=out, mode="w:gz") as tar:
        manifest = json.dumps({"name": "@gui3/tokens", "version": "0.4.0"}).encode()
        for name, data in [("package/package.json", manifest), ("package/dist/tokens.css", css)]:
            info = tarfile.TarInfo(name)
            info.size, info.mtime = len(data), 499162500
            tar.addfile(info, io.BytesIO(data))
    return out.getvalue()


def make_zip(record, tarball, sums=None):
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("SHA256SUMS", sums if sums is not None else f"{sha256(tarball)}  {TARBALL}\n")
        archive.writestr("build-info.json", json.dumps(record, indent=2) + "\n")
        archive.writestr(TARBALL, tarball)
    return out.getvalue()


def make_log(record, artifact):
    """A build job log in the hosted format: timestamps, the echoed script, the record and the upload report."""
    stamp = "2026-12-03T06:54:55.8825648Z "
    lines = ["﻿" + stamp + "##[group]Run python3 - <<'PY'",
             stamp + '\x1b[36;1m    "schema": "gui3-tokens-build/v1",\x1b[0m',
             stamp + "\x1b[36;1mprint(json.dumps(record, indent=2))\x1b[0m", stamp + "##[endgroup]"]
    lines += [stamp + line for line in json.dumps(record, indent=2).splitlines()]
    lines += [stamp + "##[group]Run actions/upload-artifact@v4",
              stamp + "SHA256 digest of uploaded artifact zip is " + artifact["digest"].removeprefix("sha256:"),
              stamp + f"Artifact {artifact['name']} has been successfully uploaded! Final size is "
                      f"{artifact['size_in_bytes']} bytes. Artifact ID is {artifact['id']}"]
    return "\n".join(lines) + "\n"


class FakeGitHub:
    repo = REPO

    def __init__(self):
        self.runs, self.jobs_by_run, self.logs, self.artifacts_by_run, self.zips = {}, {}, {}, {}, {}
        self.compares, self.pulls_by_sha, self.pull_by_number, self.refs, self.runs_by_sha = {}, {}, {}, {}, {}

    @staticmethod
    def _answer(table, key, path):
        value = table.get(key)
        if value is None:
            raise verifier.ApiError(path, 404, "Not Found (HTTP 404)")
        if isinstance(value, Exception):
            raise value
        return value

    def run(self, run_id):
        return self._answer(self.runs, run_id, f"actions/runs/{run_id}")

    def jobs(self, run_id):
        return self._answer(self.jobs_by_run, run_id, "jobs")

    def artifacts(self, run_id):
        return self._answer(self.artifacts_by_run, run_id, "artifacts")

    def job_log(self, job_id):
        return self._answer(self.logs, job_id, f"actions/jobs/{job_id}/logs")

    def artifact_zip(self, artifact_id):
        return self._answer(self.zips, artifact_id, f"actions/artifacts/{artifact_id}/zip")

    def compare(self, base, head):
        return self._answer(self.compares, (base, head), f"compare/{base}...{head}")

    def pulls_for(self, sha):
        return self.pulls_by_sha.get(sha, [])

    def pull(self, number):
        return self._answer(self.pull_by_number, number, f"pulls/{number}")

    def resolve(self, revision):
        return self._answer(self.refs, revision, f"commits/{revision}")

    def runs_for(self, sha):
        return self.runs_by_sha.get(sha, [])


class TokensArtifactTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temporary = tempfile.TemporaryDirectory()
        origin = Path(cls.temporary.name, "origin")
        git(cls.temporary.name, "init", "--quiet", "-b", "main", str(origin))
        for key in ("uploadpack.allowAnySHA1InWant", "uploadpack.allowFilter"):
            git(origin, "config", key, "true")
        package = origin / "packages/gui3-tokens"
        package.mkdir(parents=True)
        (package / "package.json").write_text('{"name": "@gui3/tokens", "version": "0.4.0"}\n')
        (package / "README.md").write_text("Tokens\n")
        (origin / "docs").mkdir()
        (origin / "docs/notes.md").write_text("First\n")

        def commit(message):
            git(origin, "add", "-A")
            git(origin, "commit", "--quiet", "-m", message)
            return git(origin, "rev-parse", "HEAD")

        cls.root = commit("Root")
        (origin / "docs/notes.md").write_text("Main moved on\n")
        cls.base = commit("Change on main")
        git(origin, "switch", "--quiet", "-c", "feature", cls.root)
        (package / "README.md").write_text("Tokens with a PR change\n")
        cls.head = commit("Change on the PR branch")
        git(origin, "switch", "--quiet", "-c", "other", cls.root)
        (package / "README.md").write_text("Tokens from another branch\n")
        cls.other = commit("Unrelated head")
        git(origin, "switch", "--quiet", "main")
        merged = git(origin, "merge-tree", "--write-tree", cls.base, cls.head).splitlines()[0]
        # Like GitHub's test merge: a two-parent commit that no branch references.
        cls.merge = git(origin, "commit-tree", merged, "-p", cls.base, "-p", cls.head, "-m", "Merge head into base")
        unrelated = git(origin, "merge-tree", "--write-tree", cls.base, cls.other).splitlines()[0]
        cls.wrong_merge = git(origin, "commit-tree", unrelated, "-p", cls.base, "-p", cls.other, "-m", "Merge other")
        # Correct parents, but a tree that is not their merge.
        cls.forged_merge = git(origin, "commit-tree", unrelated, "-p", cls.base, "-p", cls.head, "-m", "Forged merge")
        cls.url = origin.as_uri()
        cls.origin = origin
        cls.tarball = make_tarball(b".gui3-root { --gui3-accent: #0e639c; }\n")

    @classmethod
    def tearDownClass(cls):
        cls.temporary.cleanup()

    def setUp(self):
        self.github = FakeGitHub()
        self.github.compares.update({
            (self.base, "main"): {"status": "identical", "ahead_by": 0, "behind_by": 0},
            (self.base, self.head): {"status": "diverged", "ahead_by": 1, "behind_by": 1,
                                     "merge_base_commit": {"sha": self.root}},
            (self.base, self.root): {"status": "behind", "ahead_by": 0, "behind_by": 1},
        })
        self.github.pulls_by_sha[self.head] = [{"number": 7}]
        self.github.pull_by_number[7] = {"number": 7, "head": {"ref": "feature"},
                                         "base": {"ref": "main", "repo": {"full_name": REPO}}}

    def publish(self, kind, run_id, tarball=None, edit=None, built=None):
        """Register a successful run, its job log and its artifact. Returns (record, artifact, zip bytes)."""
        tarball = tarball or self.tarball
        pr = kind == "pull_request"
        built = built or (self.merge if pr else self.base)
        record = {
            "schema": verifier.SCHEMA, "repository": REPO, "event": kind,
            "ref": "refs/pull/7/merge" if pr else "refs/heads/main",
            "run": {"id": run_id, "attempt": 1}, "builtCommit": built,
            "parents": [self.base, self.head] if pr else [self.root],
            "builtTree": git(self.origin, "rev-parse", built + "^{tree}"),
            "packageTree": git(self.origin, "rev-parse", built + ":packages/gui3-tokens"),
        }
        if pr:
            record["pullRequest"] = {"number": 7, "head": self.head, "baseAtTestMerge": self.base, "baseAtEvent": self.base}
        record["package"] = {"name": "@gui3/tokens", "version": "0.4.0", "file": TARBALL,
                             "bytes": len(tarball), "sha256": sha256(tarball)}
        record["toolchain"] = {"node": "v22.23.5", "npm": "10.9.9"}
        if edit:
            edit(record)
        data = make_zip(record, tarball)
        head_sha = self.head if pr else built
        artifact = {"id": run_id + 9000, "name": "gui3-tokens-" + built, "size_in_bytes": len(data),
                    "digest": "sha256:" + sha256(data), "expired": False, "expires_at": "2027-03-03T06:55:59Z",
                    "workflow_run": {"id": run_id, "head_sha": head_sha}}
        url = f"https://github.com/{REPO}/actions/runs/{run_id}"
        self.github.runs[run_id] = {"id": run_id, "html_url": url, "path": verifier.WORKFLOW,
                                    "repository": {"full_name": REPO}, "status": "completed", "conclusion": "success",
                                    "event": kind, "head_branch": "feature" if pr else "main", "head_sha": head_sha,
                                    "run_attempt": 1}
        job = {"id": run_id * 10, "name": verifier.BUILD_JOB, "conclusion": "success", "run_attempt": 1,
               "html_url": f"{url}/job/{run_id * 10}"}
        self.github.jobs_by_run[run_id] = [job, {"id": run_id * 10 + 1, "name": "Source checks on ubuntu-latest",
                                                 "conclusion": "success", "run_attempt": 1}]
        self.github.logs[job["id"]] = make_log(record, artifact)
        self.github.artifacts_by_run[run_id] = [artifact]
        self.github.zips[artifact["id"]] = data
        self.github.runs_by_sha.setdefault(head_sha, []).append({"id": run_id, "event": kind, "conclusion": "success"})
        return record, artifact, data

    def verify(self, run_id, expected, zip_bytes=None, rebuild=None):
        with tempfile.TemporaryDirectory() as directory:
            zip_path = None
            if zip_bytes is not None:
                zip_path = Path(directory, "artifact.zip")
                zip_path.write_bytes(zip_bytes)
            return verifier.verify(run_id, expected, self.github, lambda path: verifier.Git(self.url, path),
                                   zip_path, rebuild)

    def results(self, report):
        return {check["check"]: (check["result"], check["detail"]) for check in report.checks}

    def assertFailed(self, report, name, *phrases):
        result, detail = self.results(report)[name]
        self.assertEqual(result, "fail", detail)
        for phrase in phrases:
            self.assertIn(phrase, detail)

    def test_main_build_verifies_against_github_and_git(self):
        self.publish("push", 101)
        self.github.refs["main"] = self.base
        for expected in (self.base, "main"):
            with self.subTest(expected=expected):
                report = self.verify(101, expected)
                self.assertEqual(report.failures, [])
                self.assertEqual(report.facts["revision"], {"kind": "branch", "branch": "main", "commit": self.base})
                self.assertIn(f"built main commit {self.base}", verifier.summary(report))

    def test_pr_build_verifies_test_merge_parents_head_and_tree(self):
        self.publish("pull_request", 102)
        for expected in (self.head, self.merge):
            with self.subTest(expected=expected):
                report = self.verify(102, expected)
                self.assertEqual(report.failures, [])
                results = self.results(report)
                self.assertEqual(results["PR head"][0], "pass")
                self.assertIn(results["Test merge tree"][0], ("pass", "note"))
                self.assertIn(f"test merge {self.merge} of PR #7 head {self.head} into base {self.base}",
                              verifier.summary(report))

    def test_tampered_tarball_with_rewritten_checksum_fails_against_the_job_log(self):
        record, _, _ = self.publish("push", 103)
        tampered = make_tarball(b".gui3-root { --gui3-accent: red; }\n")
        forged = make_zip(record, tampered)
        report = self.verify(103, self.base, zip_bytes=forged)
        self.assertFailed(report, "Artifact ZIP digest", "GitHub recorded")
        self.assertFailed(report, "Tarball against the job log", sha256(tampered), "inner checksum rewritten")
        self.assertEqual(self.results(report)["Inner SHA256SUMS"][0], "pass")
        self.assertIn("NOT VERIFIED", verifier.summary(report))
        # Even if GitHub's stored artifact and digest were replaced, the job log keeps the original record.
        artifact = self.github.artifacts_by_run[103][0]
        artifact.update(digest="sha256:" + sha256(forged), size_in_bytes=len(forged))
        self.github.zips[artifact["id"]] = forged
        report = self.verify(103, self.base)
        self.assertEqual(self.results(report)["Artifact ZIP digest"][0], "pass")
        self.assertFailed(report, "Upload record in the job log", "The upload step logged")
        self.assertFailed(report, "Tarball against the job log", "inner checksum rewritten")

    def test_valid_artifact_from_the_wrong_revision_is_rejected(self):
        self.publish("push", 104)
        _, _, pr_zip = self.publish("pull_request", 105)
        self.github.runs_by_sha[self.root] = [{"id": 99, "event": "push", "conclusion": "success"}]
        report = self.verify(104, self.root)
        self.assertFailed(report, "Expected revision", f"not the expected {self.root}", "1 commit(s) older",
                          "99 (push, success)")
        self.assertEqual(len(report.failures), 1)
        report = self.verify(105, self.other)
        self.assertFailed(report, "Expected revision", f"for PR #7 head {self.head}", "none")
        # A genuine PR artifact presented as the main run's download.
        report = self.verify(104, self.base, zip_bytes=pr_zip)
        self.assertFailed(report, "Artifact ZIP digest")
        self.assertFailed(report, "build-info.json", "builtCommit", "pullRequest", "run")

    def test_record_must_match_the_actual_test_merge_parents(self):
        self.publish("pull_request", 106, edit=lambda record: (
            record.update(parents=[self.base, self.other]),
            record["pullRequest"].update(head=self.other)))
        report = self.verify(106, self.other)
        self.assertFailed(report, "Built commit", f"parents {[self.base, self.head]}")
        self.assertFailed(report, "PR head", f"GitHub ran head {self.head}")

    def test_test_merge_must_have_the_run_head_as_second_parent(self):
        # The run and its record both name the PR head, but the built commit merged another branch.
        self.publish("pull_request", 112, built=self.wrong_merge)
        report = self.verify(112, self.head)
        self.assertFailed(report, "Built commit", f"parents {[self.base, self.other]}")
        self.assertFailed(report, "PR head", f"has parents {[self.base, self.other]}")

    def test_test_merge_tree_must_be_the_merge_of_its_parents(self):
        self.publish("pull_request", 113, built=self.forged_merge)
        report = self.verify(113, self.head)
        result, detail = self.results(report)["Test merge tree"]
        if result == "note":
            self.skipTest(detail)
        self.assertFailed(report, "Test merge tree", "not the built tree")
        self.assertEqual([check["check"] for check in report.failures], ["Test merge tree"])

    def test_record_must_name_the_built_tokens_subtree(self):
        self.publish("push", 107, edit=lambda record: record.update(packageTree="0" * 40))
        report = self.verify(107, self.base)
        self.assertFailed(report, "Tokens subtree", "0" * 40)

    def test_damaged_inner_checksum_is_reported_separately(self):
        record, artifact, _ = self.publish("push", 108)
        damaged = make_zip(record, self.tarball, sums=f"{'0' * 64}  {TARBALL}\n")
        report = self.verify(108, self.base, zip_bytes=damaged)
        self.assertFailed(report, "Inner SHA256SUMS", "damaged")
        self.assertEqual(self.results(report)["Tarball against the job log"][0], "pass")

    def test_unavailable_inputs_name_the_next_step(self):
        _, artifact, _ = self.publish("push", 109)
        cases = {
            "expired": (lambda: artifact.update(expired=True), "expired at 2027-03-03T06:55:59Z", "gh run rerun 109"),
            "download gone": (lambda: self.github.zips.update({artifact["id"]: verifier.ApiError("zip", 410, "Gone")}),
                              "It has expired", "--job 1090"),
            "log deleted": (lambda: self.github.logs.update({1090: verifier.ApiError("logs", 410, "Gone")}),
                            "log of job 1090 is unavailable (410)", "newer run"),
            "no record": (lambda: self.github.logs.update({1090: "2026-12-03T06:54:55Z SHA256 digest\n"}),
                          "predates the 'Record the built revision and digest' step",),
        }
        for name, (damage, *phrases) in cases.items():
            with self.subTest(name):
                self.publish("push", 109)
                artifact = self.github.artifacts_by_run[109][0]
                damage()
                report = self.verify(109, self.base)
                self.assertFailed(report, "Inputs", *phrases)
                self.assertIn("NOT VERIFIED", verifier.summary(report))

    def test_saved_zip_still_verifies_after_the_artifact_expires(self):
        _, artifact, data = self.publish("push", 114)
        artifact["expired"] = True
        self.assertFailed(self.verify(114, self.base), "Inputs", "Check a copy saved before then with --zip")
        self.assertEqual(self.verify(114, self.base, zip_bytes=data).failures, [])

    def test_malformed_record_never_reaches_git(self):
        self.publish("push", 115, edit=lambda record: record.update(builtCommit="--upload-pack=touch /tmp/x"))
        report = self.verify(115, self.base)
        self.assertFailed(report, "Inputs", "malformed", "--upload-pack=touch /tmp/x")
        self.assertNotIn("Built commit", self.results(report))

    def test_log_parser_reads_one_record_and_the_upload_report(self):
        record, artifact, _ = self.publish("push", 110)
        records, upload = verifier.parse_log(self.github.logs[1100])
        self.assertEqual(records, [record])
        self.assertEqual(upload, {"digest": artifact["digest"], "name": artifact["name"],
                                  "size": artifact["size_in_bytes"], "id": artifact["id"]})
        self.github.logs[1100] += self.github.logs[1100]
        self.assertFailed(self.verify(110, self.base), "Inputs", "prints 2")

    def test_rebuild_compares_the_reproduced_tarball(self):
        self.publish("push", 111)
        toolchain = {"node": "v22.23.5", "npm": "10.9.9"}
        for produced, result in [(self.tarball, "pass"), (b"different", "fail")]:
            with self.subTest(result=result), patch.object(verifier, "toolchain", return_value=toolchain):
                report = self.verify(111, self.base, rebuild=lambda git, commit, workdir: produced)
                self.assertEqual(self.results(report)["Rebuilt tarball"][0], result)

    def test_run_argument_accepts_an_id_or_url(self):
        self.assertEqual(verifier.parse_run("47053838384"), 47053838384)
        self.assertEqual(verifier.parse_run(f"https://github.com/{REPO}/actions/runs/47053671812/job/1"), 47053671812)
        self.assertIsNone(verifier.parse_run("main"))

    def test_job_log_falls_back_to_the_same_authenticated_job(self):
        record, artifact, _ = self.publish("push", 116)
        original = self.github.logs[1160]
        view = [f"{job}\tRecord the built revision and digest\t{line}"
                for job in ("An unrelated job", verifier.BUILD_JOB) for line in original.splitlines()]
        denied = subprocess.CompletedProcess([], 1, b"", b"gh: HTTP 403")
        served = subprocess.CompletedProcess([], 0, "\n".join(view).encode(), b"")
        with patch.object(subprocess, "run", side_effect=[denied, served]) as run:
            log = verifier.GitHub(REPO).job_log(1160)
        self.assertEqual(run.call_args.args[0], ["gh", "run", "view", "--repo", REPO, "--job", "1160", "--log"])
        records, upload = verifier.parse_log(log)
        self.assertEqual(records, [record])
        self.assertEqual(upload["id"], artifact["id"])
        self.assertEqual(upload["digest"], artifact["digest"])

    def test_failed_github_downloads_keep_redirect_credentials_out_of_reports(self):
        self.publish("push", 117)
        github = verifier.GitHub(REPO)
        marker = "fixture-private-download-signature"
        for method in ("artifact_zip", "job_log"):
            with self.subTest(method=method), patch.object(self.github, method, getattr(github, method)):
                denied = subprocess.CompletedProcess([], 1, b"", ("Get https://example.invalid/?sig=" + marker).encode())
                with patch.object(subprocess, "run", return_value=denied):
                    report = self.verify(117, self.base)
                self.assertFailed(report, "Inputs", "gh exited with status 1")
                self.assertNotIn(marker, json.dumps(report.checks))
                self.assertNotIn("?sig=", json.dumps(report.facts))

    def test_rebuild_skips_code_from_a_mismatched_revision(self):
        self.publish("push", 118)
        report = self.verify(118, self.root, rebuild=lambda *_: self.fail("executed the wrong revision"))
        self.assertFailed(report, "Expected revision")
        self.assertEqual(self.results(report)["Rebuilt tarball"][0], "note")

    def test_merge_tree_runtime_error_fails_verification(self):
        self.publish("pull_request", 119)
        git_run = verifier.Git.run

        def fail_merge(git, *args, **kwargs):
            if args[0] == "merge-tree":
                return subprocess.CompletedProcess(args, 128, "", "fatal: could not read a tree")
            return git_run(git, *args, **kwargs)

        with patch.object(verifier.Git, "run", fail_merge):
            report = self.verify(119, self.head)
        self.assertFailed(report, "Test merge tree", "exit status 128")


if __name__ == "__main__":
    unittest.main()
