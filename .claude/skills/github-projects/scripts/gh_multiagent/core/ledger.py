"""Render one wave-ledger entry for a dispatched plan and post it as a Project status update.

The entry is Markdown of at most 4 KB. An agent with a document connector pastes it into the
user-owned ledger document, replacing the plan's previous entry, and the same text can be
posted to each destination Project as a native status update.
"""
import json
from datetime import date

from ..integrations import context_fabric
from . import contract
from .graph import analyze
from ..orchestration.queue import current, destinations

LIMIT = 4096
ORDER = ("doing", "review", "ready", "manual", "blocked", "accepted")
TRUNCATED = "\n\n_Entry truncated at 4 KB. Run `gh-multiagent ledger` for the full plan._\n"


def project_status(state):
    """COMPLETE when every task is accepted. AT_RISK when nothing can move without a person or an
    outside issue: no task is ready, claimed or in review. ON_TRACK otherwise."""
    rows = state["tasks"].values()
    if rows and all(row["state"] == "accepted" for row in rows):
        return "COMPLETE"
    if not any(row["state"] in ("ready", "doing", "review") for row in rows):
        return "AT_RISK"
    return "ON_TRACK"


def current_wave(graph, state):
    """The first wave with a task that is not accepted, or None when the plan is complete."""
    for wave in graph["waves"]:
        if any(state["tasks"].get(key, {}).get("state") != "accepted" for key in wave["tasks"]):
            return wave
    return None


def blocking_edges(manifest, state):
    edges = []
    for task in manifest["tasks"]:
        row = state["tasks"].get(task["key"], {})
        if row.get("state") == "accepted":
            continue
        for dep in task.get("depends_on", []):
            prerequisite = state["tasks"].get(dep, {})
            if prerequisite.get("state") != "accepted":
                edges.append(f"{task['key']} ← {dep} (#{prerequisite.get('issue')}, {prerequisite.get('state')})")
        for ref in task.get("depends_on_issues", []):
            edges.append(f"{task['key']} ← {ref if isinstance(ref, str) else '#' + str(ref)} (external)")
    return edges


def render(repo_name, state, manifest, milestone=None, today=None, paths_per_task=None, wave_only=False):
    graph = analyze(manifest)
    status = project_status(state)
    wave = current_wave(graph, state)
    base = f"https://github.com/{repo_name}"
    header = f"### {state['id']} · {(today or date.today()).isoformat()} · {status}"
    links = []
    if milestone:
        links.append(f"**Milestone** [{milestone['title']}]({milestone['html_url']})")
    if state.get("parent"):
        number = state["parent"]["issue"]
        links.append(f"**Parent** [#{number}]({base}/issues/{number})")
    links.append(f"**Plan** [{state['manifest']}]({base}/blob/{state['revision']}/{state['manifest']})")
    path = graph["critical_path"]
    if wave is None:
        position = f"**Waves** all {len(graph['waves'])} accepted"
    else:
        position = f"**Wave** {wave['wave'] + 1} of {len(graph['waves'])}"
    position += f" · **Critical path** {' → '.join(path['tasks'])} ({path['length']} size units)"
    counts = {s: sum(1 for r in state["tasks"].values() if r["state"] == s) for s in ORDER}
    summary = "**Execution** " + " · ".join(f"{n} {s}" for s, n in counts.items() if n) + f" of {len(state['tasks'])} tasks"
    keys = [t["key"] for t in manifest["tasks"]]
    if wave_only and wave is not None:
        keys = [k for k in keys if k in wave["tasks"] or state["tasks"].get(k, {}).get("state") != "accepted"]
    owned = {t["key"]: t.get("paths", []) for t in manifest["tasks"]}
    lines = ["| Task | Issue | State | PR | Owned paths |", "| --- | --- | --- | --- | --- |"]
    for key in keys:
        row = state["tasks"].get(key, {})
        paths = owned[key]
        shown = paths if paths_per_task is None else paths[:paths_per_task]
        cell = ", ".join(f"`{p}`" for p in shown)
        if len(shown) < len(paths):
            cell += f", {len(paths) - len(shown)} more" if shown else f"{len(paths)} paths"
        current = " (current wave)" if wave is not None and key in wave["tasks"] else ""
        pr = f"#{row['pr']}" if row.get("pr") else ""
        issue = f"#{row['issue']}" if row.get("issue") else ""
        lines.append(f"| {key}{current} | {issue} | {row.get('state', '')} | {pr} | {cell or '—'} |")
    edges = blocking_edges(manifest, state)
    parts = [header, " · ".join(links), position, summary, "\n".join(lines),
             "**Blocking edges** " + ("; ".join(edges) if edges else "none")]
    return "\n\n".join(parts) + "\n"


def ledger_entry(repo_name, state, manifest, milestone=None, today=None):
    """Render the entry, reducing detail until it fits in 4 KB."""
    for options in ({}, {"paths_per_task": 3}, {"paths_per_task": 0}, {"paths_per_task": 0, "wave_only": True}):
        text = render(repo_name, state, manifest, milestone, today, **options)
        if len(text.encode()) <= LIMIT:
            return text
    room = LIMIT - len(TRUNCATED.encode())
    cut = text.encode()[:room].decode(errors="ignore")
    return cut[:cut.rfind("\n") + 1] + TRUNCATED.lstrip("\n")


def ledger(repo, plan_id, post_status=False, today=None, *, status_override=None):
    state, _ = current(repo, plan_id)
    manifest = json.loads(repo.read_file(state["manifest"], state["revision"])[0])
    milestone = next((m for m in repo.pages("/milestones", state="all") if m["number"] == state.get("milestone")), None)
    entry = ledger_entry(repo.name, state, manifest, milestone, today)
    status = status_override if status_override is not None else project_status(state)
    contract.validate_status_update(status, entry)
    posted = []
    if post_status:
        client = repo.personal_projects()
        for number in destinations(state):
            client.write("create_project_status_update", owner=repo.owner, owner_type="user", project_number=number,
                         body=entry, status=status)
            posted.append({"project": number, "status": status})
    return entry, posted


def ledger_card(state, manifest, gdrive_doc_url, sharepoint_page_url, ai_context_ref="origin/ai-context:board-snapshot.json",
                verify_cmd=None, note=""):
    """Thin pointer card (< 2 KB) for one plan's ledger entry; the full ledger lives in Drive/SharePoint."""
    paths = [p for task in manifest["tasks"] for p in task.get("paths", [])]
    return context_fabric.build_card(
        gdrive_doc_url, sharepoint_page_url, ai_context_ref, context_fabric.write_cone_sha256(paths),
        verify_cmd or f"gh-multiagent ledger {state['id']}", title=f"{state['id']} · {project_status(state)}", note=note)
