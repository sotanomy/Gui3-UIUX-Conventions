#!/usr/bin/env python3
"""Truthful post-release side-effect auditor, zero-dependency Drive sync and release checker (v0.14.1).

GUI3 copy (v0.6.0): Drive slot IDs, archive folders and Google Docs come from `.github/gdrive-sync.json`; the
release gate check is "Repository checks" (.github/workflows/check.yml).

Every post-release side effect ends as exactly one record in one of four states, never hidden behind a shell or-true guard:

    WRITTEN                 the step changed something (counts and item numbers say what)
    NO_OP                   the step ran and found nothing to change
    SKIPPED_MISSING_SECRET  the step needs a secret that is not configured (also printed as a `::warning::`)
    FAILED                  the step ran and hit an error (also printed as an `::error::`)

Steps of `run-release-sync`:

    repo_label_sync      canonical taxonomy labels + registry `state-*` / `type-*` labels, built-in GITHUB_TOKEN
    milestone_closeout   close the release milestone and its open issues, built-in GITHUB_TOKEN
    project4_board_sync  move closed / milestone items of the dedicated GUI3 Project (#7) to the terminal "done" status, needs JUDGE_PAT or GH_TOKEN
    gdrive_4slot_sync    PATCH the four `releases/latest` Drive slots in place and verify MD5 + size, needs GDRIVE_SA_JSON
    gdrive_workspace_sync  (v0.15.0) 5th latest slot + versioned renames, `latest (vX.Y.Z)` folder, the releases/<tag>
                         archive slots and the `[LIVE-RELEASE: vX.Y.Z]` marker in 3 GUI3 Google Docs, needs GDRIVE_SA_JSON

The service-account JWT is signed with the standard library and `openssl dgst -sha256 -sign`; nothing is pip-installed
and no Drive file is ever created (0 POST /files).

    release_audit_and_sync.py run-release-sync --repo O/R --tag vX.Y.Z [--release-dir build/dist] [--out FILE]
        [--receipt FILE] [--step-summary FILE] [--project 7] [--workspace .] [--dry-run]
    release_audit_and_sync.py check-release --repo O/R --tag vX.Y.Z [--min-packs 9] [--no-audit]
    release_audit_and_sync.py automerge-decision --repo O/R --event EVENT.json [--github-output FILE]
    release_audit_and_sync.py failure-alert --pr N --conclusion C --run-url URL --head-sha SHA [--failed-job NAME ...]
    release_audit_and_sync.py merge-notes --notes OLD.md --receipt RECEIPT.md --out NEW.md
"""
from __future__ import annotations

import argparse
import datetime as _dt
import hashlib
import importlib.util
import json
import os
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parents[1]
# GUI3 adoption: the plugin source is vendored as the installed github-projects skill under .claude/skills.
_SKILL_SCRIPTS = ".claude/skills/github-projects/scripts"
SRC = next((REPO_ROOT / rel for rel in ("plugins/github-multiagent/src", _SKILL_SCRIPTS) if (REPO_ROOT / rel).is_dir()),
           REPO_ROOT / _SKILL_SCRIPTS)
REGISTRY_REL = next((rel for rel in ("plugins/github-multiagent/registry", _SKILL_SCRIPTS + "/gh_multiagent/registry_data")
                     if (REPO_ROOT / rel).is_dir()), _SKILL_SCRIPTS + "/gh_multiagent/registry_data")

WRITTEN, NO_OP, SKIPPED_MISSING_SECRET, FAILED = "WRITTEN", "NO_OP", "SKIPPED_MISSING_SECRET", "FAILED"
STATES = (WRITTEN, NO_OP, SKIPPED_MISSING_SECRET, FAILED)
STEPS = ("repo_label_sync", "milestone_closeout", "project4_board_sync", "gdrive_4slot_sync", "gdrive_workspace_sync")
AUDIT_SCHEMA = "gh-multiagent/release-sync-audit/v1"
RECEIPT_START, RECEIPT_END = "<!-- release-sync-audit -->", "<!-- /release-sync-audit -->"
ALERT_MARKER = "<!-- gh-multiagent:verify-alert sha={sha} -->"
ALERT_MAX_LINES = 15
FAILURE_CONCLUSIONS = ("failure", "timed_out", "action_required")
VERIFY_CHECK_NAME = "Source checks on ubuntu-latest"  # GUI3 "Repository checks" (check.yml)
RELEASE_HINT = re.compile(r"\[release:\s*v?(\d+\.\d+\.\d+)\]", re.I)
REPO_RE = re.compile(r"\A[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+\Z")
TAG_RE = re.compile(r"\Av\d+\.\d+\.\d+(?:-[A-Za-z0-9.]+)?\Z")
DEFAULT_DONE_STATUS = "Done"


def _load_gdrive():
    """Load the sibling `gdrive_slot_sync.py` by path (works from tools/ops, scripts/ wrappers and the CLI)."""
    name = "_gh_multiagent_gdrive_slot_sync"
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, HERE / "gdrive_slot_sync.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


# ---------------------------------------------------------------------------------------------------------------------
# Records and GitHub access
# ---------------------------------------------------------------------------------------------------------------------

def record(step: str, status: str, summary: str, **details) -> dict:
    """One audited side effect. `status` must be one of the four STATES."""
    if status not in STATES:
        raise ValueError(f"Unknown audit status {status!r}; expected one of {STATES}.")
    return {"step": step, "status": status, "summary": summary, **details}


class GhError(RuntimeError):
    pass


def gh_runner(token: str | None = None):
    """A `gh` CLI runner: run(args, stdin=None) -> stdout text, raising GhError with stderr on failure."""
    def run(args, stdin=None):
        env = dict(os.environ)
        if token:
            env["GH_TOKEN"] = token
        proc = subprocess.run(["gh", *args], input=stdin, capture_output=True, text=True, env=env, timeout=120,
                              check=False)
        if proc.returncode != 0:
            raise GhError((proc.stderr or proc.stdout or f"gh exited {proc.returncode}").strip()[:600])
        return proc.stdout
    return run


def gh_json(run, path: str, *, method: str = "GET", fields: dict | None = None):
    args = ["api", path] if method == "GET" else ["api", "-X", method, path]
    stdin = None
    if fields is not None:
        args += ["--input", "-"]
        stdin = json.dumps(fields)
    out = run(args, stdin)
    return json.loads(out) if out.strip() else {}


def gh_pages(run, path: str) -> list:
    """GET every page of a list endpoint with explicit per_page=100&page=N (no --paginate)."""
    sep = "&" if "?" in path else "?"
    items: list = []
    for page in range(1, 51):
        batch = gh_json(run, f"{path}{sep}per_page=100&page={page}")
        if not isinstance(batch, list):
            raise GhError(f"Expected a JSON list from {path}.")
        items.extend(batch)
        if len(batch) < 100:
            break
    return items


def graphql(run, query: str, **variables):
    args = ["api", "graphql", "-f", f"query={query}"]
    for key, value in variables.items():
        args += ["-F" if isinstance(value, int) else "-f", f"{key}={value}"]
    data = json.loads(run(args) or "{}")
    if data.get("errors"):
        raise GhError("GraphQL: " + "; ".join(str(e.get("message", e)) for e in data["errors"])[:600])
    return data.get("data") or {}


# ---------------------------------------------------------------------------------------------------------------------
# Step 1: labels
# ---------------------------------------------------------------------------------------------------------------------

def _strategy_catalog():
    if str(SRC) not in sys.path:
        sys.path.insert(0, str(SRC))
    from gh_multiagent.registry_engine import strategy_catalog
    return strategy_catalog


def registry_labels(workspace: str | Path | None = None) -> dict[str, dict[str, str]]:
    """`state-<slug>` labels from registry/states/*.json and `type-<id>` labels from registry/types/*.json."""
    root = Path(workspace or REPO_ROOT) / REGISTRY_REL
    labels: dict[str, dict[str, str]] = {}
    category_colors = {"backlog": "6E7781", "todo": "1D76DB", "in_progress": "0E8A16", "review": "8250DF",
                       "blocked": "A36B28", "done": "246BCE"}
    for path in sorted((root / "states").glob("*.json")):
        workflow = json.loads(path.read_text(encoding="utf-8"))
        for st in workflow.get("states", []):
            name = f"state-{st['slug']}"
            labels.setdefault(name, {"color": str(st.get("color") or category_colors.get(st.get("category"), "6E7781")).upper(),
                                     "description": f"Workflow state: {st['name']} ({st.get('category', '')})."[:100]})
    for path in sorted((root / "types").glob("*.json")):
        spec = json.loads(path.read_text(encoding="utf-8"))
        labels.setdefault(f"type-{spec['id']}", {"color": str(spec.get("color", "39735D")).upper(),
                                                 "description": str(spec.get("description", ""))[:100]})
    return labels


def wanted_labels(workspace=None, taxonomy_labels: dict | None = None) -> dict[str, dict[str, str]]:
    """Canonical taxonomy labels win; registry labels fill in the names the taxonomy does not define."""
    canonical = taxonomy_labels if taxonomy_labels is not None else _strategy_catalog().all_contracted_labels()
    merged = {name: {"color": meta["color"].upper(), "description": meta["description"]} for name, meta in canonical.items()}
    for name, meta in registry_labels(workspace).items():
        merged.setdefault(name, meta)
    return merged


def repo_label_sync(repo: str, run, *, workspace=None, dry_run: bool = False, taxonomy_labels: dict | None = None) -> dict:
    step = "repo_label_sync"
    try:
        want = wanted_labels(workspace, taxonomy_labels)
        existing = {label["name"]: label for label in gh_pages(run, f"repos/{repo}/labels")}
        create = sorted(n for n in want if n not in existing)
        update = sorted(n for n in want if n in existing and (
            (existing[n].get("color") or "").upper() != want[n]["color"] or (existing[n].get("description") or "") != want[n]["description"]))
        errors = []
        if not dry_run:
            for name in create:
                try:
                    gh_json(run, f"repos/{repo}/labels", method="POST", fields={"name": name, **want[name]})
                except GhError as exc:
                    errors.append(f"create {name}: {exc}")
            for name in update:
                try:
                    gh_json(run, f"repos/{repo}/labels/{_quote(name)}", method="PATCH", fields=want[name])
                except GhError as exc:
                    errors.append(f"update {name}: {exc}")
    except (GhError, OSError, ValueError, KeyError) as exc:
        return record(step, FAILED, f"label sync failed: {exc}", error=str(exc)[:600])
    counts = {"created": len(create), "updated": len(update), "unchanged": len(want) - len(create) - len(update),
              "contracted": len(want)}
    if errors:
        return record(step, FAILED, f"{len(errors)} label mutation(s) failed", errors=errors[:20], **counts)
    if not create and not update:
        return record(step, NO_OP, f"all {len(want)} contracted labels already match", **counts)
    verb = "would create" if dry_run else "created"
    return record(step, WRITTEN, f"{verb} {len(create)}, {'would update' if dry_run else 'updated'} {len(update)} of {len(want)} labels",
                  create=create, update=update, dry_run=dry_run, **counts)


def _quote(name: str) -> str:
    import urllib.parse
    return urllib.parse.quote(name, safe="")


# ---------------------------------------------------------------------------------------------------------------------
# Step 2: milestones
# ---------------------------------------------------------------------------------------------------------------------

def milestone_matches(title: str, tag: str) -> bool:
    return title == tag or title.startswith(f"{tag} ") or title.startswith(f"{tag}·") or f"({tag})" in title


def milestone_closeout(repo: str, tag: str, run, *, dry_run: bool = False) -> dict:
    step = "milestone_closeout"
    closed_issues: list[int] = []
    closed_milestones: list[str] = []
    errors: list[str] = []
    try:
        matched = [ms for ms in gh_pages(run, f"repos/{repo}/milestones?state=open") if milestone_matches(ms.get("title", ""), tag)]
        for ms in matched:
            for issue in gh_pages(run, f"repos/{repo}/issues?milestone={ms['number']}&state=open"):
                if "pull_request" in issue:
                    continue
                if not dry_run:
                    try:
                        gh_json(run, f"repos/{repo}/issues/{issue['number']}/comments", method="POST",
                                fields={"body": f"Shipped in {tag}."})
                        gh_json(run, f"repos/{repo}/issues/{issue['number']}", method="PATCH",
                                fields={"state": "closed", "state_reason": "completed"})
                    except GhError as exc:
                        errors.append(f"issue #{issue['number']}: {exc}")
                        continue
                closed_issues.append(issue["number"])
            if not dry_run:
                try:
                    gh_json(run, f"repos/{repo}/milestones/{ms['number']}", method="PATCH", fields={"state": "closed"})
                except GhError as exc:
                    errors.append(f"milestone {ms['title']}: {exc}")
                    continue
            closed_milestones.append(ms["title"])
    except (GhError, ValueError, KeyError) as exc:
        return record(step, FAILED, f"milestone closeout failed: {exc}", error=str(exc)[:600])
    details = {"milestones_closed": closed_milestones, "issues_closed": closed_issues, "dry_run": dry_run}
    if errors:
        return record(step, FAILED, f"{len(errors)} closeout mutation(s) failed", errors=errors[:20], **details)
    if not closed_milestones and not closed_issues:
        return record(step, NO_OP, f"no open milestone matches {tag}", **details)
    return record(step, WRITTEN, f"closed {len(closed_milestones)} milestone(s) and {len(closed_issues)} issue(s)", **details)


# ---------------------------------------------------------------------------------------------------------------------
# Step 3: dedicated GUI3 Project (#7)
# ---------------------------------------------------------------------------------------------------------------------

def done_status_names(workspace=None) -> list[str]:
    """Terminal status names: `done`-category states from project-settings.schema.json, else registry/states/*.json."""
    root = Path(workspace or REPO_ROOT)
    names: list[str] = []
    settings = root / ".github/project-settings.schema.json"
    if settings.is_file():
        try:
            doc = json.loads(settings.read_text(encoding="utf-8"))
            board = doc.get("project_board_settings", doc)
            for option in (board.get("status_field", {}) or {}).get("options", []) or board.get("states", []) or []:
                if isinstance(option, dict) and option.get("category") == "done" and option.get("name"):
                    names.append(option["name"])
        except (OSError, json.JSONDecodeError, AttributeError):
            pass
    if not names:
        for path in sorted((root / REGISTRY_REL / "states").glob("*.json")):
            try:
                workflow = json.loads(path.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError):
                continue
            names += [st["name"] for st in workflow.get("states", []) if st.get("category") == "done" and st.get("name")]
    return list(dict.fromkeys(names)) or [DEFAULT_DONE_STATUS]


PROJECT_QUERY = """
query($owner: String!, $num: Int!, $cursor: String) {
  user(login: $owner) {
    projectV2(number: $num) {
      id
      field(name: "Status") { ... on ProjectV2SingleSelectField { id name options { id name } } }
      items(first: 100, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes {
          id
          fieldValueByName(name: "Status") { ... on ProjectV2ItemFieldSingleSelectValue { name } }
          content {
            ... on Issue { number state milestone { title } repository { nameWithOwner } }
            ... on PullRequest { number state milestone { title } repository { nameWithOwner } }
          }
        }
      }
    }
  }
}
"""
PROJECT_MUTATION = """
mutation($proj: ID!, $item: ID!, $field: ID!, $opt: String!) {
  updateProjectV2ItemFieldValue(input: {projectId: $proj, itemId: $item, fieldId: $field,
    value: {singleSelectOptionId: $opt}}) { projectV2Item { id } }
}
"""


def project4_board_sync(repo: str, tag: str, run, *, project_number: int = 7, has_pat: bool, workspace=None,
                        dry_run: bool = False) -> dict:
    step = "project4_board_sync"
    if not has_pat:
        return record(step, SKIPPED_MISSING_SECRET, f"Neither JUDGE_PAT nor GH_TOKEN is configured; Project #{project_number} items were not moved",
                      secret="JUDGE_PAT", project=project_number)
    owner = repo.split("/")[0]
    wanted = done_status_names(workspace)
    moved: list[int] = []
    already: list[int] = []
    errors: list[str] = []
    try:
        cursor = None
        project = None
        nodes: list[dict] = []
        for _ in range(50):
            variables = {"owner": owner, "num": int(project_number)}
            if cursor:
                variables["cursor"] = cursor
            data = graphql(run, PROJECT_QUERY, **variables)
            project = ((data.get("user") or {}).get("projectV2"))
            if not project:
                return record(step, FAILED, f"Project #{project_number} of {owner} is not readable with JUDGE_PAT/GH_TOKEN",
                              project=project_number)
            nodes += project["items"]["nodes"]
            page = project["items"]["pageInfo"]
            if not page.get("hasNextPage"):
                break
            cursor = page["endCursor"]
        field = project.get("field") or {}
        options = {o["name"].lower(): o for o in field.get("options", [])}
        target = next((options[n.lower()] for n in wanted if n.lower() in options), None)
        if not field.get("id") or target is None:
            return record(step, FAILED, f"Project #{project_number} has no Status option named {wanted}",
                          project=project_number, wanted_status=wanted)
        for node in nodes:
            content = node.get("content") or {}
            if (content.get("repository") or {}).get("nameWithOwner") != repo:
                continue
            ms_title = (content.get("milestone") or {}).get("title") or ""
            if not (content.get("state") in ("CLOSED", "MERGED") or milestone_matches(ms_title, tag)):
                continue
            if ((node.get("fieldValueByName") or {}).get("name") or "").lower() == target["name"].lower():
                already.append(content["number"])
                continue
            if not dry_run:
                try:
                    graphql(run, PROJECT_MUTATION, proj=project["id"], item=node["id"], field=field["id"], opt=target["id"])
                except GhError as exc:
                    errors.append(f"#{content.get('number')}: {exc}")
                    continue
            moved.append(content["number"])
    except (GhError, ValueError, KeyError, TypeError) as exc:
        return record(step, FAILED, f"Project #{project_number} sync failed: {exc}", project=project_number, error=str(exc)[:600])
    details = {"project": project_number, "target_status": target["name"], "moved": sorted(moved),
               "already_done": len(already), "dry_run": dry_run}
    if errors:
        return record(step, FAILED, f"{len(errors)} item update(s) failed", errors=errors[:20], **details)
    if not moved:
        return record(step, NO_OP, f"no Project #{project_number} item needed {target['name']!r}", **details)
    return record(step, WRITTEN, f"moved {len(moved)} item(s) to {target['name']!r}", **details)


# ---------------------------------------------------------------------------------------------------------------------
# Step 4: Google Drive
# ---------------------------------------------------------------------------------------------------------------------

def gdrive_4slot_sync(release_dir, *, env: dict | None = None, urlopen=None, signer=None, dry_run: bool = False) -> dict:
    """PATCH the four `releases/latest` slots in place, then verify Drive's echoed MD5 and byte size per slot."""
    step = "gdrive_4slot_sync"
    env = os.environ if env is None else env
    sa_json = (env.get("GDRIVE_SA_JSON") or "").strip()
    access_token = (env.get("GDRIVE_ACCESS_TOKEN") or "").strip()
    if not sa_json and not access_token:
        return record(step, SKIPPED_MISSING_SECRET, "GDRIVE_SA_JSON is not configured; the 4 Drive slots were not updated",
                      secret="GDRIVE_SA_JSON")
    gss = _load_gdrive()
    try:
        assets = gss.release_dir_assets(release_dir)
    except ValueError as exc:
        return record(step, FAILED, str(exc), post_calls=0)
    missing = [kind for kind in gss.LATEST_SLOTS if kind not in assets]
    slots: list[dict] = []
    if dry_run:
        for kind, path in assets.items():
            slot_id, name = gss.LATEST_SLOTS[kind]
            slots.append({"kind": kind, "slot_id": slot_id, "name": name, "file": path.name, "size": path.stat().st_size,
                          "md5": hashlib.md5(path.read_bytes()).hexdigest(), "verified": None})
        status = FAILED if missing else WRITTEN
        return record(step, status, f"dry run: {len(slots)} slot PATCH(es) planned" + (f", missing {missing}" if missing else ""),
                      slots=slots, missing=missing, post_calls=0, dry_run=True)
    try:
        token = gss.resolve_access_token(access_token or None, service_account_json=sa_json or None, urlopen=urlopen,
                                         signer=signer)
    except (ValueError, RuntimeError, OSError, subprocess.SubprocessError) as exc:
        return record(step, FAILED, f"could not mint a Drive access token: {gss._redact_secret(str(exc))}", post_calls=0)
    failures: list[str] = []
    for kind, path in assets.items():
        slot_id, name = gss.LATEST_SLOTS[kind]
        data = path.read_bytes()
        local_md5, local_size = hashlib.md5(data).hexdigest(), len(data)
        entry = {"kind": kind, "slot_id": slot_id, "name": name, "file": path.name, "size": local_size, "md5": local_md5}
        try:
            res = gss.sync_slot_rest(slot_id=slot_id, file_path=path, target_name=name,
                                     media_mime_type=gss.infer_mime_type(path), access_token=token, urlopen=urlopen,
                                     verify_fields=True)
        except (ValueError, RuntimeError, OSError) as exc:
            entry.update(verified=False, error=gss._redact_secret(str(exc), token)[:300])
            failures.append(f"{kind}: PATCH failed")
            slots.append(entry)
            continue
        remote_md5, remote_size = res.get("drive_md5"), res.get("drive_size")
        verified = remote_md5 == local_md5 and str(remote_size) == str(local_size)
        entry.update(verified=verified, drive_md5=remote_md5, drive_size=remote_size, http_status=res.get("status"))
        if not verified:
            failures.append(f"{kind}: Drive returned md5={remote_md5} size={remote_size}")
        slots.append(entry)
    failures += [f"{kind}: asset missing from {release_dir}" for kind in missing]
    if failures:
        return record(step, FAILED, f"{len(failures)} of 4 slots failed verification", slots=slots, missing=missing,
                      errors=failures, post_calls=0)
    return record(step, WRITTEN, "4 of 4 Drive slots PATCHed in place with matching MD5 and size", slots=slots,
                  post_calls=0)


def _load_workspace_sync():
    name = "_gh_multiagent_gdrive_workspace_sync"
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, HERE / "gdrive_workspace_sync.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


def gdrive_workspace_sync(release_dir, tag: str, *, env: dict | None = None, urlopen=None, signer=None,
                          dry_run: bool = False) -> dict:
    """Latest slots + renames, latest folder rename, releases/<tag> archive slots and Google Docs LIVE-RELEASE markers."""
    step = "gdrive_workspace_sync"
    env = os.environ if env is None else env
    sa_json = (env.get("GDRIVE_SA_JSON") or "").strip()
    access_token = (env.get("GDRIVE_ACCESS_TOKEN") or "").strip()
    if not sa_json and not access_token:
        return record(step, SKIPPED_MISSING_SECRET, "GDRIVE_SA_JSON is not configured; Drive folders and Google Docs were "
                      "not updated", secret="GDRIVE_SA_JSON")
    if not release_dir:
        return record(step, FAILED, "no --release-dir was given", post_calls=0)
    ws = _load_workspace_sync()
    try:
        if dry_run:
            return record(step, WRITTEN, "dry run: 5 latest slots, latest folder, archive and 5 Docs planned",
                          plan=ws.plan(release_dir, tag), post_calls=0, dry_run=True)
        gss = _load_gdrive()
        token = gss.resolve_access_token(access_token or None, service_account_json=sa_json or None, urlopen=urlopen,
                                         signer=signer)
        res = ws.run_workspace_sync(release_dir, tag, token, urlopen=urlopen)
    except (ValueError, RuntimeError, OSError, subprocess.SubprocessError) as exc:
        return record(step, FAILED, f"workspace sync could not run: {_load_gdrive()._redact_secret(str(exc))}"[:300],
                      post_calls=0)
    docs_written = sum(1 for d in res["docs"] if d["status"] == "WRITTEN")
    summary = (f"latest: {len(res['latest'])} slot(s) synced/renamed, folder {res['latest_folder'] or 'not renamed'}; "
               f"archive {res['archive']['status']} ({len(res['archive'].get('slots', []))} slot(s)); "
               f"docs: {docs_written} updated, {sum(1 for d in res['docs'] if d['status'] == 'NO_OP')} already current")
    if res["errors"]:
        return record(step, FAILED, f"{len(res['errors'])} error(s); " + summary, errors=res["errors"][:20],
                      result=res, post_calls=0)
    return record(step, WRITTEN, summary, result=res, post_calls=0)


# ---------------------------------------------------------------------------------------------------------------------
# Orchestration, receipt and outputs
# ---------------------------------------------------------------------------------------------------------------------

def run_release_sync(repo: str, tag: str, *, run=None, pat_run=None, env: dict | None = None, release_dir=None,
                     project_number: int = 7, workspace=None, dry_run: bool = False, urlopen=None, signer=None,
                     taxonomy_labels: dict | None = None, now: str | None = None) -> dict:
    env = os.environ if env is None else env
    run = run or gh_runner()
    pat = (env.get("JUDGE_PAT") or "").strip()
    pat_run = pat_run or (gh_runner(pat) if pat else None)
    records = [
        repo_label_sync(repo, run, workspace=workspace, dry_run=dry_run, taxonomy_labels=taxonomy_labels),
        milestone_closeout(repo, tag, run, dry_run=dry_run),
        project4_board_sync(repo, tag, pat_run, project_number=project_number, has_pat=bool(pat), workspace=workspace,
                            dry_run=dry_run),
    ]
    if release_dir is None:
        records.append(gdrive_4slot_sync("", env=env) if not (env.get("GDRIVE_SA_JSON") or env.get("GDRIVE_ACCESS_TOKEN"))
                       else record("gdrive_4slot_sync", FAILED, "no --release-dir was given", post_calls=0))
    else:
        records.append(gdrive_4slot_sync(release_dir, env=env, urlopen=urlopen, signer=signer, dry_run=dry_run))
    records.append(gdrive_workspace_sync(release_dir, tag, env=env, urlopen=urlopen, signer=signer, dry_run=dry_run))
    counts = {state: sum(1 for r in records if r["status"] == state) for state in STATES}
    return {"schema": AUDIT_SCHEMA, "repository": repo, "tag": tag, "dry_run": dry_run,
            "generated_at": now or _dt.datetime.now(_dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "records": records, "counts": counts, "ok": counts[FAILED] == 0}


_ICONS = {WRITTEN: "✅", NO_OP: "➖", SKIPPED_MISSING_SECRET: "⚠️", FAILED: "❌"}


def render_receipt(audit: dict) -> str:
    """Markdown audit receipt for $GITHUB_STEP_SUMMARY and the release notes (wrapped in idempotent markers)."""
    lines = [RECEIPT_START, f"### Release sync audit · {audit['tag']}" + (" (dry run)" if audit.get("dry_run") else ""), "",
             "| Step | Status | Result |", "| --- | --- | --- |"]
    for rec in audit["records"]:
        summary = str(rec["summary"]).replace("|", "\\|").replace("\n", " ")
        lines.append(f"| `{rec['step']}` | {_ICONS[rec['status']]} `{rec['status']}` | {summary} |")
    c = audit["counts"]
    lines += ["", f"{c[WRITTEN]} written · {c[NO_OP]} no-op · {c[SKIPPED_MISSING_SECRET]} skipped (missing secret) · "
              f"{c[FAILED]} failed. Full record: `release-sync-audit-{audit['tag']}.json`.", RECEIPT_END]
    return "\n".join(lines) + "\n"


def merge_notes(notes: str, receipt: str) -> str:
    """Replace an earlier receipt block, or append the receipt to the release notes."""
    notes = notes or ""
    if RECEIPT_START in notes and RECEIPT_END in notes:
        start = notes.index(RECEIPT_START)
        end = notes.index(RECEIPT_END) + len(RECEIPT_END)
        return notes[:start] + receipt.strip() + notes[end:].rstrip() + "\n"
    return (notes.rstrip() + "\n\n" if notes.strip() else "") + receipt


def annotations(audit: dict) -> list[str]:
    """GitHub Actions workflow commands: one ::warning:: per missing secret and one ::error:: per failure."""
    out = []
    for rec in audit["records"]:
        text = f"{rec['step']}: {rec['summary']}".replace("\n", " ").replace("%", "%25")
        if rec["status"] == SKIPPED_MISSING_SECRET:
            out.append(f"::warning title=SKIPPED_MISSING_SECRET::{text}")
        elif rec["status"] == FAILED:
            out.append(f"::error title=Release sync FAILED::{text}")
    return out


# ---------------------------------------------------------------------------------------------------------------------
# check-release
# ---------------------------------------------------------------------------------------------------------------------

def release_asset_report(tag: str, asset_names: list[str], *, min_packs: int = 9, require_audit: bool = True) -> dict:
    names = set(asset_names)
    required = {"core_zip": f"github-multiagent-{tag}.zip", "release_info": f"github-multiagent-{tag}.RELEASE-INFO.txt",
                "catalog_index": f"schema-catalog-index-{tag}.json", "sha256sums": "SHA256SUMS.txt"}
    if require_audit:
        required["sync_audit"] = f"release-sync-audit-{tag}.json"
    present = {k: v for k, v in required.items() if v in names}
    missing = {k: v for k, v in required.items() if v not in names}
    packs = sorted(n for n in names if n.startswith("schema-pack-") and n.endswith(f"-{tag}.zip"))
    action_packs = sorted(n for n in names if n.startswith("action-pack-") and n.endswith(f"-{tag}.zip"))
    ok = not missing and len(packs) >= min_packs
    return {"tag": tag, "ok": ok, "asset_count": len(names), "present": present, "missing": missing,
            "schema_packs": packs, "schema_pack_count": len(packs), "min_packs": min_packs,
            "action_packs": action_packs, "action_pack_count": len(action_packs)}


def check_release(repo: str, tag: str, *, run=None, min_packs: int = 9, require_audit: bool = True) -> dict:
    if not REPO_RE.fullmatch(repo or "") or not TAG_RE.fullmatch(tag or ""):
        raise ValueError("check-release needs --repo OWNER/REPO and --tag vX.Y.Z.")
    run = run or gh_runner()
    release = gh_json(run, f"repos/{repo}/releases/tags/{tag}")
    report = release_asset_report(tag, [a["name"] for a in release.get("assets", [])], min_packs=min_packs,
                                  require_audit=require_audit)
    body = release.get("body") or ""
    report.update(repository=repo, url=release.get("html_url"), draft=bool(release.get("draft")),
                  receipt_in_notes=RECEIPT_START in body)
    if require_audit and not report["receipt_in_notes"]:
        report["ok"] = False
    return report


# ---------------------------------------------------------------------------------------------------------------------
# Verify plugin auto-merge decision and mobile alert
# ---------------------------------------------------------------------------------------------------------------------

def extract_release_hint(*texts) -> str:
    for text in texts:
        match = RELEASE_HINT.search(text or "")
        if match:
            return match.group(1)
    return ""


def spec_lean_approved(files: list[dict], reviews: list[dict], labels: set[str], head_sha: str) -> bool:
    """No `*.spec.lean` change, or a human APPROVED review on this head SHA, or the `human-approved-l5` label."""
    if not any(str(f.get("filename", "")).endswith(".spec.lean") for f in files):
        return True
    if "human-approved-l5" in labels:
        return True
    return any(r.get("state") == "APPROVED" and r.get("commit_id") == head_sha
               and (r.get("user") or {}).get("type") != "Bot" for r in reviews)


def automerge_decision(run_event: dict, repo: str, pr: dict | None, *, files=(), reviews=(), check_runs=None,
                       comments=(), head_message: str = "") -> dict:
    """Pure decision for one completed Verify plugin run: merge, alert or skip, with the reason."""
    conclusion = run_event.get("conclusion") or ""
    head_sha = run_event.get("head_sha") or ""
    base = {"conclusion": conclusion, "head_sha": head_sha, "pr": (pr or {}).get("number"), "release_hint": "",
            "post_comment": False}

    def out(action, reason, **extra):
        return {**base, "action": action, "reason": reason, **extra}

    if (run_event.get("head_repository") or {}).get("full_name") != repo:
        return out("skip", "head repository is a fork or unknown")
    if not pr:
        return out("skip", "no open pull request for this head")
    if pr.get("state") != "open":
        return out("skip", "pull request is not open")
    if pr.get("draft"):
        return out("skip", "pull request is a draft")
    if (pr.get("base") or {}).get("ref") != "main":
        return out("skip", "pull request does not target main")
    if (pr.get("head") or {}).get("sha") != head_sha:
        return out("skip", "run is for an older head commit")
    labels = {lbl.get("name", "") for lbl in pr.get("labels", [])}
    if conclusion in FAILURE_CONCLUSIONS:
        marker = ALERT_MARKER.format(sha=head_sha)
        already = any(marker in (c.get("body") or "") for c in comments)
        return out("alert", f"Verify plugin concluded {conclusion}", post_comment=not already)
    if conclusion != "success":
        return out("skip", f"Verify plugin concluded {conclusion or 'unknown'}")
    if "needs-human" in labels:
        return out("skip", "pull request carries needs-human")
    if not spec_lean_approved(list(files), list(reviews), labels, head_sha):
        return out("skip", "*.spec.lean changed without human approval on this head")
    if check_runs is not None:
        verify = [c for c in check_runs if c.get("name") == VERIFY_CHECK_NAME]
        if verify and not all(c.get("conclusion") == "success" for c in verify):
            return out("skip", "the Verify plugin check run on this head is not green")
    hint = extract_release_hint(pr.get("title"), pr.get("body"), head_message)
    return out("merge", "Verify plugin is green", release_hint=hint)


def squash_subject(pr: dict, hint: str) -> str:
    subject = f"{pr.get('title', '').strip()} (#{pr.get('number')})"
    if hint and not RELEASE_HINT.search(subject):
        subject += f" [release: v{hint}]"
    return subject


def render_failure_alert(*, pr: int, conclusion: str, run_url: str, head_sha: str, branch: str = "",
                         failed_jobs=()) -> str:
    """A <= 15-line PR comment that reads well on a phone."""
    jobs = [str(j) for j in failed_jobs][:5]
    lines = [ALERT_MARKER.format(sha=head_sha),
             f"### ❌ Verify plugin: `{conclusion}`",
             f"PR #{pr} · `{head_sha[:7]}`" + (f" · `{branch}`" if branch else ""), ""]
    if jobs:
        lines.append("Failed: " + ", ".join(f"`{j}`" for j in jobs))
    lines += [f"[Open the run]({run_url})", "",
              "Labelled `ai-fix`. Push a fix to this branch; the PR squash-merges once Verify plugin is green.",
              "", "---", "_Generated by github-multiagent release auditor_"]
    return "\n".join(lines[:ALERT_MAX_LINES]) + "\n"


def fetch_and_decide(repo: str, event: dict, run=None) -> dict:
    """Read the PR, files, reviews, comments and check runs for a workflow_run event, then decide."""
    run = run or gh_runner()
    wr = event.get("workflow_run") or event
    owner = repo.split("/")[0]
    pr_num = next((p.get("number") for p in wr.get("pull_requests") or []
                   if (p.get("base") or {}).get("ref", "main") == "main"), None)
    if pr_num is None and wr.get("head_branch"):
        found = gh_json(run, f"repos/{repo}/pulls?state=open&head={owner}:{_quote(wr['head_branch'])}&per_page=10")
        pr_num = found[0]["number"] if found else None
    pr = gh_json(run, f"repos/{repo}/pulls/{pr_num}") if pr_num else None
    if not pr or (wr.get("head_repository") or {}).get("full_name") != repo:
        return automerge_decision(wr, repo, pr)
    sha = wr.get("head_sha", "")
    files = gh_pages(run, f"repos/{repo}/pulls/{pr_num}/files")
    reviews = gh_pages(run, f"repos/{repo}/pulls/{pr_num}/reviews")
    comments = gh_pages(run, f"repos/{repo}/issues/{pr_num}/comments") if wr.get("conclusion") in FAILURE_CONCLUSIONS else []
    checks = gh_json(run, f"repos/{repo}/commits/{sha}/check-runs?check_name={_quote(VERIFY_CHECK_NAME)}&per_page=100")
    message = (gh_json(run, f"repos/{repo}/commits/{sha}").get("commit") or {}).get("message", "")
    decision = automerge_decision(wr, repo, pr, files=files, reviews=reviews, check_runs=checks.get("check_runs"),
                                  comments=comments, head_message=message)
    decision.update(subject=squash_subject(pr, decision["release_hint"]), head_ref=(pr.get("head") or {}).get("ref", ""))
    return decision


# ---------------------------------------------------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------------------------------------------------

def _default_repo() -> str:
    return os.environ.get("GITHUB_REPOSITORY", "")


def _write(path, text: str, *, append: bool = False) -> None:
    if not path:
        return
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    with p.open("a" if append else "w", encoding="utf-8") as handle:
        handle.write(text)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="release_audit_and_sync.py", description=__doc__.split("\n\n")[0])
    sub = parser.add_subparsers(dest="command", required=True)
    rs = sub.add_parser("run-release-sync", help="Run and audit every post-release side effect.")
    rs.add_argument("--repo", default=_default_repo())
    rs.add_argument("--tag", required=True)
    rs.add_argument("--release-dir", type=Path, default=None, help="tools/build output dir for the 4 Drive slots.")
    rs.add_argument("--project", type=int, default=7)
    rs.add_argument("--workspace", type=Path, default=REPO_ROOT)
    rs.add_argument("--out", type=Path, help="Write the JSON audit here (release-sync-audit-<tag>.json).")
    rs.add_argument("--receipt", type=Path, help="Write the Markdown receipt here.")
    rs.add_argument("--step-summary", default=os.environ.get("GITHUB_STEP_SUMMARY", ""))
    rs.add_argument("--dry-run", action="store_true", help="Plan every step without mutating anything.")
    cr = sub.add_parser("check-release", help="Inspect a published release's assets and audit receipt.")
    cr.add_argument("--repo", default=_default_repo())
    cr.add_argument("--tag", required=True)
    cr.add_argument("--min-packs", type=int, default=9)
    cr.add_argument("--no-audit", action="store_true", help="Do not require release-sync-audit-<tag>.json.")
    ad = sub.add_parser("automerge-decision", help="Decide merge/alert/skip for a completed Verify plugin run.")
    ad.add_argument("--repo", default=_default_repo())
    ad.add_argument("--event", type=Path, default=Path(os.environ.get("GITHUB_EVENT_PATH", "event.json")))
    ad.add_argument("--github-output", default=os.environ.get("GITHUB_OUTPUT", ""))
    fa = sub.add_parser("failure-alert", help="Render the <= 15-line mobile failure comment.")
    fa.add_argument("--pr", type=int, required=True)
    fa.add_argument("--conclusion", required=True)
    fa.add_argument("--run-url", required=True)
    fa.add_argument("--head-sha", required=True)
    fa.add_argument("--branch", default="")
    fa.add_argument("--failed-job", action="append", default=[])
    mn = sub.add_parser("merge-notes", help="Append or replace the audit receipt in release notes.")
    mn.add_argument("--notes", type=Path, required=True)
    mn.add_argument("--receipt", type=Path, required=True)
    mn.add_argument("--out", type=Path, required=True)
    return parser


def main(argv=None) -> int:
    args = build_parser().parse_args(argv)
    if args.command == "run-release-sync":
        if not REPO_RE.fullmatch(args.repo or "") or not TAG_RE.fullmatch(args.tag):
            print("release_audit_and_sync: --repo OWNER/REPO and --tag vX.Y.Z are required.", file=sys.stderr)
            return 2
        audit = run_release_sync(args.repo, args.tag, release_dir=args.release_dir, project_number=args.project,
                                 workspace=args.workspace, dry_run=args.dry_run)
        receipt = render_receipt(audit)
        for line in annotations(audit):
            print(line)
        _write(args.out, json.dumps(audit, indent=2, ensure_ascii=False) + "\n")
        _write(args.receipt, receipt)
        _write(args.step_summary, receipt, append=True)
        print(json.dumps({"ok": audit["ok"], "counts": audit["counts"],
                          "records": {r["step"]: r["status"] for r in audit["records"]}}))
        return 0 if audit["ok"] else 1
    if args.command == "check-release":
        try:
            report = check_release(args.repo, args.tag, min_packs=args.min_packs, require_audit=not args.no_audit)
        except (ValueError, GhError) as exc:
            print(f"check-release: {exc}", file=sys.stderr)
            return 2
        print(json.dumps(report, indent=2))
        return 0 if report["ok"] else 1
    if args.command == "automerge-decision":
        try:
            event = json.loads(args.event.read_text(encoding="utf-8"))
            decision = fetch_and_decide(args.repo, event)
        except (OSError, json.JSONDecodeError, GhError, KeyError) as exc:
            decision = {"action": "skip", "reason": f"decision failed: {exc}"[:300], "pr": None, "release_hint": "",
                        "post_comment": False, "subject": "", "head_ref": "", "head_sha": "", "conclusion": ""}
            print(f"::error title=automerge-decision::{decision['reason']}")
        if args.github_output:
            lines = [f"{k}={str(decision.get(k) if decision.get(k) is not None else '').replace(chr(10), ' ')}"
                     for k in ("action", "reason", "pr", "release_hint", "subject", "head_ref", "head_sha", "conclusion")]
            lines.append(f"post_comment={'true' if decision.get('post_comment') else 'false'}")
            _write(args.github_output, "\n".join(lines) + "\n", append=True)
        print(json.dumps(decision))
        return 0
    if args.command == "failure-alert":
        sys.stdout.write(render_failure_alert(pr=args.pr, conclusion=args.conclusion, run_url=args.run_url,
                                              head_sha=args.head_sha, branch=args.branch, failed_jobs=args.failed_job))
        return 0
    if args.command == "merge-notes":
        notes = args.notes.read_text(encoding="utf-8") if args.notes.is_file() else ""
        _write(args.out, merge_notes(notes, args.receipt.read_text(encoding="utf-8")))
        return 0
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
