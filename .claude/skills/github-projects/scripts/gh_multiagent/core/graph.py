"""Typed planning-graph analysis of a validated manifest.

The planner reads this before publishing: the necessity rung says whether a plan is
needed at all, waves and the critical path order the work, transitive reduction keeps
the native blocked-by links minimal, and write-cone colouring splits each wave into
batches whose owned paths do not overlap. Every function is pure and works offline.
"""
from pathlib import PurePosixPath

WEIGHTS = {"S": 1, "M": 2, "L": 3, "XL": 5}


def shared_paths(left, right):
    """Paths owned by both tasks, where a directory also owns everything below it."""
    shared = set()
    for a in map(PurePosixPath, left.get("paths", [])):
        for b in map(PurePosixPath, right.get("paths", [])):
            if a == b or a in b.parents:
                shared.add(str(a))
            elif b in a.parents:
                shared.add(str(b))
    return sorted(shared)


def necessity(plan):
    tasks = plan["tasks"]
    if len(tasks) > 1:
        edges = sum(len(t.get("depends_on", [])) for t in tasks)
        return {"rung": 2, "reason": f"{len(tasks)} tasks with {edges} local dependencies form a planning graph."}
    task = tasks[0]
    paths = task.get("paths", [])
    if (task.get("execution") != "manual" and not task.get("depends_on_issues")
            and 0 < len(paths) <= 2 and all(PurePosixPath(p).suffix for p in paths)):
        return {"rung": 0, "reason": "One agent task owns at most two files. Ship it as one direct PR without a plan or board cards."}
    return {"rung": 1, "reason": "One task issue covers the goal."}


def _order(tasks):
    """Keys in a topological order that keeps the manifest order among ready tasks."""
    done, order = set(), []
    while len(order) < len(tasks):
        for key, task in tasks.items():
            if key not in done and set(task.get("depends_on", [])) <= done:
                done.add(key)
                order.append(key)
                break
    return order


def critical_path(tasks, order):
    weight = {k: WEIGHTS.get(t.get("complexity"), 1) for k, t in tasks.items()}
    successors = {k: [] for k in tasks}
    for key in order:
        for dep in tasks[key].get("depends_on", []):
            successors[dep].append(key)
    start, finish = {}, {}
    for key in order:
        start[key] = max((finish[d] for d in tasks[key].get("depends_on", [])), default=0)
        finish[key] = start[key] + weight[key]
    length = max(finish.values())
    latest = {}
    for key in reversed(order):
        latest[key] = min((latest[s] for s in successors[key]), default=length) - weight[key]
    slack = {k: latest[k] - start[k] for k in order}
    path, key = [], next(k for k in order if slack[k] == 0 and start[k] == 0)
    while key:
        path.append(key)
        key = next((s for s in order if s in successors[key] and slack[s] == 0 and start[s] == finish[key]), None)
    return {"tasks": path, "length": length, "unit": "S=1 M=2 L=3 XL=5"}, slack


def redundant_dependencies(tasks, order):
    """Edges implied by a longer chain. GitHub's Blocked by list stays readable without them."""
    ancestors = {}
    for key in order:
        ancestors[key] = set()
        for dep in tasks[key].get("depends_on", []):
            ancestors[key] |= {dep} | ancestors[dep]
    found = []
    for key in order:
        deps = tasks[key].get("depends_on", [])
        for dep in deps:
            via = next((other for other in deps if other != dep and dep in ancestors[other]), None)
            if via:
                found.append({"task": key, "depends_on": dep, "via": via})
    return found


def write_batches(tasks, members):
    """Welsh-Powell colouring of the path-overlap graph. Each colour is a batch that can run in parallel."""
    conflicts, neighbours = [], {k: set() for k in members}
    for i, left in enumerate(members):
        for right in members[i + 1:]:
            paths = shared_paths(tasks[left], tasks[right])
            if paths:
                conflicts.append({"tasks": [left, right], "paths": paths})
                neighbours[left].add(right)
                neighbours[right].add(left)
    colour = {}
    for key in sorted(members, key=lambda k: (-len(neighbours[k]), members.index(k))):
        used = {colour[n] for n in neighbours[key] if n in colour}
        colour[key] = next(c for c in range(len(members)) if c not in used)
    batches = [[k for k in members if colour[k] == c] for c in range(max(colour.values()) + 1)]
    return batches, conflicts


def analyze(plan):
    tasks = {t["key"]: t for t in plan["tasks"]}
    order = _order(tasks)
    wave = {}
    for key in order:
        wave[key] = max((wave[d] + 1 for d in tasks[key].get("depends_on", [])), default=0)
    waves = []
    for index in range(max(wave.values()) + 1):
        members = [k for k in tasks if wave[k] == index]
        batches, conflicts = write_batches(tasks, members)
        waves.append({"wave": index, "tasks": members, "batches": batches, "conflicts": conflicts})
    path, slack = critical_path(tasks, order)
    return {
        "necessity": necessity(plan),
        "waves": waves,
        "critical_path": path,
        "slack": slack,
        "redundant_dependencies": redundant_dependencies(tasks, order),
        "gates": {"manual": [k for k, t in tasks.items() if t.get("execution") == "manual"],
                  "external": {k: t["depends_on_issues"] for k, t in tasks.items() if t.get("depends_on_issues")}},
    }
