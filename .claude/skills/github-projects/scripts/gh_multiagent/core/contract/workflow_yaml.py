"""Contract workflow_yaml: Dependency-free workflow YAML subset parser and workflow permission/type validation."""
from __future__ import annotations

import json

from ._base import CONTRACT, _BLOCK_SCALAR_RE, _PERM_RANK, _WORKFLOW_TYPES_HEADER_RE


def _strip_yaml_comment(line: str) -> str:
    in_single = False
    in_double = False
    escaped = False
    for idx, ch in enumerate(line):
        if escaped:
            escaped = False
            continue
        if ch == "\\" and in_double:
            escaped = True
            continue
        if ch == "'" and not in_double:
            in_single = not in_single
        elif ch == '"' and not in_single:
            in_double = not in_double
        elif ch == "#" and not in_single and not in_double and (idx == 0 or line[idx - 1].isspace()):
            return line[:idx].rstrip()
    return line.rstrip()


def _unquote(value: str) -> str:
    s = value.strip()
    if len(s) >= 2 and ((s[0] == '"' and s[-1] == '"') or (s[0] == "'" and s[-1] == "'")):
        return s[1:-1]
    return s


def _split_key_value(line: str) -> tuple[str, str]:
    in_single = False
    in_double = False
    escaped = False
    for idx, ch in enumerate(line):
        if escaped:
            escaped = False
            continue
        if ch == "\\" and in_double:
            escaped = True
            continue
        if ch == "'" and not in_double:
            in_single = not in_single
        elif ch == '"' and not in_single:
            in_double = not in_double
        elif ch == ":" and not in_single and not in_double and (idx + 1 == len(line) or line[idx + 1].isspace()):
            return line[:idx].strip(), line[idx + 1 :].strip()
    return "", ""


def _parse_inline_list(raw: str) -> list[str]:
    inner = raw.strip()[1:-1].strip()
    if not inner:
        return []
    items: list[str] = []
    buf: list[str] = []
    in_single = False
    in_double = False
    escaped = False
    for ch in inner:
        if escaped:
            buf.append(ch)
            escaped = False
            continue
        if ch == "\\" and in_double:
            escaped = True
            continue
        if ch == "'" and not in_double:
            in_single = not in_single
            buf.append(ch)
        elif ch == '"' and not in_single:
            in_double = not in_double
            buf.append(ch)
        elif ch == "," and not in_single and not in_double:
            token = _unquote("".join(buf))
            if token:
                items.append(token)
            buf = []
        else:
            buf.append(ch)
    tail = _unquote("".join(buf))
    if tail:
        items.append(tail)
    return items


def parse_workflow_yaml(text: str) -> tuple[list[str], dict]:
    """Pure-stdlib parser for GitHub Actions workflow files extracting contract metadata, triggers, permissions, and jobs."""
    if not isinstance(text, str):
        raise ValueError("Workflow YAML text must be a string.")

    declared_types: list[str] = []
    wf: dict = {"on": {}, "jobs": {}}

    section: str | None = None
    block_scalar_indent: int | None = None

    current_event: str | None = None
    event_indent: int | None = None
    event_sub_indent: int | None = None
    current_event_list_key: str | None = None

    current_job: str | None = None
    job_indent: int | None = None
    job_prop_indent: int | None = None
    in_job_permissions = False

    saw_document_content = False

    for raw_line in text.splitlines():
        if not saw_document_content:
            header_match = _WORKFLOW_TYPES_HEADER_RE.match(raw_line)
            if header_match:
                try:
                    parsed = json.loads(header_match.group(1))
                except json.JSONDecodeError as exc:
                    raise ValueError(f"Invalid x-gh-multiagent-workflow-types JSON header: {exc}") from exc
                if not isinstance(parsed, list) or any(not isinstance(x, str) or not x for x in parsed):
                    raise ValueError("x-gh-multiagent-workflow-types must be a JSON list of non-empty strings.")
                declared_types = parsed
                continue

        if block_scalar_indent is not None:
            if not raw_line.strip():
                continue
            raw_indent = len(raw_line) - len(raw_line.lstrip(" "))
            if raw_indent > block_scalar_indent:
                continue
            block_scalar_indent = None

        cleaned = _strip_yaml_comment(raw_line)
        stripped = cleaned.strip()
        if not stripped or stripped in ("---", "..."):
            continue

        saw_document_content = True
        indent = len(cleaned) - len(stripped)

        _, maybe_val = _split_key_value(stripped)
        if maybe_val and _BLOCK_SCALAR_RE.fullmatch(maybe_val):
            block_scalar_indent = indent

        if indent == 0:
            top_key, top_val = _split_key_value(stripped)
            key = _unquote(top_key)
            if key == "name":
                wf["name"] = _unquote(top_val)
                section = None
            elif key in ("on", "true"):
                current_event = None
                event_indent = None
                event_sub_indent = None
                current_event_list_key = None
                if top_val.startswith("[") and top_val.endswith("]"):
                    wf["on"] = {ev: {} for ev in _parse_inline_list(top_val)}
                    section = None
                elif top_val and not _BLOCK_SCALAR_RE.fullmatch(top_val):
                    wf["on"] = {_unquote(top_val): {}}
                    section = None
                else:
                    wf["on"] = {}
                    section = "on"
            elif key == "permissions":
                if top_val == "{}":
                    wf["permissions"] = {}
                    section = None
                elif top_val and not _BLOCK_SCALAR_RE.fullmatch(top_val):
                    wf["permissions"] = _unquote(top_val)
                    section = None
                else:
                    wf["permissions"] = {}
                    section = "permissions"
            elif key == "jobs":
                wf["jobs"] = {}
                current_job = None
                job_indent = None
                job_prop_indent = None
                in_job_permissions = False
                section = "jobs"
            else:
                section = "other"
            continue

        if section == "on":
            if event_indent is None:
                event_indent = indent
            if indent == event_indent:
                if stripped.startswith("- ") and current_event is None:
                    wf["on"][_unquote(stripped[2:])] = {}
                else:
                    ev_key, ev_val = _split_key_value(stripped)
                    if ev_key:
                        current_event = _unquote(ev_key)
                        wf["on"][current_event] = {}
                        event_sub_indent = None
                        current_event_list_key = None
                        if ev_val.startswith("[") and ev_val.endswith("]"):
                            wf["on"][current_event]["types"] = _parse_inline_list(ev_val)
            elif current_event is not None and indent > event_indent:
                if stripped.startswith("- "):
                    if current_event_list_key is not None:
                        wf["on"][current_event].setdefault(current_event_list_key, []).append(_unquote(stripped[2:]))
                else:
                    if event_sub_indent is None:
                        event_sub_indent = indent
                    if indent == event_sub_indent:
                        sub_key, sub_val = _split_key_value(stripped)
                        if sub_key:
                            sub_name = _unquote(sub_key)
                            current_event_list_key = None
                            if sub_val.startswith("[") and sub_val.endswith("]"):
                                wf["on"][current_event][sub_name] = _parse_inline_list(sub_val)
                            elif not sub_val:
                                wf["on"][current_event][sub_name] = []
                                current_event_list_key = sub_name
                            elif not _BLOCK_SCALAR_RE.fullmatch(sub_val):
                                wf["on"][current_event][sub_name] = _unquote(sub_val)
                    elif indent > event_sub_indent:
                        current_event_list_key = None

        elif section == "permissions":
            if isinstance(wf.get("permissions"), dict):
                perm_key, perm_val = _split_key_value(stripped)
                if perm_key and perm_val:
                    wf["permissions"][_unquote(perm_key)] = _unquote(perm_val)

        elif section == "jobs":
            if job_indent is None:
                job_indent = indent
            if indent == job_indent and not stripped.startswith("- "):
                job_key, _ = _split_key_value(stripped)
                if job_key:
                    current_job = _unquote(job_key)
                    wf["jobs"][current_job] = {}
                    job_prop_indent = None
                    in_job_permissions = False
            elif current_job is not None and indent > job_indent:
                if job_prop_indent is None and not stripped.startswith("- "):
                    job_prop_indent = indent
                if job_prop_indent is not None and indent == job_prop_indent and not stripped.startswith("- "):
                    in_job_permissions = False
                    prop_key, prop_val = _split_key_value(stripped)
                    prop_name = _unquote(prop_key)
                    if prop_name in ("name", "if", "runs-on") and prop_val and not _BLOCK_SCALAR_RE.fullmatch(prop_val):
                        wf["jobs"][current_job][prop_name] = _unquote(prop_val)
                    elif prop_name == "permissions":
                        if prop_val == "{}":
                            wf["jobs"][current_job]["permissions"] = {}
                        elif prop_val and not _BLOCK_SCALAR_RE.fullmatch(prop_val):
                            wf["jobs"][current_job]["permissions"] = _unquote(prop_val)
                        else:
                            wf["jobs"][current_job]["permissions"] = {}
                            in_job_permissions = True
                elif job_prop_indent is not None and indent > job_prop_indent and in_job_permissions:
                    perm_dict = wf["jobs"][current_job].get("permissions")
                    if isinstance(perm_dict, dict):
                        pk, pv = _split_key_value(stripped)
                        if pk and pv:
                            perm_dict[_unquote(pk)] = _unquote(pv)

    return declared_types, wf


def _validate_permissions_map(perms: object, ceiling: dict[str, int], context: str) -> None:
    if perms is None:
        return
    if isinstance(perms, str):
        raise ValueError(f"{context} must use explicit scoped permissions instead of {perms!r}.")
    if not isinstance(perms, dict):
        raise ValueError(f"{context} permissions must be a mapping.")
    for scope, level in perms.items():
        if not isinstance(level, str) or level not in _PERM_RANK:
            raise ValueError(f"{context} permission {scope!r} has invalid level {level!r}.")
        if _PERM_RANK[level] > ceiling.get(scope, 0):
            raise ValueError(f"{context} permission {scope}: {level} exceeds contracted ceiling.")


def validate_workflow_dict(wf: dict, declared_types: list[str], contract: dict = CONTRACT) -> None:
    """Validate a parsed GitHub Actions workflow dictionary against its declared workflow_types."""
    if not isinstance(wf, dict):
        raise ValueError("Workflow must be a dictionary.")
    if not isinstance(declared_types, list) or not declared_types:
        raise ValueError("Workflow must declare at least one x-gh-multiagent-workflow-types entry.")

    for wtype in declared_types:
        if wtype not in contract["workflow_types"]:
            raise ValueError(f"Unknown workflow_type {wtype!r}; allowed: {sorted(contract['workflow_types'])}.")

    triggers = wf.get("on") if "on" in wf else wf.get(True)
    if triggers is None:
        triggers = {}
    if isinstance(triggers, list):
        trigger_names = set(triggers)
    elif isinstance(triggers, dict):
        trigger_names = set(triggers.keys())
    else:
        trigger_names = {str(triggers)}

    if not trigger_names:
        raise ValueError("Workflow must define at least one 'on' trigger.")

    for wtype in declared_types:
        forbidden = set(contract["workflow_types"][wtype].get("forbidden_events") or ())
        if forbidden & set(contract["workflow_types"][wtype]["allowed_events"]):
            raise ValueError(f"Contract workflow type {wtype!r} both allows and forbids "
                             f"{sorted(forbidden & set(contract['workflow_types'][wtype]['allowed_events']))}.")
        if forbidden & trigger_names:
            raise ValueError(f"Workflow type {wtype!r} must never trigger on {sorted(forbidden & trigger_names)} "
                             "(zero-block: no pull_request or issues events).")

    union_allowed_events: set[str] = set()
    permission_ceiling: dict[str, int] = {}
    for wtype in declared_types:
        spec = contract["workflow_types"][wtype]
        union_allowed_events |= set(spec["allowed_events"])
        raw_ceiling = spec.get("max_permissions") or spec.get("permissions") or {}
        for scope, level in raw_ceiling.items():
            permission_ceiling[scope] = max(permission_ceiling.get(scope, 0), _PERM_RANK.get(str(level), 0))

    disallowed_union = trigger_names - union_allowed_events
    if disallowed_union:
        raise ValueError(f"Workflow types {declared_types} use disallowed triggers {sorted(disallowed_union)}.")

    _validate_permissions_map(wf.get("permissions"), permission_ceiling, f"Workflow {declared_types}")

    jobs = wf.get("jobs") or {}
    if not isinstance(jobs, dict):
        raise ValueError("Workflow 'jobs' must be a mapping.")
    for job_id, job_cfg in jobs.items():
        if isinstance(job_cfg, dict) and "permissions" in job_cfg:
            _validate_permissions_map(job_cfg["permissions"], permission_ceiling, f"Job {job_id!r}")

    for wtype in declared_types:
        spec = contract["workflow_types"][wtype]
        if len(declared_types) == 1:
            disallowed = trigger_names - set(spec["allowed_events"])
            if disallowed:
                raise ValueError(f"Workflow type {wtype!r} uses disallowed triggers {sorted(disallowed)}.")
        if "job_id" in spec and spec["job_id"] not in jobs:
            raise ValueError(f"Workflow type {wtype!r} requires job {spec['job_id']!r}.")
        if "required_pr_types" in spec:
            if "pull_request" not in trigger_names:
                raise ValueError(f"Workflow type {wtype!r} requires 'pull_request' trigger.")
            pr_cfg = triggers.get("pull_request") if isinstance(triggers, dict) else None
            actual_types = set((pr_cfg.get("types") or []) if isinstance(pr_cfg, dict) else [])
            missing_types = set(spec["required_pr_types"]) - actual_types
            if missing_types:
                raise ValueError(f"Workflow type {wtype!r} missing pull_request.types {sorted(missing_types)}.")
