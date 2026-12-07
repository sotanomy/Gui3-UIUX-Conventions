"""Contract validators: Label, issue-type, Project push, view, status, quorum verdict, protected-path and ruleset validators."""
from __future__ import annotations

import fnmatch
import re
from pathlib import PurePosixPath

from ._base import CONTRACT, HEX_COLOR_RE, WORKFLOW_LABEL_RE


def validate_label(name: str, color: str | None = None, contract: dict = CONTRACT) -> dict:
    """Validate a GitHub Issue/PR label name (and optional 6-hex color) against the canonical contract."""
    if not isinstance(name, str) or not name or len(name) > contract["labels"]["max_length"]:
        raise ValueError(f"Label {name!r} must be a non-empty string of at most {contract['labels']['max_length']} characters.")
    if color is not None and (not isinstance(color, str) or not HEX_COLOR_RE.fullmatch(color)):
        raise ValueError(f"Label color {color!r} must be a 6-character hexadecimal string.")

    static = contract["labels"]["static"]
    if name in static:
        expected_color = static[name]["color"]
        if color is not None and color.upper() != expected_color.upper():
            raise ValueError(f"Static label {name!r} must use color {expected_color}, got {color}.")
        return {"name": name, "color": expected_color, "kind": "static"}

    for prefix, spec in contract["labels"]["prefixed"].items():
        if not name.startswith(prefix):
            continue
        suffix = name[len(prefix):]
        if "pattern" in spec:
            if not re.fullmatch(spec["pattern"], name):
                raise ValueError(f"Label {name!r} violates pattern {spec['pattern']}.")
            expected_color = spec["color"]
        else:
            if suffix not in spec["values"]:
                raise ValueError(f"Label {name!r} uses unknown {prefix}* value {suffix!r}; allowed: {spec['values']}.")
            expected_color = spec["colors"][suffix] if "colors" in spec else spec["color"]
        if color is not None and color.upper() != expected_color.upper():
            raise ValueError(f"Prefixed label {name!r} must use color {expected_color}, got {color}.")
        return {"name": name, "color": expected_color, "kind": prefix.rstrip("-")}

    raise ValueError(f"Uncontracted workflow/board label {name!r}. Register it in github-feature-contract.json first.")


def is_workflow_label(name: str) -> bool:
    """True if a label belongs to the orchestration/quorum contract and must be excluded from domain orphan clustering."""
    if not isinstance(name, str):
        return False
    return bool(WORKFLOW_LABEL_RE.match(name.strip().lower()))


def validate_issue_type(issue_type: str, child_count: int = 0, contract: dict = CONTRACT) -> str:
    """Validate a GitHub Issue Type name and enforce leaf-only sub-issue invariants."""
    allowed = contract["issue_types"]["allowed"]
    if not isinstance(issue_type, str) or issue_type not in allowed:
        raise ValueError(f"Issue type {issue_type!r} is not in contract {allowed}.")
    if type(child_count) is not int or child_count < 0:
        raise ValueError(f"child_count must be a non-negative integer, got {child_count!r}.")
    if issue_type in contract["issue_types"]["leaf_only"] and child_count > 0:
        raise ValueError(f"Leaf-only issue type {issue_type!r} cannot contain sub-issues (got {child_count}).")
    return issue_type


def validate_project_push(
    status: str,
    tier: str | None = None,
    *,
    role: str | None = None,
    risk_class: str | None = None,
    agent_group: str | None = None,
    ponytail_mode: str | None = None,
    contract: dict = CONTRACT,
) -> dict:
    """Validate field values before mutating a GitHub Projects v2 card (v0.6.0 + v0.7.0 multi-group superset)."""
    fields = contract["project_boards"]["fields"]
    allowed_status = fields["Status"]["options"]
    if not isinstance(status, str) or status not in allowed_status:
        raise ValueError(f"Project Status {status!r} violates contract options {allowed_status}.")
    result = {"Status": status}
    if tier is not None:
        allowed_tier = fields["Tier"]["options"]
        if not isinstance(tier, str) or tier not in allowed_tier:
            raise ValueError(f"Project Tier {tier!r} violates contract options {allowed_tier}.")
        result["Tier"] = tier
    if role is not None:
        if not isinstance(role, str) or role not in fields["Role"]["options"]:
            raise ValueError(f"Invalid Role {role!r}.")
        result["Role"] = role
    if risk_class is not None:
        if not isinstance(risk_class, str) or risk_class not in fields["Risk_Class"]["options"]:
            raise ValueError(f"Invalid Risk_Class {risk_class!r}.")
        result["Risk_Class"] = risk_class
    if agent_group is not None:
        if not isinstance(agent_group, str) or not re.fullmatch(fields["Agent_Group"]["pattern"], agent_group):
            raise ValueError(f"Invalid Agent_Group lease stamp {agent_group!r}.")
        result["Agent_Group"] = agent_group
    if ponytail_mode is not None:
        if not isinstance(ponytail_mode, str) or ponytail_mode not in fields["Ponytail_Mode"]["options"]:
            raise ValueError(f"Invalid Ponytail_Mode {ponytail_mode!r}.")
        result["Ponytail_Mode"] = ponytail_mode
    return result


def validate_view_spec(view_type: str, layout: str, contract: dict = CONTRACT) -> dict:
    """Validate a saved Project view key and layout against the 22 canonical view specifications."""
    views = contract["project_boards"]["views"]
    if not isinstance(view_type, str) or view_type not in views:
        raise ValueError(f"Unknown board view type {view_type!r}; allowed: {sorted(views)}.")
    if not isinstance(layout, str) or layout not in contract["project_boards"]["layouts"]:
        raise ValueError(f"Invalid Project view layout {layout!r}.")
    expected = views[view_type]
    if expected["layout"] != layout:
        raise ValueError(f"View {view_type!r} requires layout {expected['layout']!r}, got {layout!r}.")
    return expected


def validate_status_update(status: str, body: str, contract: dict = CONTRACT) -> None:
    """Validate a GitHub Projects v2 status update enum and UTF-8 payload byte size."""
    spec = contract["project_boards"]["status_updates"]
    if not isinstance(status, str) or status not in spec["statuses"]:
        raise ValueError(f"Project status update {status!r} must be one of {spec['statuses']}.")
    if not isinstance(body, str):
        raise ValueError("Project status update body must be a string.")
    size = len(body.encode("utf-8"))
    if size > spec["max_body_bytes"]:
        raise ValueError(f"Project status update body ({size} bytes) exceeds {spec['max_body_bytes']} bytes.")


def validate_quorum_verdict(verdict: object, contract: dict = CONTRACT) -> dict:
    """Validate a judge verdict JSON object against the Quorum Verdict Contract."""
    spec = contract["markers_and_payloads"]["quorum_verdict"]
    allowed_keys = set(spec["required"]) | set(spec["optional"])
    if not isinstance(verdict, dict):
        raise ValueError("Quorum verdict must be a JSON object.")
    missing = set(spec["required"]) - set(verdict)
    extra = set(verdict) - allowed_keys
    if missing or extra:
        raise ValueError(f"Quorum verdict keys invalid (missing={sorted(missing)}, extra={sorted(extra)}).")
    if type(verdict["approve"]) is not bool:
        raise ValueError("Quorum verdict 'approve' must be a strict boolean.")
    issues = verdict["blocking_issues"]
    if not isinstance(issues, list) or any(not isinstance(item, str) or not item.strip() for item in issues):
        raise ValueError("Quorum verdict 'blocking_issues' must be a list of non-empty strings.")
    if not verdict["approve"] and not issues:
        raise ValueError("A rejecting Quorum verdict (approve=false) must list at least one blocking issue.")
    if "skipped" in verdict and type(verdict["skipped"]) is not bool:
        raise ValueError("Quorum verdict 'skipped' must be a strict boolean when present.")
    for opt_str in ("vendor", "model"):
        if opt_str in verdict and (not isinstance(verdict[opt_str], str) or not verdict[opt_str].strip()):
            raise ValueError(f"Quorum verdict {opt_str!r} must be a non-empty string when present.")
    if "rollback_verified" in verdict and type(verdict["rollback_verified"]) is not bool:
        raise ValueError("Quorum verdict 'rollback_verified' must be a strict boolean when present.")
    if "risk_class" in verdict:
        risk_classes = ((contract.get("difficulty_taxonomy") or {}).get("risk_classes")) or {}
        val = verdict["risk_class"]
        if not isinstance(val, str) or not val.strip() or (risk_classes and val not in risk_classes):
            raise ValueError(f"Quorum verdict 'risk_class' invalid: {val!r}.")
    if "ponytail_rung" in verdict:
        rungs = (((contract.get("sota_foundations") or {}).get("ponytail_simplicity_ladder") or {}).get("rungs")) or []
        valid_rungs = {r["rung"] for r in rungs if isinstance(r, dict) and "rung" in r}
        val = verdict["ponytail_rung"]
        if not isinstance(val, str) or not val.strip() or (valid_rungs and val not in valid_rungs):
            raise ValueError(f"Quorum verdict 'ponytail_rung' invalid: {val!r}.")
    if "four_clause_findings" in verdict:
        findings = verdict["four_clause_findings"]
        if not isinstance(findings, list):
            raise ValueError("Quorum verdict 'four_clause_findings' must be a list when present.")
        req_clauses = (
            (((contract.get("sota_foundations") or {}).get("ponytail_simplicity_ladder") or {}).get("four_clause_review_schema") or {}).get("required_fields")
            or []
        )
        for idx, finding in enumerate(findings):
            if not isinstance(finding, dict):
                raise ValueError(f"Quorum verdict four_clause_findings[{idx}] must be an object.")
            if req_clauses:
                missing_clauses = [k for k in req_clauses if not isinstance(finding.get(k), str) or not finding[k].strip()]
                if missing_clauses:
                    raise ValueError(f"Quorum verdict four_clause_findings[{idx}] missing required clauses: {missing_clauses}.")
    return verdict


_ROOT_ANCHORED_PREFIXES = frozenset({".claude/agents", ".codex", "agents"})


def is_protected_path(path: str, contract: dict = CONTRACT) -> bool:
    """Return True if a repository file path touches a protected control-plane or L5 formal specification path."""
    if not isinstance(path, str) or not path.strip():
        return False
    norm = str(PurePosixPath(path.strip().replace("\\", "/"))).lstrip("/")
    if not norm or norm == ".":
        return False
    name = PurePosixPath(norm).name
    for pattern in contract["delivery_and_ruleset"]["protected_paths"]:
        if pattern.endswith("/**"):
            prefix = pattern[:-3].strip("/")
            if prefix in _ROOT_ANCHORED_PREFIXES:
                if norm == prefix or norm.startswith(prefix + "/"):
                    return True
            elif norm == prefix or norm.startswith(prefix + "/") or ("/" + prefix + "/") in ("/" + norm):
                return True
        elif "/" in pattern:
            if fnmatch.fnmatch(norm, pattern):
                return True
        elif fnmatch.fnmatch(norm, pattern) or fnmatch.fnmatch(name, pattern):
            return True
    return False


def validate_ruleset(ruleset: dict, contract: dict = CONTRACT) -> dict:
    """Validate a GitHub repository branch ruleset payload for zero-tap Quorum squash auto-merge."""
    if not isinstance(ruleset, dict):
        raise ValueError("Ruleset must be a JSON object.")
    spec = contract["delivery_and_ruleset"]
    if ruleset.get("target") != "branch" or ruleset.get("enforcement") != "active":
        raise ValueError("Main ruleset must target 'branch' with enforcement 'active'.")

    conditions = ruleset.get("conditions")
    ref_name = conditions.get("ref_name") if isinstance(conditions, dict) else None
    includes = ref_name.get("include") if isinstance(ref_name, dict) else None
    if not isinstance(includes, list) or "~DEFAULT_BRANCH" not in includes:
        raise ValueError("Main ruleset conditions.ref_name.include must contain '~DEFAULT_BRANCH'.")

    raw_rules = ruleset.get("rules")
    if not isinstance(raw_rules, list):
        raise ValueError("Main ruleset 'rules' must be a list.")
    by_type = {rule["type"]: rule for rule in raw_rules if isinstance(rule, dict) and "type" in rule}
    for required_rule in ("deletion", "non_fast_forward", "pull_request", "required_status_checks"):
        if required_rule not in by_type:
            raise ValueError(f"Ruleset is missing required rule {required_rule!r}.")
    if "merge_queue" in by_type:
        raise ValueError("Ruleset must not enable 'merge_queue' for zero-tap squash auto-merge.")

    pr_params = by_type["pull_request"].get("parameters") or {}
    if pr_params.get("required_approving_review_count") != spec["required_approving_review_count"]:
        raise ValueError("Ruleset required_approving_review_count must be 0 so Quorum status check gates merges without human clicks.")
    if pr_params.get("allowed_merge_methods") != spec["quorum_allowed_merge_methods"]:
        raise ValueError(f"Ruleset allowed_merge_methods must be {spec['quorum_allowed_merge_methods']}.")

    rsc_params = by_type["required_status_checks"].get("parameters") or {}
    raw_checks = rsc_params.get("required_status_checks")
    if not isinstance(raw_checks, list):
        raise ValueError("Ruleset required_status_checks.parameters.required_status_checks must be a list.")
    checks = {c["context"] for c in raw_checks if isinstance(c, dict) and isinstance(c.get("context"), str)}
    expected_checks = set(spec["required_status_checks"])
    if not expected_checks.issubset(checks):
        raise ValueError(f"Ruleset required_status_checks {sorted(checks)} missing {sorted(expected_checks - checks)}.")
    return ruleset
