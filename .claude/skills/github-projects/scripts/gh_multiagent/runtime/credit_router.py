"""Adaptive 5-provider monthly credit router (RFC-06 / WISH-04).

Routes a task of minimum tier T to a (bucket, model) whose model tier is never below T.
Flat-rate buckets are preferred; metered buckets that burn >= 75% before day 20 shift work
away for L1..L4 (L5 is only shifted when a bucket is EXHAUSTED).
"""
import argparse
import datetime
import json
import os
import subprocess
import sys

TIER_ORDER = ("L1", "L2", "L3", "L4", "L5")
SHIFT_BURN = 0.75
SHIFT_BEFORE_DAY = 20
LEDGER_REF = "origin/ai-context:telemetry/credit-ledger.json"
LEDGER_ENV = "GH_MULTIAGENT_CREDIT_LEDGER"
LOCAL_LEDGER = "telemetry/credit-ledger.json"
OK, THROTTLED, EXHAUSTED = "OK", "THROTTLED_CONSERVATION", "EXHAUSTED"

# kind: flat|metered; capacity in credits (flat) or USD (metered); models: id -> max tier.
BUCKETS = {
    "copilot_pro_plus": {"kind": "flat", "capacity": 7000, "models": {
        "claude-sonnet-5-5": "L4", "gpt-6.1-sol": "L4", "gemini-4-argon": "L3", "claude-haiku-5-5": "L2"}},
    "anthropic_claude": {"kind": "metered", "capacity": 100, "models": {
        "claude-opus-5-5": "L5", "claude-sonnet-5-5": "L4", "claude-haiku-5-5": "L2"}},
    "openai_codex": {"kind": "metered", "capacity": 100, "models": {
        "gpt-6.2-sol": "L5", "gpt-6.1-sol": "L4"}},
    "google_antigravity": {"kind": "flat", "capacity": 1000, "models": {
        "gemini-4-carbon": "L5", "gemini-4-argon": "L3"}},
    "kimi_pro": {"kind": "flat", "capacity": 1000, "models": {"kimi-k3.1-pro": "L4"}},
}


def _tier_n(tier):
    t = str(tier).upper()
    if t not in TIER_ORDER:
        raise ValueError("unknown tier %r; expected one of %s" % (tier, ", ".join(TIER_ORDER)))
    return TIER_ORDER.index(t) + 1


def _empty(source):
    return {"source": source, "buckets": {}}


def _parse(text, source):
    data = json.loads(text)
    if not isinstance(data, dict):
        raise ValueError("credit ledger must be a JSON object")
    data["source"] = source
    return data


def load_ledger(workspace=".", path=None, env=None):
    """Load the ledger: explicit path, ai-context ref, local file, then env (path or inline JSON)."""
    env = os.environ if env is None else env
    if path:
        with open(path, encoding="utf-8") as fh:
            return _parse(fh.read(), str(path))
    try:
        out = subprocess.run(["git", "show", LEDGER_REF], cwd=workspace, capture_output=True,
                             text=True, timeout=20)
        if out.returncode == 0 and out.stdout.strip():
            return _parse(out.stdout, LEDGER_REF)
    except (OSError, subprocess.SubprocessError, ValueError):
        pass
    local = os.path.join(workspace, LOCAL_LEDGER)
    if os.path.isfile(local):
        with open(local, encoding="utf-8") as fh:
            return _parse(fh.read(), local)
    raw = (env.get(LEDGER_ENV) or "").strip()
    if raw:
        if raw.startswith("{"):
            return _parse(raw, "env:inline")
        if os.path.isfile(raw):
            with open(raw, encoding="utf-8") as fh:
                return _parse(fh.read(), raw)
    return _empty("none")


def _cycle(ledger, day, cycle_days):
    cycle_days = int(cycle_days or ledger.get("cycle_days") or 30)
    if day is None:
        day = ledger.get("day")
    if day is None and ledger.get("cycle_start"):
        start = datetime.date.fromisoformat(str(ledger["cycle_start"])[:10])
        day = (datetime.date.today() - start).days + 1
    day = max(1, min(int(day if day is not None else 1), cycle_days))
    return day, cycle_days


def bucket_status(ledger, *, day=None, cycle_days=None):
    day, cycle_days = _cycle(ledger, day, cycle_days)
    overrides = ledger.get("buckets") or {}
    out = {}
    for bid, spec in BUCKETS.items():
        o = overrides.get(bid) or {}
        capacity = float(o.get("capacity") or spec["capacity"])
        consumed = float(o.get("consumed") or 0)
        burn = consumed / capacity if capacity > 0 else 1.0
        pace = burn / (day / cycle_days)
        state = EXHAUSTED if burn >= 1.0 else THROTTLED if burn >= SHIFT_BURN and day < SHIFT_BEFORE_DAY else OK
        out[bid] = {"burn": round(burn, 4), "pace": round(pace, 4), "state": state,
                    "kind": spec["kind"], "capacity": capacity, "consumed": consumed}
    return out


def _models(bid, ledger):
    models = dict(BUCKETS[bid]["models"])
    models.update(((ledger.get("buckets") or {}).get(bid) or {}).get("models") or {})
    return models


def _candidates(need, ledger, status):
    """Qualifying (bucket, model, tier) with the cheapest capable model per bucket, best-first."""
    found = []
    for bid, st in status.items():
        quals = [(_tier_n(t), m) for m, t in _models(bid, ledger).items() if _tier_n(t) >= need]
        if quals:
            tier, model = min(quals)
            found.append((st["kind"] != "flat", st["pace"], st["burn"], bid, model, TIER_ORDER[tier - 1]))
    return sorted(found)


def route_task(min_tier, *, ledger, day=None, cycle_days=None, preferred_bucket=None):
    need = _tier_n(min_tier)
    status = bucket_status(ledger, day=day, cycle_days=cycle_days)
    cands = _candidates(need, ledger, status)
    result = {"bucket": None, "model": None, "model_tier": None, "min_tier": str(min_tier).upper(),
              "shifted_from": None, "state": None, "reasons": [], "blocked": False}
    if preferred_bucket:
        cands.sort(key=lambda c: c[3] != preferred_bucket)  # stable: preferred first
    usable = [c for c in cands if status[c[3]]["state"] == OK]
    if need == 5:  # L5 never shifts for throttling, only for exhaustion
        usable = [c for c in cands if status[c[3]]["state"] != EXHAUSTED]
    if not usable:
        result["blocked"] = True
        result["reasons"].append("no bucket has qualifying capacity for %s" % result["min_tier"])
        return result
    pick = usable[0]
    bid = pick[3]
    result.update(bucket=bid, model=pick[4], model_tier=pick[5], state=status[bid]["state"])
    skipped = [c for c in cands if c not in usable and c[0] <= pick[0]]  # as-or-more preferred kind
    if skipped:
        result["shifted_from"] = skipped[0][3]
        result["reasons"].append("shifted from %s (%s)" % (skipped[0][3], status[skipped[0][3]]["state"]))
    if status[bid]["state"] == THROTTLED:
        result["reasons"].append("L5 kept on throttled bucket: no other qualifying capacity" if need == 5
                                 else "throttled bucket used")
    result["reasons"].append("%s-rate, burn %.2f" % (status[bid]["kind"], status[bid]["burn"]))
    return result


def route_plan(tasks, *, ledger, day=None, cycle_days=None):
    out = []
    for t in tasks:
        r = route_task(t.get("tier") or "L2", ledger=ledger, day=day, cycle_days=cycle_days)
        r["key"] = t.get("key")
        out.append(r)
    return out


def main(argv=None):
    p = argparse.ArgumentParser(description="Adaptive monthly credit router")
    p.add_argument("--tier")
    p.add_argument("--plan")
    p.add_argument("--ledger")
    p.add_argument("--day", type=int)
    p.add_argument("--cycle-days", type=int)
    p.add_argument("--status", action="store_true")
    p.add_argument("--workspace", default=".")
    a = p.parse_args(argv)
    try:
        ledger = load_ledger(a.workspace, a.ledger)
        kw = {"ledger": ledger, "day": a.day, "cycle_days": a.cycle_days}
        if a.status:
            out = {"source": ledger.get("source"), "buckets": bucket_status(ledger, day=a.day, cycle_days=a.cycle_days)}
        elif a.plan:
            with open(a.plan, encoding="utf-8") as fh:
                plan = json.load(fh)
            tasks = plan.get("tasks", plan) if isinstance(plan, dict) else plan
            out = {"source": ledger.get("source"), "routes": route_plan(tasks, **kw)}
        elif a.tier:
            out = route_task(a.tier, **kw)
        else:
            p.error("one of --tier, --plan or --status is required")
    except (OSError, ValueError) as exc:
        print(json.dumps({"error": str(exc)}), file=sys.stderr)
        return 2
    print(json.dumps(out, indent=2, sort_keys=True))
    return 1 if out.get("blocked") else 0


if __name__ == "__main__":
    sys.exit(main())
