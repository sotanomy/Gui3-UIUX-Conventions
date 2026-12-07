"""Initialize a personal GitHub Project, its repositories and human-owned credential tasks."""
import base64
import json
import os
import re
import uuid
from pathlib import Path
from urllib.parse import quote, urlencode

from ..scaffolders import action_scaffolder, host_scaffolder
from .board_work import Board
from ..integrations.github import APIError, ProjectsMCP, Repository, gh
from .planning import personal_project
from ..integrations.project_views import ensure_view
from .prompt import worker_prompt
from .queue import BRANCH, check_plan, dispatch, put_state_file
from ..runtime.routing import SESSION

MANIFEST = "plans/solution-initialization.json"
RECEIPT = "solutions/initialization.json"
PROJECT_REPOS = """
query($owner: String!, $number: Int!, $after: String) {
  user(login: $owner) { projectV2(number: $number) {
    id url closed repositories(first: 100, after: $after) {
      nodes { id } pageInfo { hasNextPage endCursor }
    }
  } }
}"""
LINK_REPO = """
mutation($project: ID!, $repo: ID!) {
  linkProjectV2ToRepository(input: {projectId: $project, repositoryId: $repo}) { repository { id } }
}"""


def solution_request(args):
    names = [args.solution, *args.repos]
    if any(not re.fullmatch(r"[A-Za-z0-9_.-]{1,100}", n) or n in (".", "..") for n in names):
        raise ValueError("Use GitHub repository names within one personal account.")
    for login in (args.owner, args.human):
        if login is not None and not re.fullmatch(r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?", login):
            raise ValueError("Use a GitHub login for the owner or human assignee.")
    if args.project is not None and not re.fullmatch(r"[1-9][0-9]*", args.project):
        raise ValueError("Specify a positive Project number.")
    if args.session is not None and not SESSION.fullmatch(args.session):
        raise ValueError("Specify a stable alphanumeric session ID.")
    primary = args.solution.lower()
    repos = [primary, *sorted({n.lower() for n in names} - {primary})]
    credentials = {}
    for declaration in args.secret:
        target, separator, name = declaration.rpartition(":")
        target = target.lower() if separator else primary
        if target not in repos or not re.fullmatch(r"[A-Z_][A-Z0-9_]*", name) or name.startswith("GITHUB_"):
            raise ValueError("Use --secret [REPOSITORY:]NAME with a listed repository and an uppercase Actions secret name. Enter values in GitHub settings.")
        credentials.setdefault(target, set()).add(name)
    return {"primary": primary, "repositories": repos, "new_repository_visibility": "public" if args.public else "private",
            "human": args.human.lower() if args.human else None,
            "credentials": {n: sorted(credentials[n]) for n in repos if n in credentials}}


def solution_boards(request, owner):
    primary = request["primary"]
    names = [f"{owner.lower()}/{name}" for name in request["repositories"]]
    boards = [{"scope": "solution", "name": f"All repositories · {primary}", "layout": "board", "filter": "repo:" + ",".join(names)}]
    if len(names) > 1:
        boards.extend({"scope": "repository", "repository": name, "name": f"{primary} · {name.split('/')[1]}",
                       "layout": "board", "filter": "repo:" + name} for name in names)
    return boards


def initialization_plan(request, owner, project, manual_links=()):
    primary, human = request["primary"], request["human"] or owner
    tasks = []
    for index, (target, names) in enumerate((request["credentials"] or {primary: []}).items(), 1):
        settings = f"https://github.com/{owner}/{target}/settings/secrets/actions"
        instructions = (f"Enter each required value directly in [Actions secrets for {target}]({settings}). "
                        "Use this issue for the names and completion status.")
        if names:
            instructions += "\n\n" + "\n".join(f"- [ ] `{name}`" for name in names)
        else:
            settings_links = [f"- [{name} Actions secrets](https://github.com/{owner}/{name}/settings/secrets/actions)"
                              for name in request["repositories"]]
            instructions = ("Review the solution's integrations. Enter each required token, API key or other secret "
                            "directly in the appropriate repository settings. Record the configured names or confirm "
                            "that none are required.\n\n" + "\n".join(settings_links))
        tasks.append({"key": f"credentials-{index}", "title": f"Confirm credential setup for {target}",
                      "stage": "design", "complexity": "S", "execution": "manual", "manual_owner": human,
                      "instructions": instructions, "depends_on": [],
                      "acceptance": "Confirm the required names and destinations, then close this issue as completed."})
    if manual_links:
        links = "\n".join(f"- [ ] [{owner}/{name}](https://github.com/{owner}/{name}/projects)" for name in manual_links)
        tasks.append({"key": "repository-links", "title": "Confirm repository links on the solution Project",
                      "stage": "design", "complexity": "S", "execution": "manual", "manual_owner": human,
                      "instructions": (f"The GitHub connection could not manage these repository links. Open each repository's "
                                       f"Projects tab and link the [solution Project]({Board(project).url(owner)}).\n\n{links}"),
                      "depends_on": [], "acceptance": "Confirm each repository shows the solution Project and close this issue as completed."})
    repos = ", ".join(f"https://github.com/{owner}/{name}" for name in request["repositories"])
    tasks.append({"key": "verify-init", "title": f"Verify initialization of {primary}", "stage": "integrate",
                  "complexity": "S", "requires": ["git", "github-write"], "recommended_models": ["gpt-6.2-sol", "claude-sonnet-5-5"],
                  "paths": ["docs/solution-initialization.md"], "depends_on": [t["key"] for t in tasks],
                  "acceptance": (f"Verify the Project's repository links for {repos}. Record the Project URL, repository URLs, "
                                 "completed setup issue numbers and the result of the first applicable smoke check.")})
    return check_plan({"schema_version": 2, "id": "solution-init", "goal": {"id": "solution-init",
                       "outcome": f"Initialize {primary} and verify the solution setup.",
                       "success": ["The Project links the requested repositories.", "The human confirms credential setup before verification."]},
                       "projects": [project], "milestone": f"Initialize {primary}", "strategy": "plan-order",
                       "board_types": ["delivery", "human-gates"], "tasks": tasks})


def ensure_repository(owner, name, visibility, token):
    route = f"repos/{owner}/{name}"
    try:
        repo = gh("api", "--hostname", "github.com", route, token=token)
    except APIError as error:
        if error.status != 404:
            raise
        try:
            repo = gh("api", "--hostname", "github.com", "user/repos", "--method", "POST", token=token,
                      data={"name": name, "private": visibility == "private", "auto_init": True})
        except APIError as race:
            if race.status != 422:
                raise
            try:
                repo = gh("api", "--hostname", "github.com", route, token=token)
            except APIError:
                raise race
    if repo["full_name"].casefold() != f"{owner}/{name}".casefold():
        raise ValueError(f"GitHub redirects {owner}/{name} to another repository. Use its current name.")
    return repo


def project_access_denied(error):
    message = str(error).lower()
    return any(reason in message for reason in ("resource not accessible", "required scopes", "requires one of the following scopes",
                                                 "insufficient permissions"))


def project_links(owner, number, token):
    linked, cursor = set(), None
    while True:
        try:
            reply = gh("api", "--hostname", "github.com", "graphql", token=token,
                       data={"query": PROJECT_REPOS, "variables": {"owner": owner, "number": number, "after": cursor}})
        except APIError as error:
            if not project_access_denied(error):
                raise
            project = ProjectsMCP.from_account(token).call("projects_get", "get_project", owner=owner, owner_type="user", project_number=number)
            if (project.get("closed_at") or "").split("T")[0] not in ("", "0001-01-01"):
                raise ValueError(f"Choose an open personal Project accessible to {owner}.")
            # The hosted Projects service exposes the Project, but does not expose repository links.
            return project["node_id"], Board(number).url(owner), None
        project = (reply["data"]["user"] or {}).get("projectV2")
        if not project or project["closed"]:
            raise ValueError(f"Choose an open personal Project accessible to {owner}.")
        page = project["repositories"]
        linked.update(repo["id"] for repo in page["nodes"])
        if not page["pageInfo"]["hasNextPage"]:
            return project["id"], project["url"], linked
        cursor = page["pageInfo"]["endCursor"]


def link_repositories(request, owner, primary, project_id, linked, token):
    repositories, manual = [], []
    for name in request["repositories"]:
        target = primary if name == request["primary"] else ensure_repository(owner, name, request["new_repository_visibility"], token)
        repositories.append(target["html_url"])
        if linked is not None and target["node_id"] in linked:
            continue
        try:
            reply = gh("api", "--hostname", "github.com", "graphql", token=token,
                       data={"query": LINK_REPO, "variables": {"project": project_id, "repo": target["node_id"]}})
        except APIError as error:
            if "already linked" in str(error).lower():
                continue
            if not project_access_denied(error):
                raise
            manual.append(name)
        else:
            if reply["data"]["linkProjectV2ToRepository"]["repository"]["id"] != target["node_id"]:
                raise ValueError(f"GitHub did not confirm the Project link for {target['full_name']}.")
    return repositories, manual


def reserve(repo, request, session):
    repo.ensure_branch(BRANCH)
    initial = {"request": request, "session": session}
    try:
        raw, blob = repo.read_file(RECEIPT, BRANCH)
    except APIError as error:
        if error.status != 404:
            raise
        try:
            return initial, put_state_file(repo, RECEIPT, initial, None, "Reserve solution initialization")
        except APIError as race:
            if race.status not in (409, 422):
                raise
            raw, blob = repo.read_file(RECEIPT, BRANCH)
    state = json.loads(raw)
    if state["request"] != request:
        raise ValueError(f"{repo.name} has an initialization plan with different inputs. Inspect {RECEIPT} on {BRANCH}.")
    if not state.get("ready") and state["session"] != session:
        raise ValueError(f"Initialization is reserved. Resume the interrupted run with --session {state['session']}.")
    return state, blob


def publish_plan(repo, plan):
    ref = "/git/ref/heads/" + quote(repo.base, safe="/")
    head = repo.api(ref)["object"]["sha"]
    try:
        raw, _ = repo.read_file(MANIFEST, head)
    except APIError as error:
        if error.status != 404:
            raise
        content = base64.b64encode((json.dumps(plan, indent=2) + "\n").encode()).decode()
        try:
            commit = repo.api("/contents/" + MANIFEST, "PUT", {"branch": repo.base, "message": "Publish solution initialization plan", "content": content})
            return commit["commit"]["sha"], None
        except APIError as failure:
            if failure.status not in (403, 409, 422):
                raise
            head = repo.api(ref)["object"]["sha"]
            try:
                raw, _ = repo.read_file(MANIFEST, head)
            except APIError as missing:
                if missing.status != 404:
                    raise
                return None, str(failure)
    if json.loads(raw) != plan:
        raise ValueError(f"The existing {MANIFEST} differs from the requested initialization plan.")
    history = repo.api("/commits?" + urlencode({"sha": head, "path": MANIFEST, "per_page": 1}))
    if not history:
        raise ValueError(f"GitHub did not return a publishing commit for {MANIFEST}.")
    revision = history[0]["sha"]
    if json.loads(repo.read_file(MANIFEST, revision)[0]) != plan:
        raise ValueError(f"The publishing commit does not contain the expected {MANIFEST}.")
    return revision, None


def verify_assignees(repo, wave):
    for row in wave["tasks"].values():
        if row.get("execution") != "manual":
            continue
        route = f"/issues/{row['issue']}"
        human = row["manual_owner"].lower()
        if human in {user["login"].lower() for user in repo.api(route)["assignees"]}:
            continue
        issue = repo.api(route + "/assignees", "POST", {"assignees": [human]})
        if human not in {user["login"].lower() for user in issue["assignees"]}:
            raise ValueError(f"GitHub could not assign @{human} to {repo.name}#{row['issue']}.")


def scaffold_solution_hosts(workspace, contract_doc=None, apply_changes=True):
    if workspace is None:
        raise ValueError("Specify a workspace directory to scaffold host subagents.")
    ws = Path(workspace)
    if ws.exists():
        if not ws.is_dir():
            raise ValueError(f"Expected a workspace directory: {ws}")
    elif apply_changes:
        ws.mkdir(parents=True, exist_ok=True)
    contract_payload = contract_doc if contract_doc is not None else host_scaffolder.load_contract()
    return host_scaffolder.sync_workspace_hosts(ws, contract_payload, apply_changes=apply_changes)


def scaffold_solution_actions(workspace, *, profile="plugin-control-plane", project_number=4, apply_changes=True):
    if workspace is None:
        raise ValueError("Specify a workspace directory to scaffold GitHub Actions.")
    ws = Path(workspace)
    if ws.is_symlink():
        raise ValueError(f"Refusing to traverse or write through symlink: {ws}")
    if ws.exists():
        if not ws.is_dir():
            raise ValueError(f"Expected a workspace directory: {ws}")
    elif apply_changes:
        ws.mkdir(parents=True, exist_ok=True)
    return action_scaffolder.scaffold_repo_actions(
        ws,
        profile=profile,
        project_number=project_number,
        apply=apply_changes,
    )


def _solution_action_profile(args, workspace):
    explicit = getattr(args, "profile", None)
    if explicit in action_scaffolder.SUPPORTED_PROFILES:
        return explicit
    if workspace is not None:
        detected = host_scaffolder.detect_profile(host_scaffolder.load_contract(), Path(workspace))
        if detected in action_scaffolder.SUPPORTED_PROFILES:
            return detected
    return "plugin-control-plane"


def create_solution(args):
    request = solution_request(args)
    selected = int(args.project) if args.project else None
    setup_hosts = bool(getattr(args, "setup_hosts", False))
    setup_actions = bool(getattr(args, "setup_actions", False))
    workspace = getattr(args, "workspace", None)
    if workspace is not None:
        ws = Path(workspace)
        if ws.is_symlink() or (ws.exists() and not ws.is_dir()):
            raise ValueError(f"Expected a workspace directory: {ws}")
    action_profile = _solution_action_profile(args, workspace)
    if args.preview:
        preview = {"action": "preview", "owner": args.owner or "@me", "project": selected or request["primary"], **request,
                   "human": request["human"] or args.owner or "@me",
                   "boards": solution_boards(request, args.owner or "@me"),
                   "manual_setup": list(request["credentials"]) or [request["primary"]], "verification": "after human completion"}
        if setup_hosts or workspace is not None:
            if workspace is not None:
                preview["hosts_scaffold"] = scaffold_solution_hosts(workspace, apply_changes=False)
            else:
                tree = host_scaffolder.build_host_tree(host_scaffolder.load_contract())
                preview["hosts_scaffold"] = {
                    "hosts": list(host_scaffolder.SUPPORTED_HOSTS),
                    "roles_count": len(host_scaffolder.DEFAULT_SCAFFOLD_ROLES),
                    "expected_files_count": len(tree),
                    "files": sorted(tree.keys()),
                    "ok": False,
                    "applied": False,
                }
        if setup_actions or setup_hosts or workspace is not None:
            if workspace is not None:
                preview["actions_scaffold"] = scaffold_solution_actions(
                    workspace,
                    profile=action_profile,
                    project_number=selected or 4,
                    apply_changes=False,
                )
            else:
                files = action_scaffolder.render_action_files(
                    profile=action_profile,
                    project_number=selected or 4,
                )
                preview["actions_scaffold"] = {
                    "profile": action_profile,
                    "project_number": selected or 4,
                    "mode": "preview",
                    "files_checked": len(files),
                    "files": sorted(files.keys()),
                    "ok": False,
                    "clean": False,
                }
        return preview
    token = os.getenv("GITHUB_CLASSIC_TOKEN")
    owner = gh("api", "--hostname", "github.com", "user", token=token)["login"]
    if args.owner and args.owner.casefold() != owner.casefold():
        raise ValueError(f"Authenticate gh as {args.owner} to create a solution in that personal account.")
    request["human"] = request["human"] or owner.lower()
    session = args.session or uuid.uuid4().hex
    existing_project = project_links(owner, selected, token) if selected else None
    primary = ensure_repository(owner, request["primary"], request["new_repository_visibility"], token)
    if primary["archived"] or not primary["has_issues"]:
        raise ValueError(f"Initialization needs an editable primary repository with Issues enabled in {primary['full_name']}.")
    repo = Repository(primary["full_name"], token=token)
    if not repo.api("/branches?per_page=1"):
        content = base64.b64encode(f"# {request['primary']}\n".encode()).decode()
        try:
            repo.api("/contents/README.md", "PUT", {"message": "Initialize solution repository", "content": content})
        except APIError as race:
            if race.status not in (409, 422) or not repo.api("/branches?per_page=1"):
                raise
    if request["human"] != owner.lower():
        try:
            repo.api("/assignees/" + request["human"])
        except APIError as error:
            if error.status != 404:
                raise
            raise ValueError(f"Make @{request['human']} assignable in {repo.name}, then rerun /cs.") from None
    state, blob = reserve(repo, request, session)
    if selected and state.get("project", selected) != selected:
        raise ValueError(f"This solution is already pinned to Project {state['project']}.")
    if state.get("ready") and "boards" not in state:
        # A solution created by an earlier release needs its views exactly once.
        state.update(ready=False, session=session)
        blob = put_state_file(repo, RECEIPT, state, blob, "Reserve solution board setup")
    try:
        result = finish_initialization(repo, primary, state, blob, existing_project, selected, token)
    except (APIError, ValueError, OSError) as error:
        raise ValueError(f"{error} Resume with --session {state['session']} and the same inputs.") from error
    if setup_hosts or workspace is not None:
        target_ws = Path(workspace) if workspace is not None else Path.cwd()
        result["hosts_scaffold"] = scaffold_solution_hosts(target_ws, apply_changes=True)
    if setup_actions or setup_hosts or workspace is not None:
        target_ws = Path(workspace) if workspace is not None else Path.cwd()
        result["actions_scaffold"] = scaffold_solution_actions(
            target_ws,
            profile=action_profile,
            project_number=result.get("project_number") or selected or 4,
            apply_changes=True,
        )
    return result


def finish_initialization(repo, primary, state, blob, existing_project, selected, token):
    request, session, owner = state["request"], state["session"], repo.owner
    number = state.get("project") or selected or personal_project(repo, request["primary"])
    project_id, url, linked = existing_project or project_links(owner, number, token)
    if "project" not in state:
        state["project"] = number
        blob = put_state_file(repo, RECEIPT, state, blob, "Record solution Project")
    repositories, manual = link_repositories(request, owner, primary, project_id, linked, token)
    if "manual_links" not in state:
        state["manual_links"] = manual
        blob = put_state_file(repo, RECEIPT, state, blob, "Record repository link setup")
    result = {"project": url, "project_number": number, "repositories": repositories, "session": session}
    if "revision" not in state:
        plan = initialization_plan(request, owner, number, state["manual_links"])
        revision, reason = publish_plan(repo, plan)
        if not revision:
            return {**result, "action": "publish-plan", "reason": reason, "repository": repo.name,
                    "branch": repo.base, "path": MANIFEST, "manifest": plan}
        state["revision"] = revision
        blob = put_state_file(repo, RECEIPT, state, blob, "Pin solution initialization manifest")
    wave = dispatch(repo, MANIFEST, state["revision"], None, session)
    if not state.get("ready"):
        verify_assignees(repo, wave)
        boards = solution_boards(request, owner)
        for spec in boards:
            view = ensure_view(repo, number, spec["name"], spec["layout"], spec["filter"])
            spec.update(project=number, view=view["view"], url=view["url"])
        state["boards"] = boards
        state["ready"] = True
        put_state_file(repo, RECEIPT, state, blob, "Finish solution initialization")
    base = primary["html_url"]
    return {**result, "action": "initialized", "plan": f"{base}/blob/{state['revision']}/{MANIFEST}",
            "milestone": f"{base}/milestone/{wave['milestone']}",
            "tasks": [{"key": key, "title": row["title"], "url": f"{base}/issues/{row['issue']}", "state": row["state"],
                       "assignee": row.get("manual_owner")} for key, row in wave["tasks"].items()],
            "boards": state["boards"], "solution_handoff": "/ep " + state["boards"][0]["url"] + " --view-only",
            "handoff": worker_prompt(repo.name, wave, short=True).strip()}
