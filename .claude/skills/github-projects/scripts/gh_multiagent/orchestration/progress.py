"""Count accepted issues once across goal-inventory snapshots."""
from collections import defaultdict
from dataclasses import dataclass, field

from ..core.dependencies import IssueRef
from ..integrations.source import REPO, SHA


@dataclass
class _Wave:
    projects: set = field(default_factory=set)
    goals: set = field(default_factory=set)
    issues: set = field(default_factory=set)
    task_keys: set = field(default_factory=set)
    issued_keys: set = field(default_factory=set)

    @property
    def unissued(self):
        return len(self.task_keys - self.issued_keys)


def progress_report(inventories):
    """Summarize an iterable of planning.goal_inventory results without I/O.

    Issue identity is case-insensitive OWNER/REPO plus the issue number.
    Acceptance is cumulative across snapshots. Only an accepted queue row
    contributes reviewed PR evidence. Unissued tasks are counted separately
    by repository, wave and task key.
    """
    waves = {}
    accepted = set()
    reviews = defaultdict(set)
    for inventory in inventories:
        repository = inventory["repository"]
        if not REPO.fullmatch(repository) or repository.split("/")[1] in (".", ".."):
            raise ValueError("Progress inventories need an OWNER/REPO repository.")
        repository = repository.casefold()
        for snapshot in inventory["waves"]:
            wave = waves.setdefault((repository, snapshot["id"]), _Wave())
            wave.projects.update(snapshot.get("projects", ()))
            if goal := (snapshot.get("goal") or {}).get("id"):
                wave.goals.add(goal)
            for task in snapshot["tasks"]:
                key, number = task["key"], task.get("issue")
                wave.task_keys.add(key)
                if number is None:
                    continue
                if type(number) is not int or number < 1:
                    raise ValueError("Progress issue numbers must be positive integers.")
                ref = IssueRef(repository, number)
                wave.issues.add(ref)
                wave.issued_keys.add(key)
                if task.get("queue_state") == "accepted":
                    accepted.add(ref)
                    pr, head = task.get("pr"), task.get("reviewed_head")
                    if type(pr) is int and pr > 0 and isinstance(head, str) and SHA.fullmatch(head):
                        reviews[ref].add((pr, head))

    def totals(issue_refs, unissued):
        done = len(issue_refs & accepted)
        return {"issues": len(issue_refs), "accepted": done,
                "pending": len(issue_refs) - done, "unissued": unissued}

    issue_refs = set().union(*(wave.issues for wave in waves.values()))
    by_goal = defaultdict(list)
    wave_rows = []
    for (repository, wave_id), wave in sorted(waves.items()):
        wave_rows.append({"repository": repository, "wave": wave_id,
                          "goals": sorted(wave.goals), "projects": sorted(wave.projects),
                          **totals(wave.issues, wave.unissued)})
        for goal in wave.goals:
            by_goal[goal].append(wave)
    return {
        "totals": totals(issue_refs, sum(wave.unissued for wave in waves.values())),
        "goals": [{"goal": goal, **totals(set().union(*(wave.issues for wave in group)),
                                         sum(wave.unissued for wave in group))}
                  for goal, group in sorted(by_goal.items())],
        "waves": wave_rows,
        "issues": [{**ref.link(), "accepted": ref in accepted,
                    "reviews": [{"pr": pr, "head": head} for pr, head in sorted(reviews.get(ref, ()))]}
                   for ref in sorted(issue_refs)],
    }
