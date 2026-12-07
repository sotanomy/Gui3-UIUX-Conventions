"""Empirical tier calibration (WISH-05) and 15-line mobile escalation cards (WISH-07)."""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

from .ddmin_escalate import reduce_ci_failure_log
from ..registry_engine.strategy_catalog import TIER_ORDER

RETRY_THRESHOLD = 0.25
MIN_SAMPLES = 4
CALIBRATED_ROUTING_PATH = ".github/calibrated-routing.json"
CARD_LINES = 15
REPRO_MAX_BYTES = 12 * 1024
MAX_ATTEMPTS = 3
FIELD_MAX = 160
FAILURE_CLASSES = ("test_failure", "dco_violation", "lint_gate", "formal_lock")


def _rate(row: dict) -> float:
    return round((row["retried_samples"]) / row["samples"], 4) if row["samples"] else 0.0


def aggregate_outcomes(records) -> dict:
    """Aggregate per (blueprint_id, item_type, strategy) and tier; keys are 'bp|item|strategy|tier'."""
    groups: dict = {}
    for rec in records or []:
        key = tuple(str(rec.get(k, "")) for k in ("blueprint_id", "item_type", "strategy", "tier"))
        g = groups.setdefault(key, {"samples": 0, "merged": 0, "retries": 0, "rejections": 0, "retried_samples": 0})
        retries = max(int(rec.get("retries") or 0), 0)
        outcome = rec.get("outcome")
        g["samples"] += 1
        g["merged"] += outcome == "merged"
        g["rejections"] += outcome == "rejected"
        g["retries"] += retries
        g["retried_samples"] += retries >= 1 or outcome in ("retried", "rejected")
    out = {}
    for key in sorted(groups):
        g = groups[key]
        out["|".join(key)] = {
            "blueprint_id": key[0], "item_type": key[1], "strategy": key[2], "tier": key[3],
            "samples": g["samples"], "merged": g["merged"], "retries": g["retries"],
            "rejections": g["rejections"], "retry_rate": _rate(g),
        }
    return out


def calibrate(records, *, threshold=RETRY_THRESHOLD, min_samples=MIN_SAMPLES, generated_from="") -> dict:
    promotions = []
    for row in aggregate_outcomes(records).values():
        tier = row["tier"]
        if tier in TIER_ORDER[:-1] and row["samples"] >= min_samples and row["retry_rate"] > threshold:
            promotions.append({
                "blueprint_id": row["blueprint_id"], "item_type": row["item_type"], "strategy": row["strategy"],
                "from_tier": tier, "to_tier": TIER_ORDER[TIER_ORDER.index(tier) + 1],
                "retry_rate": row["retry_rate"], "samples": row["samples"],
            })
    promotions.sort(key=lambda p: (p["blueprint_id"], p["item_type"], p["strategy"], p["from_tier"]))
    return {"version": 1, "threshold": threshold, "min_samples": min_samples,
            "promotions": promotions, "generated_from": generated_from}


def promoted_min_tier(doc, blueprint_id, item_type, strategy, tier) -> str:
    """Apply chained promotions (L2->L3, L3->L4 ...) to tier; never above L5, never lower."""
    if tier not in TIER_ORDER:
        return tier
    steps = {p["from_tier"]: p["to_tier"] for p in (doc or {}).get("promotions", [])
             if (p.get("blueprint_id"), p.get("item_type"), p.get("strategy")) == (blueprint_id, item_type, strategy)}
    current = tier
    while current in steps and current != TIER_ORDER[-1]:
        nxt = steps[current]
        if nxt not in TIER_ORDER or TIER_ORDER.index(nxt) <= TIER_ORDER.index(current):
            break
        current = nxt
    return current


def write_calibrated_routing(workspace, doc, *, apply=False) -> dict:
    path = Path(workspace) / CALIBRATED_ROUTING_PATH
    content = json.dumps(doc, indent=2, sort_keys=True) + "\n"
    if apply:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
    return {"path": str(path), "written": bool(apply), "content": content}


def needs_human(event) -> bool:
    event = event or {}
    if event.get("tier") == "L5" and bool(event.get("formal")):
        return True
    try:
        return int(event.get("attempts") or 0) >= MAX_ATTEMPTS
    except (TypeError, ValueError):
        return False


def _one_line(value, limit=FIELD_MAX) -> str:
    text = " ".join(str(value if value is not None else "").split())
    return text if len(text) <= limit else text[: limit - 3] + "..."


def _snippet(repro: str) -> str:
    lines = [ln.strip() for ln in repro.splitlines() if ln.strip()]
    for ln in lines:
        if any(m in ln.lower() for m in ("error", "fail", "assert", "traceback")):
            return ln
    return lines[0] if lines else ""


def build_escalation_card(event, *, raw_log="", gdrive_url="", sharepoint_url="") -> dict:
    if not needs_human(event):
        raise ValueError("event does not need a human (needs L5 formal lock or attempts >= 3).")
    ev = event
    repro = ""
    if raw_log:
        repro = str(reduce_ci_failure_log(raw_log, max_bytes=REPRO_MAX_BYTES)["reduced_log"])
    repro_bytes = len(repro.encode("utf-8"))
    anchor = hashlib.sha256(repro.encode("utf-8")).hexdigest()[:12]
    formal = ev.get("tier") == "L5" and bool(ev.get("formal"))
    fclass = "formal_lock" if formal else ev.get("failure_class")
    if fclass not in FAILURE_CLASSES:
        fclass = "test_failure"
    attempts = ev.get("attempts", 0)
    lines = [
        f"🚨 ESCALATION: [{_one_line(ev.get('task_id'), 40)}] - {_one_line(ev.get('root_cause'), 100)}",
        f"Blueprint: {_one_line(ev.get('blueprint_id'), 60)} | Tier: {_one_line(ev.get('tier'), 8)} | Attempts: {_one_line(attempts, 6)}/{MAX_ATTEMPTS}",
        f"Impacted Path: {_one_line(ev.get('path'))}",
        f"Failure Class: {fclass}",
        f"Min Repro (ddmin <= 12KB): {anchor}",
        "--- Repro Core ---",
        f"Snippet: {_one_line(ev.get('snippet') or _snippet(repro))}",
        f"Observed: {_one_line(ev.get('observed'))}",
        f"Expected: {_one_line(ev.get('expected'))}",
        f"Trade-off Decision: {_one_line(ev.get('tradeoff'))}",
        f"Docs Spec: {_one_line(gdrive_url or sharepoint_url)}",
        "--- Quick Actions ---",
        f"Resolve Option 1: /retry-with-hint {_one_line(ev.get('hint') or '<guidance_text>')}",
        f"Resolve Option 2: /demote-scope {_one_line(ev.get('pruned_feature_key') or '<pruned_feature_key>')}",
        "Auto-Lock applied by gh-multiagent-enforcer.",
    ]
    return {"card": "\n".join(lines), "lines": lines, "repro": repro, "repro_bytes": repro_bytes, "anchor": anchor}


def parse_resolution_command(text):
    parts = str(text or "").strip().split(None, 1)
    if len(parts) != 2 or not parts[1].strip():
        return None
    cmd, arg = parts[0], parts[1].strip()
    if cmd == "/retry-with-hint":
        return {"command": "retry-with-hint", "hint": arg}
    if cmd == "/demote-scope":
        return {"command": "demote-scope", "scope": arg}
    return None


def _load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def main(argv=None) -> int:
    p = argparse.ArgumentParser(prog="self_calibration")
    sub = p.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("calibrate")
    c.add_argument("--records", required=True)
    c.add_argument("--workspace", default=".")
    c.add_argument("--apply", action="store_true")
    k = sub.add_parser("card")
    k.add_argument("--event", required=True)
    k.add_argument("--log")
    k.add_argument("--gdrive-url", default="")
    k.add_argument("--sharepoint-url", default="")
    k.add_argument("--text", action="store_true")
    m = sub.add_parser("command")
    m.add_argument("text")
    a = p.parse_args(argv)
    if a.cmd == "calibrate":
        doc = calibrate(_load(a.records), generated_from=Path(a.records).name)
        res = write_calibrated_routing(a.workspace, doc, apply=a.apply)
        print(json.dumps({"path": res["path"], "written": res["written"], "doc": doc}, indent=2, sort_keys=True))
        return 0
    if a.cmd == "card":
        log = Path(a.log).read_text(encoding="utf-8", errors="replace") if a.log else ""
        try:
            res = build_escalation_card(_load(a.event), raw_log=log, gdrive_url=a.gdrive_url,
                                        sharepoint_url=a.sharepoint_url)
        except ValueError as exc:
            print(json.dumps({"error": str(exc)}))
            return 1
        print(res["card"] if a.text else json.dumps(res, indent=2, ensure_ascii=False))
        return 0
    parsed = parse_resolution_command(a.text)
    print(json.dumps(parsed))
    return 0 if parsed else 1


if __name__ == "__main__":
    sys.exit(main())
