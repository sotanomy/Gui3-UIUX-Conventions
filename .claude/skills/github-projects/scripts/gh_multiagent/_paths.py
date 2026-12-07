"""Location helpers that work in the src/ checkout, the legacy skill bridge, installed skills and wheels."""
from __future__ import annotations

from pathlib import Path

PACKAGE_DIR = Path(__file__).resolve().parent
IMPORT_ROOT = PACKAGE_DIR.parent
SCHEMAS_DIR = PACKAGE_DIR / "schemas"


def _ancestor(path: Path, n: int) -> Path | None:
    return path.parents[n] if len(path.parents) > n else None


def plugin_root() -> Path | None:
    """`plugins/github-multiagent` for a checkout (src/ layout or legacy skill layout); None when installed."""
    for candidate in (_ancestor(PACKAGE_DIR, 1), _ancestor(PACKAGE_DIR, 3)):
        if candidate is not None and (candidate / "registry").is_dir() and (candidate / "skills").is_dir():
            return candidate
    return None


def repo_root() -> Path | None:
    """The repository checkout holding `plugins/github-multiagent`, when there is one."""
    root = plugin_root()
    if root is None or root.parent.name != "plugins":
        return None
    return root.parent.parent


def legacy_scripts_dir() -> Path | None:
    """`skills/github-projects/scripts`: the pre-0.14 import root that keeps the legacy shims."""
    root = plugin_root()
    candidate = root / "skills/github-projects/scripts" if root else None
    return candidate if candidate and candidate.is_dir() else None
