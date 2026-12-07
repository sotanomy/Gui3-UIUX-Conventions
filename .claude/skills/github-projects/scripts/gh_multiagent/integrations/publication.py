"""Publish a pinned delivery plan at a checked default-branch revision."""
import hashlib
import json
import mimetypes
import os
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import quote, urlencode

from ..core import contract
from .github import APIError, gh
from .source import SHA

ASSET_MARKER = "<!-- github-multiagent release-assets "


def validate_delivery(policy):
    allowed_modes = contract.CONTRACT["delivery_and_ruleset"]["delivery_merge_modes"]
    if not isinstance(policy, dict) or policy.get("merge") not in allowed_modes or set(policy) - {"merge", "release_tag"}:
        raise ValueError(f"Delivery must specify merge as {' or '.join(allowed_modes)} and may include a release_tag.")
    if "release_tag" in policy:
        tag = policy["release_tag"]
        if (not isinstance(tag, str) or "\0" in tag
                or subprocess.run(["git", "check-ref-format", "refs/tags/" + tag]).returncode):
            raise ValueError("Specify a valid Git tag name for release_tag.")
    return dict(policy)


def offer_publication(result, candidates, worker, *, view_only=False):
    """An idle worker can finish a release milestone while unrelated Project work continues."""
    if result["action"] not in ("wait", "no-work", "no-fit", "wave-complete", "project-complete"):
        return result
    from ..orchestration.planning import dispatched_waves
    from ..orchestration.queue import refresh_gates

    releases, held = [], []
    for repo, state, visible in candidates:
        if not state["tasks"] or any(row["state"] != "accepted" for row in state["tasks"].values()):
            continue
        if view_only and not any(row["issue"] in visible.issues or row.get("pr") in visible.prs for row in state["tasks"].values()):
            continue
        if "delivery" in state and not (state["delivery"] or {}).get("release_tag"):
            continue
        # The queue is a cache. Only the immutable manifest can authorize the tag.
        manifest = json.loads(repo.read_file(state["manifest"], state["revision"])[0])
        policy = manifest.get("delivery")
        if not policy or not policy.get("release_tag"):
            continue
        tag = validate_delivery(policy)["release_tag"]
        receipt = {"repository": repo.name, "plan": state["id"], "tag": tag, "milestone": state["milestone"],
                   "manifest": state["manifest"], "planning_commit": state["revision"]}
        milestone = repo.api(f"/milestones/{state['milestone']}")
        if milestone["state"] == "closed":
            release = _find_release(repo, tag)
            if release and not release["draft"]:
                try:
                    revision = _tag_commit(repo, tag)
                    if SHA.fullmatch(release.get("target_commitish") or ""):
                        _match_tag(tag, revision, release["target_commitish"])
                    _delivery_evidence(repo, state["id"], revision)
                    required_assets = _requested_assets(release)
                    if required_assets:
                        actual = {a["name"]: a for a in repo.pages(f"/releases/{release['id']}/assets")}
                        for name, digest in required_assets.items():
                            if name not in actual:
                                raise ValueError(f"Published release {tag} is missing asset {name}.")
                            _verify_asset(repo, name, digest, actual[name])
                except ValueError as error:
                    return {**result, **receipt, "action": "release-conflict", "reason": str(error)}
                continue
        outstanding = [i.get("html_url") or f"https://github.com/{repo.name}/issues/{i['number']}"
                       for i in repo.pages("/issues", milestone=state["milestone"], state="open")]
        if outstanding:
            held.append({**receipt, "open_items": outstanding})
            continue
        for sibling in dispatched_waves(repo)[1]:
            if sibling["phase"] == "setup":
                pinned = json.loads(repo.read_file(sibling["manifest"], sibling["revision"])[0])
                if pinned["milestone"] == manifest["milestone"]:
                    held.append({**receipt, "waiting_for_plan": sibling["id"]})
                    break
            elif sibling.get("milestone") == state["milestone"]:
                refresh_gates(repo, sibling)
                if any(row["state"] != "accepted" for row in sibling["tasks"].values()):
                    held.append({**receipt, "waiting_for_plan": sibling["id"]})
                    break
        else:
            releases.append(receipt)
    if held:
        result = {**result, "blocked_releases": held}
        if result["action"] in ("project-complete", "wave-complete"):
            result.update(action="wait", reason="The release milestone still has outstanding work.")
    if not releases:
        return result
    releases.sort(key=lambda r: (r["repository"], r["plan"]))
    if (worker or {}).get("model") and {"release", "github-write"} <= set(worker["can"]):
        return {**result, **releases[0], "action": "publish-release", "pending_releases": releases,
                "reason": "Test the merged revision, build the planned assets and publish this milestone's release."}
    return {**result, "action": "wait", "pending_releases": releases,
            "reason": "The milestone needs a qualified worker with release and github-write capabilities."}


def _includes(repo, ancestor, revision):
    if ancestor != revision and repo.api(f"/compare/{ancestor}...{revision}?per_page=1")["status"] not in ("ahead", "identical"):
        raise ValueError(f"Commit {revision} does not contain {ancestor}.")


def _read_protection(repo, path):
    try:
        return repo.api(path)
    except APIError as error:
        token = os.getenv("GITHUB_CLASSIC_TOKEN")
        if error.status not in (403, 404) or not token or token == repo.token:
            raise
        return gh("api", "--hostname", "github.com", f"repos/{repo.name}{path}", token=token)


def _latest_statuses(repo, revision, required):
    # Commit statuses have a creator; check runs expose their App ID directly.
    bound = {name for name, app in required if app is not None}
    statuses, apps = {}, {}
    for status in repo.pages(f"/commits/{revision}/statuses"):
        name = status["context"].casefold()
        statuses.setdefault((name, None), status["state"])  # Newest first.
        login = (status.get("creator") or {}).get("login", "")
        if name in bound and login.endswith("[bot]"):
            if login not in apps:
                try:
                    apps[login] = gh("api", "--hostname", "github.com", "apps/" + quote(login[:-5], safe=""), token=repo.token)["id"]
                except APIError as error:
                    if error.status != 404:
                        raise
                    apps[login] = None
            if apps[login] is not None and (name, apps[login]) in required:
                statuses.setdefault((name, apps[login]), status["state"])
    return statuses


def _pr_only_check_contexts(contract_doc=contract.CONTRACT):
    pr_only_contexts, push_contexts = set(), set()
    for spec in (contract_doc.get("workflow_types") or {}).values():
        if not isinstance(spec, dict):
            continue
        ctx = spec.get("check_context")
        if not isinstance(ctx, str) or not ctx:
            continue
        events = set(spec.get("allowed_events") or ())
        if "push" in events:
            push_contexts.add(ctx)
        elif "pull_request" in events:
            pr_only_contexts.add(ctx)
    push_folded = {ctx.casefold() for ctx in push_contexts}
    return {ctx for ctx in (pr_only_contexts - push_contexts) if ctx.casefold() not in push_folded}


def _check_revision(repo, branch, revision):
    # The branch summary exposes classic protection; rulesets have their own endpoint.
    protection = branch.get("protection")
    if branch["protected"] and not isinstance(protection, dict):
        raise ValueError(f"Cannot verify the protection settings for {repo.base}.")
    policy = (protection or {}).get("required_status_checks", {})
    required = {(check["context"], check.get("app_id")) for check in policy.get("checks", [])}
    classic = {name.casefold() for name, _ in required}
    required.update((name, None) for name in policy.get("contexts", []) if name.casefold() not in classic)
    if branch["protected"]:
        route = "/rules/branches/" + quote(repo.base, safe="")
        page = 1
        while True:
            rules = _read_protection(repo, f"{route}?per_page=100&page={page}")
            for rule in rules:
                if rule["type"] == "required_status_checks":
                    required.update((check["context"], check.get("integration_id"))
                                    for check in rule["parameters"]["required_status_checks"])
            if len(rules) < 100:
                break
            page += 1

    pr_only = {name.casefold() for name in _pr_only_check_contexts()}
    required = {(name.casefold(), app if app and app > 0 else None)
                for name, app in required if name.casefold() not in pr_only}
    satisfied, observed, succeeded = set(), False, False
    for source, state in _latest_statuses(repo, revision, required).items():
        succeeded |= state == "success"
        if required and source not in required:
            continue
        observed = True
        if state != "success":
            raise ValueError(f"Commit status {source[0]} is {state} on {revision}.")
        satisfied.add(source)

    page = 1
    while True:
        result = repo.api(f"/commits/{revision}/check-runs?filter=latest&per_page=100&page={page}")
        for run in result["check_runs"]:
            name, app = run["name"].casefold(), run["app"]["id"]
            completed = run["head_sha"] == revision and run["status"] == "completed"
            conclusion = run.get("conclusion")
            succeeded |= completed and conclusion == "success"
            if required and (name, None) not in required and (name, app) not in required:
                continue
            observed = True
            if not completed or conclusion not in ("success", "neutral", "skipped"):
                raise ValueError(f"Check {run['name']} is {conclusion or run['status']} on {revision}.")
            satisfied.update(((name, None), (name, app)))
        if len(result["check_runs"]) < 100:
            break
        page += 1
    missing = {name for name, app in required - satisfied}
    if missing:
        raise ValueError(f"Required checks {', '.join(sorted(missing))} have not succeeded on {revision}.")
    if observed and not succeeded:
        raise ValueError(f"No reported check succeeded on {revision}.")


def _check_wave(repo, state, manifest, revision):
    from ..core.formal import formal_change, human_signoff

    tasks = state["tasks"]
    if (state["phase"] != "ready" or manifest["id"] != state["id"] or not tasks
            or {t["key"] for t in manifest["tasks"]} != set(tasks)):
        raise ValueError("The dispatched tasks must match the pinned manifest.")
    _includes(repo, state["revision"], revision)
    for task in manifest["tasks"]:
        row = tasks[task["key"]]
        if row["state"] != "accepted" or row.get("execution", "agent") != task.get("execution", "agent"):
            raise ValueError(f"Task {state['id']}/{task['key']} (#{row['issue']}) must be accepted before publication.")
        if task.get("execution") == "manual":
            continue  # The queue's refresh_gates verified the completed human-owned issue.
        reviewer = row.get("reviewer")
        head, merged_head = row.get("head"), row.get("merged_head")
        if (not reviewer or not row.get("authors") or reviewer in row["authors"]
                or not row.get("pr") or not isinstance(head, str) or not SHA.fullmatch(head)
                or (merged_head not in (None, "") and (not isinstance(merged_head, str) or not SHA.fullmatch(merged_head)))):
            raise ValueError(f"Task {task['key']} needs an independent review of its submitted head.")
        pr = repo.api(f"/pulls/{row['pr']}")
        merge = pr.get("merge_commit_sha") or ""
        if (not pr.get("merged_at") or pr["head"]["sha"] != (merged_head or head) or pr["base"]["ref"] != repo.base
                or pr["base"]["repo"]["full_name"].lower() != repo.name.lower() or not SHA.fullmatch(merge)):
            raise ValueError(f"PR #{row['pr']} must have merged the accepted head into {repo.base}.")
        if formal_change(repo, row["pr"], pr, task):
            human_signoff(repo, row["pr"], pr, task)
        _includes(repo, merge, revision)


def _clear_milestone(repo, number):
    issues = [f"#{i['number']}" for i in repo.pages("/issues", milestone=number, state="open")]
    if issues:
        raise ValueError(f"Milestone #{number} still has open issues or pull requests {', '.join(issues)}.")


def _delivery_evidence(repo, plan_id, revision):
    from ..orchestration.planning import dispatched_waves
    from ..orchestration.queue import current, refresh_gates  # check_plan also uses validate_delivery.

    if not isinstance(revision, str) or not SHA.fullmatch(revision):
        raise ValueError("Use the full tested default-branch commit SHA for the release.")
    state, _ = current(repo, plan_id)
    if state["id"] != plan_id or state["phase"] != "ready" or not SHA.fullmatch(state["revision"]):
        raise ValueError("Publication requires a dispatched plan pinned to a full commit.")
    manifest = json.loads(repo.read_file(state["manifest"], state["revision"])[0])
    policy = validate_delivery(manifest.get("delivery"))
    if "release_tag" not in policy:
        raise ValueError("The pinned delivery plan must authorize a release_tag.")
    _clear_milestone(repo, state["milestone"])
    _check_wave(repo, state, manifest, revision)
    for wave in dispatched_waves(repo)[1]:
        if wave["id"] == plan_id:
            continue
        if wave.get("milestone") == state["milestone"] or wave["phase"] == "setup":
            other = json.loads(repo.read_file(wave["manifest"], wave["revision"])[0])
            if wave.get("milestone") == state["milestone"] or other["milestone"] == manifest["milestone"]:
                refresh_gates(repo, wave)
                _check_wave(repo, wave, other, revision)
    branch = _read_protection(repo, "/branches/" + quote(repo.base, safe=""))
    _includes(repo, revision, branch["commit"]["sha"])
    _check_revision(repo, branch, revision)
    return policy["release_tag"], state, manifest


def _tag_commit(repo, tag):
    try:
        obj = repo.api("/git/ref/tags/" + quote(tag, safe="/"))["object"]
    except APIError as error:
        if error.status == 404:
            return None
        raise
    while obj["type"] == "tag":
        obj = repo.api("/git/tags/" + obj["sha"])["object"]
    if obj["type"] != "commit":
        raise ValueError(f"Tag {tag} points to a {obj['type']}.")
    return obj["sha"]


def _match_tag(tag, actual, expected):
    if actual != expected:
        raise ValueError(f"Tag {tag} points to {actual}, expected {expected}.")


def _find_release(repo, tag):
    try:
        return repo.api("/releases/tags/" + quote(tag, safe=""))
    except APIError as error:
        if error.status != 404:
            raise
    # The tag lookup returns published releases only. A draft keeps its pending tag in the release
    # list, which a token with push access reads in full over REST.
    return next((release for release in repo.pages("/releases") if release.get("tag_name") == tag), None)


def _digest(stream):
    hasher = hashlib.sha256()
    for chunk in iter(lambda: stream.read(1024 * 1024), b""):
        hasher.update(chunk)
    return "sha256:" + hasher.hexdigest()


def _verify_asset(repo, name, expected, asset):
    if asset["name"] != name or asset["state"] != "uploaded":
        raise ValueError(f"Asset {name} has not completed uploading under its requested name.")
    digest = asset.get("digest")
    if not digest:
        # Old assets can lack digest metadata. Verify their authenticated download.
        with tempfile.TemporaryFile() as stream:
            subprocess.run(["gh", "api", "--hostname", "github.com", "-H", "Accept: application/octet-stream",
                            f"repos/{repo.name}/releases/assets/{asset['id']}"], stdout=stream, check=True,
                           env={**os.environ, "GH_TOKEN": repo.token} if repo.token else None)
            stream.seek(0)
            digest = _digest(stream)
    if digest != expected:
        raise ValueError(f"Asset {name} has a different digest on GitHub.")


def _requested_assets(release):
    requested = {}
    for line in (release.get("body") or "").splitlines():
        if line.startswith(ASSET_MARKER):
            required = json.loads(line[len(ASSET_MARKER):].removesuffix(" -->"))
            if not isinstance(required, dict):
                raise ValueError("The release asset list is invalid.")
            for name, digest in required.items():
                if not isinstance(digest, str) or not re.fullmatch(r"sha256:[0-9a-f]{64}", digest):
                    raise ValueError(f"The release has an invalid digest for {name}.")
                if requested.setdefault(name, digest) != digest:
                    raise ValueError(f"The release has conflicting requests for {name}.")
    return requested


def _empty_starter(asset, name, digest):
    return (asset["name"] == name and asset["state"] == "starter" and asset.get("size") == 0
            and asset.get("digest") in (None, "", digest))


def _clear_starter(repo, release_id, tag, revision, name, digest, asset, *, pending_tag=False):
    # GitHub documents an empty starter left by a failed upload as safe to delete.
    draft = repo.api(f"/releases/{release_id}")
    if (not draft["draft"] or draft["tag_name"] != tag or draft["target_commitish"] != revision
            or _requested_assets(draft).get(name) != digest):
        raise ValueError(f"The draft for {tag} has no matching upload request for {name}.")
    tagged = _tag_commit(repo, tag)
    if tagged is not None or not pending_tag:
        _match_tag(tag, tagged, revision)
    route = f"/releases/assets/{asset['id']}"
    try:
        latest = repo.api(route)
        if latest["id"] != asset["id"]:
            raise ValueError(f"GitHub returned a different release asset for {name}.")
        if not _empty_starter(latest, name, digest):
            return latest  # It may have completed since listing. Verify it without deleting.
        repo.api(route, "DELETE")  # This ID cannot address a replacement upload.
    except APIError as error:
        if error.status != 404:
            raise
    return None


def _post_asset(repo, route, name, path):
    content_type = mimetypes.guess_type(name)[0] or "application/octet-stream"
    url = f"https://uploads.github.com/repos/{repo.name}{route}?" + urlencode({"name": name})
    try:
        return gh("api", "--hostname", "github.com", "--method", "POST", "-H", "Content-Type: " + content_type,
                  "--input", str(path), url, token=repo.token)
    except APIError:
        asset = next((a for a in repo.pages(route) if a["name"] == name), None)
        if asset is None:
            raise
        return asset


def _listed_assets(repo, release, files):
    rows = {a["name"]: a for a in repo.pages(f"/releases/{release['id']}/assets")}
    extra = rows.keys() - files.keys()
    if release["draft"] and extra:
        raise ValueError(f"Draft contains unrequested release assets {', '.join(sorted(extra))}.")
    return rows


def _upload_assets(repo, release, tag, revision, files, *, pending_tag=False):
    route = f"/releases/{release['id']}/assets"
    requested = _requested_assets(release)
    for name, digest in requested.items():
        if files.setdefault(name, (None, digest))[1] != digest:
            raise ValueError(f"Asset {name} has a different digest from the original release request.")
    existing = _listed_assets(repo, release, files)
    for name, (path, digest) in files.items():
        asset = existing.get(name)
        if asset and not (release["draft"] and requested.get(name) == digest and _empty_starter(asset, name, digest)):
            _verify_asset(repo, name, digest, asset)
        elif path is None:
            raise ValueError(f"Resume with --asset for the missing {name}.")
    for name, (path, digest) in files.items():
        asset = existing.get(name)
        if asset and asset["state"] == "uploaded":
            continue
        if asset is None:
            asset = _post_asset(repo, route, name, path)
        if _empty_starter(asset, name, digest):
            asset = _clear_starter(repo, release["id"], tag, revision, name, digest, asset, pending_tag=pending_tag)
            if asset is None:
                asset = _post_asset(repo, route, name, path)
        _verify_asset(repo, name, digest, asset)


def _verify_release_assets(repo, release, files):
    rows = _listed_assets(repo, release, files)
    for name, (_, digest) in files.items():
        if name not in rows:
            raise ValueError(f"Release {release['tag_name']} is missing asset {name}.")
        _verify_asset(repo, name, digest, rows[name])


def _close_milestone(repo, number, before_close=None):
    route = f"/milestones/{number}"
    milestone = repo.api(route)
    _clear_milestone(repo, number)
    if milestone["state"] != "closed":
        if before_close:
            before_close()
        try:
            milestone = repo.api(route, "PATCH", {"state": "closed"})
        except APIError:
            milestone = repo.api(route)
            if milestone["state"] != "closed":
                raise
    if milestone["state"] != "closed":
        raise ValueError(f"GitHub has not closed milestone #{number}.")
    return {"number": number, "state": milestone["state"], "url": milestone["html_url"]}


def _plan_link(repo, state):
    url = f"https://github.com/{repo.name}/blob/{state['revision']}/" + quote(state["manifest"], safe="/")
    return f"[Delivery plan]({url})"


def _verify_owned_draft(repo, state, release, tag, revision):
    lines = (release.get("body") or "").splitlines()
    if (not release["draft"] or release["tag_name"] != tag or release["target_commitish"] != revision
            or _plan_link(repo, state) not in lines or not any(line.startswith(ASSET_MARKER) for line in lines)):
        raise ValueError(f"The existing draft for {tag} does not match the pinned plan and tested revision.")
    _requested_assets(release)


def owner_publish(repo, plan_id, tag, revision, files, error, *, tag_created=False, repository_wide=True):
    """Hand a release that this session may not write to the owner, with everything needed to reproduce it.

    The command repeats the entry point that was refused. /cr also checks the whole repository, so the
    single-plan publish-release path must not hand the owner the stricter /cr command.
    """
    assets = [{"name": name, "size": path.stat().st_size, "sha256": digest.removeprefix("sha256:")}
              for name, (path, digest) in files.items()]
    entry = (f"cr --repo {repo.name} --plan {plan_id}" if repository_wide
             else f"publish-release {plan_id} --repo {repo.name}")
    command = f"gh-multiagent {entry} --ref {revision}" + "".join(f" --asset dist/{name}" for name in files)
    return {"action": "owner-publish", "plan": plan_id, "tag": tag, "revision": revision, "assets": assets,
            "reason": f"GitHub refused the release write: {str(error).removeprefix('gh: ')} " + (
                f"No release was staged. Tag {tag} now points at {revision} and the command reuses it." if tag_created
                else "Nothing was staged."),
            "next": f"From a session or checkout that may write releases, build {', '.join(files) or 'the planned assets'} "
                    f"from {revision}, confirm the sha256 digests above and run the command.",
            "command": command}


def publish_release(repo, plan_id, revision, assets=(), *, repository_wide=False):
    from ..orchestration.closeout import require_clear
    tag, state, manifest = _delivery_evidence(repo, plan_id, revision)

    def recheck(*, pending=False):
        current_tag, current, _ = _delivery_evidence(repo, plan_id, revision)
        if current_tag != tag or any(current[k] != state[k] for k in ("revision", "manifest", "milestone")):
            raise ValueError("The pinned release plan changed during publication.")
        tagged = _tag_commit(repo, tag)
        if tagged is not None or not pending:
            _match_tag(tag, tagged, revision)

    files = {}
    for asset in assets:
        path = Path(asset)
        if not path.is_file() or path.name in files:
            raise ValueError(f"Release asset {path} must be a file with a distinct name.")
        with path.open("rb") as stream:
            files[path.name] = (path.resolve(), _digest(stream))

    tagged = _tag_commit(repo, tag)
    if tagged is not None:
        _match_tag(tag, tagged, revision)
    release = _find_release(repo, tag)
    check_repository = repository_wide or "closeout" in manifest
    draft_tag = tag
    if check_repository and (not release or release["draft"]):
        require_clear(repo, manifest, revision)
        if release is None:
            # Stage per tested revision. Publishing the draft creates the final tag at GitHub.
            # A newer main can stage its own build without moving a tag or replacing old assets.
            draft_tag = f"gh-multiagent-draft-{plan_id}-{revision}"
            release = _find_release(repo, draft_tag)
        if release:
            _verify_owned_draft(repo, state, release, draft_tag, revision)
    if tagged is None and not check_repository:
        if release and release["target_commitish"] != revision:
            target = repo.api("/commits/" + quote(release["target_commitish"], safe=""))["sha"]
            _match_tag(tag, target, revision)
        try:
            repo.api("/git/refs", "POST", {"ref": "refs/tags/" + tag, "sha": revision})
        except APIError:
            if _tag_commit(repo, tag) is None:
                raise
        _match_tag(tag, _tag_commit(repo, tag), revision)
    if not release:
        requested = json.dumps({name: digest for name, (_, digest) in files.items()}, sort_keys=True).replace(">", "\\u003e")
        data = {"tag_name": draft_tag, "target_commitish": revision, "draft": True, "generate_release_notes": True,
                "name": f"{tag} · {manifest['milestone']}",
                "body": f"{_plan_link(repo, state)}\n\n{ASSET_MARKER}{requested} -->"}
        try:
            if draft_tag != tag:
                notes = repo.api("/releases/generate-notes", "POST", {"tag_name": tag, "target_commitish": revision})
                data.update(generate_release_notes=False, body=data["body"] + "\n\n" + notes["body"])
            release = repo.api("/releases", "POST", data)
        except APIError as error:
            release = _find_release(repo, draft_tag)
            if release is None:
                if error.status == 403:
                    # The session may not write releases. /cr stages per-revision drafts, so it has written nothing.
                    # The older single-plan path pins its tag first; that tag already points at the tested revision.
                    return owner_publish(repo, plan_id, tag, revision, files, error,
                                         tag_created=tagged is None and not check_repository,
                                         repository_wide=repository_wide)
                raise
    if check_repository and release["draft"]:
        _verify_owned_draft(repo, state, release, draft_tag, revision)
    if check_repository and not release["draft"] and files:
        existing = {a["name"] for a in repo.pages(f"/releases/{release['id']}/assets")}
        if files.keys() - existing:
            raise ValueError("A published release cannot acquire new artifacts during a retry.")
    _upload_assets(repo, release, draft_tag, revision, files, pending_tag=check_repository)
    if release["draft"]:
        current = repo.api(f"/releases/{release['id']}") if check_repository else _find_release(repo, tag)
        if not current or current["id"] != release["id"]:
            raise ValueError(f"The draft for {tag} changed during publication.")
        if check_repository and current["draft"]:
            _verify_owned_draft(repo, state, current, draft_tag, revision)
        release = current
    if release["draft"]:
        recheck(pending=check_repository)
        _clear_milestone(repo, state["milestone"])
        _verify_release_assets(repo, release, files)
        if check_repository:
            require_clear(repo, manifest, revision)
        route = f"/releases/{release['id']}"
        try:
            release = repo.api(route, "PATCH", {"draft": False, "tag_name": tag, "target_commitish": revision})
        except APIError:
            release = repo.api(route)
            if release["draft"]:
                raise
    if release["draft"] or release["tag_name"] != tag:
        raise ValueError(f"GitHub has not published the requested release {tag}.")
    _verify_release_assets(repo, release, files)
    recheck()
    before_close = (lambda: require_clear(repo, manifest, revision, require_tip=False)) if check_repository else None
    milestone = _close_milestone(repo, state["milestone"], before_close)
    return {"plan": plan_id, "tag": tag, "revision": revision, "url": release["html_url"],
            "assets": list(files), "milestone": milestone}
