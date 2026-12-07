"""Contract cli: `contract --self-check|--check-*` command line."""
from __future__ import annotations

import argparse
from pathlib import Path

from ._base import CONTRACT
from .validators import is_protected_path, is_workflow_label, validate_label, validate_quorum_verdict, validate_ruleset
from .plans import _read_json_arg, validate_bottom_up_plan
from .consistency import verify_schema_self_consistency


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Validate GitHub feature contract conformance.")
    parser.add_argument("--self-check", action="store_true")
    parser.add_argument("--check-label", metavar="LABEL")
    parser.add_argument("--check-ruleset", type=Path, metavar="JSON_FILE")
    parser.add_argument("--check-plan", type=Path, metavar="PLAN_JSON")
    parser.add_argument("--check-verdict", type=Path, metavar="VERDICT_JSON")
    args = parser.parse_args(argv)

    if args.check_label:
        validate_label(args.check_label)
    if args.check_ruleset:
        ruleset = _read_json_arg(args.check_ruleset, "Ruleset")
        if not isinstance(ruleset, dict):
            raise ValueError("Ruleset must be a JSON object.")
        validate_ruleset(ruleset)
    if args.check_plan:
        plan = _read_json_arg(args.check_plan, "Plan")
        if not isinstance(plan, dict):
            raise ValueError("Plan must be a JSON object.")
        validate_bottom_up_plan(plan)
    if args.check_verdict:
        validate_quorum_verdict(_read_json_arg(args.check_verdict, "Verdict"))
    if args.self_check or not any((args.check_label, args.check_ruleset, args.check_plan, args.check_verdict)):
        for name, meta in CONTRACT["labels"]["static"].items():
            validate_label(name, meta["color"])
            assert is_workflow_label(name), f"{name} must match workflow_exclusion_regex"
        assert is_workflow_label("complexity-m") and is_workflow_label("quorum-approved") and is_workflow_label("fix-round-2")
        assert is_protected_path(".github/workflows/quorum-auto-merge.yml")
        assert is_protected_path("plugins/github-multiagent/rules/github-work.md")
        assert is_protected_path("proofs/Safety.spec.lean")
        assert not is_protected_path("plugins/github-multiagent/skills/github-projects/scripts/gh_multiagent/contract.py")
        summary = verify_schema_self_consistency(CONTRACT)
        print(f"[OK] github-feature-contract v{CONTRACT['contract_version']} self-check passed. ({CONTRACT.get('schema_revision', 'base')}): {summary}")
    return 0
