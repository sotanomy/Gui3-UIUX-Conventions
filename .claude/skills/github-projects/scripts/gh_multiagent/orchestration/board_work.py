"""Select work from the actual items in a personal GitHub Project or saved view."""
from collections import defaultdict
from dataclasses import dataclass, field
import re
from urllib.parse import urlsplit

from ..integrations.github import APIError, ProjectsMCP, Repository
from .planning import dispatched_waves, published_waves
from .project_completion import dependency_index, item_reference, project_cards, report_project
from ..integrations.publication import offer_publication
from .queue import current, destinations, refresh_gates, take
from ..runtime.routing import SESSION, selection
from ..integrations.source import REPO


@dataclass(frozen=True)
class Board:
    project: int
    view: int | None = None

    def url(self, owner):
        base = f"https://github.com/users/{owner.lower()}/projects/{self.project}"
        return base if self.view is None else f"{base}/views/{self.view}"

    def views(self, owner, client):
        return client.rows("list_project_views", "views", owner=owner, owner_type="user", project_number=self.project)

    def saved_view(self, views):
        view = next((v for v in views if v["number"] == self.view), None)
        if view is None:
            raise ValueError(f"Saved view {self.view} was not found on Project {self.project}.")
        return view

    def cards(self, owner, client, query=None, *, status=False):
        return client.rows("list_project_items", "items", owner=owner, owner_type="user", project_number=self.project,
                           **({"query": query} if query else {}), **({"field_names": ["Status"]} if status else {}))

    def card_inventory(self, owner, client):
        url = self.url(owner)
        try:
            return project_cards(self.cards(owner, client, status=True), url)
        except APIError as error:
            if error.status is not None:
                raise
            # The hosted API rejects unknown field names. A Project can still
            # contain open issues and drafts after its Status field is removed.
            fields = client.rows("list_project_fields", "fields", owner=owner, owner_type="user", project_number=self.project)
            if any(f["name"] == "Status" for f in fields):
                raise
            return project_cards(self.cards(owner, client), url)

    def members(self, owner, client):
        query = None
        if self.view is not None:
            view = self.saved_view(self.views(owner, client))
            if "filter" not in view:
                raise ValueError("GitHub did not return the filter for the selected view. Retry before taking work.")
            query = view["filter"]
        references = (item_reference(item) for item in self.cards(owner, client, query))
        return group_members(self.url(owner), references)

    def items(self, repo):
        return self.members(repo.owner, repo.personal_projects()).get(repo.name.casefold(), BoardItems(self.url(repo.owner)))


@dataclass
class BoardItems:
    url: str
    issues: set = field(default_factory=set)
    prs: set = field(default_factory=set)
    priority_issues: set = field(default_factory=set)
    resume_hidden: bool = True

    def includes(self, row, session):
        return (row["issue"] in self.issues or
                (row["state"] == "review" and row["pr"] in self.prs) or
                (self.resume_hidden and row["state"] == "doing" and row["owner"] == session and
                 (row.get("claimed_from") or "").casefold() == self.url.casefold()))


def group_members(url, references, *, resume_hidden=True):
    members = {}
    for reference in references:
        if reference:
            name, kind, number = reference
            if kind in ("Issue", "PullRequest"):
                items = members.setdefault(name, BoardItems(url, resume_hidden=resume_hidden))
                (items.issues if kind == "Issue" else items.prs).add(number)
    return members


def repository_from_url(value, explicit_repo=None):
    """Resolve a GitHub repository root before consulting the current checkout."""
    parsed = urlsplit(value)
    name = parsed.path.removeprefix("/").removesuffix("/").removesuffix(".git")
    if (parsed.scheme != "https" or parsed.netloc.lower() != "github.com" or parsed.query or parsed.fragment
            or not REPO.fullmatch(name) or name.split("/")[1] in (".", "..")):
        return None
    if explicit_repo and explicit_repo.casefold() != name.casefold():
        raise ValueError("The repository URL and --repo identify different repositories.")
    return name


def project_from_url(value):
    parsed = urlsplit(value)
    match = re.fullmatch(r"/users/([A-Za-z0-9-]+)/projects/([1-9][0-9]*)(?:/views/([1-9][0-9]*))?/?", parsed.path)
    if match and parsed.scheme == "https" and parsed.netloc.lower() == "github.com" and not parsed.query and not parsed.fragment:
        return match[1].lower(), Board(int(match[2]), int(match[3]) if match[3] else None)
    return None


def board_reference(value, owner):
    short = re.fullmatch(r"([1-9][0-9]*)(?:/([1-9][0-9]*))?", value)
    if short:
        return Board(int(short[1]), int(short[2]) if short[2] else None)
    target = project_from_url(value)
    if target and target[0] == owner.casefold():
        return target[1]
    raise ValueError("Use a personal Project or saved view URL for this repository owner, a Project number, or PROJECT/VIEW.")


def board_waves(repo, plan_id):
    if plan_id:
        state, _ = current(repo, plan_id)
        if state.get("phase") != "ready" or state.get("schema_version") != 2:
            raise ValueError("Choose a dispatched, estimated plan for board execution.")
        return {plan_id: state}
    _, _, waves = published_waves(repo)
    return {state["id"]: state for _, state, _ in waves.values()
            if state and state["phase"] == "ready" and state.get("schema_version") == 2}


def delivery_project(repo, plan_id, *, include_completed=False, states=None):
    states = board_waves(repo, plan_id) if states is None else states
    active = [s for s in states.values() if plan_id or any(t["state"] != "accepted" for t in s["tasks"].values())]
    if include_completed and not active:
        active = states.values()
    primary = sorted({destinations(s)[0] for s in active if destinations(s)})
    if len(primary) == 1:
        return Board(primary[0]), None
    return None, {"action": "choose-board" if primary else "no-work",
                  "reason": "Select a delivery Project." if primary else "No dispatched goal has a matching delivery Project.",
                  "boards": [Board(n).url(repo.owner) for n in primary]}


def execute_board(repo, reference, plan_id, session, worker, preview=False):
    if not SESSION.fullmatch(session):
        raise ValueError("Specify a stable alphanumeric session ID.")
    states = board_waves(repo, plan_id)
    if reference:
        board = board_reference(reference, repo.owner)
    else:
        board, idle = delivery_project(repo, plan_id, states=states)
        if board is None:
            return idle
    wave_ids = sorted(k for k, s in states.items() if board.project in destinations(s))
    if not wave_ids:
        return {"action": "no-work", "board": board.url(repo.owner), "reason": "This Project has no matching dispatched plan."}
    visible = board.items(repo)
    candidates = [(repo, states[key] if plan_id else current(repo, key)[0], visible) for key in wave_ids]
    result = select_board_work(board, repo.owner, candidates, session, worker, preview)
    return offer_publication(result, candidates, worker, view_only=board.view is not None)


def execute_project(owner, board, session, worker, preview=False, *, plan_id=None, all_boards=False, repository=None):
    if not SESSION.fullmatch(session):
        raise ValueError("Specify a stable alphanumeric session ID.")
    if repository:
        repository = repository.casefold()
        if not REPO.fullmatch(repository) or repository.split("/")[0] != owner.casefold():
            raise ValueError("Use a repository owned by this personal Project's owner.")
    client = ProjectsMCP.from_account()
    project = Board(board.project)
    scope = project if all_boards else board
    url = scope.url(owner)
    if all_boards:
        views = list(project.views(owner, client))
        if board.view is not None:
            board.saved_view(views)
        views = [{"number": v["number"], "name": v.get("name"), "layout": v.get("layout"), "filter": v.get("filter"),
                  "url": Board(board.project, v["number"]).url(owner)} for v in sorted(views, key=lambda v: v["number"])]
        cards = project.card_inventory(owner, client)
        visible = members = group_members(url, cards, resume_hidden=False)
    else:
        visible = board.members(owner, client)
        # A claim can move out of a filtered view. Also look for this session's
        # existing work elsewhere on the same Project before taking another task.
        members = project.members(owner, client) if board.view is not None else visible

    candidates, pending = [], []
    names = {repository} if repository else visible.keys() | members.keys()
    for name in sorted(names):
        if name.split("/")[0] != owner.casefold():
            continue
        repo = Repository(name, token=client.token)
        _, states = dispatched_waves(repo)
        for state in states:
            if board.project not in destinations(state) or (plan_id and state["id"] != plan_id):
                continue
            if state["phase"] != "ready":
                pending.append({"repository": name, "plan": state["id"], "phase": state["phase"]})
                continue
            if state.get("schema_version") != 2:
                continue
            if not all_boards and name not in visible and not any(
                    t["state"] == "doing" and t["owner"] == session for t in state["tasks"].values()):
                continue
            # dispatched_waves already read a coherent revision. Observe live
            # gates here; take reads the latest queue and Project before writing.
            refresh_gates(repo, state)
            candidates.append((repo, state, visible.get(name, BoardItems(url, resume_hidden=not all_boards))))

    if not all_boards:
        result = select_board_work(board, owner, candidates, session, worker, preview, qualified=True)
        return offer_publication(result, candidates, worker, view_only=board.view is not None)

    edges = dependency_index(candidates)
    priority = defaultdict(set)
    for group in edges.values():
        for name, issue in group:
            priority[name].add(issue)
    for repo, _, items in candidates:
        items.priority_issues = priority[repo.name.casefold()]

    def fresh_items(repo):
        nonlocal cards
        cards = project.card_inventory(owner, client)
        name = repo.name.casefold()
        items = group_members(url, cards, resume_hidden=False).get(name, BoardItems(url, resume_hidden=False))
        items.priority_issues = priority[name]
        return items

    result = select_board_work(board, owner, candidates, session, worker, preview, qualified=True, fresh_items=fresh_items)
    result = report_project(result, project=url, views=views, cards=cards, candidates=candidates, edges=edges,
                            read_filtered=lambda q: project.cards(owner, client, q), pending=pending,
                            repository=repository, plan_id=plan_id)
    return offer_publication(result, candidates, worker)


def select_board_work(board, owner, candidates, session, worker, preview, qualified=False, fresh_items=None):
    url = board.url(owner)
    if not candidates:
        return {"action": "no-work", "board": url, "reason": "No matching dispatched work on this Project or saved view."}
    priorities = {"resume": 0, "handoff": 0, "busy": 1, "review": 2, "claim": 3}
    choices, outcomes = [], {}
    for repo, state, visible in candidates:
        key = (repo.name, state["id"])
        outcome = selection(state, session, worker, visible)
        outcomes[key] = outcome
        if outcome["action"] in priorities:
            priority = outcome["action"] in ("claim", "review") and outcome.get("issue") in visible.priority_issues
            choices.append((priorities[outcome["action"]], not priority, key, repo))
    for _, _, key, repo in sorted(choices, key=lambda c: c[:3]):
        choice = outcomes[key]
        if not preview and choice["action"] in ("claim", "resume", "review"):
            choice = take(repo, key[1], session, worker, board_items=lambda: fresh_items(repo) if fresh_items else board.items(repo))
        outcomes[key] = choice
        if choice["action"] in priorities or choice["action"] == "claimed":
            return {**choice, "repository": key[0], "plan": key[1], "board": url}
    if len(outcomes) == 1:
        key, result = next(iter(outcomes.items()))
        return {**result, "repository": key[0], "plan": key[1], "board": url}
    statuses = {v["action"] for v in outcomes.values()}
    action = "wave-complete" if statuses == {"wave-complete"} else "no-fit" if "no-fit" in statuses else "wait"
    return {"action": action, "board": url, "plans": {f"{name}:{plan}" if qualified else plan: result
                                                       for (name, plan), result in outcomes.items()}}
