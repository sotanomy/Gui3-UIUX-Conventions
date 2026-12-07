"""Run a repository's own `tools/dev/` programs (`doc_gen`, `repo_doctor`) from the CLI and MCP server (v0.14.0).

The documentation compiler and the repository doctor live in the checkout, not in the wheel: they read the checkout's
registry, manifests and Markdown. This module finds them for a workspace (default: the current directory, then the
checkout this package runs from) and loads them by path.
"""
from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

TOOLS = {"docs": "tools/dev/doc_gen.py", "doctor": "tools/dev/repo_doctor.py",
         # v0.14.1: the truthful release auditor (`check-release`, `release-audit`) lives in tools/ops/.
         "release-audit": "tools/ops/release_audit_and_sync.py", "check-release": "tools/ops/release_audit_and_sync.py"}
RELEASE_SUBCOMMANDS = ("run-release-sync", "check-release", "automerge-decision", "failure-alert", "merge-notes")


def find_workspace(start: str | Path | None = None) -> Path:
    """The first of `start`, its parents, or this package's checkout that contains `tools/dev/doc_gen.py`."""
    candidates = []
    if start is not None:
        base = Path(start).resolve()
        candidates += [base, *base.parents]
    from .._paths import repo_root
    root = repo_root()
    if root is not None:
        candidates.append(root)
    for candidate in candidates:
        if (candidate / TOOLS["docs"]).is_file():
            return candidate
    raise FileNotFoundError("No workspace with tools/dev/doc_gen.py found; pass --workspace PATH to a github-multiagent checkout.")


def load_tool(name: str, workspace: str | Path | None = None):
    """Import `tools/dev/<tool>.py` of the workspace under a private module name."""
    root = find_workspace(workspace if workspace is not None else Path.cwd())
    path = root / TOOLS[name]
    module_name = f"_gh_multiagent_workspace_{name.replace('-', '_')}"
    spec = importlib.util.spec_from_file_location(module_name, path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Could not load {path}")
    module = importlib.util.module_from_spec(spec)
    sys.modules[module_name] = module
    tools_dir = str(path.parent)
    added = tools_dir not in sys.path
    if added:
        sys.path.insert(0, tools_dir)
    try:
        spec.loader.exec_module(module)
    finally:
        if added and tools_dir in sys.path:
            sys.path.remove(tools_dir)
    return module, root


def run(name: str, argv: list[str]) -> int:
    """`gh-multiagent docs|doctor [--workspace PATH] ...` delegates to the workspace tool's own `main`."""
    workspace = None
    rest = list(argv)
    if "--workspace" in rest:
        at = rest.index("--workspace")
        if at + 1 >= len(rest):
            raise SystemExit("--workspace needs a PATH")
        workspace = rest[at + 1]
        del rest[at:at + 2]
    module, root = load_tool(name, workspace)
    if name == "check-release":
        return module.main(["check-release", *rest])
    if name == "release-audit":
        if not rest or rest[0] not in RELEASE_SUBCOMMANDS:
            rest = ["run-release-sync", *rest]
        if rest[0] == "run-release-sync" and "--workspace" not in rest:
            rest += ["--workspace", str(root)]
        return module.main(rest)
    return module.main([*rest, "--root", str(root)])
