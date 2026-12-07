"""Lock-free multi-group sync, TTL leases, [INTENT-BROADCAST], and Step-0/Step-1 conflict sweeper."""
from __future__ import annotations

import contextlib
import io
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Callable, Iterable

from ..core import contract
from ..integrations.github import APIError, PASSED
from ..integrations.storage import ShardedStateStore, lease_shard_path, task_shard_path, validate_group_id

DEFAULT_TTL_MINUTES = 20
MAX_TTL_MINUTES = contract.CONTRACT["sota_foundations"]["lock_free_multi_group_coordination"][
    "intent_broadcast_schema"
]["max_lease_ttl_minutes"]
STATUS_MAX_BYTES = contract.CONTRACT["project_boards"]["status_updates"]["max_body_bytes"]

_LEASE_STAMP_RE = re.compile(r"^\s*([^|\s]+)\|ttl=([^\s|]+)\s*$")
_BODY_LEASE_RE = re.compile(
    r"(?:<!--\s*agent-group-lease\s+([^\s>]+)\s*-->|Agent_Group:\s*([^\s]+))"
)
_TASK_KEY_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,59}$")


def _as_utc(dt: datetime) -> datetime:
    if not isinstance(dt, datetime):
        raise TypeError(f"Expected datetime, got {type(dt).__name__}.")
    if dt.tzinfo is None:
        raise ValueError("Timestamps must be timezone-aware UTC datetimes.")
    return dt.astimezone(timezone.utc)


def _utc_now(now_utc: datetime | None) -> datetime:
    return _as_utc(now_utc) if now_utc is not None else datetime.now(timezone.utc)


def parse_lease_stamp(lease_str: str) -> dict:
    """Parse ``<host>#<squad>|ttl=<UTC-ISO>`` into validated components."""
    if not isinstance(lease_str, str):
        raise ValueError(f"Lease stamp must be a string, got {type(lease_str).__name__}.")
    match = _LEASE_STAMP_RE.fullmatch(lease_str)
    if not match:
        raise ValueError(f"Invalid lease stamp {lease_str!r}: expected '<host>#<squad>|ttl=<UTC-ISO>'.")
    group_id, raw_ttl = match.group(1), match.group(2)
    host, squad = validate_group_id(group_id)
    try:
        ttl_utc = contract.parse_lease_timestamp(raw_ttl, require_tz=True)
    except ValueError as error:
        raise ValueError(f"Invalid lease TTL timestamp {raw_ttl!r}: {error}") from None
    ttl_iso = ttl_utc.strftime("%Y-%m-%dT%H:%M:%SZ")
    return {
        "group_id": group_id,
        "host": host,
        "squad": squad,
        "ttl_utc": ttl_utc,
        "ttl_iso": ttl_iso,
        "raw": f"{group_id}|ttl={ttl_iso}",
    }


def format_lease_stamp(
    group_id: str,
    ttl_minutes: int = DEFAULT_TTL_MINUTES,
    now_utc: datetime | None = None,
) -> str:
    """Format a new ``<host>#<squad>|ttl=<UTC+ttl_minutes>`` lease stamp."""
    validate_group_id(group_id)
    if type(ttl_minutes) is not int or not (1 <= ttl_minutes <= MAX_TTL_MINUTES):
        raise ValueError(f"ttl_minutes must be an integer between 1 and {MAX_TTL_MINUTES}.")
    ttl = _utc_now(now_utc) + timedelta(minutes=ttl_minutes)
    return f"{group_id}|ttl={ttl.strftime('%Y-%m-%dT%H:%M:%SZ')}"


def is_lease_live(lease_str: str | None, now_utc: datetime | None = None) -> bool:
    """Return True iff the lease TTL is strictly in the future (``ttl > now_utc``)."""
    if lease_str is None or (isinstance(lease_str, str) and not lease_str.strip()):
        return False
    parsed = parse_lease_stamp(lease_str)
    return parsed["ttl_utc"] > _utc_now(now_utc)


def is_lease_expired(lease_str: str | None, now_utc: datetime | None = None) -> bool:
    """Return True iff the lease is missing or expired (``ttl <= now_utc``)."""
    if lease_str is None or (isinstance(lease_str, str) and not lease_str.strip()):
        return True
    parsed = parse_lease_stamp(lease_str)
    return parsed["ttl_utc"] <= _utc_now(now_utc)


def _utf8_truncate(text: str, limit: int = STATUS_MAX_BYTES) -> str:
    encoded = text.encode("utf-8")
    if len(encoded) <= limit:
        return text
    suffix = "\n\n_(truncated to 4 KB)_"
    room = max(0, limit - len(suffix.encode("utf-8")))
    clipped = encoded[:room].decode("utf-8", errors="ignore").rstrip()
    return clipped + suffix


def _format_list(items: Iterable[object], max_items: int | None) -> str:
    vals = [str(item) for item in items if item is not None and str(item).strip()]
    if not vals:
        return "none"
    if max_items is None or len(vals) <= max_items:
        return ", ".join(f"`{v}`" for v in vals)
    if max_items == 0:
        return f"{len(vals)} items"
    shown = ", ".join(f"`{v}`" for v in vals[:max_items])
    return f"{shown}, +{len(vals) - max_items} more"


def build_intent_broadcast_status(
    group_id: str,
    targets: Iterable[object] = (),
    write_cones: Iterable[str] = (),
    *,
    plan_id: str | None = None,
    action: str = "init",
    lease_stamp: str | None = None,
    ttl_minutes: int = DEFAULT_TTL_MINUTES,
    now_utc: datetime | None = None,
    notes: str | None = None,
) -> str:
    """Build a Project status update starting with ``[INTENT-BROADCAST]`` strictly within 4096 UTF-8 bytes."""
    validate_group_id(group_id)
    lease = (
        parse_lease_stamp(lease_stamp)["raw"]
        if lease_stamp is not None
        else format_lease_stamp(group_id, ttl_minutes=ttl_minutes, now_utc=now_utc)
    )
    target_list = list(targets)
    cone_list = list(write_cones)
    clean_action = (action or "init").strip()
    clean_notes = (notes or "").strip()

    for max_items, note_limit in ((None, None), (10, 400), (4, 160), (0, 80), (0, 0)):
        lines = [
            f"### [INTENT-BROADCAST] {group_id} · {clean_action}",
            f"- **Agent_Group**: `{lease}`",
        ]
        if plan_id:
            lines.append(f"- **Plan**: `{plan_id}`")
        lines.append(f"- **Targets**: {_format_list(target_list, max_items)}")
        lines.append(f"- **Write Cones**: {_format_list(cone_list, max_items)}")
        if clean_notes and (note_limit is None or note_limit > 0):
            shown_notes = clean_notes if note_limit is None or len(clean_notes) <= note_limit else clean_notes[:note_limit] + "..."
            lines.append(f"- **Notes**: {shown_notes}")
        body = "\n".join(lines) + "\n"
        if len(body.encode("utf-8")) <= STATUS_MAX_BYTES:
            contract.validate_status_update("ON_TRACK", body)
            return body

    body = _utf8_truncate(body, STATUS_MAX_BYTES)
    contract.validate_status_update("ON_TRACK", body)
    return body


def emit_intent_broadcast(
    repo,
    project_numbers: int | Iterable[int],
    group_id: str,
    targets: Iterable[object] = (),
    write_cones: Iterable[str] = (),
    *,
    plan_id: str | None = None,
    action: str = "init",
    lease_stamp: str | None = None,
    ttl_minutes: int = DEFAULT_TTL_MINUTES,
    now_utc: datetime | None = None,
    notes: str | None = None,
    store: ShardedStateStore | None = None,
) -> dict:
    """Post an ``ON_TRACK`` ``[INTENT-BROADCAST]`` status update to each Project before mutating shared state."""
    validate_group_id(group_id)
    numbers = [project_numbers] if isinstance(project_numbers, int) else list(project_numbers)
    if not numbers or any(type(n) is not int or n <= 0 for n in numbers):
        raise ValueError("Specify one or more positive Project numbers for [INTENT-BROADCAST].")

    target_list = list(targets)
    cone_list = list(write_cones)
    lease = (
        parse_lease_stamp(lease_stamp)["raw"]
        if lease_stamp is not None
        else format_lease_stamp(group_id, ttl_minutes=ttl_minutes, now_utc=now_utc)
    )
    body = build_intent_broadcast_status(
        group_id,
        target_list,
        cone_list,
        plan_id=plan_id,
        action=action,
        lease_stamp=lease,
        ttl_minutes=ttl_minutes,
        now_utc=now_utc,
        notes=notes,
    )
    contract.validate_status_update("ON_TRACK", body)

    client = repo.personal_projects()
    posted = []
    for number in dict.fromkeys(numbers):
        client.write(
            "create_project_status_update",
            owner=repo.owner,
            owner_type="user",
            project_number=number,
            body=body,
            status="ON_TRACK",
        )
        posted.append({"project": number, "status": "ON_TRACK"})

    lease_commit = None
    if store is not None:
        lease_payload = {
            "group_id": group_id,
            "lease": lease,
            "plan_id": plan_id,
            "action": action,
            "targets": target_list,
            "write_cones": cone_list,
        }
        lease_commit = store.write_lease(
            group_id,
            lease_payload,
            message=f"[INTENT-BROADCAST] {group_id} {action}",
        )

    return {
        "status": "ON_TRACK",
        "group_id": group_id,
        "lease": lease,
        "body": body,
        "bytes": len(body.encode("utf-8")),
        "posted": posted,
        "lease_commit": lease_commit,
    }


def _iter_lease_entries(leases) -> Iterable[tuple[object, str]]:
    if leases is None:
        return []
    entries: list[tuple[object, str]] = []
    if isinstance(leases, dict):
        for key, value in leases.items():
            if isinstance(value, str):
                entries.append((key, value))
            elif isinstance(value, dict):
                stamp = value.get("lease") or value.get("lease_stamp")
                if not stamp and value.get("group_id") and value.get("ttl_iso"):
                    stamp = f"{value['group_id']}|ttl={value['ttl_iso']}"
                if not stamp:
                    continue
                targets = value.get("targets")
                if isinstance(targets, (list, tuple, set)):
                    for target in targets:
                        entries.append((target, stamp))
                else:
                    entries.append((value.get("target", key), stamp))
            else:
                raise TypeError(f"Unsupported lease entry value for {key!r}: {type(value).__name__}.")
        return entries
    for item in leases:
        if isinstance(item, tuple) and len(item) == 2:
            entries.append((item[0], item[1]))
        elif isinstance(item, dict):
            stamp = item.get("lease") or item.get("lease_stamp")
            if not stamp:
                continue
            targets = item.get("targets")
            if isinstance(targets, (list, tuple, set)):
                for target in targets:
                    entries.append((target, stamp))
            elif "target" in item:
                entries.append((item["target"], stamp))
            elif "group_id" in item:
                entries.append((item["group_id"], stamp))
        else:
            raise TypeError(f"Unsupported lease item: {item!r}")
    return entries


def _lease_rank(parsed: dict, our_group_id: str | None, now: datetime) -> tuple[int, int, datetime, str]:
    is_live = 1 if parsed["ttl_utc"] > now else 0
    is_ours = 1 if (our_group_id is not None and parsed["group_id"] == our_group_id) else 0
    return (is_live, is_ours, parsed["ttl_utc"], parsed["group_id"])


def resolve_peer_leases(leases, our_group_id: str, now_utc: datetime | None = None) -> dict:
    """Fold leases per target and classify into ours, live peers (0ms skip), and expired peers (stealable)."""
    validate_group_id(our_group_id)
    now = _utc_now(now_utc)
    folded: dict[object, dict] = {}

    for target, lease_str in _iter_lease_entries(leases):
        parsed = parse_lease_stamp(lease_str)
        existing = folded.get(target)
        if existing is None or _lease_rank(parsed, our_group_id, now) > _lease_rank(existing, our_group_id, now):
            folded[target] = parsed

    live_peers: dict[object, dict] = {}
    expired_peers: dict[object, dict] = {}
    ours: dict[object, dict] = {}

    for target, parsed in folded.items():
        record = {
            "target": target,
            "group_id": parsed["group_id"],
            "lease": parsed["raw"],
            "ttl_iso": parsed["ttl_iso"],
            "wait_ms": 0,
        }
        if parsed["group_id"] == our_group_id:
            ours[target] = record
        elif parsed["ttl_utc"] > now:
            live_peers[target] = record
        else:
            expired_peers[target] = record

    return {
        "our_group_id": our_group_id,
        "live_peers": live_peers,
        "expired_peers": expired_peers,
        "ours": ours,
        "skip_targets": set(live_peers),
        "stealable_targets": set(expired_peers),
        "wait_ms": 0,
    }


def steal_expired_leases(
    leases,
    our_group_id: str,
    *,
    ttl_minutes: int = DEFAULT_TTL_MINUTES,
    now_utc: datetime | None = None,
    store: ShardedStateStore | None = None,
    plan_id: str | None = None,
    write_cones: Iterable[str] = (),
) -> dict:
    """Immediately steal expired (>=20m) peer leases with CAS + field merge, skipping live (<20m) peers with 0ms wait."""
    now = _utc_now(now_utc)
    resolution = resolve_peer_leases(leases, our_group_id, now_utc=now)
    new_lease = format_lease_stamp(our_group_id, ttl_minutes=ttl_minutes, now_utc=now)

    stolen = [
        {
            "target": target,
            "previous_group": info["group_id"],
            "previous_lease": info["lease"],
            "new_group": our_group_id,
            "new_lease": new_lease,
        }
        for target, info in sorted(resolution["expired_peers"].items(), key=lambda kv: str(kv[0]))
    ]
    skipped_live = [
        info for _, info in sorted(resolution["live_peers"].items(), key=lambda kv: str(kv[0]))
    ]
    ours = [
        info for _, info in sorted(resolution["ours"].items(), key=lambda kv: str(kv[0]))
    ]

    commit = None
    if store is not None and (stolen or ours):
        active_targets = [row["target"] for row in ours] + [row["target"] for row in stolen]
        our_lease_path = lease_shard_path(our_group_id)
        existing_our_lease, old_our_sha = store.read_lease(our_group_id)
        merged_targets = list(
            dict.fromkeys([*((existing_our_lease or {}).get("targets") or ()), *active_targets])
        )
        our_lease_payload = dict(existing_our_lease) if existing_our_lease is not None else {}
        our_lease_payload.update({
            "group_id": our_group_id,
            "lease": new_lease,
            "plan_id": plan_id or our_lease_payload.get("plan_id"),
            "targets": merged_targets,
            "write_cones": list(write_cones) if write_cones else list(our_lease_payload.get("write_cones") or ()),
            "stolen_from": [
                {"target": row["target"], "group_id": row["previous_group"], "lease": row["previous_lease"]}
                for row in stolen
            ],
        })
        updates: dict[str, dict] = {our_lease_path: our_lease_payload}
        expected_shas: dict[str, str | None] = {our_lease_path: old_our_sha}

        if plan_id:
            for row in stolen:
                target = row["target"]
                if isinstance(target, str) and _TASK_KEY_RE.fullmatch(target):
                    t_path = task_shard_path(plan_id, target)
                    existing_task, old_task_sha = store.read_task(plan_id, target)
                    if existing_task is not None:
                        existing_task_lease = existing_task.get("lease")
                        if isinstance(existing_task_lease, str) and existing_task_lease.strip():
                            try:
                                parsed_task_lease = parse_lease_stamp(existing_task_lease)
                            except ValueError:
                                parsed_task_lease = None
                            if (
                                parsed_task_lease is not None
                                and parsed_task_lease["ttl_utc"] > now
                                and parsed_task_lease["group_id"] != our_group_id
                            ):
                                raise APIError(
                                    f"Task {target} already holds a live lease for {parsed_task_lease['group_id']}.",
                                    409,
                                )
                    merged_task = dict(existing_task) if existing_task is not None else {"key": target}
                    merged_task.update({
                        "key": target,
                        "group_id": our_group_id,
                        "lease": new_lease,
                        "stolen_from": row["previous_group"],
                        "previous_lease": row["previous_lease"],
                    })
                    updates[t_path] = merged_task
                    expected_shas[t_path] = old_task_sha

        stolen_by_peer: dict[str, list[dict]] = {}
        for row in stolen:
            stolen_by_peer.setdefault(row["previous_group"], []).append(row)
        for peer_group, rows in stolen_by_peer.items():
            peer_path = lease_shard_path(peer_group)
            peer_data, old_peer_sha = store.read_lease(peer_group)
            if peer_data is None:
                continue
            peer_stamp = peer_data.get("lease") or peer_data.get("lease_stamp")
            if isinstance(peer_stamp, str):
                try:
                    if is_lease_live(peer_stamp, now_utc=now):
                        raise APIError(
                            f"Lease for {rows[0]['target']} was renewed by {peer_group}.",
                            409,
                        )
                except ValueError:
                    pass
            superseded_map = peer_data.get("superseded_targets") or {}
            peer_targets = peer_data.get("targets")
            for r in rows:
                target_key = str(r["target"])
                if target_key in superseded_map:
                    entry = superseded_map[target_key]
                    winner_group = entry.get("by") if isinstance(entry, dict) else None
                    if winner_group != our_group_id:
                        raise APIError(
                            f"Lease for {r['target']} was already stolen by {winner_group or 'another group'}.",
                            409,
                        )
                elif isinstance(peer_targets, list) and r["target"] not in peer_targets:
                    raise APIError(
                        f"Target {r['target']} is no longer held by {peer_group}.",
                        409,
                    )
            stolen_targets_set = {r["target"] for r in rows}
            updated_peer = dict(peer_data)
            if isinstance(updated_peer.get("targets"), list):
                updated_peer["targets"] = [t for t in updated_peer["targets"] if t not in stolen_targets_set]
            superseded = dict(superseded_map)
            for r in rows:
                superseded[str(r["target"])] = {"by": our_group_id, "lease": new_lease}
            updated_peer["superseded_targets"] = superseded
            if not updated_peer.get("targets"):
                updated_peer["superseded_by"] = our_group_id
            updates[peer_path] = updated_peer
            expected_shas[peer_path] = old_peer_sha

        commit = store.write_shards(
            updates,
            message=f"Steal {len(stolen)} expired lease(s) for {our_group_id}",
            expected_shas=expected_shas,
        )

    return {
        "group_id": our_group_id,
        "lease": new_lease,
        "stolen": stolen,
        "skipped_live_peers": skipped_live,
        "ours": ours,
        "wait_ms": 0,
        "commit": commit,
    }


def _pr_labels(pr: dict) -> set[str]:
    out = set()
    for label in pr.get("labels") or ():
        if isinstance(label, dict) and label.get("name"):
            out.add(label["name"])
        elif isinstance(label, str) and label:
            out.add(label)
    return out


def _pr_changed_paths(pr: dict) -> list[str]:
    paths: list[str] = []
    for field in ("files", "changed_paths", "paths"):
        entries = pr.get(field)
        if not isinstance(entries, (list, tuple)):
            continue
        for entry in entries:
            if isinstance(entry, str) and entry.strip():
                paths.append(entry.strip())
            elif isinstance(entry, dict):
                for key in ("path", "filename", "previous_filename"):
                    val = entry.get(key)
                    if isinstance(val, str) and val.strip():
                        paths.append(val.strip())
    return paths


def _pr_head_sha(pr: dict) -> str | None:
    head = pr.get("head")
    if isinstance(head, dict) and isinstance(head.get("sha"), str) and head["sha"].strip():
        return head["sha"].strip()
    for key in ("head_sha", "headRefOid"):
        val = pr.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()
    return None


def _rollup_entry_passed(entry: dict) -> bool:
    if not isinstance(entry, dict):
        return False
    typename = entry.get("__typename")
    if typename == "StatusContext" or ("state" in entry and "conclusion" not in entry):
        return str(entry.get("state") or "").upper() == "SUCCESS"
    status = str(entry.get("status") or "COMPLETED").upper()
    conclusion = str(entry.get("conclusion") or "").lower()
    return status == "COMPLETED" and conclusion in PASSED


def _pr_is_green(pr: dict) -> bool:
    if "checks_green" in pr:
        return bool(pr["checks_green"])
    rollup = pr.get("statusCheckRollup")
    if isinstance(rollup, list):
        if rollup:
            return all(_rollup_entry_passed(entry) for entry in rollup)
    elif isinstance(rollup, str):
        lowered = rollup.strip().lower()
        if lowered in ("success", "passed", "green"):
            return True
        if lowered in ("failure", "error", "pending", "failed"):
            return False
    state = str(pr.get("checks_state") or "").strip().lower()
    if state in ("success", "passed", "green"):
        return True
    if state in ("failure", "error", "pending", "failed"):
        return False
    return False


def resolve_pr_lease(
    pr: dict,
    peer_leases=None,
    *,
    our_group_id: str | None = None,
    now_utc: datetime | None = None,
) -> dict | None:
    """Resolve the effective PR lease, giving authoritative live ``peer_leases`` strict precedence over PR body text."""
    number = pr.get("number")
    head_ref = (pr.get("head") or {}).get("ref") if isinstance(pr.get("head"), dict) else None
    candidates = {number, str(number), f"pr#{number}", f"#{number}"}
    if head_ref:
        candidates.add(head_ref)

    now = _utc_now(now_utc)
    auth_candidates: list[dict] = []

    if isinstance(peer_leases, dict):
        for key in candidates:
            val = peer_leases.get(key)
            if isinstance(val, str) and val.strip():
                auth_candidates.append(parse_lease_stamp(val))
            elif isinstance(val, dict) and (val.get("lease") or val.get("lease_stamp")):
                auth_candidates.append(parse_lease_stamp(val.get("lease") or val.get("lease_stamp")))
        for val in peer_leases.values():
            if isinstance(val, dict) and (val.get("lease") or val.get("lease_stamp")):
                targets_val = val.get("targets")
                targets = set(targets_val) if isinstance(targets_val, (list, tuple, set)) else set()
                if targets.intersection(candidates):
                    auth_candidates.append(parse_lease_stamp(val.get("lease") or val.get("lease_stamp")))
    elif peer_leases is not None:
        for target, stamp in _iter_lease_entries(peer_leases):
            if target in candidates:
                auth_candidates.append(parse_lease_stamp(stamp))

    if auth_candidates:
        best_auth = max(auth_candidates, key=lambda item: _lease_rank(item, our_group_id, now))
        if best_auth["ttl_utc"] > now:
            return best_auth
    else:
        best_auth = None

    # Untrusted PR fields / body text are only consulted when no live authoritative lease exists,
    # must never raise ValueError, and must never spoof our_group_id ownership.
    untrusted_candidates: list[dict] = []
    for direct in (pr.get("lease"), pr.get("agent_group_lease")):
        if isinstance(direct, str) and direct.strip():
            try:
                parsed_direct = parse_lease_stamp(direct)
            except ValueError:
                continue
            if our_group_id is None or parsed_direct["group_id"] != our_group_id:
                untrusted_candidates.append(parsed_direct)

    body = pr.get("body") or ""
    if isinstance(body, str) and body:
        for match in _BODY_LEASE_RE.finditer(body):
            raw = match.group(1) or match.group(2)
            if not raw:
                continue
            try:
                parsed_body = parse_lease_stamp(raw)
            except ValueError:
                continue
            if our_group_id is None or parsed_body["group_id"] != our_group_id:
                untrusted_candidates.append(parsed_body)

    all_candidates = ([best_auth] if best_auth is not None else []) + untrusted_candidates
    if not all_candidates:
        return None
    return max(all_candidates, key=lambda item: _lease_rank(item, our_group_id, now))


_extract_pr_lease = resolve_pr_lease


def plan_preflight_sweep(
    prs: Iterable[dict],
    *,
    our_group_id: str,
    peer_leases=None,
    now_utc: datetime | None = None,
    write_cones: Iterable[str] = (),
) -> dict:
    """Plan Step-0/Step-1 conflict & merge-all sweep without sleeping on live peer leases."""
    validate_group_id(our_group_id)
    now = _utc_now(now_utc)
    actions: list[dict] = []
    skipped: list[dict] = []

    ordered_prs = sorted(prs, key=lambda item: int(item["number"]))
    for pr in ordered_prs:
        number = int(pr["number"])
        if pr.get("state") == "closed" or pr.get("merged_at"):
            skipped.append({"pr": number, "reason": "closed_or_merged", "wait_ms": 0})
            continue

        parsed = _extract_pr_lease(pr, peer_leases, our_group_id=our_group_id, now_utc=now)
        stolen_from = None
        previous_lease = None
        if parsed is not None:
            if parsed["group_id"] != our_group_id:
                if parsed["ttl_utc"] > now:
                    skipped.append({
                        "pr": number,
                        "reason": "live_peer_lease",
                        "peer_group": parsed["group_id"],
                        "lease": parsed["raw"],
                        "ttl_iso": parsed["ttl_iso"],
                        "wait_ms": 0,
                    })
                    continue
                stolen_from = parsed["group_id"]
                previous_lease = parsed["raw"]

        labels = _pr_labels(pr)
        if "needs-human" in labels:
            skipped.append({"pr": number, "reason": "needs_human", "wait_ms": 0})
            continue
        if "tier-l5" in labels:
            skipped.append({"pr": number, "reason": "tier_l5", "wait_ms": 0})
            continue
        if "fix-round-3" in labels:
            skipped.append({"pr": number, "reason": "fix_round_3", "wait_ms": 0})
            continue

        declared_paths = _pr_changed_paths(pr)
        changed_count = pr.get("changed_files")
        files_val = pr.get("files")
        truncated_files = bool(pr.get("truncated_files")) or (
            changed_count is not None
            and (
                type(changed_count) is not int
                or changed_count < 0
                or changed_count > 3000
                or (changed_count > 0 and not declared_paths)
                or (isinstance(files_val, (list, tuple)) and len(files_val) < changed_count)
            )
        )
        if truncated_files:
            skipped.append({"pr": number, "reason": "protected_path", "path": "<truncated>", "wait_ms": 0})
            continue

        protected_hit = next(
            (p for p in declared_paths if contract.is_protected_path(p) or p.lower().endswith(".spec.lean")),
            None,
        )
        if protected_hit is not None:
            skipped.append({"pr": number, "reason": "protected_path", "path": protected_hit, "wait_ms": 0})
            continue

        is_draft = bool(pr.get("draft") or pr.get("isDraft"))
        merge_state = str(pr.get("mergeable_state") or pr.get("mergeStateStatus") or "").upper()
        conflicting = merge_state in ("CONFLICTING", "DIRTY") or pr.get("mergeable") is False or str(pr.get("mergeable")).upper() == "CONFLICTING"
        behind = merge_state == "BEHIND"
        is_ai_fix = "ai-fix" in labels
        is_green = _pr_is_green(pr)

        if conflicting:
            category = "conflicting"
            steps = ["local_rebase", "verify"] + (["ready"] if is_draft else []) + ["merge_squash_auto"]
        elif behind:
            category = "behind"
            steps = ["update_branch", "verify"] + (["ready"] if is_draft else []) + ["merge_squash_auto"]
        elif is_ai_fix:
            category = "ai_fix"
            steps = ["verify"] + (["ready"] if is_draft else []) + ["merge_squash_auto"]
        elif is_draft and is_green:
            category = "green_draft"
            steps = ["verify", "ready", "merge_squash_auto"]
        elif is_draft:
            skipped.append({"pr": number, "reason": "draft_not_green", "wait_ms": 0})
            continue
        else:
            skipped.append({"pr": number, "reason": "clean_open", "wait_ms": 0})
            continue

        head = pr.get("head") if isinstance(pr.get("head"), dict) else {}
        actions.append({
            "pr": number,
            "category": category,
            "steps": steps,
            "needs_local_rebase": conflicting,
            "draft": is_draft,
            "mergeable_state": merge_state or None,
            "labels": sorted(labels),
            "head_sha": _pr_head_sha(pr),
            "head_ref": head.get("ref") or pr.get("headRefName"),
            "stolen_from": stolen_from,
            "previous_lease": previous_lease,
        })

    return {
        "our_group_id": our_group_id,
        "actions": actions,
        "skipped": skipped,
        "write_cones": list(write_cones),
        "wait_ms": 0,
    }


def read_peer_leases(repo, branch: str = "multiagent-state") -> dict[str, dict]:
    """Read `leases/*.json` shards from `multiagent-state` via repo API (with string repo git fallback)."""
    if isinstance(repo, str):
        try:
            return ShardedStateStore(repo, branch=branch).list_leases()
        except APIError as error:
            if error.status == 404:
                return {}
            raise

    try:
        ref = repo.api(f"/git/ref/heads/{branch}")
    except APIError as error:
        if error.status in (404, 409):
            return {}
        raise
    sha = (ref.get("object") or {}).get("sha") if isinstance(ref, dict) else None
    if not isinstance(sha, str) or not sha:
        return {}

    tree = repo.api(f"/git/trees/{sha}?recursive=1")
    entries = tree.get("tree") if isinstance(tree, dict) else None
    if not isinstance(entries, list):
        return {}

    leases: dict[str, dict] = {}
    for entry in entries:
        if not isinstance(entry, dict) or entry.get("type") != "blob":
            continue
        path = str(entry.get("path") or "")
        if not path.startswith("leases/") or not path.endswith(".json"):
            continue
        try:
            raw, _ = repo.read_file(path, sha)
        except APIError as error:
            if error.status == 404:
                continue
            raise
        data = json.loads(raw.decode("utf-8") if isinstance(raw, (bytes, bytearray)) else raw)
        if isinstance(data, dict):
            name = data.get("group_id") or Path(path).stem
            leases[str(name)] = data
    return leases


def fetch_open_prs(repo, max_prs: int = 20) -> list[dict]:
    """Fetch open pull requests up to `max_prs`, hydrating merge state, changed files, and draft checks when needed."""
    if type(max_prs) is not int or max_prs <= 0:
        raise ValueError(f"max_prs must be a positive integer, got {max_prs!r}.")
    prs: list[dict] = []
    for pr in repo.pages("/pulls", state="open"):
        if not isinstance(pr, dict) or pr.get("number") is None:
            continue
        item = dict(pr)
        pr_num = int(item["number"])
        if "mergeable_state" not in item and "mergeStateStatus" not in item:
            detail = repo.api(f"/pulls/{pr_num}")
            if isinstance(detail, dict):
                item = {**item, **detail}
        expected_count = item.get("changed_files")
        if (
            "files" not in item
            and "changed_paths" not in item
            and "paths" not in item
            and type(expected_count) is int
            and 0 < expected_count <= 3000
        ):
            item["files"] = list(repo.pages(f"/pulls/{pr_num}/files"))
        if expected_count is not None:
            if type(expected_count) is not int or expected_count < 0 or expected_count > 3000:
                item["truncated_files"] = True
            elif expected_count > 0:
                files_list = item.get("files")
                if isinstance(files_list, (list, tuple)) and len(files_list) < expected_count:
                    item["truncated_files"] = True
                elif not _pr_changed_paths(item):
                    item["truncated_files"] = True
        is_draft = bool(item.get("draft") or item.get("isDraft"))
        if (
            is_draft
            and "checks_green" not in item
            and "statusCheckRollup" not in item
            and "checks_state" not in item
            and item.get("base")
        ):
            sha = _pr_head_sha(item)
            if sha:
                rollup: list[dict] = []
                runs = repo.api(f"/commits/{sha}/check-runs?filter=latest&per_page=100")
                if isinstance(runs, dict) and isinstance(runs.get("check_runs"), list):
                    rollup.extend(
                        {
                            "__typename": "CheckRun",
                            "status": str(r.get("status") or "").upper(),
                            "conclusion": str(r.get("conclusion") or "").upper(),
                        }
                        for r in runs["check_runs"]
                        if isinstance(r, dict)
                    )
                try:
                    commit_status = repo.api(f"/commits/{sha}/status")
                except APIError as error:
                    if error.status != 404:
                        raise
                    commit_status = None
                if isinstance(commit_status, dict) and isinstance(commit_status.get("statuses"), list):
                    rollup.extend(
                        {
                            "__typename": "StatusContext",
                            "state": str(s.get("state") or "").upper(),
                        }
                        for s in commit_status["statuses"]
                        if isinstance(s, dict)
                    )
                if rollup:
                    item["statusCheckRollup"] = rollup
        prs.append(item)
        if len(prs) >= max_prs:
            break
    return prs


def run_verification(item: dict | None = None, *, cwd: str | Path | None = None) -> bool:
    """Run ``contract.py --self-check`` and, when ``cwd`` is given, isolate verification inside ``cwd``."""
    if cwd is None:
        sink = io.StringIO()
        with contextlib.redirect_stdout(sink):
            rc = contract.main(["--self-check"])
        return rc == 0

    cwd_path = Path(cwd)
    candidate_scripts = cwd_path / "plugins/github-multiagent/skills/github-projects/scripts"
    if candidate_scripts.is_dir():
        cwd_scripts = candidate_scripts
    else:
        from .._paths import IMPORT_ROOT, legacy_scripts_dir
        cwd_scripts = legacy_scripts_dir() or IMPORT_ROOT
    env = dict(os.environ)
    existing_pp = env.get("PYTHONPATH", "")
    env["PYTHONPATH"] = f"{cwd_scripts}{os.pathsep}{existing_pp}" if existing_pp else str(cwd_scripts)

    contract_script = cwd_scripts / "gh_multiagent" / "contract.py"
    contract_cmd = [str(contract_script)] if contract_script.is_file() else ["-m", "gh_multiagent.core.contract"]
    check_proc = subprocess.run(
        [sys.executable, *contract_cmd, "--self-check"],
        cwd=str(cwd_path),
        env=env,
        capture_output=True,
        text=True,
    )
    if check_proc.returncode != 0:
        raise RuntimeError(
            f"contract.py --self-check failed during sweep verification:\n{check_proc.stderr or check_proc.stdout}"
        )

    proc = subprocess.run(
        [sys.executable, "-m", "unittest", "discover", "-s", "tests"],
        cwd=str(cwd_path),
        env=env,
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Unit tests failed during sweep verification:\n{proc.stderr or proc.stdout}")
    return True


def _default_gh_runner(args: list[str]) -> str:
    proc = subprocess.run(["gh", *args], capture_output=True, text=True)
    if proc.returncode != 0:
        raise APIError(proc.stderr.strip() or f"gh {' '.join(args)} failed.")
    return proc.stdout.strip()


def _updated_sha_from_result(result) -> str | None:
    if isinstance(result, str) and result.strip():
        return result.strip()
    if isinstance(result, dict):
        for key in ("head_sha", "sha", "headRefOid"):
            val = result.get(key)
            if isinstance(val, str) and val.strip():
                return val.strip()
    return None


def _refresh_pr_head_sha(repo, pr_num: int) -> str:
    live_pr = repo.api(f"/pulls/{pr_num}")
    live_sha = _pr_head_sha(live_pr) if isinstance(live_pr, dict) else None
    if not live_sha:
        raise RuntimeError(f"Cannot refresh PR #{pr_num} head SHA after update_branch.")
    return live_sha


def apply_preflight_sweep(
    repo,
    sweep_plan: dict,
    *,
    our_group_id: str | None = None,
    project_numbers: int | Iterable[int] = (),
    broadcast_first: bool = True,
    verify_fn: Callable[[dict], bool] | None = None,
    update_branch_fn: Callable[[dict], object] | None = None,
    rebase_fn: Callable[[dict], object] | None = None,
    gh_runner: Callable[[list[str]], object] | None = None,
    store: ShardedStateStore | None = None,
    plan_id: str | None = None,
    ttl_minutes: int = DEFAULT_TTL_MINUTES,
    now_utc: datetime | None = None,
    verify_pr_head: bool = False,
) -> dict:
    """Execute Step-0 ``[INTENT-BROADCAST]`` and Step-1 conflict/ready/merge-all sweep."""
    group_id = our_group_id or sweep_plan.get("our_group_id")
    if not group_id:
        raise ValueError("Specify our_group_id for apply_preflight_sweep.")
    validate_group_id(group_id)
    now = _utc_now(now_utc)
    lease = format_lease_stamp(group_id, ttl_minutes=ttl_minutes, now_utc=now)
    actions = list(sweep_plan.get("actions") or [])
    cones = list(sweep_plan.get("write_cones") or [])
    targets = [item["pr"] for item in actions]

    broadcast_result = None
    if broadcast_first:
        numbers = [project_numbers] if isinstance(project_numbers, int) else list(project_numbers)
        if numbers:
            broadcast_result = emit_intent_broadcast(
                repo,
                numbers,
                group_id,
                targets=targets,
                write_cones=cones,
                plan_id=plan_id,
                action="00a-preflight-sweep",
                lease_stamp=lease,
                now_utc=now,
                store=store,
            )
        else:
            body = build_intent_broadcast_status(
                group_id,
                targets,
                cones,
                plan_id=plan_id,
                action="00a-preflight-sweep",
                lease_stamp=lease,
                now_utc=now,
            )
            lease_commit = None
            if store is not None:
                lease_commit = store.write_lease(
                    group_id,
                    {
                        "group_id": group_id,
                        "lease": lease,
                        "plan_id": plan_id,
                        "action": "00a-preflight-sweep",
                        "targets": targets,
                        "write_cones": cones,
                    },
                    message=f"[INTENT-BROADCAST] {group_id} 00a-preflight-sweep",
                )
            broadcast_result = {
                "status": "ON_TRACK",
                "group_id": group_id,
                "lease": lease,
                "body": body,
                "bytes": len(body.encode("utf-8")),
                "posted": [],
                "lease_commit": lease_commit,
            }

    runner = gh_runner or _default_gh_runner
    verifier = verify_fn or run_verification
    applied: list[dict] = []
    failed: list[dict] = []

    for item in actions:
        pr_num = item["pr"]
        steps = list(item.get("steps") or ())
        executed: list[str] = []
        head_sha = _pr_head_sha(item)
        needs_head_refresh = False
        try:
            if "local_rebase" in steps:
                if rebase_fn is None:
                    raise RuntimeError(
                        f"PR #{pr_num} is CONFLICTING and requires local worktree git rebase before merge (provide rebase_fn)."
                    )
                rebased = rebase_fn(item)
                head_sha = _updated_sha_from_result(rebased) or head_sha
                executed.append("local_rebase")

            if "update_branch" in steps:
                if update_branch_fn is not None:
                    updated = update_branch_fn(item)
                else:
                    payload = {"expected_head_sha": head_sha} if head_sha else {}
                    updated = repo.api(f"/pulls/{pr_num}/update-branch", "PUT", payload)
                updated_sha = _updated_sha_from_result(updated)
                if updated_sha:
                    head_sha = updated_sha
                elif verify_pr_head or "verify" not in steps:
                    head_sha = _refresh_pr_head_sha(repo, pr_num)
                else:
                    # Defer GET /pulls/{pr_num} until verify succeeds so failing verifications do not add extra API reads.
                    needs_head_refresh = True
                executed.append("update_branch")

            if "verify" in steps:
                verify_item = {**item, "head_sha": head_sha} if head_sha else item
                ok = verifier(verify_item)
                if ok is False:
                    raise RuntimeError(f"Verification failed for PR #{pr_num}.")
                if verify_pr_head:
                    if not head_sha:
                        raise RuntimeError(f"Cannot verify PR #{pr_num} head: missing expected head SHA.")
                    live_pr = repo.api(f"/pulls/{pr_num}")
                    live_sha = _pr_head_sha(live_pr) if isinstance(live_pr, dict) else None
                    if not live_sha or live_sha != head_sha:
                        raise RuntimeError(
                            f"PR #{pr_num} head changed during verification ({live_sha} != {head_sha}); aborting merge."
                        )
                elif needs_head_refresh:
                    head_sha = _refresh_pr_head_sha(repo, pr_num)
                executed.append("verify")

            if "ready" in steps:
                runner(["pr", "ready", str(pr_num), "--repo", repo.name])
                executed.append("ready")

            if "merge_squash_auto" in steps:
                if not head_sha:
                    raise RuntimeError(
                        f"Cannot merge PR #{pr_num}: missing expected head SHA (--match-head-commit required)."
                    )
                merge_args = [
                    "pr",
                    "merge",
                    str(pr_num),
                    "--repo",
                    repo.name,
                    "--squash",
                    "--auto",
                    "--delete-branch",
                    "--match-head-commit",
                    head_sha,
                ]
                runner(merge_args)
                executed.append("merge_squash_auto")

            applied.append({
                "pr": pr_num,
                "category": item.get("category"),
                "head_sha": head_sha,
                "executed": executed,
                "stolen_from": item.get("stolen_from"),
            })
        except Exception as error:
            failed.append({
                "pr": pr_num,
                "category": item.get("category"),
                "executed": executed,
                "error": str(error),
            })

    return {
        "group_id": group_id,
        "lease": lease,
        "intent_broadcast": broadcast_result,
        "applied": applied,
        "failed": failed,
        "skipped": list(sweep_plan.get("skipped") or ()),
        "wait_ms": 0,
    }


apply_sweep = apply_preflight_sweep
