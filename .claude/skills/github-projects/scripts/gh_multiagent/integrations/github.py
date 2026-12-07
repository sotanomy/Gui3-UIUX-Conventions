"""GitHub repository writes use gh. Personal Projects can use the hosted GitHub MCP."""
import base64
import json
import os
import re
import subprocess
import sys
import time
from urllib.error import HTTPError
from urllib.parse import quote, unquote, urlencode
from urllib.request import Request, build_opener

from ..runtime.providers import NoRedirect
from .source import REPO
from ..runtime.tiers import TIERS

PASSED = {"success", "neutral", "skipped"}  # Check run conclusions that satisfy a required check.


class APIError(RuntimeError):
    def __init__(self, message, status=None):
        super().__init__(message)
        self.status = status


def gh(*args, data=None, token=None):
    command = ["gh", *args]
    if data is not None:
        command += ["--input", "-"]
    env = {**os.environ, "GH_TOKEN": token} if token else None
    p = subprocess.run(command, input=json.dumps(data) if data is not None else None, capture_output=True, text=True, env=env)
    if p.returncode:
        status = re.search(r"HTTP (\d{3})", p.stderr)
        raise APIError(p.stderr.strip() or "GitHub CLI request failed.", int(status[1]) if status else None)
    return json.loads(p.stdout) if p.stdout.strip() else None


class Repository:
    def __init__(self, name, *, token=None):
        if not REPO.fullmatch(name):
            raise ValueError("Specify OWNER/REPO.")
        self.name = name
        self.token = token
        self.owner, self.short_name = name.split("/")
        self.base = self.api("")["default_branch"]

    def api(self, path, method="GET", data=None):
        try:
            return gh("api", "--hostname", "github.com", "--method", method, f"repos/{self.name}{path}", data=data, token=self.token)
        except APIError as error:
            # Proxied agent sandboxes can refuse contents API writes while allowing git push.
            if method != "PUT" or not path.startswith("/contents/") or error.status != 403 or not isinstance(data, dict):
                raise
            from .gitstore import put_file
            return put_file(self.name, unquote(path[len("/contents/"):].split("?")[0]), data, self.base)

    def pages(self, path, **params):
        page = 1
        while True:
            rows = self.api(path + "?" + urlencode({**params, "per_page": 100, "page": page}))
            yield from rows
            if len(rows) < 100:
                return
            page += 1

    def read_file(self, path, ref):
        obj = self.api("/contents/" + quote(path, safe="/") + "?" + urlencode({"ref": ref}))
        if not isinstance(obj, dict) or obj.get("type") != "file":
            raise ValueError("Expected a file in the pinned repository revision.")
        return base64.b64decode(obj["content"]), obj["sha"]

    def plan_files(self, branch):
        """List plans from an immutable snapshot, including nested goal directories."""
        try:
            sha = self.api("/git/ref/heads/" + quote(branch, safe="/"))["object"]["sha"]
        except APIError as e:
            if e.status in (404, 409):
                return None, []
            raise
        roots = self.api("/git/trees/" + sha)["tree"]
        folder = next((n for n in roots if n["path"] == "plans" and n["type"] == "tree"), None)
        if not folder:
            return sha, []
        pending, names = [("plans", folder["sha"])], []
        while pending:
            prefix, tree = pending.pop()
            result = self.api("/git/trees/" + tree)
            if result.get("truncated"):
                raise ValueError("GitHub truncated the plans directory listing at " + prefix)
            for entry in result["tree"]:
                path = prefix + "/" + entry["path"]
                if entry["type"] == "tree":
                    pending.append((path, entry["sha"]))
                elif entry["type"] == "blob" and path.endswith(".json"):
                    names.append(path)
        return sha, sorted(names)

    def merge_head(self, number, head, method):
        """Merge only the reviewed head. GitHub answers 409 when the head moved and 405 when rules block the merge."""
        try:
            self.api(f"/pulls/{number}/merge", "PUT", {"sha": head, "merge_method": method})
        except APIError as error:
            if error.status == 409:
                raise ValueError("The submitted head changed during merge. Review the new head.") from None
            if error.status in (405, 422):
                raise APIError(f"GitHub declined the reviewed merge of #{number}: {error}. "
                               "Wait for the required checks and review rules, then retry.", error.status) from None
            raise
        pr = self.api(f"/pulls/{number}")
        if pr["head"]["sha"] != head:
            raise ValueError("The submitted head changed during merge. Review the new head.")
        return "merged" if pr.get("merged_at") else "waiting-for-merge"

    def required_checks(self, branch):
        """Required status check names for a branch from its rulesets and classic branch protection."""
        route = quote(branch, safe="")
        names = set()
        try:
            for rule in self.pages(f"/rules/branches/{route}"):
                if rule.get("type") == "required_status_checks":
                    names |= {c["context"] for c in (rule.get("parameters") or {}).get("required_status_checks", [])}
        except APIError as error:
            if error.status != 404:
                raise
        try:
            protection = self.api(f"/branches/{route}/protection/required_status_checks")
            names |= set(protection.get("contexts") or []) | {c["context"] for c in protection.get("checks") or []}
        except APIError as error:
            if error.status not in (403, 404):
                raise
        return sorted(names)

    def checks_state(self, sha, names):
        """Return success, failure or pending for the required checks on one commit, with the names that decide it."""
        runs, page = {}, 1
        while True:
            result = self.api(f"/commits/{sha}/check-runs?filter=latest&per_page=100&page={page}")
            for run in result["check_runs"]:
                runs.setdefault(run["name"], []).append(run)
            if len(result["check_runs"]) < 100:
                break
            page += 1
        statuses = {s["context"]: s["state"] for s in self.api(f"/commits/{sha}/status").get("statuses", [])}
        failed, pending = [], []
        for name in names:
            group = runs.get(name, [])
            if statuses.get(name) in ("failure", "error") or any(
                    r["status"] == "completed" and r.get("conclusion") not in PASSED for r in group):
                failed.append(name)
            elif not (statuses.get(name) == "success" or (group and all(r["status"] == "completed" for r in group))):
                pending.append(name)
        if failed:
            return "failure", failed
        return ("pending", pending) if pending else ("success", [])

    def verify_base_update(self, number, reviewed, updated):
        """Prove with git that updated is a merge of the reviewed head and a commit on the base branch, and nothing else."""
        from .gitstore import GitError, cache_dir, git, remote_url
        store = cache_dir(self.name)
        if not (store / "HEAD").exists():
            store.mkdir(parents=True, exist_ok=True)
            git(store, "init", "--quiet", "--bare")
        base = f"refs/remotes/origin/{self.base}"
        try:
            git(store, "fetch", "--quiet", "--no-tags", remote_url(self.name), f"+refs/heads/{self.base}:{base}",
                f"+refs/pull/{number}/head:refs/remotes/pull/{number}")
            commit, *parents = git(store, "rev-list", "--parents", "-n", "1", updated).split()
        except GitError as error:
            raise ValueError(f"Could not read #{number} with git to verify the base update: {error}") from None
        resubmit = f"Review #{number} at {updated} and resubmit it."
        if commit != updated or len(parents) != 2 or parents[0] != reviewed:
            raise ValueError(f"{updated} is not a single merge of the reviewed head {reviewed} with the base. {resubmit}")
        try:
            git(store, "merge-base", "--is-ancestor", parents[1], base)
        except GitError:
            raise ValueError(f"The second parent {parents[1]} of {updated} is not on {self.base}. {resubmit}") from None
        # git merge-tree --write-tree needs git 2.38 and exits 1 only for a conflict.
        merged = subprocess.run(["git", "-C", str(store), "merge-tree", "--write-tree", parents[0], parents[1]],
                                capture_output=True, text=True)
        if merged.returncode == 1:
            raise ValueError(f"The reviewed head {reviewed} conflicts with {self.base}. Resolve it on the branch and resubmit.")
        if merged.returncode:
            raise ValueError("git merge-tree --write-tree failed while verifying the base update. It needs git 2.38 or "
                             f"later: {(merged.stderr or merged.stdout).strip()}")
        tree = merged.stdout.splitlines()[0]
        if tree != git(store, "rev-parse", f"{updated}^{{tree}}"):
            raise ValueError(f"{updated} changes files beyond the merge of {self.base}. {resubmit}")

    def update_reviewed_head(self, number, reviewed, wait=600, *, interval=15, sleep=time.sleep, clock=time.monotonic):
        """Bring a reviewed PR up to date with its base and return the verified new head once required checks pass.

        A strict required-check rule refuses to merge a branch that is behind its base. GitHub's update-branch
        call merges the base into the branch, which creates a new head. That head is accepted only when git proves
        it is the reviewed head plus the base, so the review still covers every change it adds to the base.
        """
        pr = self.api(f"/pulls/{number}")
        if pr["head"]["sha"] == reviewed:
            try:
                self.api(f"/pulls/{number}/update-branch", "PUT", {"expected_head_sha": reviewed})
            except APIError as error:
                if error.status == 422:
                    raise ValueError(f"GitHub could not update #{number} from {self.base}: {error}. "
                                     "Resolve it on the branch and resubmit.") from None
                raise
        names = self.required_checks(self.base)
        deadline, updated = clock() + wait, None
        while True:
            head = self.api(f"/pulls/{number}")["head"]["sha"]
            if head != reviewed:
                if updated is None:
                    self.verify_base_update(number, reviewed, head)
                    updated = head
                elif head != updated:
                    raise ValueError(f"#{number} moved again after the base update. Review {head} and resubmit.")
                state, which = self.checks_state(updated, names)
                if state == "success":
                    return updated
                if state == "failure":
                    raise ValueError(f"Required check {', '.join(which)} failed on the updated head {updated}. "
                                     "Fix the branch and resubmit.")
            if clock() >= deadline:
                waiting = "GitHub has not created the updated head" if updated is None else \
                    f"Required check {', '.join(which)} has not passed on {updated}"
                raise ValueError(f"{waiting} after {wait} seconds. Run the same merge-reviewed command again to continue, "
                                 "or resubmit if a check is missing.")
            sleep(interval)

    def personal_projects(self):
        if not hasattr(self, "_hosted"):
            self._hosted = ProjectsMCP.from_account(self.token)
        return self._hosted

    def ensure_branch(self, branch):
        try:
            self.api("/git/ref/heads/" + branch)
        except APIError as e:
            if e.status != 404:
                raise
            parent = self.api("/git/ref/heads/" + self.base)["object"]["sha"]
            try:
                self.api("/git/refs", "POST", {"ref": "refs/heads/" + branch, "sha": parent})
            except APIError as race:
                if race.status != 422:
                    raise
                self.api("/git/ref/heads/" + branch)

    def project_tier_field(self, number, tier):
        """Provision the native field once per Project. A restricted account can still tag and group cards."""
        if not hasattr(self, "_tier_fields"):
            self._tier_fields = {}
            self._tier_views = set()
        token = self.token or os.getenv("GITHUB_CLASSIC_TOKEN")
        args = {"owner": self.owner, "owner_type": "user", "project_number": number}

        def lookup():
            if token:
                fields = self.personal_projects().rows("list_project_fields", "fields", **args)
            else:
                fields = gh("project", "field-list", str(number), "--owner", self.owner, "--limit", "100", "--format", "json")["fields"]
            return next((f for f in fields if f["name"] == "Tier"), None)

        if number not in self._tier_fields:
            field = lookup()
            if field is None:
                try:
                    gh("project", "field-create", str(number), "--owner", self.owner, "--name", "Tier",
                       "--data-type", "SINGLE_SELECT", "--single-select-options", ",".join(TIERS), "--format", "json", token=token)
                except APIError as error:
                    field = lookup()  # A concurrent worker may have created it.
                    # Without an HTTP status the CLI could not reach GraphQL, as in a proxied agent sandbox.
                    if field is None and not (error.status in (None, 401, 403, 404) or "resource not accessible" in str(error).lower()
                                              or "insufficient scope" in str(error).lower()):
                        raise
                else:
                    field = lookup()
                    if field is None:
                        raise ValueError(f"Project #{number} did not return the newly created Tier field. Retry sync.")
            if field is not None:
                options = {o["name"]["raw"] if isinstance(o["name"], dict) else o["name"] for o in field.get("options", [])}
                field_type = field.get("data_type") or field.get("type")
                if field_type not in ("single_select", "SINGLE_SELECT", "ProjectV2SingleSelectField") or not set(TIERS).issubset(options):
                    raise ValueError(f"Project #{number} needs a Tier single-select field with options L1 through L5.")
            self._tier_fields[number] = field
        if self._tier_fields[number] is None and (number, tier) not in self._tier_views:
            from .project_views import ensure_view
            view = ensure_view(self, number, f"{tier} · {TIERS[tier][0]}", "table", "label:tier-" + tier.lower())
            print(f"Project #{number} could not create the Tier field with this credential. "
                  f"Using the tier label and saved view {view['url']}. Run sync with Project field access to populate Tier.", file=sys.stderr)
            self._tier_views.add((number, tier))
        return self._tier_fields[number]

    def project_status(self, number, issue, status, is_pr=False, *, tier=None):
        if not number:
            return
        from ..core import contract
        contract.validate_project_push(status, tier)
        tier_field = self.project_tier_field(number, tier) if tier else None
        token = self.token or os.getenv("GITHUB_CLASSIC_TOKEN")
        values = {"Status": status}
        if tier_field:
            values["Tier"] = tier
        if token:
            client = self.personal_projects()
            args = {"owner": self.owner, "owner_type": "user", "project_number": number}
            item = client.write("add_project_item", item_type="pull_request" if is_pr else "issue", **args,
                                item_owner=self.owner, item_repo=self.short_name,
                                **{"pull_request_number" if is_pr else "issue_number": issue})
            for name, value in values.items():
                client.write("update_project_item", **args, item_id=item["item_id"], updated_field={"name": name, "value": value})
            return
        project = gh("project", "view", str(number), "--owner", self.owner, "--format", "json")
        fields = gh("project", "field-list", str(number), "--owner", self.owner, "--limit", "100", "--format", "json")["fields"]
        item = gh("project", "item-add", str(number), "--owner", self.owner,
                  "--url", f"https://github.com/{self.name}/{'pull' if is_pr else 'issues'}/{issue}", "--format", "json")
        for name, value in values.items():
            field = next((f for f in fields if f["name"] == name), {})
            option = next((o for o in field.get("options", []) if o["name"].casefold() == value.casefold()), None)
            if not option:
                raise ValueError(f"Project #{number} needs the {name} option {value}.")
            gh("project", "item-edit", "--project-id", project["id"], "--field-id", field["id"], "--id", item["id"],
               "--single-select-option-id", option["id"], "--format", "json")


class ProjectsMCP:
    @classmethod
    def from_account(cls, token=None):
        token = token or os.getenv("GITHUB_CLASSIC_TOKEN")
        if not token:
            p = subprocess.run(["gh", "auth", "token", "--hostname", "github.com"], capture_output=True, text=True)
            if p.returncode or not p.stdout.strip():
                raise ValueError("Sign in to GitHub CLI with personal Project access.")
            token = p.stdout.strip()
        return cls(token)

    def __init__(self, token):
        self.token = token
        self.session = None
        self.version = "2025-03-26"
        self.seq = 0
        hello = self.rpc("initialize", {"protocolVersion": self.version, "capabilities": {},
                         "clientInfo": {"name": "github-multiagent", "version": "0.15.0"}})
        self.version = hello["protocolVersion"]
        self.rpc("notifications/initialized", {})

    def rpc(self, method, params):
        msg = {"jsonrpc": "2.0", "method": method, "params": params}
        if not method.startswith("notifications/"):
            self.seq += 1
            msg["id"] = self.seq
        headers = {"Authorization": "Bearer " + self.token, "Accept": "application/json, text/event-stream",
                   "Content-Type": "application/json", "MCP-Protocol-Version": self.version, "X-MCP-Toolsets": "projects"}
        if self.session:
            headers["Mcp-Session-Id"] = self.session
        req = Request("https://api.githubcopilot.com/mcp/", data=json.dumps(msg).encode(), headers=headers)
        try:
            with build_opener(NoRedirect()).open(req, timeout=45) as res:
                self.session = res.headers.get("Mcp-Session-Id", self.session)
                body = res.read().decode()
        except HTTPError as e:
            raise APIError(f"GitHub Projects MCP returned HTTP {e.code}.", e.code) from None
        if "id" not in msg:
            return None
        if body.lstrip().startswith("{"):
            replies = [json.loads(body)]
        else:
            events = body.replace("\r\n", "\n").split("\n\n")
            payloads = ["\n".join(l[5:].strip() for l in e.splitlines() if l.startswith("data:")) for e in events]
            replies = [json.loads(v) for v in payloads if v]
        for reply in replies:
            if reply.get("id") == msg["id"] and "result" in reply:
                return reply["result"]
        raise APIError("GitHub Projects MCP did not return a result.")

    def call(self, tool, method, **args):
        data = self.rpc("tools/call", {"name": tool, "arguments": {"method": method, **args}})
        if data.get("isError"):
            raise APIError(f"GitHub Projects {method} failed. Check personal Project access, then run sync.")
        if "structuredContent" in data:
            return data["structuredContent"]
        return json.loads("".join(c["text"] for c in data.get("content", []) if c.get("type") == "text") or "{}")

    def write(self, method, **args):
        return self.call("projects_write", method, **args)

    def rows(self, method, key, **args):
        cursor = None
        while True:
            page = self.call("projects_list", method, perPage=100, **args, **({"after": cursor} if cursor else {}))
            yield from page[key]
            info = page["pageInfo"]
            if not info.get("hasNextPage"):
                return
            cursor = info.get("nextCursor") or info["endCursor"]
