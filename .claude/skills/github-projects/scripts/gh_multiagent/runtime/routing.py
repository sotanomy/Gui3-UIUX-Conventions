"""Pure qualification and work selection for a published goal."""
import re

from ..core.dependencies import issue_ref
from .tiers import EFFORTS, qualified_models, tier_reasons, validate_tier

SIZES = ("S", "M", "L", "XL")
KIMI_PRO = "kimi-k3.1-pro"
MODEL_LIMITS = {
    "gpt-6-luna": "S", "gpt-6.1-sol": "L", "gemini-4-argon": "L",
    "claude-haiku-5-5": "S", "claude-fable-5-2": "XL", "kimi-k2.7-code": "S",
    "gpt-6.2-sol": "L", "gpt-6.2-astra": "XL",
    "gemini-3.8-flash": "S", "gemini-4-hydrogen": "M", "gemini-4-neon": "XL", "gemini-4-carbon": "XL",
    "claude-sonnet-5-5": "L", "claude-opus-5-5": "XL",
    "kimi-k3": "L", "kimi-k3-256k": "L", KIMI_PRO: "L", "kimi-k3.1-pro-highspeed": "L",
}
# Kimi Code uses a shorter model ID than the Moonshot API.
MODEL_ALIASES = {
    "kimi-for-coding-highspeed": "kimi-k2.7-code",
    "kimi-k2.7-code-highspeed": "kimi-k2.7-code",
    "k3": "kimi-k3",
    "k3-256k": "kimi-k3-256k",
    "k3.1-pro-highspeed": "kimi-k3.1-pro-highspeed",
    "kimi-k3-pro": KIMI_PRO,
    "k3-pro": KIMI_PRO,
    "k3.1-pro": KIMI_PRO,
    **{f"kimi-code/{model.removeprefix('kimi-')}": model for model in MODEL_LIMITS if model.startswith("kimi-")},
    **{f"moonshotai/{model}": model for model in MODEL_LIMITS if model.startswith("kimi-")},
}
STAGES = {"design", "research", "build", "integrate", "review", "release", "replan"}
STRATEGIES = {"critical-path", "small-first", "plan-order"}
KEY = re.compile(r"[a-z0-9][a-z0-9-]{0,59}\Z")
SESSION = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}\Z")


def has_text(value):
    return isinstance(value, str) and bool(value.strip())


def text_list(value):
    return isinstance(value, list) and bool(value) and all(has_text(v) for v in value) and len(value) == len(set(value))


def project_numbers(value):
    if not isinstance(value, list) or not value or any(type(n) is not int or n <= 0 for n in value) or len(value) != len(set(value)):
        raise ValueError("Specify distinct positive Project numbers in display order.")
    return value


def validate_metadata(plan):
    version = plan.get("schema_version", 1)
    if type(version) is not int or version not in (1, 2):
        raise ValueError("Unsupported plan schema_version.")
    if version == 1:
        if any(any(k in task for k in ("execution", "manual_owner", "depends_on_issues", "tier", "human_lead")) for task in plan["tasks"]):
            raise ValueError("Manual work, prerequisite issues and tier routing require schema_version 2.")
        return
    goal = plan.get("goal")
    if not isinstance(goal, dict) or not has_text(goal.get("id")) or not KEY.fullmatch(goal["id"]) or not has_text(goal.get("outcome")) or not text_list(goal.get("success")):
        raise ValueError("A goal needs a stable id, an outcome and measurable success criteria.")
    if len("goal-" + goal["id"]) > 50:
        raise ValueError("Goal id exceeds GitHub's 50-character label limit.")
    project_numbers(plan.get("projects"))
    if not isinstance(plan.get("strategy"), str) or plan["strategy"] not in STRATEGIES:
        raise ValueError("Choose critical-path, small-first or plan-order for the strategy.")
    for task in plan["tasks"]:
        if task.get("complexity") not in SIZES or not isinstance(task.get("stage"), str) or task["stage"] not in STAGES or not has_text(task.get("acceptance")):
            raise ValueError(f"Task {task['key']} needs a stage, complexity and acceptance evidence.")
        validate_tier(task)
        issues = task.get("depends_on_issues", [])
        if not isinstance(issues, list) or len({issue_ref(n) for n in issues}) != len(issues):
            raise ValueError(f"Task {task['key']} needs distinct prerequisite issues.")
        if task.get("execution", "agent") not in ("agent", "manual"):
            raise ValueError("Execution must be agent or manual.")
        if task.get("execution") == "manual":
            owner = task.get("manual_owner")
            if owner is not None and (not isinstance(owner, str) or not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9-]{0,38}", owner)):
                raise ValueError("Use a GitHub login for manual_owner.")
            if task.get("requires") or task.get("recommended_models"):
                raise ValueError("Manual tasks use a human owner. Omit worker capabilities and model recommendations.")
            continue
        if "manual_owner" in task:
            raise ValueError("manual_owner applies to manual tasks.")
        requires = task.get("requires")
        if not text_list(requires) or not all(KEY.fullmatch(v) for v in requires):
            raise ValueError(f"Task {task['key']} needs distinct capability names in requires.")
        models = task.get("recommended_models")
        if not text_list(models) or any(m not in MODEL_LIMITS or SIZES.index(MODEL_LIMITS[m]) < SIZES.index(task["complexity"]) for m in models):
            raise ValueError(f"Task {task['key']} must recommend models with enough capacity for its complexity.")


def profile(model=None, can=(), capacity=None, effort=None):
    if effort is not None and effort not in EFFORTS:
        raise ValueError("Unknown reasoning effort.")
    def model_key(name):
        return re.sub(r"[^a-z0-9]", "", name.lower())
    def in_family(name, family):
        prefixes = (family + ".", family + "-")
        if name.startswith(prefixes):
            return True
        # Claude catalog IDs put the variant before the version (sonnet-5-5).
        match = re.fullmatch(r"claude-([a-z]+)-(\d+)-(\d+)", name)
        return bool(match and f"claude-{match[2]}.{match[3]}-{match[1]}".startswith(prefixes))
    label = re.sub(r"\s+", "-", (model or "").strip().lower())
    selected = MODEL_ALIASES.get(label, label)
    if selected not in MODEL_LIMITS:
        # Keep the decimal in K3.1 significant while preserving earlier hosts’ display-name matching.
        variant = model_key(label)
        selected = next((m for m in MODEL_LIMITS if not m.startswith("kimi-") and model_key(m) == variant), None)
    maximum = MODEL_LIMITS.get(selected)
    if capacity is not None and capacity not in SIZES:
        raise ValueError("Capacity must be S, M, L or XL.")
    if not selected and capacity:
        # Some hosts expose the family but withhold the variant. Never route it
        # above the weakest catalogued member or the session's declared limit.
        if re.fullmatch(r"[a-z]+(?:-[a-z]+)*-\d+(?:\.\d+)*", label):
            # Existing size-only manifests accepted family names before tiers were introduced.
            # A tiered claim always requires a concrete variant through tier_reasons.
            prior_variants = {"gpt-6.2-sol", "gpt-6.2-astra", "gemini-3.8-flash", "gemini-4-hydrogen",
                              "gemini-4-neon", "gemini-4-carbon", "claude-sonnet-5-5", "claude-opus-5-5",
                              "kimi-k3", "kimi-k3-256k", KIMI_PRO, "kimi-k3.1-pro-highspeed"}
            limits = [MODEL_LIMITS[name] for name in prior_variants if in_family(name, label)]
            if not limits:
                limits = [limit for name, limit in MODEL_LIMITS.items() if in_family(name, label)]
            if limits:
                selected, maximum = label, min(limits, key=SIZES.index)
    if maximum and capacity:
        maximum = SIZES[min(SIZES.index(maximum), SIZES.index(capacity))]
    return {"model": selected, "reported_model": model, "capacity": maximum, "can": sorted(set(can)),
            **({"effort": effort} if effort else {})}


def difficulties(row, worker, review=False):
    reasons = []
    if not worker or not worker["model"]:
        reasons.append("Active model is unknown. Identify a supported model in the session.")
    elif SIZES.index(worker["capacity"]) < SIZES.index(row["complexity"]):
        reasons.append(f"Session capacity {worker['capacity']} is below task complexity {row['complexity']}.")
    if worker and worker["model"]:
        tier = row.get("review_tier", row.get("tier")) if review else row.get("tier")
        reasons.extend(tier_reasons(tier, worker))
    required = {"github-write", *row["requires"]}
    if review:
        required.add("review")
    missing = sorted(required - set((worker or {}).get("can", ())))
    if missing:
        reasons.append("Missing capabilities: " + ", ".join(missing) + ".")
    return reasons


def downstream_depths(tasks):
    """Longest dependency chain unlocked by each task in this validated DAG."""
    dependents = {k: [] for k in tasks}
    for key, row in tasks.items():
        for dep in row["depends_on"]:
            dependents[dep].append(key)
    depths = {}
    def depth(key):
        if key not in depths:
            depths[key] = max((1 + depth(child) for child in dependents[key]), default=0)
        return depths[key]
    for key in tasks:
        depth(key)
    return depths


def selection(state, session, worker, board_items=None):
    if not SESSION.fullmatch(session):
        raise ValueError("Specify a stable alphanumeric session ID.")
    if state["phase"] != "ready":
        raise ValueError("Dispatch is incomplete.")
    if state.get("schema_version", 1) < 2:
        return {"action": "no-fit", "reason": "This legacy plan has no estimates. Use its published manual worker instructions."}
    tasks = state["tasks"]
    skipped, candidates, reviews = {}, [], []
    model = (worker or {}).get("model")
    depths = downstream_depths(tasks) if state["strategy"] == "critical-path" else {}
    priority_issues = getattr(board_items, "priority_issues", ())
    def assignment(action, key):
        row = tasks[key]
        result = dict(action=action, key=key, **{n: row[n] for n in ("tier", "human_lead") if n in row},
                      **{n: row[n] for n in ("issue", "complexity", "stage", "recommended_models", "paths",
                                              "acceptance", "owner", "pr", "head")})
        if action == "review" and row.get("review_tier") and row["review_tier"] != row.get("tier"):
            result.update(tier=row["review_tier"], issue_tier=row.get("tier"))
            candidates = [m for m, limit in MODEL_LIMITS.items() if SIZES.index(limit) >= SIZES.index(row["complexity"])]
            result["recommended_models"] = qualified_models(candidates, row["review_tier"])
        return result
    for order, (key, row) in enumerate(tasks.items()):
        stage = row["state"]
        if stage == "accepted":
            continue
        if board_items is not None and not board_items.includes(row, session):
            if stage == "doing" and row["owner"] == session:
                return {**assignment("busy", key), "reason": "This session owns an active issue outside the selected view."}
            continue
        if stage == "blocked":
            if row.get("blockers"):
                held = [f"{b['repository']}#{b['issue']} ({b['url']})" for b in row["blockers"]]
            else:
                held = [f"#{tasks[d]['issue']}" for d in row["depends_on"] if tasks[d]["state"] != "accepted"]
                held.extend(f"#{n}" if type(n) is int else n for n in row.get("waiting_issues", []))
            skipped[key] = ["Waiting for " + ", ".join(held) + "."] if held else []
            if row.get("dependency_note"):
                skipped[key].append(row["dependency_note"])
            continue
        if stage == "manual":
            skipped[key] = [f"Human action on #{row['issue']} assigned to {row['manual_owner']}."]
            continue
        if stage == "doing" and row["owner"] != session:
            skipped[key] = ["Owned by " + row["owner"] + "."]
            continue
        if stage == "review" and row.get("review_stale"):
            skipped[key] = ["The PR head changed. Wait for the author to submit the new head."]
            continue
        if stage == "review" and session in row["authors"]:
            skipped[key] = ["An independent session must review your PR."]
            continue
        reasons = difficulties(row, worker, review=stage == "review")
        if stage == "doing":
            if reasons:
                return {**assignment("handoff", key), "reasons": reasons}
            return assignment("resume", key)
        if reasons:
            skipped[key] = reasons
            continue
        priority = -depths[key] if depths else SIZES.index(row["complexity"]) if state["strategy"] == "small-first" else order
        rank = (row["issue"] not in priority_issues, priority, model not in row["recommended_models"], order)
        (reviews if stage == "review" else candidates).append((rank, key))
    if reviews:
        return assignment("review", min(reviews)[1])
    if candidates:
        return assignment("claim", min(candidates)[1])
    if not skipped and board_items is not None and any(r["state"] != "accepted" for r in tasks.values()):
        return {"action": "wait", "reason": "No unfinished task from this plan is visible on the selected board."}
    if not skipped:
        return {"action": "wave-complete", "reason": "All tasks are accepted. Compare the merged evidence with the goal."}
    actionable = any(tasks[k]["state"] == "ready" or (tasks[k]["state"] == "review" and session not in tasks[k]["authors"]) for k in skipped)
    return {"action": "no-fit" if actionable else "wait", "reasons": skipped}
