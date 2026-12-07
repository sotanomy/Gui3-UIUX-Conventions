"""Contract base state: schema location, embedded fallback, the loaded CONTRACT and shared regexes."""
from __future__ import annotations

import copy
import json
import re
from pathlib import Path

from ..._paths import SCHEMAS_DIR
from . import _fallback_1, _fallback_2, _fallback_3

SCHEMA_CANDIDATES = (
    Path(__file__).resolve().parent / "github-feature-contract.json",
    SCHEMAS_DIR / "github-feature-contract.json",
)
SCHEMA_PATH = next((p for p in SCHEMA_CANDIDATES if p.is_file()), SCHEMA_CANDIDATES[-1])

_FALLBACK_CONTRACT: dict = json.loads(_fallback_1.TEXT + _fallback_2.TEXT + _fallback_3.TEXT)

def load_contract(path: Path | None = None) -> dict:
    """Load the canonical GitHub feature contract JSON, falling back to embedded data in bare wheel environments."""
    if path is not None:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    if SCHEMA_PATH.is_file():
        return json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    return copy.deepcopy(_FALLBACK_CONTRACT)


CONTRACT = load_contract()
WORKFLOW_LABEL_RE = re.compile(CONTRACT["labels"]["workflow_exclusion_regex"])
HEX_COLOR_RE = re.compile(r"^[0-9A-Fa-f]{6}$")

_PERM_RANK = {"none": 0, "read": 1, "write": 2}
_WORKFLOW_TYPES_HEADER_RE = re.compile(r"^\s*#\s*x-gh-multiagent-workflow-types\s*:\s*(\[.*\])\s*$")
_BLOCK_SCALAR_RE = re.compile(r"^[|>][+-]?\d*$")
