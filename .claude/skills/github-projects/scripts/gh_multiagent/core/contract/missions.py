"""Contract missions: Board relationships, tier eligibility, master prompts and lock-free group sessions."""
from __future__ import annotations

from datetime import datetime
import re
from pathlib import PurePosixPath

from ._base import CONTRACT
from .consistency import _routing_and_tiers
from .leases import _normalize_utc, build_intent_broadcast, parse_agent_group_lease


def validate_item_relationship(src_item_type: str, relation: str, dst_item_type: str, contract: dict = CONTRACT) -> None:
    items = contract["item_types"]
    rels = contract["item_relationships"]
    if src_item_type not in items or dst_item_type not in items:
        raise ValueError(f"Unknown item type in ({src_item_type}) -[{relation}]-> ({dst_item_type}).")
    if relation not in rels:
        raise ValueError(f"Unknown item relationship {relation!r}.")
    spec = rels[relation]
    if src_item_type in spec.get("disallowed_sources", []):
        raise ValueError(f"Item type {src_item_type!r} is leaf-only and cannot be source of {relation}.")
    if "allowed_sources" in spec and src_item_type not in spec["allowed_sources"]:
        raise ValueError(f"{src_item_type!r} cannot initiate {relation}.")
    if "allowed_targets" in spec and dst_item_type not in spec["allowed_targets"]:
        raise ValueError(f"{dst_item_type!r} cannot be target of {relation}.")


def board_neighbors(board_id: str, contract: dict = CONTRACT) -> dict:
    if board_id not in contract["board_types"]:
        raise ValueError(f"Unknown board_id {board_id!r}.")
    incoming = [e for e in contract["board_relationships"] if e["to"] == board_id]
    outgoing = [e for e in contract["board_relationships"] if e["from"] == board_id]
    return {"board": board_id, "incoming": incoming, "outgoing": outgoing}


def max_eligible_tier(model: str, effort: str = "medium", capabilities: set[str] | list[str] | tuple[str, ...] | None = None) -> int:
    """Return the highest tier L1..L5 whose tiers.route + tiers.tier_reasons pass cleanly (0 if ineligible/unknown)."""
    _, tiers = _routing_and_tiers()
    if not isinstance(effort, str) or effort not in tiers.EFFORTS:
        raise ValueError(f"Unknown reasoning effort {effort!r}; choose from {tiers.EFFORTS}.")
    if not isinstance(model, str) or not model.strip():
        return 0
    worker = {"model": model, "effort": effort, "can": sorted(capabilities or ())}
    for lvl in (5, 4, 3, 2, 1):
        tier = f"L{lvl}"
        if tiers.route(model, tier) is not None and not tiers.tier_reasons(tier, worker):
            return lvl
    return 0


def parse_master_prompt(prompt_text: str, contract: dict = CONTRACT) -> dict:
    """Parse `[group: ...]`, `[ponytail: ...]`, `[schemes: ...]`, and `[roles: ...]` directives + Goal text."""
    schemes: list[str] = []
    roles: list[str] = []
    group_id: str | None = None
    ponytail_mode: str = contract["sota_foundations"]["ponytail_simplicity_ladder"]["default_mode"]
    rest = prompt_text.strip()
    token_re = re.compile(r"^\[\s*(group|ponytail|schemes?|roles?)\s*:\s*([^\]]+)\]\s*", re.I)
    while True:
        m = token_re.match(rest)
        if not m:
            break
        kind, raw_vals = m.group(1).lower(), m.group(2).strip()
        if kind == "group":
            group_id = raw_vals.lower()
            if not re.fullmatch(r"^[a-z0-9-]+#[a-z0-9-]+$", group_id):
                raise ValueError(f"Invalid [group: {raw_vals}] — expected '<host>#<squad>' like 'claude-code#alpha'.")
        elif kind == "ponytail":
            mode = raw_vals.lower()
            if mode not in contract["sota_foundations"]["ponytail_simplicity_ladder"]["intensity_modes"]:
                raise ValueError(f"Invalid [ponytail: {raw_vals}].")
            ponytail_mode = mode
        elif kind.startswith("scheme"):
            items = [re.sub(r"[\s_]+", "-", x.strip().lower()) for x in raw_vals.split(",") if x.strip()]
            for s in items:
                if s not in contract["scheme_workflows"]:
                    raise ValueError(f"Unknown scheme {s!r} in prompt.")
                if s not in schemes:
                    schemes.append(s)
        else:
            items = [re.sub(r"[\s_]+", "-", x.strip().lower()) for x in raw_vals.split(",") if x.strip()]
            for r in items:
                if r != "auto" and r not in contract["agent_roles"]:
                    raise ValueError(f"Unknown role {r!r} in prompt.")
                if r not in roles:
                    roles.append(r)
        rest = rest[m.end():]

    # Always prepend `preflight-sweep` unless explicitly already first so Step-0 Intent + Clear Conflicts & Merge All runs first!
    default_schemes = ["preflight-sweep", "multi-group-swarm", "bottom-up", "test-driven", "prr-plan"]
    final_schemes = schemes or default_schemes
    if "preflight-sweep" not in final_schemes:
        final_schemes = ["preflight-sweep"] + final_schemes

    goal = re.sub(r"^goal\s*:\s*", "", rest, count=1, flags=re.I).strip()
    return {
        "group_id": group_id or "claude-code#default",
        "ponytail_mode": ponytail_mode,
        "schemes": final_schemes,
        "roles": roles or ["auto"],
        "goal": goal or None,
    }


def resolve_agent_mission(
    prompt_text: str,
    model: str,
    *,
    effort: str = "medium",
    capabilities: list[str] | tuple[str, ...] = ("git", "github-write", "test"),
    master_project: int = 1,
    owner: str = "duongtu-codex",
    contract: dict = CONTRACT,
) -> dict:
    """From ONE Master Board + prompt, compute mandatory Step-0 Intent/Sweep + exact role, board lens, and neighbor transitions."""
    routing, tiers = _routing_and_tiers()
    parsed = parse_master_prompt(prompt_text, contract)
    caps = set(capabilities)
    tier_num = max_eligible_tier(model, effort, caps)
    if tier_num == 0 or model not in routing.MODEL_LIMITS:
        raise ValueError(f"Unknown model {model!r}.")
    cap_idx = routing.SIZES.index(routing.MODEL_LIMITS[model])
    worker = {"model": model, "effort": effort, "can": sorted(caps)}
    requested_roles = None if "auto" in parsed["roles"] else set(parsed["roles"])

    matched_steps = []
    skipped_steps = []
    for scheme_id in parsed["schemes"]:
        for ph in contract["scheme_workflows"][scheme_id]:
            role_id = ph["role"]
            role_spec = contract["agent_roles"][role_id]
            reasons = []
            # Note: preflight-sweep is mandatory on init whenever model meets tier/capabilities
            if scheme_id != "preflight-sweep" and requested_roles is not None and role_id not in requested_roles:
                reasons.append(f"Role {role_id!r} excluded by explicit prompt roles {sorted(requested_roles)}.")
            reasons.extend(tiers.tier_reasons(role_spec["min_tier"], worker))
            min_size = role_spec["min_size"]
            min_size_idx = -1 if min_size == "XS" else routing.SIZES.index(min_size)
            if cap_idx < min_size_idx:
                reasons.append(f"Role {role_id!r} needs size {min_size}.")
            missing_caps = sorted(set(role_spec["requires"]) - caps)
            if missing_caps:
                reasons.append(f"Missing capabilities for {role_id!r}: {', '.join(missing_caps)}.")

            board_id = ph["board"]
            board_spec = contract["board_types"][board_id]
            nav = board_neighbors(board_id, contract)
            entry = {
                "scheme": scheme_id,
                "phase": ph["phase"],
                "role": role_id,
                "board_id": board_id,
                "saved_view": board_spec["view_name"],
                "view_filter": board_spec["filter"],
                "testable_gate": ph["gate"],
                "upstream_boards": sorted({e["from"] for e in nav["incoming"]}),
                "downstream_boards": sorted({f"{e['relation']} -> {e['to']}" for e in nav["outgoing"]}),
            }
            if reasons:
                skipped_steps.append({**entry, "reasons": reasons})
            else:
                matched_steps.append(entry)

    board_url = f"https://github.com/users/{owner}/projects/{master_project}"
    return {
        "action": "execute-matched-missions" if matched_steps else "work-steal-ponytail-debt",
        "master_board": board_url,
        "group_id": parsed["group_id"],
        "ponytail_mode": parsed["ponytail_mode"],
        "model": model,
        "effective_tier": f"L{tier_num}",
        "goal": parsed["goal"],
        "assigned_missions": matched_steps,
        "delegated_to_peer_models": skipped_steps,
    }


def _paths_overlap(paths_a: list[str], paths_b: list[str]) -> bool:
    norm_a = [PurePosixPath(p.strip()) for p in paths_a if isinstance(p, str) and p.strip()]
    norm_b = [PurePosixPath(p.strip()) for p in paths_b if isinstance(p, str) and p.strip()]
    for a in norm_a:
        for b in norm_b:
            if a == b or a in b.parents or b in a.parents:
                return True
    return False


def resolve_non_blocking_group_session(
    *,
    group_id: str,
    host_runtime: str,
    subagents: list[dict],
    open_prs: list[dict],
    board_items: list[dict],
    problem_to_solve: str,
    ponytail_mode: str = "full",
    now_utc: datetime | None = None,
    contract: dict = CONTRACT,
) -> dict:
    """Coordinate a multi-agent init session (Claude Code, Codex, Antigravity, Copilot) across Master Project #1 with ZERO cross-group waiting.

    1. Broadcasts Intent first (`[INTENT-BROADCAST]`).
    2. Claims unleased conflicting/behind/draft-green PRs for immediate rebase + `--squash --auto` merge while skipping live peer-group leases (`<20m`).
    3. Steals expired peer leases (`>=20m` with 0 progress) cleanly without deadlocking on TTL-less stamps.
    4. Assigns every qualified subagent in the group a non-blocking disjoint task (disjoint cone -> mock-stub decoupling -> Ponytail debt harvest).
    """
    now = _normalize_utc(now_utc).replace(microsecond=0)

    def lease_status(lease_str: str | None) -> tuple[str, str | None]:
        owner_grp, exp = parse_agent_group_lease(lease_str)
        if not owner_grp:
            return ("unclaimed", None)
        if owner_grp == group_id:
            return ("owned-by-self", owner_grp)
        if exp is None:
            return ("unclaimed", None)
        if exp <= now:
            return ("expired-stealable", owner_grp)
        return ("leased-by-peer-skip", owner_grp)

    sweep_targets = []
    skipped_peer_prs = []
    for pr in open_prs:
        st, peer = lease_status(pr.get("agent_group_lease"))
        needs_sweep = pr.get("mergeable") in ("CONFLICTING", "BEHIND") or pr.get("draft_ci_green") or pr.get("ai_fix")
        if not needs_sweep:
            continue
        if st == "leased-by-peer-skip":
            skipped_peer_prs.append({"pr": pr["id"], "held_by": peer, "action": "skip-without-waiting"})
        else:
            sweep_targets.append({"pr": pr["id"], "reason": pr.get("mergeable") or "ready-to-merge", "lease_transition": st})

    claimable_cards = []
    stolen_leases = []
    bypassed_cards = []
    for card in board_items:
        card_role = card.get("role", "cone-builder")
        if not isinstance(card_role, str) or card_role not in contract["agent_roles"]:
            raise ValueError(f"Unknown board item role {card_role!r} for item {card.get('id')!r}.")
        st, peer = lease_status(card.get("agent_group_lease"))
        if st == "leased-by-peer-skip":
            bypassed_cards.append({"item": card["id"], "reason": f"leased-by-{peer}", "action": "skip-without-waiting"})
            continue
        if card.get("blocked"):
            # Never wait! Convert blocked cards into non-blocking mock-stub or speculative red-spec opportunities
            if card.get("can_decouple_with_stub"):
                claimable_cards.append({**card, "non_blocking_pivot": "mock-stub", "required_role": "contract-mocker"})
            else:
                bypassed_cards.append({"item": card["id"], "reason": "upstream-blocked", "action": "bypass-to-work-stealing"})
            continue
        if st == "expired-stealable":
            stolen_leases.append({"item": card["id"], "previous_group": peer})
        claimable_cards.append({**card, "non_blocking_pivot": None, "required_role": card_role})

    # Assign each subagent in the init session without leaving ANY subagent waiting or overlapping cones
    subagent_dispatches = []
    used_items: set[str] = set()
    claimed_paths: list[str] = []
    active_roles_used: list[str] = ["squad-marshal"]
    sweep_assigned = False

    for idx, sa in enumerate(subagents):
        sa_id = sa.get("subagent_id", f"sub-{idx + 1}")
        model = sa.get("model")
        if not isinstance(model, str) or not model.strip():
            raise ValueError(f"Subagent {sa_id!r} must specify a non-empty 'model' string.")
        caps = set(sa.get("capabilities", ["git", "github-write", "test", "review"]))
        effort = sa.get("effort", "medium")
        tier_num = max_eligible_tier(model, effort, caps)
        if tier_num == 0:
            subagent_dispatches.append({
                "subagent_id": sa_id,
                "model": model,
                "action": "no-fit",
                "assigned_role": None,
                "board": None,
                "targets": [],
                "blocking_wait_ms": 0,
                "reason": f"Model {model!r} at effort {effort!r} has no eligible tier route.",
            })
            continue

        routing, tiers = _routing_and_tiers()
        cap_idx = routing.SIZES.index(routing.MODEL_LIMITS[model]) if model in routing.MODEL_LIMITS else -1
        worker = {"model": model, "effort": effort, "can": sorted(caps)}

        def _role_fits(role_id: str) -> bool:
            spec = contract["agent_roles"][role_id]
            min_size = spec["min_size"]
            min_size_idx = -1 if min_size == "XS" else routing.SIZES.index(min_size)
            return (
                cap_idx >= min_size_idx
                and not tiers.tier_reasons(spec["min_tier"], worker)
                and set(spec["requires"]).issubset(caps)
            )

        # Priority 1: Clear all unclaimed conflicts & merge ready PRs FIRST!
        if sweep_targets and not sweep_assigned and _role_fits("conflict-sweeper"):
            sweep_assigned = True
            active_roles_used.append("conflict-sweeper")
            subagent_dispatches.append({
                "subagent_id": sa_id,
                "model": model,
                "assigned_role": "conflict-sweeper",
                "board": "00a-preflight-sweep",
                "targets": [t["pr"] for t in sweep_targets],
                "blocking_wait_ms": 0,
                "duty": "Rebase conflicts onto main, verify unit + contract tests, mark ready, and run `gh pr merge --squash --auto`.",
            })
            continue

        # Priority 2: Claim an unleased or expired-lease disjoint card matching model tier
        picked = None
        for c in claimable_cards:
            if c["id"] in used_items:
                continue
            if _paths_overlap(c.get("paths") or [], claimed_paths):
                continue
            if _role_fits(c["required_role"]):
                picked = c
                break

        if picked is not None:
            used_items.add(picked["id"])
            claimed_paths.extend(picked.get("paths") or [])
            r_id = picked["required_role"]
            if r_id not in active_roles_used:
                active_roles_used.append(r_id)
            subagent_dispatches.append({
                "subagent_id": sa_id,
                "model": model,
                "assigned_role": r_id,
                "board": contract["agent_roles"][r_id]["primary_boards"][0],
                "targets": [picked["id"]],
                "non_blocking_pivot": picked["non_blocking_pivot"],
                "blocking_wait_ms": 0,
                "duty": contract["agent_roles"][r_id]["testable_duty"],
            })
        else:
            # Priority 3: Zero-wait fallback -> Ponytail audit (L3+) or `shortcut:` debt harvest (L1/L2)
            fallback_role = next(
                (r for r in ("ponytail-auditor", "debt-harvester") if _role_fits(r)),
                None,
            )
            if fallback_role is None:
                subagent_dispatches.append({
                    "subagent_id": sa_id,
                    "model": model,
                    "action": "no-fit",
                    "assigned_role": None,
                    "board": None,
                    "targets": [],
                    "blocking_wait_ms": 0,
                    "reason": f"Subagent {sa_id!r} lacks required capabilities for fallback Ponytail roles.",
                })
                continue
            if fallback_role not in active_roles_used:
                active_roles_used.append(fallback_role)
            subagent_dispatches.append({
                "subagent_id": sa_id,
                "model": model,
                "assigned_role": fallback_role,
                "board": "02b-ponytail-debt-and-cuts",
                "targets": ["ponytail-repo-scan"],
                "blocking_wait_ms": 0,
                "duty": contract["agent_roles"][fallback_role]["testable_duty"],
            })

    all_targets = [t["pr"] for t in sweep_targets] + sorted(used_items)
    all_paths = sorted({p for c in claimable_cards if c["id"] in used_items for p in c.get("paths", [])})
    beacon = build_intent_broadcast(
        group_id=group_id,
        host_runtime=host_runtime,
        active_roles=active_roles_used,
        intent_phase="preflight-sweep-then-parallel-cones" if sweep_targets else "parallel-cones-and-ponytail",
        target_items=all_targets,
        write_cone=all_paths,
        problem_to_solve=problem_to_solve,
        now_utc=now,
        contract=contract,
    )

    all_no_fit = bool(subagents) and all(d.get("action") == "no-fit" for d in subagent_dispatches)
    return {
        "action": "no-fit" if all_no_fit else "dispatched",
        "step_0_intent_broadcast": beacon,
        "step_1_preflight_conflict_and_merge_sweep": {
            "claimed_for_immediate_merge_or_rebase": sweep_targets,
            "skipped_live_peer_prs": skipped_peer_prs,
        },
        "step_2_subagent_worktree_fanout": subagent_dispatches,
        "stolen_expired_leases": stolen_leases,
        "bypassed_without_waiting": bypassed_cards,
        "ponytail_mode": ponytail_mode,
        "zero_blocking_guaranteed": all(d["blocking_wait_ms"] == 0 for d in subagent_dispatches),
    }
