"""Contract plans: Bottom-up plan testability rules and accepted test-runner gates."""
from __future__ import annotations

import json
import re
import shlex
from pathlib import Path, PurePosixPath

from ._base import CONTRACT


def validate_bottom_up_plan(plan: dict, contract: dict = CONTRACT) -> None:
    """Verify a v2 plan avoids untestable top-down-only schemes and limits manual work to token/secret entry."""
    if not isinstance(plan, dict):
        raise ValueError("Plan must be a JSON object.")
    disallowed = set(contract["planning_methodology_contract"]["disallowed_untestable_only_schemes"])
    allowed = set(contract["planning_methodology_contract"]["allowed_executable_schemes"])
    schemes = set(plan.get("planning_schemes") or [])
    if schemes & disallowed:
        raise ValueError(f"Plan uses disallowed untestable scheme(s) {sorted(schemes & disallowed)}; use bottom-up/test-driven/release schemes.")
    unknown = schemes - allowed
    if unknown:
        raise ValueError(f"Plan uses unknown planning_schemes {sorted(unknown)}.")
    runners = accepted_test_runners(contract)
    for task in plan.get("tasks", []):
        if task.get("execution") == "manual":
            title_and_body = (task.get("title", "") + " " + task.get("instructions", "")).lower()
            if not any(tok in title_and_body for tok in ("secret", "token", "api_key", "key", "credential", "pat")):
                raise ValueError(f"Manual task {task.get('key')!r} violates tokens_and_keys_only human involvement policy.")
            continue
        paths = task.get("paths") or []
        if not paths:
            raise ValueError(f"Agent task {task.get('key')!r} must own concrete repository paths.")
        if "test_command" in task:
            if not isinstance(task["test_command"], str) or not command_runs_test_gate(task["test_command"], runners):
                raise ValueError(
                    f"Agent task {task.get('key')!r} test_command {task['test_command']!r} must invoke an accepted test runner "
                    f"{runners} or plugin CLI check; empty and no-op commands are rejected."
                )
        elif not _acceptance_runs_test_gate(task.get("acceptance", ""), runners):
            raise ValueError(f"Agent task {task.get('key')!r} acceptance must include a concrete runnable test/CLI check.")


_PLUGIN_CLI_CHECKS = ("gh-multiagent", "gh_multiagent", "release_bundle.py", "repo_settings.py", "contract.py")
_ENV_ASSIGNMENT_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*=")
# `||`, `;`, `|` and `&` can hide a failing gate's exit status (`npm test || true`), so only `&&` may chain steps.
_MASKING_OPERATORS = frozenset({"||", ";", ";;", "|", "|&", "&"})


def accepted_test_runners(contract: dict) -> list[str]:
    return contract["planning_methodology_contract"].get("accepted_test_runners") or ["unittest", "pytest"]


def command_runs_test_gate(command: str, runners: list[str]) -> bool:
    """True when `command` is an `&&` chain with at least one step that invokes an accepted runner or plugin CLI check.

    Leading `VAR=value` assignments, `python[3] [-m]`, `npx` and `pnpm exec` are skipped, so
    `PYTHONPATH=x python3 -m unittest` matches `unittest` and `npx vitest` matches `vitest`. Only the step's head
    counts, so `echo npm test`, `true` or `:` never match. Any `||`, `;`, `|` or `&` rejects the whole command.
    """
    try:
        lexer = shlex.shlex(command or "", posix=True, punctuation_chars=True)
        lexer.whitespace_split = True
        tokens = list(lexer)
    except ValueError:
        return False
    if any(token in _MASKING_OPERATORS for token in tokens):
        return False
    steps: list[list[str]] = [[]]
    for token in tokens:
        if token == "&&":
            steps.append([])
        else:
            steps[-1].append(token)
    for step in steps:
        while step and _ENV_ASSIGNMENT_RE.match(step[0]):
            step.pop(0)
        if step[:1] in (["python"], ["python3"]):
            step = step[2:] if step[1:2] == ["-m"] else step[1:]
        if not step:
            continue
        if any(marker in PurePosixPath(step[0]).name for marker in _PLUGIN_CLI_CHECKS):
            return True
        heads = [step, step[1:] if step[0] == "npx" else [], step[2:] if step[:2] == ["pnpm", "exec"] else []]
        if any(head and head[: len(runner.split())] == runner.split() for head in heads for runner in runners):
            return True
    return False


def _acceptance_runs_test_gate(acceptance: str, runners: list[str]) -> bool:
    """Backticked commands must invoke a runner; prose outside backticks may name one (pre-v0.9.0 plans)."""
    if not isinstance(acceptance, str):
        return False
    if any(command_runs_test_gate(snippet, runners) for snippet in re.findall(r"`([^`]+)`", acceptance)):
        return True
    prose = re.sub(r"`[^`]*`", " ", acceptance)
    return any(re.search(r"(?<![\w-])" + re.escape(token) + r"(?![\w-])", prose) for token in (*runners, *_PLUGIN_CLI_CHECKS))


def _read_json_arg(path: Path, label: str) -> object:
    if not path.is_file():
        raise ValueError(f"{label} file does not exist: {path}")
    content = path.read_text(encoding="utf-8")
    if not content.strip():
        raise ValueError(f"{label} file is empty: {path}")
    return json.loads(content)
