"""Orphan triage: suggest where each open issue outside the plan hierarchy belongs.

An orphan is an open issue with no parent issue and no plan marker. Its features are its
non-workflow labels and the files and directories it mentions. Each orphan gets one suggestion:

- attach: it mentions a path owned by a task of an active plan, or carries that plan's goal label;
- cluster: it joins at least two other orphans through Jaccard similarity of at least 0.30,
  connected with union-find, so the group can become one new plan or epic;
- standalone: neither applies, so it is planned as a task of its own.

The result is deterministic: issues, plans and tasks are visited in a fixed order and ties are
broken by number and key. Every suggestion carries the evidence and a sentence explaining it.
"""
import fnmatch
import re

from ..core.contract import CONTRACT, WORKFLOW_LABEL_RE as WORKFLOW, is_workflow_label, parse_agent_group_lease
from ..core.ponytail import _SHORTCUT_MARKER_RE

THRESHOLD, CLUSTER_SIZE = 0.30, 3
PLAN_MARKER = re.compile(r"^<!-- github-multiagent(?:-plan)? [a-z0-9][a-z0-9/-]* -->$", re.M)
FILE_TYPES = ("cfg|css|go|html|ini|java|js|json|jsx|kt|lock|md|mjs|py|rb|rs|sh|sql|svg|swift|toml|ts|tsx|txt|xml|yaml|yml")
BARE_FILE = re.compile(rf"[\w.-]+\.(?:{FILE_TYPES})", re.I)
EXTENSION = re.compile(r"\.[A-Za-z0-9]{1,8}$")
CANDIDATE = re.compile(r"[\w./*-]+")
NOISE = re.compile(r"<!--.*?-->|https?://\S+|\b[\w.-]+@[\w.-]+", re.S)
_BODY_GROUP_RE = re.compile(r"(?:<!--\s*agent-group-lease\s+([^\s>]+)\s*-->|Agent_Group:\s*([^\s]+))")
_LABEL_SCHEME = {
    "intent-active": "preflight-sweep",
    "type-architecture": "architecture",
    "type-benchmark": "performance-tuning",
    "type-board-dev": "board-development",
    "type-debt": "ponytail-simplify",
    "type-defect": "bug-triage",
    "type-discovery": "product-discovery",
    "type-migration": "incremental-migration",
    "type-prr": "prr-plan",
    "type-readiness": "release-readiness",
    "type-simplify": "ponytail-simplify",
    "type-sprint": "sprint-planning",
    "type-stub": "contract-first",
    "type-sweep": "preflight-sweep",
    "type-verification": "test-driven",
}


def is_orphan(issue, children=frozenset()):
    return ("pull_request" not in issue and issue["state"] == "open" and not issue.get("parent_issue_url")
            and issue["number"] not in children and not PLAN_MARKER.search(issue.get("body") or ""))


def references(text):
    """Return the sorted file and directory references in text, without URLs or comments."""
    found = set()
    for token in CANDIDATE.findall(NOISE.sub(" ", text or "")):
        token = token.rstrip(".,:;*-").lstrip("-")
        while token.startswith("./"):
            token = token[2:]
        token = token.lstrip("/")
        segments = token.rstrip("/").split("/")
        if not all(segments) or any(s in (".", "..") for s in segments):
            continue
        if token.endswith("/") or (len(segments) > 1 and EXTENSION.search(segments[-1])) or BARE_FILE.fullmatch(token):
            found.add(token)
    return sorted(found)


def path_features(path):
    """Name a path by its file and parent directory, so short and full references compare equal."""
    segments = path.rstrip("/").lower().split("/")
    if path.endswith("/"):
        return {"dir:" + segments[-1]}
    features = set() if "*" in segments[-1] else {"file:" + segments[-1]}
    if len(segments) > 1 and "*" not in segments[-2]:
        features.add("dir:" + segments[-2])
    return features


def features(issue):
    labels = {"label:" + label["name"].lower() for label in issue.get("labels", []) if not is_workflow_label(label["name"])}
    paths = set().union(*(path_features(p) for p in references(issue["title"] + "\n" + (issue.get("body") or ""))))
    return labels | paths


def jaccard(a, b):
    return len(a & b) / len(a | b) if a and b else 0.0


def owns(path, reference):
    """Whether an owned path, possibly a glob, covers a reference to a file or directory."""
    if reference.endswith("/"):
        return path.startswith(reference) or "/" + reference in path
    return path == reference or fnmatch.fnmatch(path, "*/" + reference) or fnmatch.fnmatch(reference, path)


def active_waves(waves):
    return [w for w in sorted(waves, key=lambda w: w["id"])
            if w.get("dispatch") in ("setup", "ready") and any(t.get("queue_state") != "accepted" for t in w["tasks"])]


def attach_target(issue, waves):
    refs = references(issue["title"] + "\n" + (issue.get("body") or ""))
    labels = {label["name"] for label in issue.get("labels", [])}
    best = None
    for wave in waves:
        for task in sorted(wave["tasks"], key=lambda t: t["key"]):
            matches = [{"reference": r, "path": p} for r in refs for p in task.get("paths", []) if owns(p, r)]
            if matches and (best is None or len(matches) > len(best[2])):
                best = (wave, task, matches)
    if best:
        wave, task, matches = best
        shown = ", ".join(f"`{m['reference']}`" for m in matches)
        issue_ref = f" (#{task['issue']})" if task.get("issue") else ""
        wave_schemes = list(wave.get("planning_schemes") or [])
        return {"suggestion": "attach", "plan": wave["id"], "milestone": wave.get("milestone"), "task": task["key"],
                "task_issue": task.get("issue"), "matches": matches,
                **({"wave_schemes": wave_schemes} if wave_schemes else {}),
                "reason": f"Mentions {shown}, owned by task `{task['key']}`{issue_ref} of active plan `{wave['id']}`. "
                          "Attach it to that plan's parent issue or fold it into the task."}
    for wave in waves:
        goal = (wave.get("goal") or {}).get("id")
        if goal and "goal-" + goal in labels:
            wave_schemes = list(wave.get("planning_schemes") or [])
            return {"suggestion": "attach", "plan": wave["id"], "milestone": wave.get("milestone"), "task": None,
                    "task_issue": None, "matches": [],
                    **({"wave_schemes": wave_schemes} if wave_schemes else {}),
                    "reason": f"Carries the `goal-{goal}` label of active plan `{wave['id']}` but no plan marker. "
                              "Attach it to that plan's parent issue."}
    return None


def issue_signals(issue):
    """Extract deterministic Ponytail debt, multi-group lease/label, and scheme metadata for an issue."""
    labels_lower = sorted({
        label["name"].strip().lower()
        for label in issue.get("labels", [])
        if isinstance(label, dict) and isinstance(label.get("name"), str) and label["name"].strip()
    })
    body = issue.get("body") or ""
    text = (issue.get("title") or "") + "\n" + body
    groups = {lbl.removeprefix("group-") for lbl in labels_lower if lbl.startswith("group-") and len(lbl) > 6}
    for m in _BODY_GROUP_RE.finditer(body):
        raw_stamp = m.group(1) or m.group(2) or ""
        grp, _ = parse_agent_group_lease(raw_stamp)
        if grp:
            groups.add(grp)
    has_shortcut = any(_SHORTCUT_MARKER_RE.search(line) for line in text.splitlines())
    ponytail_debt = bool(
        has_shortcut
        or "type-debt" in labels_lower
        or "type-simplify" in labels_lower
        or any(lbl.startswith("ponytail-") for lbl in labels_lower)
    )
    explicit_scheme = next((_LABEL_SCHEME[lbl] for lbl in labels_lower if lbl in _LABEL_SCHEME), None)
    if explicit_scheme is None and ponytail_debt:
        explicit_scheme = "ponytail-simplify"
    return {
        "groups": sorted(groups),
        "ponytail_debt": ponytail_debt,
        "explicit_scheme": explicit_scheme,
    }


def _board_for_scheme(scheme):
    phases = (CONTRACT.get("scheme_workflows") or {}).get(scheme) or ()
    return phases[0]["board"] if phases else "01-intake-triage"


def clusters(numbers, feats):
    """Union-find over pairs at or above the threshold. Each root is the smallest member."""
    root = {n: n for n in numbers}

    def find(n):
        while root[n] != n:
            root[n] = root[root[n]]
            n = root[n]
        return n
    similar = {n: [] for n in numbers}
    for i, a in enumerate(numbers):
        for b in numbers[i + 1:]:
            score = jaccard(feats[a], feats[b])
            if score >= THRESHOLD:
                similar[a].append({"issue": b, "jaccard": round(score, 2)})
                similar[b].append({"issue": a, "jaccard": round(score, 2)})
                ra, rb = find(a), find(b)
                root[max(ra, rb)] = min(ra, rb)
    groups = {}
    for n in numbers:
        groups.setdefault(find(n), []).append(n)
    return {n: groups[find(n)] for n in numbers}, similar


def shared_features(members, feats):
    counts = {}
    for n in members:
        for feature in feats[n]:
            counts[feature] = counts.get(feature, 0) + 1
    return [f for f, c in sorted(counts.items(), key=lambda item: (-item[1], item[0])) if c > 1]


def orphan_triage(issues, waves, children=frozenset()):
    """Return one explained suggestion per orphan issue, ordered by issue number."""
    orphans = sorted((i for i in issues if is_orphan(i, children)), key=lambda i: i["number"])
    active = active_waves(waves)
    feats = {i["number"]: features(i) for i in orphans}
    signals = {i["number"]: issue_signals(i) for i in orphans}
    result, rest = {}, []
    for issue in orphans:
        num = issue["number"]
        sig = signals[num]
        target = attach_target(issue, active)
        if target:
            wave_schemes = target.get("wave_schemes") or []
            scheme = sig["explicit_scheme"] or next(
                (s for s in wave_schemes if s in (CONTRACT.get("scheme_workflows") or {})),
                "bottom-up",
            )
            result[num] = {
                **target,
                "recommended_scheme": scheme,
                "recommended_board": _board_for_scheme(scheme),
                "ponytail_debt": sig["ponytail_debt"],
                "groups": sig["groups"],
            }
        else:
            rest.append(num)
    group, similar = clusters(rest, feats)
    for n in rest:
        members = group[n]
        sig = signals[n]
        if len(members) >= CLUSTER_SIZE:
            shared = shared_features(members, feats)
            cluster_groups = {g for m in members for g in signals[m]["groups"]}
            if sig["explicit_scheme"]:
                scheme = sig["explicit_scheme"]
            elif all(signals[m]["ponytail_debt"] for m in members):
                scheme = "ponytail-simplify"
            elif len(cluster_groups) > 1 or len({f for f in shared if f.startswith("dir:")}) > 1:
                scheme = "multi-group-swarm"
            else:
                scheme = "bottom-up"
            result[n] = {"suggestion": "cluster", "cluster": members, "shared": shared, "similar": similar[n],
                         "recommended_scheme": scheme, "recommended_board": _board_for_scheme(scheme),
                         "ponytail_debt": sig["ponytail_debt"], "groups": sig["groups"],
                         "reason": f"Connects {len(members)} orphan issues ({', '.join(f'#{m}' for m in members)}) "
                                   f"at Jaccard ≥ {THRESHOLD:.2f} through {', '.join(shared[:5]) or 'their features'}. "
                                   "Plan them together as one new parent issue or goal."}
        elif not feats[n]:
            scheme = sig["explicit_scheme"] or "bottom-up"
            result[n] = {"suggestion": "standalone", "similar": [],
                         "recommended_scheme": scheme, "recommended_board": _board_for_scheme(scheme),
                         "ponytail_debt": sig["ponytail_debt"], "groups": sig["groups"],
                         "reason": "Has no non-workflow label or path reference to compare. Plan it as its own task."}
        elif len(members) > 1:
            others = ", ".join(f"#{m}" for m in members if m != n)
            scheme = sig["explicit_scheme"] or "bottom-up"
            result[n] = {"suggestion": "standalone", "similar": similar[n],
                         "recommended_scheme": scheme, "recommended_board": _board_for_scheme(scheme),
                         "ponytail_debt": sig["ponytail_debt"], "groups": sig["groups"],
                         "reason": f"Is similar only to {others}. A cluster needs {CLUSTER_SIZE} issues. "
                                   "Plan it as its own task, or with that issue."}
        else:
            scheme = sig["explicit_scheme"] or "bottom-up"
            result[n] = {"suggestion": "standalone", "similar": [],
                         "recommended_scheme": scheme, "recommended_board": _board_for_scheme(scheme),
                         "ponytail_debt": sig["ponytail_debt"], "groups": sig["groups"],
                         "reason": "No active plan owns its paths and no other orphan reaches the similarity threshold. "
                                   "Plan it as its own task."}
    return [{"number": i["number"], "title": i["title"], "url": i.get("html_url"), "features": sorted(feats[i["number"]]),
             **result[i["number"]]} for i in orphans]
