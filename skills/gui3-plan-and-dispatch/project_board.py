"""Project the authoritative queue row onto its existing GitHub Issue and Project item."""

import hashlib
import json
import os
import subprocess
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import HTTPRedirectHandler, Request, build_opener


STATUS = {"Blocked": "Todo", "Ready": "Todo", "Doing": "In Progress", "Review": "In Progress", "Accepted": "Done"}
MCP_URL = "https://api.githubcopilot.com/mcp/"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class MCPProject:
    """GitHub's hosted Projects MCP accepts a personal token for user-owned Projects."""

    def __init__(self, project, token):
        self.project = {"owner": project["owner"], "owner_type": "user", "project_number": project["number"]}
        self.token = token
        self.http = build_opener(NoRedirect())
        self.session = None
        self.sequence = 0
        self.version = "2025-03-26"
        self.item_ids = {}
        hello = self.rpc("initialize", {"protocolVersion": self.version, "capabilities": {},
                                        "clientInfo": {"name": "gui3-research-pool", "version": "1"}})
        self.version = hello["protocolVersion"]
        self.rpc("notifications/initialized", {})

    def rpc(self, method, params):
        message = {"jsonrpc": "2.0", "method": method, "params": params}
        if method != "notifications/initialized":
            self.sequence += 1
            message["id"] = self.sequence
        headers = {"Authorization": "Bearer " + self.token, "Content-Type": "application/json",
                   "Accept": "application/json, text/event-stream", "MCP-Protocol-Version": self.version,
                   "X-MCP-Toolsets": "projects", "User-Agent": "gui3-research-pool"}
        if self.session:
            headers["Mcp-Session-Id"] = self.session
        request = Request(MCP_URL, data=json.dumps(message).encode(), headers=headers, method="POST")
        try:
            with self.http.open(request, timeout=45) as response:
                self.session = response.headers.get("Mcp-Session-Id", self.session)
                body = response.read().decode()
        except HTTPError as error:
            raise RuntimeError(f"GitHub Projects MCP returned HTTP {error.code}. Check Project access and retry.") from None
        except OSError:
            raise RuntimeError("Could not reach GitHub Projects MCP. Retry the Project sync.") from None
        if "id" not in message:
            return None
        if body.lstrip().startswith("{"):
            replies = [json.loads(body)]
        else:
            replies = []
            for event in body.replace("\r\n", "\n").split("\n\n"):
                data = "\n".join(line[5:].lstrip() for line in event.splitlines() if line.startswith("data:"))
                if data:
                    replies.append(json.loads(data))
        for reply in replies:
            if reply.get("id") == message["id"] and "result" in reply:
                return reply["result"]
        raise RuntimeError("GitHub Projects MCP did not complete the request. Check Project access and retry.")

    def tool(self, name, method, **arguments):
        result = self.rpc("tools/call", {"name": name, "arguments": {"method": method, **self.project, **arguments}})
        if result.get("isError"):
            raise RuntimeError(f"GitHub Projects MCP could not {method}. Check Project access and retry.")
        if "structuredContent" in result:
            return result["structuredContent"]
        return json.loads("".join(item["text"] for item in result["content"] if item.get("type") == "text"))

    def find(self, issue):
        node_id = issue["node_id"]
        if node_id in self.item_ids:
            item = self.tool("projects_get", "get_project_item", item_id=self.item_ids[node_id], field_names=["Status"])
            if item.get("content", {}).get("node_id") == node_id:
                return item
        page = {}
        while True:
            result = self.tool("projects_list", "list_project_items", perPage=50, field_names=["Status"], **page)
            for item in result["items"]:
                if item.get("content_type") == "Issue" and item.get("content", {}).get("node_id") == node_id:
                    self.item_ids[node_id] = item["id"]
                    return item
            if not result["pageInfo"]["hasNextPage"]:
                return None
            cursor = result["pageInfo"]["nextCursor"]
            if not cursor or cursor == page.get("after"):
                raise RuntimeError("GitHub Projects MCP did not advance its item cursor. Retry the Project sync.")
            page = {"after": cursor}

    def ensure_status(self, issue, expected):
        item = self.find(issue)
        if item is None:
            raise missing_item(issue)
        current = next((field.get("value") for field in item["fields"] if field["name"] == "Status"), None)
        if (current or {}).get("name") == expected:
            return True
        self.tool("projects_write", "update_project_item", item_id=item["id"],
                  updated_field={"name": "Status", "value": expected})
        return False


def missing_item(issue):
    return ValueError(f"Could not see Issue #{issue['number']} in the configured Project. "
                      "Check its membership and Project access, then retry.")


ITEMS_QUERY = """
query($issue: ID!, $cursor: String) {
  node(id: $issue) { ... on Issue {
    projectItems(first: 50, after: $cursor, includeArchived: false) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id
        project {
          id number owner { ... on User { login } ... on Organization { login } }
          field(name: "Status") { ... on ProjectV2SingleSelectField { id options { id name } } }
        }
        fieldValueByName(name: "Status") { ... on ProjectV2ItemFieldSingleSelectValue { name } }
      }
    }
  } }
}
"""
STATUS_MUTATION = """
mutation($input: UpdateProjectV2ItemFieldValueInput!) {
  updateProjectV2ItemFieldValue(input: $input) { projectV2Item { id } }
}
"""


class CLIProject:
    """Use the contributor's existing gh login with Projects access."""

    def __init__(self, project):
        self.project = project

    def graphql(self, query, variables):
        result = subprocess.run(["gh", "api", "--hostname", "github.com", "graphql", "--input", "-"],
                                input=json.dumps({"query": query, "variables": variables}),
                                capture_output=True, text=True, encoding="utf-8", timeout=45)
        if result.returncode:
            raise RuntimeError("GitHub GraphQL request failed. Check gh authentication and Project access, then retry.")
        response = json.loads(result.stdout)
        if response.get("errors"):
            raise RuntimeError("GitHub GraphQL did not complete the Project request. Check Project access and retry.")
        return response["data"]

    def ensure_status(self, issue, expected):
        cursor = None
        while True:
            data = self.graphql(ITEMS_QUERY, {"issue": issue["node_id"], "cursor": cursor})
            if not data.get("node"):
                raise missing_item(issue)
            rows = data["node"]["projectItems"]
            for item in rows["nodes"]:
                project = item["project"]
                if (project["number"] != self.project["number"]
                        or project["owner"]["login"].casefold() != self.project["owner"].casefold()):
                    continue
                if (item.get("fieldValueByName") or {}).get("name") == expected:
                    return True
                field = project.get("field") or {}
                option = next((value for value in field.get("options", []) if value["name"] == expected), None)
                if not option:
                    raise ValueError(f"The configured Project needs the Status option {expected!r}.")
                self.graphql(STATUS_MUTATION, {"input": {"projectId": project["id"], "itemId": item["id"],
                             "fieldId": field["id"], "value": {"singleSelectOptionId": option["id"]}}})
                return False
            if not rows["pageInfo"]["hasNextPage"]:
                raise missing_item(issue)
            next_cursor = rows["pageInfo"]["endCursor"]
            if not next_cursor or next_cursor == cursor:
                raise RuntimeError("GitHub GraphQL did not advance its item cursor. Retry the Project sync.")
            cursor = next_cursor


def open_project(config):
    token = os.environ.get("GITHUB_CLASSIC_TOKEN")
    return MCPProject(config, token) if token else CLIProject(config)


def receipt(key, row, pool, issue):
    if row.state in ("Ready", "Blocked") and row.generation == 0:
        return None
    repo_url = issue["html_url"].rsplit("/issues/", 1)[0]
    board_path = quote(f"{pool.branch}/{pool.folder}/board.md", safe="/")
    lines = [f"[Research queue]({repo_url}/blob/{board_path}) · {row.state} · generation {row.generation}"]
    if row.slot:
        lines += [f"Worker · slot {row.slot} · session `{row.session}`",
                  f"Peer reviewer · slot {pool.manifest['reviewers'][row.slot]}"]
    accepted_by = getattr(row, "accepted_by", "")
    if row.state == "Accepted" and accepted_by:
        reviewer = "coordinator" if accepted_by == "coordinator" else f"slot {accepted_by}"
        lines.append(f"Accepted by · {reviewer}")
    if row.pr:
        lines.append(f"Work PR · [#{row.pr}]({repo_url}/pull/{row.pr})")
    if row.merge:
        path = quote(pool.cards[key]["directory"] + "/README.md", safe="/")
        lines.append(f"Merged evidence · [`{row.merge}`]({repo_url}/blob/{row.merge}/{path})")
    body = "\n\n".join(lines)
    return f"{marker(key, body)}\n{body}"


def marker(key, body):
    digest = hashlib.sha256(body.encode()).hexdigest()
    return f"<!-- gui3-pool-receipt {key} sha256={digest} -->"


def reconcile_blocked_label(pool, issue, blocked):
    present = any(label["name"].casefold() == "pool-blocked" for label in issue["labels"])
    if present == blocked:
        return True
    route = f"issues/{issue['number']}/labels"
    if blocked:
        pool.api(route, "POST", {"labels": ["pool-blocked"]})
    else:
        try:
            pool.api(f"{route}/pool-blocked", "DELETE")
        except RuntimeError as error:
            if getattr(error, "status", None) != 404:
                raise
    return False


def blocker_ids(pool, route):
    ids = set()
    page = 1
    while True:
        blockers = pool.api(f"{route}?per_page=100&page={page}")
        ids.update(blocker["id"] for blocker in blockers)
        if len(blockers) < 100:
            return ids
        page += 1


def reconcile_blockers(pool, key, issue, rows):
    parents = [parent for parent in pool.manifest.get("dependencies", {}).get(key, ())
               if rows[parent].state != "Accepted"]
    if not parents:
        return True
    route = f"issues/{issue['number']}/dependencies/blocked_by"
    linked = blocker_ids(pool, route)
    unchanged = True
    for parent in parents:
        number = rows[parent].issue
        issue_id = pool.card_issue(parent, number).get("id")
        if type(issue_id) is not int or issue_id < 1:
            raise ValueError(f"Missing GitHub database ID for prerequisite Issue #{number}.")
        if issue_id in linked or pool.read_state(parent)[1].state == "Accepted":
            continue
        try:
            pool.api(route, "POST", {"issue_id": issue_id})
        except RuntimeError as error:
            if getattr(error, "status", None) not in (409, 422):
                raise
            if issue_id in blocker_ids(pool, route) or pool.read_state(parent)[1].state == "Accepted":
                continue
            raise ValueError(f"GitHub did not confirm prerequisite #{number} on Issue #{issue['number']}. "
                             "Check the dependency and retry sync.") from error
        unchanged = False
    return unchanged


def reconcile_receipt(pool, key, number, expected):
    """Retain the oldest intact machine receipt and leave contributor comments untouched."""
    route = f"issues/{number}/comments"
    owned = []
    page = 1
    while True:
        comments = pool.api(f"{route}?per_page=100&page={page}")
        for comment in comments:
            header, _, body = (comment.get("body") or "").partition("\n")
            if header == marker(key, body):
                owned.append(comment)
        if len(comments) < 100:
            break
        page += 1
    owned.sort(key=lambda comment: comment["id"])
    if not owned:
        if expected is None:
            return True
        pool.api(route, "POST", {"body": expected})
        return False
    if expected is not None and len(owned) == 1 and owned[0]["body"] == expected:
        return True
    if expected is not None and owned[0]["body"] != expected:
        pool.api(f"issues/comments/{owned[0]['id']}", "PATCH", {"body": expected})
    for duplicate in owned[1:] if expected is not None else owned:
        try:
            pool.api(f"issues/comments/{duplicate['id']}", "DELETE")
        except RuntimeError as error:
            if getattr(error, "status", None) != 404:
                raise
    return False


def sync_card(pool, key):
    """Reconcile both projections and confirm that this card's authoritative revision remained stable."""
    config = pool.manifest.get("native_project")
    if pool.manifest.get("schema") != 2 or not config:
        return
    project = None
    for _ in range(6):
        _, _, _, pin, rows = pool.snapshot()
        if key not in rows:
            raise ValueError(f"Unknown card {key!r}.")
        row = rows[key]
        issue = pool.card_issue(key, row.issue)
        links_match = reconcile_blockers(pool, key, issue, rows)
        label_matches = reconcile_blocked_label(pool, issue, row.state == "Blocked")
        comment_matches = reconcile_receipt(pool, key, row.issue, receipt(key, row, pool, issue))
        try:
            if project is None:
                project = open_project(config)
            status_matches = project.ensure_status(issue, STATUS[row.state])
        except (KeyError, IndexError, TypeError, json.JSONDecodeError):
            raise RuntimeError("GitHub returned an incomplete Project response. Check access and retry the sync.") from None
        except (OSError, subprocess.TimeoutExpired):
            raise RuntimeError("Could not reach GitHub. Retry the Project sync.") from None
        if links_match and label_matches and comment_matches and status_matches and pool.read_state(key) == (pin, row):
            return
    raise RuntimeError(f"The projections for {key} are still changing. Retry sync for this card.")
