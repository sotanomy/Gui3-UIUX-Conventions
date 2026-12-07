"""Canonical contract validator for GitHub Project boards, labels, issue types, rulesets, and workflows.

v0.14.0 splits the former 146 KB `contract.py` into submodules under the 40 KB module cone; this package re-exports
every public and private name so `gh_multiagent.contract` and `gh_multiagent.core.contract` behave as before.
`SCHEMA_PATH` stays patchable here: `load_contract()` reads it from this module.
"""
from __future__ import annotations

import copy
import json
from pathlib import Path

from . import _base
from ._base import (CONTRACT, HEX_COLOR_RE, SCHEMA_CANDIDATES, SCHEMA_PATH, WORKFLOW_LABEL_RE, _BLOCK_SCALAR_RE,
                    _FALLBACK_CONTRACT, _PERM_RANK, _WORKFLOW_TYPES_HEADER_RE)


def load_contract(path: Path | None = None) -> dict:
    """Load the canonical GitHub feature contract JSON, falling back to embedded data in bare wheel environments."""
    if path is not None:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    if SCHEMA_PATH.is_file():
        return json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    return copy.deepcopy(_FALLBACK_CONTRACT)


from .validators import (_ROOT_ANCHORED_PREFIXES, is_protected_path, is_workflow_label, validate_issue_type, validate_label, validate_project_push, validate_quorum_verdict, validate_ruleset, validate_status_update, validate_view_spec)
from .workflow_yaml import (_parse_inline_list, _split_key_value, _strip_yaml_comment, _unquote, _validate_permissions_map, parse_workflow_yaml, validate_workflow_dict)
from .plans import (_ENV_ASSIGNMENT_RE, _MASKING_OPERATORS, _PLUGIN_CLI_CHECKS, _acceptance_runs_test_gate, _read_json_arg, accepted_test_runners, command_runs_test_gate, validate_bottom_up_plan)
from .consistency import (_routing_and_tiers, load_taxonomy, validate_ponytail_Gate, validate_ponytail_gate, verify_schema_self_consistency, verify_taxonomy_agreement)
from .leases import (_normalize_utc, build_intent_broadcast, lease_is_live, parse_agent_group_lease, parse_lease_timestamp, validate_difficulty_profile)
from .missions import (_paths_overlap, board_neighbors, max_eligible_tier, parse_master_prompt, resolve_agent_mission, resolve_non_blocking_group_session, validate_item_relationship)
from .cli import (main)
