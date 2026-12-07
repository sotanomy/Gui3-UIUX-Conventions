#!/usr/bin/env python3
"""Ponytail 7-rung simplicity ladder, 4-clause review findings, shortcut debt harvester, and mock-stub wave decoupler."""
from __future__ import annotations

import ast
import hashlib
import json
import keyword
import math
import os
import re
from pathlib import Path
from typing import Iterable

__all__ = [
    "DEFAULT_SHORTCUT_EXTENSIONS",
    "IGNORED_DIRS",
    "KNOWN_RISK_FOOTER_PREFIX",
    "NEVER_CUT_GUARDS",
    "RUNG_DESCRIPTIONS",
    "RUNG_INDEX",
    "RUNG_ORDER",
    "SKIPPED_FOOTER_PREFIX",
    "finding_dict",
    "format_completion_footer",
    "format_finding",
    "format_shortcut_ledger",
    "generate_mock_stub",
    "harvest_shortcuts",
    "parse_finding",
    "rung_rank",
    "select_lowest_rung",
    "truncate_utf8",
    "validate_completion_footer",
    "validate_rung",
]

RUNG_ORDER: tuple[str, ...] = (
    "R0-yagni",
    "R1-codebase-reuse",
    "R2-stdlib",
    "R3-native-platform",
    "R4-installed-dep",
    "R5-one-line",
    "R6-minimum-viable",
)
RUNG_INDEX: dict[str, int] = {rung: idx for idx, rung in enumerate(RUNG_ORDER)}
RUNG_DESCRIPTIONS: dict[str, str] = {
    "R0-yagni": "Delete unused or speculative code instead of maintaining it.",
    "R1-codebase-reuse": "Reuse an existing repository module or helper.",
    "R2-stdlib": "Replace bespoke implementation with Python standard library.",
    "R3-native-platform": "Delegate to native GitHub, OS, or platform capabilities.",
    "R4-installed-dep": "Reuse an already-installed dependency without adding bloat.",
    "R5-one-line": "Collapse unnecessary abstraction into a direct single line.",
    "R6-minimum-viable": "Minimum viable code preserving validation, security, data-loss guards, and tests.",
}
NEVER_CUT_GUARDS: tuple[str, ...] = (
    "validation",
    "data_loss_guards",
    "security",
    "tests",
)

SKIPPED_FOOTER_PREFIX = "Skipped/Unchecked:"
KNOWN_RISK_FOOTER_PREFIX = "Known Risk / Shortcuts:"

IGNORED_DIRS: frozenset[str] = frozenset(
    {
        ".git",
        "__pycache__",
        ".venv",
        "venv",
        ".pytest_cache",
        ".mypy_cache",
        ".ruff_cache",
        ".tox",
        "node_modules",
    }
)
DEFAULT_SHORTCUT_EXTENSIONS: tuple[str, ...] = (
    ".py",
    ".md",
    ".txt",
    ".rst",
    ".sh",
    ".bash",
    ".yml",
    ".yaml",
    ".toml",
    ".json",
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".lean",
    ".mdc",
)

_SHORTCUT_MARKER_RE = re.compile(
    r"(?:^|(?<=[\s#/*(\[]))shortcut:(?![`'\"\\])[ \t]*(?P<text>\S.*)$",
    re.IGNORECASE,
)
_ISSUE_REF_RE = re.compile(r"(?:^|[\s(\[,])#([1-9][0-9]*)\b")
_GROUP_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*(?:#[A-Za-z0-9][A-Za-z0-9._-]*)?$")


def truncate_utf8(text: str, max_bytes: int) -> str:
    """Truncate text cleanly at a UTF-8 character boundary so encoded bytes <= max_bytes."""
    if not isinstance(text, str):
        raise ValueError("text must be a string.")
    if type(max_bytes) is not int:
        raise ValueError(f"max_bytes must be an integer, got {max_bytes!r}.")
    if max_bytes <= 0:
        return ""
    encoded = text.encode("utf-8")
    if len(encoded) <= max_bytes:
        return text
    return encoded[:max_bytes].decode("utf-8", errors="ignore")


def validate_rung(rung: str) -> str:
    """Validate that a rung name belongs to the canonical Ponytail R0..R6 simplicity ladder."""
    if not isinstance(rung, str) or rung not in RUNG_INDEX:
        raise ValueError(f"Invalid Ponytail rung {rung!r}; expected one of {list(RUNG_ORDER)}.")
    return rung


def rung_rank(rung: str) -> int:
    """Return the 0-based simplicity rank (0 = simplest R0-yagni, 6 = R6-minimum-viable)."""
    return RUNG_INDEX[validate_rung(rung)]


def select_lowest_rung(candidates: Iterable[str]) -> str:
    """Validate every candidate rung and select the lowest (simplest) rung on the R0..R6 ladder."""
    if isinstance(candidates, (str, bytes)) or not isinstance(candidates, Iterable):
        raise ValueError("candidates must be a non-empty iterable of Ponytail rung strings.")
    validated = [validate_rung(item) for item in candidates]
    if not validated:
        raise ValueError("candidates must contain at least one Ponytail rung.")
    return min(validated, key=RUNG_INDEX.__getitem__)


def _require_clause(value: object, field_name: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Finding {field_name!r} must be a non-empty string.")
    cleaned = value.strip()
    if "\n" in cleaned or "\r" in cleaned:
        raise ValueError(f"Finding {field_name!r} must be single-line text.")
    return cleaned


def format_finding(
    location: str,
    what_it_does: str,
    what_goes_wrong: str,
    how_to_fix: str,
    cost_of_inaction: str,
) -> str:
    """Format a 4-clause Ponytail senior review finding."""
    loc = _require_clause(location, "location")
    does = _require_clause(what_it_does, "what_it_does")
    wrong = _require_clause(what_goes_wrong, "what_goes_wrong")
    fix = _require_clause(how_to_fix, "how_to_fix")
    cost = _require_clause(cost_of_inaction, "cost_of_inaction")
    return f"{loc}: {does} -> {wrong} -> {fix} -> {cost}"


def parse_finding(text: str) -> dict[str, str]:
    """Parse `<location>: <what_it_does> -> <what_goes_wrong> -> <how_to_fix> -> <cost_of_inaction>`."""
    if not isinstance(text, str) or not text.strip():
        raise ValueError("Finding text must be a non-empty string.")
    line = text.strip()
    if "\n" in line or "\r" in line:
        raise ValueError("Finding text must be a single line.")
    loc, sep, rest = line.partition(": ")
    if not sep or not loc.strip():
        raise ValueError(f"Finding text missing '<location>: ' prefix: {text!r}")
    clauses = [part.strip() for part in rest.split(" -> ")]
    if len(clauses) != 4 or any(not part for part in clauses):
        raise ValueError(
            f"Finding text must have exactly 4 ' -> '-separated non-empty clauses: {text!r}"
        )
    return {
        "location": loc.strip(),
        "what_it_does": clauses[0],
        "what_goes_wrong": clauses[1],
        "how_to_fix": clauses[2],
        "cost_of_inaction": clauses[3],
    }


def finding_dict(
    location: str,
    what_it_does: str | None = None,
    what_goes_wrong: str | None = None,
    how_to_fix: str | None = None,
    cost_of_inaction: str | None = None,
    *,
    rung: str | None = None,
) -> dict[str, str]:
    """Build a validated 4-clause finding dict from fields or parse a formatted finding string."""
    if (
        what_it_does is None
        and what_goes_wrong is None
        and how_to_fix is None
        and cost_of_inaction is None
    ):
        result = parse_finding(location)
    else:
        result = {
            "location": _require_clause(location, "location"),
            "what_it_does": _require_clause(what_it_does, "what_it_does"),
            "what_goes_wrong": _require_clause(what_goes_wrong, "what_goes_wrong"),
            "how_to_fix": _require_clause(how_to_fix, "how_to_fix"),
            "cost_of_inaction": _require_clause(cost_of_inaction, "cost_of_inaction"),
        }
    if rung is not None:
        result["rung"] = validate_rung(rung)
    return result


def _normalize_footer_item(value: object, field_name: str) -> str:
    if isinstance(value, (list, tuple)):
        parts = [str(item).strip() for item in value if isinstance(item, str) and item.strip()]
        if not parts:
            raise ValueError(f"{field_name} list must contain at least one non-empty string.")
        joined = "; ".join(parts)
    elif isinstance(value, str):
        joined = value.strip()
    else:
        raise ValueError(f"{field_name} must be a non-empty string or list of strings.")
    if not joined:
        raise ValueError(f"{field_name} must be non-empty.")
    if "\n" in joined or "\r" in joined:
        raise ValueError(f"{field_name} must fit on a single line.")
    return joined


def format_completion_footer(
    skipped_unchecked: str | list[str] | tuple[str, ...],
    known_risk_shortcuts: str | list[str] | tuple[str, ...],
) -> str:
    """Format the mandatory 2-line Ponytail completion footer."""
    skipped = _normalize_footer_item(skipped_unchecked, "skipped_unchecked")
    risks = _normalize_footer_item(known_risk_shortcuts, "known_risk_shortcuts")
    return f"{SKIPPED_FOOTER_PREFIX} {skipped}\n{KNOWN_RISK_FOOTER_PREFIX} {risks}"


def validate_completion_footer(text: str) -> dict[str, str]:
    """Validate that text ends with the mandatory 2-line Ponytail completion footer."""
    if not isinstance(text, str) or not text.strip():
        raise ValueError("Completion footer text must be a non-empty string.")
    non_empty = [line.strip() for line in text.splitlines() if line.strip()]
    if len(non_empty) < 2:
        raise ValueError(
            "Completion footer must end with both 'Skipped/Unchecked:' and 'Known Risk / Shortcuts:' lines."
        )
    skipped_line, risk_line = non_empty[-2], non_empty[-1]
    if not skipped_line.startswith(SKIPPED_FOOTER_PREFIX):
        raise ValueError(f"Expected '{SKIPPED_FOOTER_PREFIX}' line before final line, got {skipped_line!r}.")
    if not risk_line.startswith(KNOWN_RISK_FOOTER_PREFIX):
        raise ValueError(f"Expected final line starting with '{KNOWN_RISK_FOOTER_PREFIX}', got {risk_line!r}.")
    skipped_val = skipped_line[len(SKIPPED_FOOTER_PREFIX):].strip()
    risk_val = risk_line[len(KNOWN_RISK_FOOTER_PREFIX):].strip()
    if not skipped_val:
        raise ValueError(f"'{SKIPPED_FOOTER_PREFIX}' value cannot be empty.")
    if not risk_val:
        raise ValueError(f"'{KNOWN_RISK_FOOTER_PREFIX}' value cannot be empty.")
    return {
        "skipped_unchecked": skipped_val,
        "known_risk_shortcuts": risk_val,
    }


def _normalize_extensions(extensions: Iterable[str] | None) -> set[str]:
    if extensions is None:
        raw = DEFAULT_SHORTCUT_EXTENSIONS
    else:
        if isinstance(extensions, (str, bytes)) or not isinstance(extensions, Iterable):
            raise ValueError("extensions must be an iterable of file extensions or None.")
        raw = extensions
    normalized: set[str] = set()
    for ext in raw:
        if not isinstance(ext, str) or not ext.strip():
            raise ValueError(f"Invalid file extension {ext!r}.")
        val = ext.strip().lower()
        normalized.add(val if val.startswith(".") else "." + val)
    return normalized


def harvest_shortcuts(
    workspace: Path | str,
    *,
    extensions: Iterable[str] | None = None,
) -> list[dict[str, object]]:
    """Walk repository source/test/doc files cleanly and extract `shortcut:` debt markers."""
    root = Path(workspace)
    if not root.is_dir():
        raise ValueError(f"Workspace path must be an existing directory: {workspace!r}")
    allowed_exts = _normalize_extensions(extensions)
    if not allowed_exts:
        return []

    root_resolved = root.resolve()
    items: list[dict[str, object]] = []
    for dirpath, dirnames, filenames in os.walk(root_resolved, followlinks=False):
        dirnames[:] = sorted(
            d for d in dirnames if d not in IGNORED_DIRS and not d.endswith(".egg-info")
        )
        for fname in sorted(filenames):
            fpath = Path(dirpath) / fname
            if fpath.is_symlink():
                continue
            if fpath.suffix.lower() not in allowed_exts:
                continue
            try:
                raw = fpath.read_bytes()
            except OSError:
                continue
            if b"\x00" in raw:
                continue
            try:
                text = raw.decode("utf-8")
            except UnicodeDecodeError:
                continue

            rel_path = fpath.relative_to(root_resolved).as_posix()
            for lineno, line in enumerate(text.splitlines(), start=1):
                match = _SHORTCUT_MARKER_RE.search(line)
                if not match:
                    continue
                marker_text = match.group("text").strip()
                for closing in ("-->", "*/"):
                    if marker_text.endswith(closing):
                        marker_text = marker_text[: -len(closing)].strip()
                if not marker_text:
                    continue
                issue_match = _ISSUE_REF_RE.search(marker_text)
                issue_num = int(issue_match.group(1)) if issue_match else None
                issue_ref = f"#{issue_num}" if issue_num is not None else None
                items.append(
                    {
                        "path": rel_path,
                        "line": lineno,
                        "issue_ref": issue_ref,
                        "issue": issue_num,
                        "text": marker_text,
                    }
                )
    return items


def format_shortcut_ledger(items: list[dict[str, object]], max_bytes: int = 4096) -> str:
    """Format harvested shortcut markers into compact Markdown strictly within max_bytes UTF-8."""
    if type(max_bytes) is not int or max_bytes <= 0:
        raise ValueError(f"max_bytes must be a positive integer, got {max_bytes!r}.")
    if not isinstance(items, list):
        raise ValueError("items must be a list of shortcut records.")

    header = "### Ponytail Shortcut Debt Ledger\n\n"
    if not items:
        empty_body = f"{header}_0 shortcut markers found._\n"
        return truncate_utf8(empty_body, max_bytes)

    table_header = "| Location | Issue | Shortcut |\n| --- | --- | --- |\n"
    rows: list[str] = []
    for item in items:
        path = str(item.get("path", "")).replace("|", "\\|")
        line = item.get("line", 0)
        ref = item.get("issue_ref")
        if not ref and isinstance(item.get("issue"), int):
            ref = f"#{item['issue']}"
        ref_cell = str(ref) if ref else "—"
        text = " ".join(str(item.get("text", "")).splitlines()).replace("|", "\\|").strip()
        rows.append(f"| `{path}:{line}` | {ref_cell} | {text} |\n")

    full_body = header + table_header + "".join(rows)
    if len(full_body.encode("utf-8")) <= max_bytes:
        return full_body

    kept: list[str] = []
    for idx, row in enumerate(rows):
        remaining = len(rows) - (idx + 1)
        note = f"\n_... {remaining} more shortcut(s) truncated at {max_bytes} bytes._\n" if remaining else ""
        candidate = header + table_header + "".join(kept) + row + note
        if len(candidate.encode("utf-8")) <= max_bytes:
            kept.append(row)
        else:
            break

    remaining = len(rows) - len(kept)
    note = f"\n_... {remaining} more shortcut(s) truncated at {max_bytes} bytes._\n"
    if kept:
        out = header + table_header + "".join(kept) + note
    else:
        out = header + note
    if len(out.encode("utf-8")) <= max_bytes:
        return out
    return truncate_utf8(out, max_bytes)


def _require_identifier(name: object, label: str) -> str:
    if not isinstance(name, str) or not name.strip():
        raise ValueError(f"{label} must be a non-empty string.")
    cleaned = name.strip()
    if any(ch in cleaned for ch in ("\n", "\r", "\x00")):
        raise ValueError(f"{label} cannot contain control characters or newlines.")
    if not cleaned.isidentifier() or keyword.iskeyword(cleaned):
        raise ValueError(f"{label} must be a valid non-keyword Python identifier: {name!r}")
    return cleaned


def _to_pascal_case(name: str) -> str:
    parts = [part for part in re.split(r"[^A-Za-z0-9]+", name.strip()) if part]
    if not parts:
        return "MockStub"
    joined = "".join(p[:1].upper() + p[1:] for p in parts)
    if joined[0].isdigit():
        joined = "_" + joined
    if keyword.iskeyword(joined) or not joined.isidentifier():
        return "MockStub"
    return joined


def _to_snake_case(name: str) -> str:
    s1 = re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", name.strip())
    s2 = re.sub(r"[^A-Za-z0-9]+", "_", s1).strip("_").lower()
    if not s2 or s2[0].isdigit():
        s2 = f"_{s2}"
    if keyword.iskeyword(s2) or not s2.isidentifier():
        return "mock_stub"
    return s2


def _default_return_expr(spec: object) -> str:
    if isinstance(spec, dict):
        if "default" in spec:
            return repr(spec["default"])
        if "return_value" in spec:
            return repr(spec["return_value"])
        ret_type = str(spec.get("returns", "")).strip().lower()
        base_type = ret_type.split("[", 1)[0].split("|", 1)[0].strip()
        type_defaults = {
            "dict": "{}",
            "list": "[]",
            "bool": "True",
            "int": "0",
            "float": "0.0",
            "str": "''",
            "none": "None",
        }
        if base_type in type_defaults:
            return type_defaults[base_type]
    return "None"


def _validate_safe_annotation_ast(node: ast.AST) -> None:
    if isinstance(node, ast.Constant):
        if node.value is None or node.value is Ellipsis or isinstance(node.value, (str, int, bool)):
            return
        raise ValueError(f"Unsupported constant in type annotation: {node.value!r}")
    if isinstance(node, ast.Name):
        return
    if isinstance(node, ast.Attribute):
        _validate_safe_annotation_ast(node.value)
        return
    if isinstance(node, ast.Subscript):
        _validate_safe_annotation_ast(node.value)
        _validate_safe_annotation_ast(node.slice)
        return
    if isinstance(node, (ast.Tuple, ast.List)):
        for elt in node.elts:
            _validate_safe_annotation_ast(elt)
        return
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.BitOr):
        _validate_safe_annotation_ast(node.left)
        _validate_safe_annotation_ast(node.right)
        return
    raise ValueError(f"Disallowed AST expression in signature annotation: {ast.dump(node)}")


def _validate_safe_default_ast(node: ast.AST) -> None:
    if isinstance(node, ast.Constant):
        if isinstance(node.value, float) and not math.isfinite(node.value):
            raise ValueError("Non-finite float literal disallowed in signature default.")
        if node.value is None or node.value is Ellipsis or isinstance(node.value, (bool, int, float, str, bytes)):
            return
        raise ValueError(f"Disallowed constant in signature default: {node.value!r}")
    if isinstance(node, ast.Name):
        if node.id in ("None", "True", "False"):
            return
        raise ValueError(f"Non-literal name {node.id!r} disallowed in signature default.")
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.UAdd, ast.USub)):
        if (
            isinstance(node.operand, ast.Constant)
            and isinstance(node.operand.value, (int, float))
            and not isinstance(node.operand.value, bool)
        ):
            if isinstance(node.operand.value, float) and not math.isfinite(node.operand.value):
                raise ValueError("Non-finite float literal disallowed in signature default.")
            return
        raise ValueError("Unary op in signature default must wrap a finite numeric constant.")
    if isinstance(node, (ast.Tuple, ast.List, ast.Set)):
        for elt in node.elts:
            _validate_safe_default_ast(elt)
        return
    if isinstance(node, ast.Dict):
        for key, val in zip(node.keys, node.values):
            if key is None:
                raise ValueError("Dict unpacking disallowed in signature default.")
            _validate_safe_default_ast(key)
            _validate_safe_default_ast(val)
        return
    raise ValueError(f"Disallowed expression in signature default: {ast.dump(node)}")


def _validate_function_def_signature(fn: ast.FunctionDef) -> None:
    _require_identifier(fn.name, "callable name")
    if fn.decorator_list:
        raise ValueError("Decorators are disallowed in stub signatures.")
    all_args = [
        *fn.args.posonlyargs,
        *fn.args.args,
        *([fn.args.vararg] if fn.args.vararg else []),
        *fn.args.kwonlyargs,
        *([fn.args.kwarg] if fn.args.kwarg else []),
    ]
    for arg in all_args:
        if arg.annotation is not None:
            _validate_safe_annotation_ast(arg.annotation)
    for default in fn.args.defaults:
        _validate_safe_default_ast(default)
    for default in fn.args.kw_defaults:
        if default is not None:
            _validate_safe_default_ast(default)
    if fn.returns is not None:
        _validate_safe_annotation_ast(fn.returns)


def _format_callable_lines(raw_spec: object, *, is_method: bool) -> list[str]:
    indent = "    " if is_method else ""
    body_indent = indent + "    "
    self_prefix = "self, " if is_method else ""

    if isinstance(raw_spec, str):
        raw_str = raw_spec.strip()
        if not raw_str or any(ch in raw_str for ch in ("\n", "\r", "\x00")):
            raise ValueError(f"Callable signature must be non-empty single-line text: {raw_spec!r}")
        if "(" in raw_str:
            candidate_src = f"def {raw_str}: pass"
            ret_hint = ""
        elif "->" in raw_str:
            name_part, _, ret_part = raw_str.partition("->")
            name = _require_identifier(name_part, "callable name")
            ret_clean = ret_part.strip()
            if not ret_clean:
                raise ValueError(f"Missing return type after '->' in {raw_spec!r}")
            candidate_src = f"def {name}({self_prefix}*args: Any, **kwargs: Any) -> {ret_clean}: pass"
            ret_hint = ret_clean
        else:
            name = _require_identifier(raw_str, "callable name")
            candidate_src = f"def {name}({self_prefix}*args: Any, **kwargs: Any): pass"
            ret_hint = ""

        try:
            mod = ast.parse(candidate_src)
        except SyntaxError as exc:
            raise ValueError(f"Invalid callable signature {raw_spec!r}: {exc}") from exc
        if len(mod.body) != 1 or not isinstance(mod.body[0], ast.FunctionDef):
            raise ValueError(f"Callable signature must parse to a single function definition: {raw_spec!r}")
        fn = mod.body[0]
        _validate_function_def_signature(fn)
        if is_method:
            has_self = (fn.args.posonlyargs and fn.args.posonlyargs[0].arg == "self") or (
                fn.args.args and fn.args.args[0].arg == "self"
            )
            if not has_self:
                fn.args.args.insert(0, ast.arg(arg="self"))
        if fn.returns is not None:
            ret_hint = ast.unparse(fn.returns)
        header_line = ast.unparse(fn).splitlines()[0]
        ret_expr = _default_return_expr({"returns": ret_hint} if ret_hint else {})
        doc_literal = repr(f"Deterministic [DECOUPLES] mock stub for {fn.name}.")
        return [
            f"{indent}{header_line}",
            f"{body_indent}{doc_literal}",
            f"{body_indent}return {ret_expr}",
        ]

    if isinstance(raw_spec, dict):
        name = _require_identifier(raw_spec.get("name"), "callable name")
        raw_params = raw_spec.get("params")
        if raw_params is None:
            params_sig = "*args: Any, **kwargs: Any"
        elif isinstance(raw_params, list):
            parts: list[str] = []
            for p in raw_params:
                if not isinstance(p, str) or not p.strip() or any(ch in p for ch in ("\n", "\r", "\x00")):
                    raise ValueError(f"Invalid parameter entry in {name!r}: {p!r}")
                parts.append(p.strip())
            params_sig = ", ".join(parts)
        elif isinstance(raw_params, str):
            if any(ch in raw_params for ch in ("\n", "\r", "\x00")):
                raise ValueError(f"Parameters for {name!r} must be single-line text.")
            params_sig = raw_params.strip()
        else:
            raise ValueError(f"params for {name!r} must be a list or string.")

        ret_ann = ""
        if "returns" in raw_spec and raw_spec["returns"] is not None:
            raw_ret = raw_spec["returns"]
            if not isinstance(raw_ret, str) or not raw_ret.strip() or any(ch in raw_ret for ch in ("\n", "\r", "\x00")):
                raise ValueError(f"Return annotation for {name!r} must be non-empty single-line text.")
            ret_ann = f" -> {raw_ret.strip()}"

        candidate_src = f"def {name}({params_sig}){ret_ann}: pass"
        try:
            mod = ast.parse(candidate_src)
        except SyntaxError as exc:
            raise ValueError(f"Invalid callable specification for {name!r}: {exc}") from exc
        if len(mod.body) != 1 or not isinstance(mod.body[0], ast.FunctionDef):
            raise ValueError(f"Callable specification must parse to a single function definition: {name!r}")
        fn = mod.body[0]
        _validate_function_def_signature(fn)
        if is_method:
            has_self = (fn.args.posonlyargs and fn.args.posonlyargs[0].arg == "self") or (
                fn.args.args and fn.args.args[0].arg == "self"
            )
            if not has_self:
                fn.args.args.insert(0, ast.arg(arg="self"))
        header_line = ast.unparse(fn).splitlines()[0]
        ret_expr = _default_return_expr(raw_spec)
        doc_literal = repr(f"Deterministic [DECOUPLES] mock stub for {name}.")
        return [
            f"{indent}{header_line}",
            f"{body_indent}{doc_literal}",
            f"{body_indent}return {ret_expr}",
        ]

    raise ValueError(f"Unsupported callable spec type: {type(raw_spec).__name__}")


def _validate_stub_value_ast(node: ast.AST) -> None:
    if isinstance(node, ast.Constant):
        if isinstance(node.value, float) and not math.isfinite(node.value):
            raise ValueError("Non-finite float disallowed in stub value.")
        return
    if isinstance(node, ast.Name):
        return
    if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name):
        return
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.UAdd, ast.USub)):
        _validate_stub_value_ast(node.operand)
        return
    if isinstance(node, (ast.List, ast.Tuple, ast.Set)):
        for elt in node.elts:
            _validate_stub_value_ast(elt)
        return
    if isinstance(node, ast.Dict):
        for key, val in zip(node.keys, node.values):
            if key is not None:
                _validate_stub_value_ast(key)
            _validate_stub_value_ast(val)
        return
    raise ValueError(f"Disallowed value AST node in generated mock stub: {ast.dump(node)}")


def _validate_stub_body_stmt(stmt: ast.AST) -> None:
    if isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Constant) and isinstance(stmt.value.value, str):
        return
    if isinstance(stmt, ast.Pass):
        return
    if isinstance(stmt, ast.Return):
        if stmt.value is not None:
            _validate_stub_value_ast(stmt.value)
        return
    if isinstance(stmt, ast.AnnAssign):
        if not (
            isinstance(stmt.target, ast.Name)
            or (isinstance(stmt.target, ast.Attribute) and isinstance(stmt.target.value, ast.Name) and stmt.target.value.id == "self")
        ):
            raise ValueError(f"Disallowed assignment target in stub body: {ast.dump(stmt.target)}")
        _validate_safe_annotation_ast(stmt.annotation)
        if stmt.value is not None:
            _validate_stub_value_ast(stmt.value)
        return
    if isinstance(stmt, ast.Assign):
        for tgt in stmt.targets:
            if not (
                isinstance(tgt, ast.Name)
                or (isinstance(tgt, ast.Attribute) and isinstance(tgt.value, ast.Name) and tgt.value.id == "self")
            ):
                raise ValueError(f"Disallowed assignment target in stub body: {ast.dump(tgt)}")
        _validate_stub_value_ast(stmt.value)
        return
    raise ValueError(f"Disallowed statement in stub function body: {ast.dump(stmt)}")


def _validate_stub_module_ast(tree: ast.AST) -> None:
    if not isinstance(tree, ast.Module):
        raise ValueError("Generated stub must parse as an ast.Module.")
    for node in ast.walk(tree):
        if isinstance(node, (ast.Call, ast.Lambda, ast.Import)):
            raise ValueError(f"Forbidden AST construct {type(node).__name__} in generated mock stub.")

    for stmt in tree.body:
        if isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Constant) and isinstance(stmt.value.value, str):
            continue
        if isinstance(stmt, ast.ImportFrom):
            if stmt.level != 0 or stmt.module not in {"__future__", "typing"}:
                raise ValueError(f"Disallowed ImportFrom in generated mock stub: {stmt.module!r}")
            if any(alias.asname is not None for alias in stmt.names):
                raise ValueError("Import aliases disallowed in generated mock stub.")
            continue
        if isinstance(stmt, ast.AnnAssign):
            if not isinstance(stmt.target, ast.Name):
                raise ValueError("Module annotation target must be a simple Name.")
            _validate_safe_annotation_ast(stmt.annotation)
            if stmt.value is not None:
                _validate_stub_value_ast(stmt.value)
            continue
        if isinstance(stmt, ast.Assign):
            if any(not isinstance(t, ast.Name) for t in stmt.targets):
                raise ValueError("Module assignment target must be a simple Name.")
            _validate_stub_value_ast(stmt.value)
            continue
        if isinstance(stmt, ast.ClassDef):
            if stmt.decorator_list or stmt.bases or stmt.keywords:
                raise ValueError("Generated stub class must not use decorators or bases.")
            for cstmt in stmt.body:
                if isinstance(cstmt, ast.FunctionDef):
                    _validate_function_def_signature(cstmt)
                    for bstmt in cstmt.body:
                        _validate_stub_body_stmt(bstmt)
                else:
                    _validate_stub_body_stmt(cstmt)
            continue
        if isinstance(stmt, ast.FunctionDef):
            _validate_function_def_signature(stmt)
            for bstmt in stmt.body:
                _validate_stub_body_stmt(bstmt)
            continue
        raise ValueError(f"Disallowed top-level statement in generated mock stub: {ast.dump(stmt)}")


def generate_mock_stub(
    target_issue: int,
    interface_name: str,
    contract_spec: dict,
    *,
    group_id: str = "ponytail-auditor",
) -> dict[str, object]:
    """Generate deterministic Python mock-stub source and PR/issue banner decoupling upstream #N."""
    if type(target_issue) is not int or target_issue <= 0:
        raise ValueError(f"target_issue must be a positive integer, got {target_issue!r}.")
    if not isinstance(interface_name, str) or not interface_name.strip():
        raise ValueError("interface_name must be a non-empty string.")
    if any(ch in interface_name for ch in ("\n", "\r", "\x00")):
        raise ValueError("interface_name cannot contain control characters or newlines.")
    if not isinstance(contract_spec, dict):
        raise ValueError("contract_spec must be a dict.")
    if not isinstance(group_id, str) or not group_id.strip():
        raise ValueError("group_id must be a non-empty string.")

    group_clean = group_id.strip()
    if len(group_clean) > 64 or not _GROUP_ID_RE.fullmatch(group_clean):
        raise ValueError(
            f"group_id {group_id!r} must match safe group slug pattern (<host>#<squad> or slug)."
        )

    iface_clean = interface_name.strip()
    segments = iface_clean.split(".")
    if any(not seg.isidentifier() or keyword.iskeyword(seg) for seg in segments):
        raise ValueError(f"interface_name must be a valid Python identifier or dotted path: {interface_name!r}")

    try:
        canonical_spec_json = json.dumps(
            contract_spec,
            sort_keys=True,
            ensure_ascii=True,
            allow_nan=False,
        )
    except (TypeError, ValueError) as exc:
        raise ValueError(f"contract_spec must be strictly JSON-serializable without NaN/Inf: {exc}") from exc
    canonical_spec_obj = json.loads(canonical_spec_json)

    decouple_tag = f"[DECOUPLES #{target_issue}]"
    class_name = _to_pascal_case(segments[-1])
    snake_name = _to_snake_case(segments[-1])

    module_doc = repr(f"{decouple_tag} Deterministic mock stub for {iface_clean} (group: {group_clean}).")
    class_doc = repr(f"{decouple_tag} Temporary 0ms wave-decoupling stub until #{target_issue} merges.")

    lines: list[str] = [
        module_doc,
        "from __future__ import annotations",
        "",
        "from typing import Any",
        "",
        f"DECOUPLES_ISSUE: int = {target_issue}",
        f"DECOUPLE_TAG: str = {decouple_tag!r}",
        f"INTERFACE_NAME: str = {iface_clean!r}",
        f"GROUP_ID: str = {group_clean!r}",
        f"CONTRACT_SPEC: dict[str, Any] = {canonical_spec_obj!r}",
        "",
        "",
        f"class {class_name}:",
        f"    {class_doc}",
        "",
        "    decouples_issue: int = DECOUPLES_ISSUE",
        "    interface_name: str = INTERFACE_NAME",
        "    group_id: str = GROUP_ID",
        "",
    ]

    fields = canonical_spec_obj.get("fields")
    if fields is not None and not isinstance(fields, dict):
        raise ValueError("contract_spec['fields'] must be a dict when present.")
    if isinstance(fields, dict):
        for fname in sorted(fields):
            safe_field = _require_identifier(fname, "field name")
            lines.append(f"    {safe_field}: Any = {fields[fname]!r}")
        if fields:
            lines.append("")

    lines.extend(
        [
            "    def __init__(self, **overrides: Any) -> None:",
            "        self.contract_spec: dict[str, Any] = {**CONTRACT_SPEC}",
            "        self.overrides: dict[str, Any] = {**overrides}",
            "",
            "    def describe(self) -> dict[str, Any]:",
            "        return {",
            '            "decouples_issue": self.decouples_issue,',
            '            "tag": DECOUPLE_TAG,',
            '            "interface_name": self.interface_name,',
            '            "group_id": self.group_id,',
            '            "contract_spec": {**self.contract_spec},',
            "        }",
        ]
    )

    methods = canonical_spec_obj.get("methods")
    if methods is not None:
        if isinstance(methods, list):
            for m in methods:
                lines.append("")
                lines.extend(_format_callable_lines(m, is_method=True))
        elif isinstance(methods, dict):
            for mname in sorted(methods):
                spec = methods[mname]
                if isinstance(spec, dict):
                    merged = {"name": mname, **spec}
                else:
                    merged = {"name": mname, "default": spec}
                lines.append("")
                lines.extend(_format_callable_lines(merged, is_method=True))
        else:
            raise ValueError("contract_spec['methods'] must be a list or dict.")

    functions = canonical_spec_obj.get("functions")
    if functions is not None:
        if isinstance(functions, list):
            for fn in functions:
                lines.extend(["", ""])
                lines.extend(_format_callable_lines(fn, is_method=False))
        elif isinstance(functions, dict):
            for fname in sorted(functions):
                spec = functions[fname]
                if isinstance(spec, dict):
                    merged = {"name": fname, **spec}
                else:
                    merged = {"name": fname, "default": spec}
                lines.extend(["", ""])
                lines.extend(_format_callable_lines(merged, is_method=False))
        else:
            raise ValueError("contract_spec['functions'] must be a list or dict.")

    source = "\n".join(lines) + "\n"
    _validate_stub_module_ast(ast.parse(source))

    digest = hashlib.sha256(source.encode("utf-8")).hexdigest()
    stub_path = f"stubs/decouple_{target_issue}_{snake_name}.py"
    banner = (
        f"{decouple_tag} Wave-decoupling mock stub for `{iface_clean}` (`{stub_path}`)\n"
        f"- **Group:** `{group_clean}` · **Wait:** `0ms` (proceeds immediately while #{target_issue} finishes)\n"
        f"- **Contract SHA-256:** `{digest[:12]}` · **Spec:** `{canonical_spec_json}`\n"
        f"- **Cleanup:** Replace `{class_name}` stub once upstream #{target_issue} merges."
    )

    return {
        "target_issue": target_issue,
        "interface_name": iface_clean,
        "group_id": group_clean,
        "tag": decouple_tag,
        "class_name": class_name,
        "stub_path": stub_path,
        "banner": banner,
        "source": source,
        "sha256": digest,
    }
