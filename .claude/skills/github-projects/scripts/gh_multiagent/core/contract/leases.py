"""Contract leases: Agent-group leases, intent broadcast and difficulty profiles."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
import re

from ._base import CONTRACT
from .validators import validate_status_update


def _normalize_utc(ts: datetime | None = None) -> datetime:
    if ts is None:
        return datetime.now(timezone.utc)
    if ts.tzinfo is None:
        return ts.replace(tzinfo=timezone.utc)
    return ts.astimezone(timezone.utc)


def parse_lease_timestamp(raw_ttl: str, *, require_tz: bool = False) -> datetime:
    """Parse an ISO-8601 lease TTL string into a UTC-aware datetime."""
    if not isinstance(raw_ttl, str) or not raw_ttl.strip():
        raise ValueError("Lease TTL timestamp must be a non-empty string.")
    iso = raw_ttl[:-1] + "+00:00" if raw_ttl.endswith("Z") else raw_ttl
    parsed = datetime.fromisoformat(iso)
    if parsed.tzinfo is None:
        if require_tz:
            raise ValueError("Timestamps must be timezone-aware UTC datetimes.")
        return parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def parse_agent_group_lease(lease_str: str | None) -> tuple[str | None, datetime | None]:
    """Parse an Agent_Group lease stamp (`host#group|ttl=YYYY-MM-DDTHH:MM:SSZ`) into `(group_id, expires_at_utc)`."""
    if not isinstance(lease_str, str) or not lease_str.strip():
        return (None, None)
    raw = lease_str.strip()
    owner_grp, sep, ttl_part = raw.partition("|ttl=")
    if not re.fullmatch(r"^[a-z0-9-]+#[a-z0-9-]+$", owner_grp):
        return (None, None)
    if not sep:
        return (owner_grp, None)
    if not ttl_part:
        return (None, None)
    try:
        exp = parse_lease_timestamp(ttl_part, require_tz=False)
    except ValueError:
        return (None, None)
    return (owner_grp, exp)


def lease_is_live(lease_str: str | None, *, now_utc: datetime | None = None) -> bool:
    """Return True only when an Agent_Group lease has both a valid group_id and an unexpired UTC TTL."""
    owner_grp, exp = parse_agent_group_lease(lease_str)
    if not owner_grp or exp is None:
        return False
    return exp > _normalize_utc(now_utc)


def build_intent_broadcast(
    group_id: str,
    host_runtime: str,
    active_roles: list[str],
    intent_phase: str,
    target_items: list[str],
    write_cone: list[str],
    problem_to_solve: str,
    *,
    lease_ttl_minutes: int = 20,
    now_utc: datetime | None = None,
    contract: dict = CONTRACT,
) -> dict:
    """Create a validated `[INTENT-BROADCAST]` beacon telling humans & all peer agent-groups what this group is doing right now."""
    coord = contract["sota_foundations"]["lock_free_multi_group_coordination"]
    if host_runtime not in coord["supported_multi_agent_hosts"]:
        raise ValueError(f"Unsupported multi-agent host {host_runtime!r}.")
    if not re.fullmatch(r"^[a-z0-9-]+#[a-z0-9-]+$", group_id):
        raise ValueError(f"group_id {group_id!r} must match '<host>#<group>' (e.g., 'claude-code#alpha').")
    if not active_roles or any(r not in contract["agent_roles"] for r in active_roles):
        raise ValueError(f"Invalid active_roles {active_roles!r}.")
    max_ttl = coord["intent_broadcast_schema"]["max_lease_ttl_minutes"]
    if type(lease_ttl_minutes) is not int or not (1 <= lease_ttl_minutes <= max_ttl):
        raise ValueError(f"lease_ttl_minutes must be 1..{max_ttl}, got {lease_ttl_minutes}.")
    problem = problem_to_solve.strip() if isinstance(problem_to_solve, str) else ""
    if not problem:
        raise ValueError("problem_to_solve must clearly explain what the group intends to solve.")

    ts = _normalize_utc(now_utc).replace(microsecond=0)
    exp = ts + timedelta(minutes=lease_ttl_minutes)
    exp_iso = exp.strftime("%Y-%m-%dT%H:%M:%SZ")
    lease_stamp = f"{group_id}|ttl={exp_iso}"

    max_bytes = contract["project_boards"]["status_updates"]["max_body_bytes"]
    header = f"[INTENT-BROADCAST] Group `{group_id}` ({host_runtime}) | Phase: `{intent_phase}` | Lease TTL: `{exp_iso}`"
    roles_line = f"- **Active Subagent Roles:** {', '.join(active_roles)}"
    targets_text = ", ".join(target_items) if target_items else "00a-preflight-sweep scan"
    paths_text = ", ".join(write_cone) if write_cone else "(read/rebase sweep)"

    def _render(prob: str, tgt: str, pths: str) -> str:
        return (
            f"{header}\n"
            f"- **Intend to Do & Solve:** {prob}\n"
            f"- **Target PRs/Issues:** {tgt}\n"
            f"- **Write-Cone Paths:** {pths}\n"
            f"{roles_line}"
        )

    def _fit_utf8(text: str, budget: int) -> str:
        raw = text.encode("utf-8")
        if len(raw) <= budget:
            return text
        if budget <= 3:
            return raw[:max(budget, 0)].decode("utf-8", errors="ignore")
        return raw[: budget - 3].decode("utf-8", errors="ignore") + "..."

    markdown_banner = _render(problem, targets_text, paths_text)
    if len(markdown_banner.encode("utf-8")) > max_bytes:
        if len(target_items) > 5:
            targets_text = ", ".join(target_items[:5]) + f" (+{len(target_items) - 5} more)"
        if len(write_cone) > 5:
            paths_text = ", ".join(write_cone[:5]) + f" (+{len(write_cone) - 5} more)"
        markdown_banner = _render(problem, targets_text, paths_text)
    if len(markdown_banner.encode("utf-8")) > max_bytes:
        fixed_bytes = len(_render("", targets_text, paths_text).encode("utf-8"))
        if fixed_bytes >= max_bytes:
            shell_bytes = len(_render("", "", "").encode("utf-8"))
            slot = max(32, (max_bytes - shell_bytes) // 4)
            targets_text = _fit_utf8(targets_text, slot)
            paths_text = _fit_utf8(paths_text, slot)
            fixed_bytes = len(_render("", targets_text, paths_text).encode("utf-8"))
        markdown_banner = _render(_fit_utf8(problem, max(0, max_bytes - fixed_bytes)), targets_text, paths_text)
    if len(markdown_banner.encode("utf-8")) > max_bytes:
        markdown_banner = _fit_utf8(markdown_banner, max_bytes)

    validate_status_update("ON_TRACK", markdown_banner, contract=contract)
    return {
        "group_id": group_id,
        "host_runtime": host_runtime,
        "active_roles": active_roles,
        "intent_phase": intent_phase,
        "target_items": target_items,
        "write_cone": write_cone,
        "problem_to_solve": problem,
        "lease_ttl_minutes": lease_ttl_minutes,
        "lease_expires_at": exp_iso,
        "project_agent_group_field": lease_stamp,
        "markdown_announcement": markdown_banner,
    }


def validate_difficulty_profile(
    reasoning_tier: str,
    cone_size: str,
    difficulty_kinds: list[str],
    risk_class: str,
    contract: dict = CONTRACT,
) -> dict:
    tax = contract["difficulty_taxonomy"]
    if reasoning_tier not in tax["reasoning_tiers"]:
        raise ValueError(f"Unknown reasoning_tier {reasoning_tier!r}.")
    if cone_size not in tax["cone_sizes"]:
        raise ValueError(f"Unknown cone_size {cone_size!r}.")
    if risk_class not in tax["risk_classes"]:
        raise ValueError(f"Unknown risk_class {risk_class!r}.")
    if not difficulty_kinds:
        raise ValueError("Specify at least one difficulty_kind.")
    tier_num = int(reasoning_tier[1])
    gates = []
    for dk in difficulty_kinds:
        if dk not in tax["difficulty_kinds"]:
            raise ValueError(f"Unknown difficulty_kind {dk!r}.")
        min_req = int(tax["difficulty_kinds"][dk]["min_tier"][1])
        if tier_num < min_req:
            raise ValueError(f"Difficulty kind {dk!r} requires at least L{min_req}, got {reasoning_tier}.")
        gates.append(tax["difficulty_kinds"][dk]["required_gate"])
    return {
        "reasoning_tier": reasoning_tier,
        "cone_size": cone_size,
        "difficulty_kinds": difficulty_kinds,
        "risk_class": risk_class,
        "required_gates": sorted(set(gates)),
        "prr_policy": tax["risk_classes"][risk_class],
    }
