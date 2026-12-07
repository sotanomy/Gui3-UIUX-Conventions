"""Five-tier routing policy shared by the planner, board and worker."""
import re

TIERS = {
    "L1": ("Routine", "Triage, documentation, CI logs and mechanical edits.", "Fusion Standard or inline assistance", "9BD6AE"),
    "L2": ("Builder", "Implement a scoped module, UI component or local proof repair.", "Coding agent", "64B5CD"),
    "L3": ("Architect", "Design interfaces, coordinate multi-file changes and review integration.", "Agent mode", "5A83D1"),
    "L4": ("Deep-Verify", "Find invariants, diagnose extraction failures and verify system-wide properties.", "High reasoning", "9A77C9"),
    "L5": ("Formal-Core", "Change formal specifications or prove global refinement with a named human lead.", "Agent with a configured proof tool and human lead", "CA6B69"),
}
EFFORTS = ("low", "medium", "high", "xhigh", "max")
PROVERS = ("aristotle", "deepseek-prover-v2", "kimina-prover")
# Highest tier offered by the variant at its default effort without a proof tool.
BASE = {
    "gpt-6-luna": 1, "claude-haiku-5-5": 1, "gemini-4-hydrogen": 1, "kimi-k2.7-code": 1,
    "gemini-3.8-flash": 1, "gpt-6.1-sol": 2, "claude-sonnet-5-5": 2, "gemini-4-argon": 2,
    "kimi-k3": 2, "kimi-k3-256k": 2, "gpt-6.2-sol": 3, "claude-opus-5-5": 3,
    "gemini-4-carbon": 3, "kimi-k3.1-pro": 3, "kimi-k3.1-pro-highspeed": 3,
    "gpt-6.2-astra": 4, "claude-fable-5-2": 4, "gemini-4-neon": 4,
}
HIGH = {"gemini-4-carbon": "high", "kimi-k3.1-pro": "max", "kimi-k3.1-pro-highspeed": "max"}
FORMAL = {"gpt-6.2-astra": None, "gemini-4-carbon": "high", "claude-fable-5-2": "xhigh"}
LOGIN = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9-]{0,38}\Z")


def route(model, tier):
    """Return the least demanding eligible configuration or None for an unsuitable model."""
    level = int(tier[1])
    base = BASE.get(model, 0)
    if level <= base:
        return {}
    if level == 4 and model in HIGH:
        return {"effort": HIGH[model]}
    if level == 5 and base >= 3:
        result = {"requires": ["lean4"], "human_merge": True}
        if model not in FORMAL:
            result["one_of"] = list(PROVERS)
        elif FORMAL[model]:
            result["effort"] = FORMAL[model]
        return result
    return None


def qualified_models(candidates, tier):
    if not tier:
        return list(candidates)
    # Stable ties preserve the operator's preference. Prefer a native formal route.
    suitable = [m for m in candidates if route(m, tier) is not None]
    return sorted(suitable, key=lambda m: (bool(route(m, tier).get("one_of")), abs(BASE[m] - int(tier[1]))))


def tier_catalog():
    return {tier: {"name": name, "work": work, "copilot": mode,
                   "routes": {m: route(m, tier) for m in qualified_models(BASE, tier)}}
            for tier, (name, work, mode, _) in TIERS.items()}


def tier_reasons(tier, worker):
    if not tier:
        return []
    config = route(worker.get("model"), tier)
    if config is None:
        return [f"The reported model has no verified {tier} route."]
    reasons = []
    effort = config.get("effort")
    if effort and EFFORTS.index(worker.get("effort") or "low") < EFFORTS.index(effort):
        reasons.append(f"{tier} requires --effort {effort} or greater for this model.")
    capabilities = set(worker.get("can", []))
    if "lean4" in config.get("requires", []) and "lean4" not in capabilities:
        reasons.append("Formal work requires a verified lean4 capability.")
    if "one_of" in config and capabilities.isdisjoint(config["one_of"]):
        reasons.append("Verify one proof tool for this route: " + ", ".join(PROVERS) + ".")
    return reasons


def validate_tier(task):
    tier = task.get("tier")
    if "tier" in task and (not isinstance(tier, str) or tier not in TIERS):
        raise ValueError(f"Task {task['key']} needs a tier from L1 through L5.")
    lead = task.get("human_lead")
    if "human_lead" in task and (not isinstance(lead, str) or not LOGIN.fullmatch(lead)):
        raise ValueError("Use a GitHub user login for human_lead.")
    if any(p.endswith(".spec.lean") for p in task.get("paths", [])) and tier != "L5":
        raise ValueError("Plan a formal specification path as L5 with a human_lead.")
    if tier == "L5":
        if task.get("execution") == "manual" or not lead or "lean4" not in (task.get("requires") or []):
            raise ValueError("L5 needs a reviewed work PR, a named human_lead and the lean4 capability.")
    models = task.get("recommended_models")
    if tier and isinstance(models, list) and any(not isinstance(m, str) or route(m, tier) is None for m in models):
        raise ValueError(f"Task {task['key']} recommends a model without an eligible {tier} route.")
