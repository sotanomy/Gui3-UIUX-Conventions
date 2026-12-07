#!/usr/bin/env python3
"""Zeller delta-debugging (ddmin) CI log minimizer and AT_RISK Project status escalation builder."""
from __future__ import annotations

from typing import Callable, Iterable, TypeVar

from ..core import contract
from ..core.ponytail import truncate_utf8

T = TypeVar("T")

DEFAULT_MAX_LOG_BYTES = 12288
DEFAULT_STATUS_MAX_BYTES = 4096
DEFAULT_MUST_KEEP_PATTERNS: tuple[str, ...] = (
    "Traceback",
    "AssertionError",
    "FAIL",
    "Error",
    "ERROR",
    "Exception",
    "FATAL",
    "::error::",
)
_DDMIN_MARKER_CAP = 64


def _partition(seq: list[T], n: int) -> list[list[T]]:
    q, r = divmod(len(seq), n)
    subsets: list[list[T]] = []
    idx = 0
    for i in range(n):
        step = q + (1 if i < r else 0)
        subsets.append(seq[idx : idx + step])
        idx += step
    return subsets


def ddmin_reduce(chunks: Iterable[T], test_fn: Callable[[list[T]], bool]) -> list[T]:
    """Minimize a sequence of chunks using Zeller's ddmin2 algorithm (n=2 granularity doubling until 1-minimal)."""
    if isinstance(chunks, (str, bytes)):
        raise ValueError("chunks must be a sequence or iterable of chunks, not str or bytes.")
    if not callable(test_fn):
        raise ValueError("test_fn must be callable.")

    current = list(chunks)
    if not current:
        if test_fn([]):
            return []
        raise ValueError("Empty chunks do not satisfy test_fn.")
    if not test_fn(current):
        raise ValueError("Initial chunks do not satisfy test_fn.")
    if len(current) == 1:
        return [] if test_fn([]) else current

    n = 2
    while len(current) >= 2:
        chunk_count = min(n, len(current))
        subsets = _partition(current, chunk_count)
        reduced = False

        for subset in subsets:
            if subset and test_fn(subset):
                current = subset
                n = 2
                reduced = True
                break
        if reduced:
            continue

        if chunk_count > 2:
            for idx in range(len(subsets)):
                complement = [
                    item
                    for j, sub in enumerate(subsets)
                    if j != idx
                    for item in sub
                ]
                if complement and test_fn(complement):
                    current = complement
                    n = max(chunk_count - 1, 2)
                    reduced = True
                    break
        if reduced:
            continue

        if chunk_count == len(current):
            break
        n = min(chunk_count * 2, len(current))

    if len(current) == 1 and test_fn([]):
        return []
    return current


def _split_log_blocks(raw_log: str, max_block_bytes: int) -> list[str]:
    """Split log into lines while keeping compact Python tracebacks grouped as atomic blocks."""
    lines = raw_log.splitlines()
    blocks: list[str] = []
    i = 0
    total = len(lines)
    while i < total:
        line = lines[i]
        if "Traceback (most recent call last):" in line:
            tb = [line]
            j = i + 1
            while j < total and len(tb) < 40 and lines[j].startswith((" ", "\t")):
                tb.append(lines[j])
                j += 1
            if j < total and lines[j].strip():
                tb.append(lines[j])
                j += 1
            block = "\n".join(tb)
            if len(block.encode("utf-8")) <= max_block_bytes:
                blocks.append(block)
            else:
                blocks.extend(tb)
            i = j
        else:
            blocks.append(line)
            i += 1
    return blocks


def _enforce_byte_budget(
    blocks: list[str],
    matched_patterns: list[str],
    max_bytes: int,
) -> tuple[str, bool]:
    joined = "\n".join(blocks)
    if len(joined.encode("utf-8")) <= max_bytes:
        return joined, False

    trunc_note = f"\n... [ddmin truncated at {max_bytes} bytes]"
    note_bytes = len(trunc_note.encode("utf-8"))
    budget = max_bytes - note_bytes if max_bytes > note_bytes + 32 else max_bytes

    block_bytes = [len(blk.encode("utf-8")) for blk in blocks]
    selected_indices: list[int] = []
    seen_idx: set[int] = set()
    used_bytes = 0

    def _try_add(idx: int) -> bool:
        nonlocal used_bytes
        extra = block_bytes[idx] + (1 if selected_indices else 0)
        if used_bytes + extra <= budget:
            selected_indices.append(idx)
            seen_idx.add(idx)
            used_bytes += extra
            return True
        return False

    # Pass 1: guarantee at least one block for every matched failure pattern when a fitting block exists.
    for pat in matched_patterns:
        if any(pat in blocks[i] for i in selected_indices):
            continue
        for idx, blk in enumerate(blocks):
            if idx not in seen_idx and pat in blk:
                if _try_add(idx):
                    break

    # Pass 2: greedily fill remaining budget prioritizing tail failure blocks.
    for idx in range(len(blocks) - 1, -1, -1):
        if used_bytes >= budget - 4:
            break
        if idx in seen_idx:
            continue
        _try_add(idx)

    if selected_indices:
        selected_indices.sort()
        trimmed = "\n".join(blocks[k] for k in selected_indices)
        if max_bytes > note_bytes + 32:
            result = trimmed + trunc_note
        else:
            result = truncate_utf8(trimmed, max_bytes)
        if len(result.encode("utf-8")) <= max_bytes:
            return result, True

    # Fallback if even a single block exceeds max_bytes.
    fallback_body = blocks[-1] if blocks else joined
    if max_bytes > note_bytes + 32:
        room = max_bytes - note_bytes
        return truncate_utf8(fallback_body, room) + trunc_note, True
    return truncate_utf8(fallback_body, max_bytes), True


def reduce_ci_failure_log(
    raw_log: str,
    *,
    max_bytes: int = DEFAULT_MAX_LOG_BYTES,
    must_keep_patterns: tuple[str, ...] = DEFAULT_MUST_KEEP_PATTERNS,
) -> dict[str, object]:
    """Apply ddmin to reduce a large CI failure log to <= max_bytes UTF-8 while keeping failure markers."""
    if not isinstance(raw_log, str):
        raise ValueError("raw_log must be a string.")
    if type(max_bytes) is not int or max_bytes <= 0:
        raise ValueError(f"max_bytes must be a positive integer, got {max_bytes!r}.")
    if isinstance(must_keep_patterns, (str, bytes)) or not isinstance(must_keep_patterns, Iterable):
        raise ValueError("must_keep_patterns must be an iterable of non-empty strings.")
    patterns = tuple(must_keep_patterns)
    if any(not isinstance(p, str) or not p for p in patterns):
        raise ValueError("All must_keep_patterns entries must be non-empty strings.")

    original_bytes = len(raw_log.encode("utf-8"))
    original_lines = len(raw_log.splitlines())

    if not raw_log.strip():
        return {
            "original_bytes": original_bytes,
            "reduced_bytes": 0,
            "original_lines": original_lines,
            "reduced_lines": 0,
            "reduced_log": "",
            "preserved_markers": [],
            "max_bytes": max_bytes,
            "truncated": False,
        }

    blocks = _split_log_blocks(raw_log, max_block_bytes=max(256, max_bytes // 2))
    matched_patterns = [pat for pat in patterns if pat in raw_log]
    required_indices = [
        idx for idx, blk in enumerate(blocks) if any(pat in blk for pat in matched_patterns)
    ]

    dropped_blocks = False
    if not required_indices:
        # No marker matched: preserve the non-empty tail in O(M) using incremental byte lengths.
        non_empty = [blk for blk in blocks if blk.strip()]
        if not non_empty:
            non_empty = blocks
        total_bytes = sum(len(blk.encode("utf-8")) for blk in non_empty) + max(0, len(non_empty) - 1)
        if total_bytes <= max_bytes:
            minimized_blocks = non_empty
        else:
            acc: list[str] = []
            used_bytes = 0
            for blk in reversed(non_empty):
                blk_bytes = len(blk.encode("utf-8"))
                extra = blk_bytes + (1 if acc else 0)
                if used_bytes + extra <= max_bytes:
                    acc.append(blk)
                    used_bytes += extra
                else:
                    break
            acc.reverse()
            if acc:
                minimized_blocks = acc
                dropped_blocks = len(acc) < len(non_empty)
            else:
                minimized_blocks = [non_empty[-1]]
                dropped_blocks = True
    elif len(required_indices) > _DDMIN_MARKER_CAP:
        # Large error floods: filter matching blocks in O(N) before byte-budget enforcement.
        minimized_blocks = [blocks[idx] for idx in required_indices]
    else:
        required_set = set(required_indices)
        indexed = list(enumerate(blocks))
        if len(indexed) > 400:
            group_size = max(2, len(indexed) // 200)
            grouped = [indexed[k : k + group_size] for k in range(0, len(indexed), group_size)]
            reduced_groups = ddmin_reduce(
                grouped,
                lambda sub: required_set.issubset({idx for grp in sub for idx, _ in grp}),
            )
            indexed = [pair for grp in reduced_groups for pair in grp]

        minimized_pairs = ddmin_reduce(
            indexed,
            lambda sub: required_set.issubset({idx for idx, _ in sub}),
        )
        minimized_blocks = [blk for _, blk in minimized_pairs]

    reduced_log, budget_truncated = _enforce_byte_budget(minimized_blocks, matched_patterns, max_bytes)
    truncated = budget_truncated or dropped_blocks
    preserved_markers = [pat for pat in matched_patterns if pat in reduced_log]

    return {
        "original_bytes": original_bytes,
        "reduced_bytes": len(reduced_log.encode("utf-8")),
        "original_lines": original_lines,
        "reduced_lines": len(reduced_log.splitlines()) if reduced_log else 0,
        "reduced_log": reduced_log,
        "preserved_markers": preserved_markers,
        "max_bytes": max_bytes,
        "truncated": truncated,
    }


def build_at_risk_escalation(
    repo_name: str,
    issue_number: int,
    refutes_issue: int | None,
    reduced_summary: str,
    *,
    max_bytes: int = DEFAULT_STATUS_MAX_BYTES,
) -> dict[str, object]:
    """Build a contract-validated AT_RISK Project status update payload (<= 4096 UTF-8 bytes)."""
    if not isinstance(repo_name, str) or not repo_name.strip():
        raise ValueError("repo_name must be a non-empty string.")
    if type(issue_number) is not int or issue_number <= 0:
        raise ValueError(f"issue_number must be a positive integer, got {issue_number!r}.")
    if refutes_issue is not None and (type(refutes_issue) is not int or refutes_issue <= 0):
        raise ValueError(f"refutes_issue must be a positive integer or None, got {refutes_issue!r}.")
    if not isinstance(reduced_summary, str) or not reduced_summary.strip():
        raise ValueError("reduced_summary must be a non-empty string.")
    if type(max_bytes) is not int or max_bytes <= 0:
        raise ValueError(f"max_bytes must be a positive integer, got {max_bytes!r}.")

    contract_limit = int(contract.CONTRACT["project_boards"]["status_updates"]["max_body_bytes"])
    budget = min(max_bytes, contract_limit)

    repo_clean = repo_name.strip()
    refutes_tag = f"[REFUTES #{refutes_issue}]" if refutes_issue is not None else None
    tag_suffix = f" {refutes_tag}" if refutes_tag else ""
    header = f"### AT_RISK · {repo_clean} · #{issue_number}{tag_suffix}\n\n"
    summary_clean = reduced_summary.strip()

    body = f"{header}```\n{summary_clean}\n```\n"
    if len(body.encode("utf-8")) > budget:
        prefix = f"{header}```\n"
        closing = "\n```\n"
        room = budget - len(prefix.encode("utf-8")) - len(closing.encode("utf-8"))
        if room > 0:
            reduced_text = str(reduce_ci_failure_log(summary_clean, max_bytes=room)["reduced_log"]).rstrip()
            body = f"{prefix}{reduced_text}{closing}"
            if len(body.encode("utf-8")) > budget:
                body = truncate_utf8(body, budget)
        else:
            body = truncate_utf8(f"{header}{summary_clean}", budget)

    contract.validate_status_update("AT_RISK", body)

    return {
        "status": "AT_RISK",
        "body": body,
        "repo": repo_clean,
        "issue_number": issue_number,
        "refutes_issue": refutes_issue,
        "refutes_tag": refutes_tag,
        "body_bytes": len(body.encode("utf-8")),
    }
