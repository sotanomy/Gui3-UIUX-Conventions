#!/usr/bin/env python3
"""Multi-repo fleet operations, Master Project provisioning, parallel drift healing, and wave cascade dispatch."""
from __future__ import annotations

import argparse
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait as wait_futures
from dataclasses import dataclass
import errno
import importlib.util
import json
import math
import os
from pathlib import Path, PurePosixPath
import re
import stat
import sys
import tempfile
import threading
import time
from types import SimpleNamespace
from urllib.parse import parse_qs, urlsplit

from . import action_scaffolder, host_scaffolder
from ..core import contract, dependencies
from ..integrations import project_views
from ..orchestration import queue, solution
from ..integrations.github import APIError, ProjectsMCP, Repository, gh
from ..runtime.routing import SESSION
from ..integrations.source import MAX_BYTES, REPO, SHA
from ..runtime.tiers import LOGIN

_DEFAULT_GH = gh
_DEFAULT_REPOSITORY = Repository
MAX_YAML_DEPTH = 32

_SHORT_REPO_RE = re.compile(r"^[A-Za-z0-9_.-]{1,100}$")
_SECRET_NAME_RE = re.compile(r"^[A-Z_][A-Z0-9_]*$")
_DRIVE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{10,128}$")
_INT_RE = re.compile(r"^[+-]?[0-9]+$")
_FLOAT_RE = re.compile(r"^[+-]?(?:[0-9]+\.[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$")
_ESCAPES = {'"': '"', "\\": "\\", "/": "/", "b": "\b", "f": "\f", "n": "\n", "r": "\r", "t": "\t", "0": "\0"}
_DRIVE_URL_SPECS = {
    "folder": ("drive.google.com", re.compile(r"/drive/(?:u/\d+/)?folders/([A-Za-z0-9_-]{10,128})/?")),
    "doc": ("docs.google.com", re.compile(r"/(?:document|spreadsheets|presentation)/(?:u/\d+/)?d/([A-Za-z0-9_-]{10,128})(?:/(?:edit|view|preview|copy|export)?)?")),
    "file": ("drive.google.com", re.compile(r"/file/(?:u/\d+/)?d/([A-Za-z0-9_-]{10,128})(?:/(?:view|edit|preview)?)?")),
}
_WS_LOCKS_GUARD = threading.Lock()
_WS_LOCKS: dict[Path, threading.Lock] = {}
_RS_LOCK = threading.Lock()


@dataclass(frozen=True)
class _YamlLine:
    lineno: int
    indent: int
    content: str


def _gh_fn():
    return gh if gh is not _DEFAULT_GH else solution.gh


def _repo_cls():
    return Repository if Repository is not _DEFAULT_REPOSITORY else solution.Repository


def _ws_lock(path: Path) -> threading.Lock:
    resolved = path.resolve(strict=False)
    with _WS_LOCKS_GUARD:
        return _WS_LOCKS.setdefault(resolved, threading.Lock())


def _pos_int(val, label: str) -> int:
    if type(val) is not int or val < 1:
        raise ValueError(f"{label} must be a positive integer (got {val!r}).")
    return val


def _repo_slug(val, label: str = "repository") -> str:
    if not isinstance(val, str) or not REPO.fullmatch(val) or val.split("/")[1] in (".", ".."):
        raise ValueError(f"Invalid {label} {val!r}: expected 'OWNER/REPO'.")
    return val


def _login(val, label: str = "owner") -> str:
    if not isinstance(val, str) or not LOGIN.fullmatch(val):
        raise ValueError(f"Invalid GitHub {label} login {val!r}.")
    return val


def _drive_id(val, label: str) -> str:
    if not isinstance(val, str) or not _DRIVE_ID_RE.fullmatch(val):
        raise ValueError(f"Invalid Google Drive ID for {label}: {val!r}.")
    return val


def _drive_url(val, kind: str, label: str) -> str:
    if not isinstance(val, str) or not val.strip():
        raise ValueError(f"Invalid Google Drive {kind} URL for {label}: {val!r}.")
    parsed = urlsplit(val.strip())
    if kind == "any":
        for cand in ("folder", "doc", "file"):
            try:
                return _drive_url(val, cand, label)
            except ValueError:
                pass
        raise ValueError(f"Invalid Google Drive/Docs URL for {label}: {val!r}.")
    host, path_re = _DRIVE_URL_SPECS[kind]
    if parsed.scheme != "https" or parsed.netloc.lower() != host:
        raise ValueError(f"Invalid Google Drive {kind} URL for {label}: {val!r}.")
    m = path_re.fullmatch(parsed.path)
    if m:
        return m.group(1)
    if kind == "file" and parsed.path == "/open":
        ids = parse_qs(parsed.query).get("id") or []
        if len(ids) == 1 and _DRIVE_ID_RE.fullmatch(ids[0]):
            return ids[0]
    raise ValueError(f"Invalid Google Drive {kind} URL for {label}: {val!r}.")


def _check_no_symlinks(target: Path, *, stop_at: Path | None = None) -> None:
    if target.is_symlink():
        raise ValueError(f"Path must not be a symlink: {target}")
    temp_root = Path(os.path.abspath(tempfile.gettempdir()))
    cur = target.parent
    while cur != cur.parent:
        if cur == temp_root or len(cur.parts) <= 2:
            break
        if cur.is_symlink():
            raise ValueError(f"Path contains a symlink parent: {cur}")
        if stop_at is not None and cur == stop_at:
            break
        cur = cur.parent


def _validate_root_dir(ws_root: Path | str) -> Path:
    raw = Path(ws_root)
    _check_no_symlinks(Path(os.path.abspath(raw)))
    if raw.exists() and not raw.is_dir():
        raise ValueError(f"Expected a workspace root directory: {raw}")
    return raw.resolve(strict=False)


def validate_workspace_path(rel_path, ws_root=None, *, label: str = "workspace", allow_dot: bool = True, expect_dir: bool = True) -> str:
    """Validate a safe relative path, rejecting absolute paths, '..' traversal, and symlinks."""
    if not isinstance(rel_path, str) or not rel_path.strip() or "\x00" in rel_path:
        raise ValueError(f"Invalid {label} path {rel_path!r}.")
    cleaned = rel_path.strip()
    if "\\" in cleaned or (len(cleaned) >= 2 and cleaned[1] == ":"):
        raise ValueError(f"Invalid {label} path {rel_path!r}: use relative POSIX paths.")
    posix = PurePosixPath(cleaned)
    if posix.is_absolute() or cleaned.startswith("/") or ".." in posix.parts:
        raise ValueError(f"Unsafe {label} path escapes root: {rel_path!r}.")
    norm = "." if posix.as_posix() == "." else posix.as_posix()
    if not allow_dot and norm == ".":
        raise ValueError(f"Invalid {label} path '.': expected a relative file path.")
    if ws_root is not None:
        root = _validate_root_dir(ws_root)
        parts = [p for p in posix.parts if p not in ("", ".")]
        cur = root
        for idx, part in enumerate(parts):
            cur = cur / part
            is_last = idx == len(parts) - 1
            if cur.is_symlink():
                raise ValueError(f"{label} path contains a symlink: {cur}")
            if cur.exists():
                if (not is_last or expect_dir) and not cur.is_dir():
                    raise ValueError(f"Expected a directory at {cur}")
                if is_last and not expect_dir and not cur.is_file():
                    raise ValueError(f"Expected a regular file at {cur}")
        if not cur.resolve(strict=False).is_relative_to(root):
            raise ValueError(f"{label} path escapes root {root}: {rel_path!r}")
    return norm


def _resolve_ws_dir(rel_ws: str, ws_root: Path | None) -> Path:
    root = _validate_root_dir(ws_root if ws_root is not None else Path.cwd())
    clean = validate_workspace_path(rel_ws, root, label="workspace")
    return root if clean == "." else (root / clean).resolve(strict=False)


def _read_safe_file(path: Path | str, *, root: Path | None = None, label: str = "file") -> str:
    abs_path = Path(os.path.abspath(path))
    _check_no_symlinks(abs_path, stop_at=root)
    try:
        fd = os.open(abs_path, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0))
    except FileNotFoundError:
        raise FileNotFoundError(f"{label} not found: {path}") from None
    except IsADirectoryError:
        raise ValueError(f"Expected a regular file for {label}: {path}") from None
    except OSError as exc:
        if getattr(os, "O_NOFOLLOW", 0) and exc.errno == errno.ELOOP:
            raise ValueError(f"Refusing symlinked {label}: {path}") from None
        raise
    try:
        st = os.fstat(fd)
        if not stat.S_ISREG(st.st_mode):
            raise ValueError(f"Expected a regular file for {label}: {path}")
        if st.st_size > MAX_BYTES:
            raise ValueError(f"{label} exceeds maximum size of {MAX_BYTES} bytes.")
        chunks, total = [], 0
        while True:
            chunk = os.read(fd, min(65536, MAX_BYTES + 1 - total))
            if not chunk:
                break
            total += len(chunk)
            if total > MAX_BYTES:
                raise ValueError(f"{label} exceeds maximum size of {MAX_BYTES} bytes.")
            chunks.append(chunk)
        return b"".join(chunks).decode("utf-8")
    finally:
        os.close(fd)


def _can_open_quote(text: str, idx: int) -> bool:
    return idx == 0 or text[idx - 1] in " \t:,[{-"


def _scan_yaml_line(text: str, lineno: int, *, strip_comments: bool = False, find_colon: bool = False):
    in_s = in_d = esc = False
    bdepth = i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        if in_d:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_d = False
        elif in_s:
            if ch == "'":
                if i + 1 < n and text[i + 1] == "'":
                    i += 1
                else:
                    in_s = False
        else:
            if strip_comments and ch == "\t":
                raise ValueError(f"Line {lineno}: literal tabs are not allowed in YAML.")
            if ch == '"' and _can_open_quote(text, i):
                in_d = True
            elif ch == "'" and _can_open_quote(text, i):
                in_s = True
            elif strip_comments and ch == "#" and (i == 0 or text[i - 1].isspace()):
                return text[:i].rstrip(" ")
            elif find_colon:
                if ch in ("[", "{"):
                    bdepth += 1
                elif ch in ("]", "}"):
                    bdepth = max(0, bdepth - 1)
                elif ch == ":" and bdepth == 0 and (i + 1 == n or text[i + 1] == " "):
                    key = text[:i].strip()
                    if not key:
                        raise ValueError(f"Line {lineno}: empty mapping key.")
                    return key, text[i + 1 :].strip()
        i += 1
    if in_d or in_s:
        raise ValueError(f"Line {lineno}: unterminated quoted string.")
    return None if find_colon else text.rstrip(" ")


def _tokenize_yaml_lines(text: str) -> list[_YamlLine]:
    if not isinstance(text, str):
        raise ValueError("YAML content must be a string.")
    if len(text.encode("utf-8")) > MAX_BYTES:
        raise ValueError(f"YAML content exceeds maximum size of {MAX_BYTES} bytes.")
    tokens, saw_start, saw_end = [], False, False
    for lineno, raw_line in enumerate(text.splitlines(), 1):
        lead = len(raw_line) - len(raw_line.lstrip(" \t"))
        if "\t" in raw_line[:lead]:
            raise ValueError(f"Line {lineno}: tabs are not allowed in YAML indentation.")
        indent = len(raw_line) - len(raw_line.lstrip(" "))
        content = _scan_yaml_line(raw_line[indent:], lineno, strip_comments=True)
        if not content:
            continue
        if indent == 0 and content == "---":
            if tokens or saw_start:
                raise ValueError(f"Line {lineno}: multi-document YAML streams are not supported.")
            saw_start = True
            continue
        if indent == 0 and content == "...":
            saw_end = True
            continue
        if saw_end:
            raise ValueError(f"Line {lineno}: unexpected content after '...'.")
        tokens.append(_YamlLine(lineno=lineno, indent=indent, content=content))
    return tokens


def _parse_quoted(s: str, pos: int, lineno: int) -> tuple[str, int]:
    quote, i, n, out = s[pos], pos + 1, len(s), []
    while i < n:
        ch = s[i]
        if quote == "'":
            if ch == "'":
                if i + 1 < n and s[i + 1] == "'":
                    out.append("'")
                    i += 2
                    continue
                return "".join(out), i + 1
            out.append(ch)
            i += 1
            continue
        if ch == '"':
            return "".join(out), i + 1
        if ch == "\\":
            i += 1
            if i >= n:
                raise ValueError(f"Line {lineno}: incomplete escape.")
            esc = s[i]
            if esc in _ESCAPES:
                out.append(_ESCAPES[esc])
                i += 1
            elif esc in ("x", "u") and i + (w := 2 if esc == "x" else 4) < n:
                try:
                    out.append(chr(int(s[i + 1 : i + 1 + w], 16)))
                except ValueError:
                    raise ValueError(f"Line {lineno}: invalid escape '\\{esc}'.") from None
                i += 1 + w
            else:
                raise ValueError(f"Line {lineno}: unsupported escape '\\{esc}'.")
        else:
            out.append(ch)
            i += 1
    raise ValueError(f"Line {lineno}: unterminated quoted string.")


def _coerce_scalar(token: str, lineno: int):
    if not token:
        return None
    if token[0] in ("]", "}"):
        raise ValueError(f"Line {lineno}: unexpected delimiter {token[0]!r}.")
    if token in ("true", "True", "TRUE"):
        return True
    if token in ("false", "False", "FALSE"):
        return False
    if token in ("null", "Null", "NULL", "~"):
        return None
    if _INT_RE.fullmatch(token):
        return int(token)
    if _FLOAT_RE.fullmatch(token):
        return float(token)
    return token


def _skip_ws(s: str, pos: int) -> int:
    while pos < len(s) and s[pos] == " ":
        pos += 1
    return pos


def _parse_inline_item(s: str, pos: int, lineno: int, stop_chars: str, depth: int = 0):
    if depth > MAX_YAML_DEPTH:
        raise ValueError(f"Line {lineno}: YAML nesting depth exceeds {MAX_YAML_DEPTH}.")
    pos = _skip_ws(s, pos)
    if pos >= len(s):
        if not stop_chars:
            return None, pos
        raise ValueError(f"Line {lineno}: unexpected end of inline expression.")
    ch = s[pos]
    if ch in ('"', "'"):
        val, end = _parse_quoted(s, pos, lineno)
    elif ch in ("[", "{"):
        val, end = _parse_inline_collection(s, pos, lineno, is_dict=(ch == "{"), depth=depth + 1)
    elif ch in stop_chars:
        raise ValueError(f"Line {lineno}: empty item before {ch!r}.")
    else:
        start = pos
        while pos < len(s) and s[pos] not in stop_chars:
            if s[pos] in ('"', "'") and _can_open_quote(s, pos):
                raise ValueError(f"Line {lineno}: unexpected quote in inline scalar.")
            if s[pos] in ("[", "{") or (s[pos] in ("]", "}") and s[pos] not in stop_chars):
                raise ValueError(f"Line {lineno}: unexpected delimiter {s[pos]!r}.")
            pos += 1
        token = s[start:pos].strip()
        if not token:
            raise ValueError(f"Line {lineno}: empty scalar in inline collection.")
        return _coerce_scalar(token, lineno), pos
    if not stop_chars and s[end:].strip():
        raise ValueError(f"Line {lineno}: unexpected trailing content after inline value.")
    return val, end


def _parse_inline_collection(s: str, pos: int, lineno: int, *, is_dict: bool, depth: int = 0):
    if depth > MAX_YAML_DEPTH:
        raise ValueError(f"Line {lineno}: YAML nesting depth exceeds {MAX_YAML_DEPTH}.")
    open_ch, close_ch = ("{", "}") if is_dict else ("[", "]")
    pos = _skip_ws(s, pos + 1)
    result = {} if is_dict else []
    if pos < len(s) and s[pos] == close_ch:
        return result, pos + 1
    while pos < len(s):
        pos = _skip_ws(s, pos)
        if pos >= len(s):
            break
        if is_dict:
            if s[pos] in ('"', "'"):
                key, pos = _parse_quoted(s, pos, lineno)
            else:
                start = pos
                while pos < len(s) and s[pos] not in (":", ",", "}", "{", "[", "]"):
                    pos += 1
                key = s[start:pos].strip()
            pos = _skip_ws(s, pos)
            if not key or key in result or pos >= len(s) or s[pos] != ":":
                raise ValueError(f"Line {lineno}: invalid or duplicate key {key!r} in inline mapping.")
            pos = _skip_ws(s, pos + 1)
            val = None
            if pos < len(s) and s[pos] not in (",", "}"):
                val, pos = _parse_inline_item(s, pos, lineno, ",}", depth)
            result[key] = val
        else:
            val, pos = _parse_inline_item(s, pos, lineno, ",]", depth)
            result.append(val)
        pos = _skip_ws(s, pos)
        if pos < len(s) and s[pos] == close_ch:
            return result, pos + 1
        if pos < len(s) and s[pos] == ",":
            pos = _skip_ws(s, pos + 1)
            if pos >= len(s) or s[pos] == close_ch:
                raise ValueError(f"Line {lineno}: trailing comma in inline collection.")
            continue
        break
    raise ValueError(f"Line {lineno}: malformed inline '{open_ch}'.")


def _split_mapping_entry(content: str, lineno: int):
    if content == "-" or content.startswith("- "):
        return None
    if content.startswith(("'", '"')):
        key, pos = _parse_quoted(content, 0, lineno)
        pos = _skip_ws(content, pos)
        if pos >= len(content) or content[pos] != ":":
            return None
        if pos + 1 < len(content) and content[pos + 1] != " ":
            raise ValueError(f"Line {lineno}: mapping ':' must be followed by whitespace or EOL.")
        return key, content[pos + 1 :].strip()
    return _scan_yaml_line(content, lineno, find_colon=True)


def _is_seq(content: str) -> bool:
    return content == "-" or content.startswith("- ")


def _parse_kv_value(lines: list[_YamlLine], idx: int, col: int, key: str, rest: str, lineno: int, depth: int):
    if rest:
        val = _parse_inline_item(rest.strip(), 0, lineno, "", depth + 1)[0]
        if idx < len(lines) and lines[idx].indent > col:
            raise ValueError(f"Line {lines[idx].lineno}: unexpected indent under scalar {key!r}.")
        return val, idx
    if idx < len(lines) and (lines[idx].indent > col or (lines[idx].indent == col and _is_seq(lines[idx].content))):
        return _parse_block(lines, idx, depth + 1)
    return None, idx


def _parse_mapping(lines: list[_YamlLine], idx: int, expected_indent: int, depth: int = 0) -> tuple[dict, int]:
    if depth > MAX_YAML_DEPTH:
        raise ValueError(f"Line {lines[idx].lineno}: YAML nesting depth exceeds {MAX_YAML_DEPTH}.")
    mapping: dict = {}
    while idx < len(lines):
        line = lines[idx]
        if line.indent < expected_indent:
            break
        if line.indent > expected_indent or _is_seq(line.content):
            raise ValueError(f"Line {line.lineno}: unexpected indent or sequence '-' inside mapping.")
        entry = _split_mapping_entry(line.content, line.lineno)
        if entry is None:
            raise ValueError(f"Line {line.lineno}: malformed mapping entry {line.content!r}.")
        key, rest = entry
        if key in mapping:
            raise ValueError(f"Line {line.lineno}: duplicate key {key!r}.")
        mapping[key], idx = _parse_kv_value(lines, idx + 1, expected_indent, key, rest, line.lineno, depth)
    return mapping, idx


def _parse_sequence(lines: list[_YamlLine], idx: int, expected_indent: int, depth: int = 0) -> tuple[list, int]:
    if depth > MAX_YAML_DEPTH:
        raise ValueError(f"Line {lines[idx].lineno}: YAML nesting depth exceeds {MAX_YAML_DEPTH}.")
    items, n = [], len(lines)
    while idx < n:
        line = lines[idx]
        if line.indent < expected_indent:
            break
        if line.indent > expected_indent:
            raise ValueError(f"Line {line.lineno}: unexpected indent {line.indent} in sequence.")
        if not _is_seq(line.content):
            break
        if line.content == "-":
            idx += 1
            if idx < n and lines[idx].indent > expected_indent:
                val, idx = _parse_block(lines, idx, depth + 1)
                items.append(val)
            else:
                items.append(None)
            continue
        raw_after = line.content[1:]
        spaces = len(raw_after) - len(raw_after.lstrip(" "))
        after_dash, item_col = raw_after[spaces:], line.indent + 1 + spaces
        entry = _split_mapping_entry(after_dash, line.lineno)
        if entry is not None:
            first_key, first_rest = entry
            val, idx = _parse_kv_value(lines, idx + 1, item_col, first_key, first_rest, line.lineno, depth + 1)
            item_dict = {first_key: val}
            if idx < n and lines[idx].indent == item_col and not _is_seq(lines[idx].content):
                rest_dict, idx = _parse_mapping(lines, idx, item_col, depth + 1)
                dup = set(item_dict) & set(rest_dict)
                if dup:
                    raise ValueError(f"Line {line.lineno}: duplicate key {sorted(dup)[0]!r} in sequence.")
                item_dict.update(rest_dict)
            if idx < n and expected_indent < lines[idx].indent < item_col:
                raise ValueError(f"Line {lines[idx].lineno}: misaligned indent {lines[idx].indent}.")
            items.append(item_dict)
            continue
        val = _parse_inline_item(after_dash.strip(), 0, line.lineno, "", depth + 1)[0]
        idx += 1
        if idx < n and lines[idx].indent > expected_indent:
            raise ValueError(f"Line {lines[idx].lineno}: unexpected indent after sequence item.")
        items.append(val)
    return items, idx


def _parse_block(lines: list[_YamlLine], idx: int, depth: int = 0):
    cur = lines[idx]
    return (_parse_sequence if _is_seq(cur.content) else _parse_mapping)(lines, idx, cur.indent, depth)


def parse_workspace_yaml(text: str) -> dict:
    """Parse a workspace-repos.yaml document using pure Python stdlib with strict safety/bounds checks."""
    lines = _tokenize_yaml_lines(text)
    if not lines:
        raise ValueError("Empty YAML document: expected a top-level mapping.")
    if _is_seq(lines[0].content):
        raise ValueError(f"Line {lines[0].lineno}: workspace YAML root must be a mapping.")
    parsed, next_idx = _parse_mapping(lines, 0, lines[0].indent, 0)
    if next_idx < len(lines):
        raise ValueError(f"Line {lines[next_idx].lineno}: unexpected content {lines[next_idx].content!r}.")
    return parsed


def _validate_hosts_field(value, default_hosts: list[str]) -> list[str]:
    if value is None:
        return list(default_hosts)
    items = list(host_scaffolder._parse_hosts_arg(value)) if isinstance(value, str) else list(value) if isinstance(value, list) else None
    if not items or any(not isinstance(h, str) or h not in host_scaffolder.SUPPORTED_HOSTS for h in items) or len(set(items)) != len(items):
        raise ValueError(f"Invalid or duplicate hosts {value!r}; allowed: {list(host_scaffolder.SUPPORTED_HOSTS)}.")
    return items


def _validate_depends_on_issues(value, repo_slug: str) -> list:
    if value is None:
        return []
    if not isinstance(value, list):
        raise ValueError(f"depends_on_issues for {repo_slug} must be a list.")
    seen, out = set(), []
    for item in value:
        ref = dependencies.issue_ref(item, repository=repo_slug)
        if ref in seen:
            raise ValueError(f"Duplicate depends_on_issues entry {item!r} for {repo_slug}.")
        seen.add(ref)
        out.append(item)
    return out


def _validate_secrets_list(value, repo_slug: str) -> list[str]:
    if value is None:
        return []
    if not isinstance(value, list):
        raise ValueError(f"secrets for {repo_slug} must be a list.")
    out: list[str] = []
    for name in value:
        if not isinstance(name, str) or not _SECRET_NAME_RE.fullmatch(name) or name.startswith("GITHUB_"):
            raise ValueError(f"Invalid Actions secret name {name!r} for {repo_slug}.")
        if name not in out:
            out.append(name)
    return out


def _validate_google_drive_section(drive_cfg) -> dict:
    if not isinstance(drive_cfg, dict):
        raise ValueError("google_drive_workspace must be a mapping.")
    extracted_ids: dict[str, str] = {}
    for key, val in drive_cfg.items():
        if key == "_drive_ids":
            continue
        if key.endswith(("_folder_url", "_doc_url", "_file_url", "_url")):
            kind = "folder" if key.endswith("_folder_url") else "doc" if key.endswith("_doc_url") else "file" if key.endswith("_file_url") else "any"
            extracted_ids[key] = _drive_url(val, kind, key)
        elif key.endswith(("_folder_id", "_doc_id", "_file_id", "_id")):
            extracted_ids[key] = _drive_id(val, key)
        elif key == "service_account_zero_byte_rule" and (not isinstance(val, str) or not val.strip()):
            raise ValueError("service_account_zero_byte_rule must be a non-empty string.")
    out = {k: v for k, v in drive_cfg.items() if k != "_drive_ids"}
    if extracted_ids:
        out["_drive_ids"] = extracted_ids
    return out


def _resolve_entry_profile(raw_profile, slug: str, contract_doc=None) -> str | None:
    """Validate an explicit `profile:` against the contract's repo_profiles, else infer it from the profile's `repository`."""
    if contract_doc is None:
        try:
            contract_doc = host_scaffolder.load_contract()
        except Exception:
            if raw_profile is None:
                return None
            raise
    profiles = contract_doc.get("repo_profiles") or {}
    if raw_profile is not None:
        if not isinstance(raw_profile, str) or raw_profile not in profiles:
            raise ValueError(f"Unknown repo profile {raw_profile!r} for {slug}; choose from {sorted(profiles)}.")
        return raw_profile
    return next((n for n, spec in profiles.items() if str(spec.get("repository", "")).lower() == slug.lower()), None)


def _normalize_repo_entry(entry, *, default_hosts: list[str], default_apply_settings: bool, workspace_root) -> dict:
    if isinstance(entry, str):
        entry = {"repo": entry}
    elif not isinstance(entry, dict):
        raise ValueError(f"Each repository entry must be 'OWNER/REPO' or mapping, got {entry!r}.")
    slugs = [entry[k] for k in ("repo", "repository", "slug") if k in entry]
    if not slugs or len({str(c).casefold() for c in slugs}) > 1:
        raise ValueError(f"Repository entry must provide unambiguous 'repo' slug: {entry!r}.")
    slug = _repo_slug(slugs[0], "repository")
    owner, name = slug.split("/")

    ws_raw = entry.get("workspace")
    ws_rel = validate_workspace_path(ws_raw, workspace_root, label=f"{slug} workspace") if ws_raw is not None else None
    hosts = _validate_hosts_field(entry.get("hosts"), default_hosts)
    apply_settings = entry.get("apply_settings", default_apply_settings)
    if type(apply_settings) is not bool:
        raise ValueError(f"apply_settings for {slug} must be a boolean, got {apply_settings!r}.")
    depends_on_issues = _validate_depends_on_issues(entry.get("depends_on_issues"), slug)

    raw_tasks = entry.get("tasks") or []
    if not isinstance(raw_tasks, list):
        raise ValueError(f"tasks for {slug} must be a list.")
    tasks = []
    for idx, task in enumerate(raw_tasks):
        if not isinstance(task, dict):
            raise ValueError(f"tasks[{idx}] for {slug} must be a mapping.")
        t_copy = dict(task)
        if "depends_on_issues" in t_copy:
            t_copy["depends_on_issues"] = _validate_depends_on_issues(t_copy["depends_on_issues"], slug)
        tasks.append(t_copy)

    raw_specs = entry.get("specs") if "specs" in entry else entry.get("plans") or entry.get("plan_files") or []
    if not isinstance(raw_specs, list):
        raise ValueError(f"specs/plans for {slug} must be a list.")
    specs = [validate_workspace_path(s, label=f"{slug} spec", allow_dot=False, expect_dir=False) for s in raw_specs]
    secrets = _validate_secrets_list(entry.get("secrets") if "secrets" in entry else entry.get("credentials"), slug)
    profile = _resolve_entry_profile(entry.get("profile"), slug)

    return {
        "repo": slug, "owner": owner, "name": name, "workspace": ws_rel, "hosts": hosts,
        "apply_settings": apply_settings, "depends_on_issues": depends_on_issues, "tasks": tasks, "specs": specs, "secrets": secrets,
        "profile": profile,
    }


def validate_workspace_config(raw: dict, *, workspace_root=None) -> dict:
    """Validate and normalize a parsed workspace-repos.yaml mapping."""
    if not isinstance(raw, dict) or not raw:
        raise ValueError("Workspace manifest must be a non-empty mapping.")
    resolved_ws_root = str(_validate_root_dir(workspace_root)) if workspace_root is not None else None

    has_central, has_repos, has_solution = "control_repo" in raw, ("repositories" in raw or "repos" in raw), "solution" in raw
    if not (has_central or has_repos or has_solution):
        raise ValueError("Workspace manifest must declare 'control_repo', 'solution', or 'repositories'/'repos'.")
    if "repositories" in raw and "repos" in raw:
        raise ValueError("Specify either 'repositories' or 'repos', not both.")
    control_repo = _repo_slug(raw["control_repo"], "control_repo") if has_central else None

    default_project = 1
    if "projects" in raw:
        plist = raw["projects"]
        if not isinstance(plist, list) or not plist or any(type(n) is not int or n < 1 for n in plist):
            raise ValueError(f"projects must be a list of positive integers, got {plist!r}.")
        default_project = plist[0]
    master_project = _pos_int(raw.get("master_project", default_project), "master_project")

    owner = _login(raw["owner"]) if "owner" in raw else None
    solution_name = raw.get("solution")
    if has_solution:
        if not isinstance(solution_name, str) or not solution_name.strip():
            raise ValueError(f"Invalid solution name {solution_name!r}.")
        if "/" in solution_name:
            _repo_slug(solution_name, "solution")
        elif not _SHORT_REPO_RE.fullmatch(solution_name) or solution_name in (".", ".."):
            raise ValueError(f"Invalid solution name {solution_name!r}.")

    drive_cfg = _validate_google_drive_section(raw["google_drive_workspace"]) if "google_drive_workspace" in raw else None
    for keys, fn in (
        (("drive_folder_url", "dev_shared_folder_url", "strategy_root_folder_url"), lambda v, k: _drive_url(v, "folder", k)),
        (("drive_doc_url", "master_playbook_doc_url", "live_wave_ledger_doc_url"), lambda v, k: _drive_url(v, "doc", k)),
        (("drive_folder_id", "drive_doc_id", "drive_file_id"), _drive_id),
    ):
        for k in keys:
            if k in raw:
                fn(raw[k], k)

    for map_key in ("github_projects_v2", "scheduling_algorithms", "model_routing_pro_plus"):
        if map_key in raw and not isinstance(raw[map_key], dict):
            raise ValueError(f"{map_key} must be a mapping.")
    if isinstance(raw.get("scheduling_algorithms"), dict) and "max_parallel_cloud_agents" in raw["scheduling_algorithms"]:
        _pos_int(raw["scheduling_algorithms"]["max_parallel_cloud_agents"], "max_parallel_cloud_agents")

    default_hosts = _validate_hosts_field(raw.get("hosts"), list(host_scaffolder.SUPPORTED_HOSTS))
    default_apply_settings = raw.get("apply_settings", True)
    if type(default_apply_settings) is not bool:
        raise ValueError(f"apply_settings must be a boolean, got {default_apply_settings!r}.")

    raw_repos = raw.get("repositories") if "repositories" in raw else raw.get("repos")
    if has_repos:
        if not isinstance(raw_repos, list) or not raw_repos:
            raise ValueError("repositories/repos must be a non-empty list.")
        raw_items = raw_repos
    else:
        fallback = control_repo or (solution_name if solution_name and "/" in solution_name else f"{owner}/{solution_name}" if solution_name and owner else None)
        if fallback is None:
            raise ValueError("Provide 'repositories'/'repos', 'control_repo', or 'solution' with 'owner'.")
        raw_items = [fallback]

    repo_entries = [_normalize_repo_entry(i, default_hosts=default_hosts, default_apply_settings=default_apply_settings, workspace_root=workspace_root) for i in raw_items]
    seen_slugs: set[str] = set()
    for entry in repo_entries:
        if entry["repo"].casefold() in seen_slugs:
            raise ValueError(f"Duplicate repository declaration: {entry['repo']!r}.")
        seen_slugs.add(entry["repo"].casefold())

    resolved_solution = solution_name.split("/", 1)[1] if solution_name and "/" in solution_name else (solution_name or (control_repo or repo_entries[0]["repo"]).split("/", 1)[1])
    resolved_owner = owner or (control_repo.split("/", 1)[0] if control_repo else repo_entries[0]["owner"])
    out = {
        "solution": resolved_solution, "owner": resolved_owner,
        "master_project": master_project, "hosts": default_hosts, "apply_settings": default_apply_settings,
        "repositories": repo_entries, "raw": raw.get("raw", raw),
    }
    for opt_k, opt_v in (
        ("control_repo", control_repo),
        ("google_drive_workspace", drive_cfg),
        ("github_projects_v2", raw.get("github_projects_v2")),
        ("scheduling_algorithms", raw.get("scheduling_algorithms")),
        ("model_routing_pro_plus", raw.get("model_routing_pro_plus")),
        ("human", raw.get("human")),
        ("workspace_root", resolved_ws_root),
    ):
        if opt_v is not None:
            out[opt_k] = opt_v
    if raw.get("manifest_path"):
        _check_no_symlinks(Path(os.path.abspath(raw["manifest_path"])))
        out["manifest_path"] = raw["manifest_path"]
    return out


def _ensure_manifest(manifest, *, workspace_root=None) -> dict:
    if isinstance(manifest, (str, Path)):
        return load_workspace_repos(manifest, workspace_root=workspace_root)
    if isinstance(manifest, dict):
        return validate_workspace_config(manifest, workspace_root=workspace_root if workspace_root is not None else manifest.get("workspace_root"))
    raise TypeError(f"Expected manifest dict or path, got {type(manifest).__name__}.")


def load_workspace_repos(path: Path | str, *, workspace_root=None) -> dict:
    """Load, parse, and strictly validate a workspace-repos.yaml manifest."""
    cfg = validate_workspace_config(parse_workspace_yaml(_read_safe_file(path, label="workspace manifest")), workspace_root=workspace_root)
    cfg["manifest_path"] = str(Path(path).resolve(strict=False))
    return cfg


def _solution_board_specs(solution_name: str, repo_slugs: list[str]) -> list[dict]:
    names = [slug.lower() for slug in repo_slugs]
    boards = [{"scope": "solution", "name": f"All repositories · {solution_name}", "layout": "board", "filter": "repo:" + ",".join(names)}]
    if len(names) > 1:
        boards.extend({"scope": "repository", "repository": n, "name": f"{solution_name} · {n.split('/')[1]}", "layout": "board", "filter": "repo:" + n} for n in names)
    return boards


def _ensure_solution_board_views(view_repo_obj, number: int, solution_name: str, repo_slugs: list[str]) -> list[dict]:
    client, owner = view_repo_obj.personal_projects(), view_repo_obj.owner
    args = {"owner": owner, "owner_type": "user", "project_number": number}
    live_by_name = {v["name"]: v for v in client.rows("list_project_views", "views", **args)}
    views_ensured = []
    for spec in _solution_board_specs(solution_name, repo_slugs):
        existing = live_by_name.get(spec["name"])
        if existing and spec["scope"] == "solution" and existing.get("layout") == spec["layout"] and (existing.get("filter") or "") != spec["filter"]:
            if existing.get("id"):
                client.write("update_project_view", view_id=existing["id"], name=spec["name"], filter=spec["filter"], **args)
            view = {"project": number, "view": existing["number"], "url": f"https://github.com/users/{owner}/projects/{number}/views/{existing['number']}"}
        else:
            view = project_views.ensure_view(view_repo_obj, number, spec["name"], spec["layout"], spec["filter"])
        views_ensured.append({**spec, "project": number, "view": view["view"], "url": view["url"]})
    return views_ensured


def link_repos_to_master_project(
    manifest, *, project_number: int | None = None, owner: str | None = None, token: str | None = None,
    public: bool = False, ensure_labels: bool = True, ensure_views: bool = True, preview: bool = False,
) -> dict:
    """Link all solution repositories onto the configured Master Project and ensure labels & boards."""
    cfg = _ensure_manifest(manifest)
    number = cfg["master_project"] if project_number is None else _pos_int(project_number, "project_number")
    target_owner = _login(owner) if owner is not None else cfg.get("owner")
    repos = cfg["repositories"]
    repo_slugs = [r["repo"] for r in repos]
    if preview:
        return {
            "action": "preview", "owner": target_owner or "@me", "project_number": number,
            "repositories": repo_slugs, "boards": _solution_board_specs(cfg["solution"], repo_slugs),
            "linked": [], "already_linked": [], "manual_links": [],
        }

    gh_call, repo_cls = _gh_fn(), _repo_cls()
    auth_token = token if token is not None else os.getenv("GITHUB_CLASSIC_TOKEN")
    if not target_owner:
        target_owner = gh_call("api", "--hostname", "github.com", "user", token=auth_token)["login"]
    project_id, project_url, linked_ids = solution.project_links(target_owner, number, auth_token)
    visibility = "public" if public else "private"
    static_labels = list(contract.CONTRACT["labels"]["static"].keys())
    repo_urls, linked_repos, already_linked, manual_links, labels_ensured = [], [], [], [], []
    view_repo_obj = None

    for entry in repos:
        is_owner = entry["owner"].casefold() == target_owner.casefold()
        repo_meta = (
            solution.ensure_repository(entry["owner"], entry["name"], visibility, auth_token) if is_owner
            else gh_call("api", "--hostname", "github.com", f"repos/{entry['owner']}/{entry['name']}", token=auth_token)
        )
        repo_urls.append(repo_meta["html_url"])
        node_id, full_name = repo_meta["node_id"], repo_meta["full_name"]
        if linked_ids is not None and node_id in linked_ids:
            already_linked.append(full_name)
        else:
            try:
                reply = gh_call("api", "--hostname", "github.com", "graphql", token=auth_token,
                                data={"query": solution.LINK_REPO, "variables": {"project": project_id, "repo": node_id}})
            except APIError as error:
                if "already linked" in str(error).lower():
                    already_linked.append(full_name)
                elif solution.project_access_denied(error):
                    manual_links.append(full_name)
                else:
                    raise
            else:
                if ((((reply or {}).get("data") or {}).get("linkProjectV2ToRepository") or {}).get("repository") or {}).get("id") != node_id:
                    raise ValueError(f"GitHub did not confirm Project link for {full_name}.")
                linked_repos.append(full_name)
                if linked_ids is not None:
                    linked_ids.add(node_id)

        if ensure_labels or (ensure_views and view_repo_obj is None and is_owner):
            repo_obj = repo_cls(full_name, token=auth_token)
            if is_owner and view_repo_obj is None:
                view_repo_obj = repo_obj
            if ensure_labels:
                queue.ensure_labels(repo_obj, static_labels)
                labels_ensured.append(full_name)

    views_ensured = []
    if ensure_views:
        if view_repo_obj is None:
            mcp_client = ProjectsMCP.from_account(auth_token)
            view_repo_obj = SimpleNamespace(owner=target_owner, name=f"{target_owner}/{cfg['solution']}", personal_projects=lambda: mcp_client)
        views_ensured = _ensure_solution_board_views(view_repo_obj, number, cfg["solution"], repo_slugs)

    return {
        "action": "linked", "owner": target_owner, "project": project_url, "project_number": number,
        "repositories": repo_slugs, "repository_urls": repo_urls, "linked": linked_repos,
        "already_linked": already_linked, "manual_links": manual_links, "labels_ensured": labels_ensured, "views": views_ensured,
    }


def orchestrate_fleet_cs(
    manifest, *, project_number: int | None = None, owner: str | None = None, human: str | None = None,
    session: str | None = None, public: bool = False, preview: bool = False, setup_hosts: bool = False,
    hosts=None, workspace_root=None, ensure_labels: bool = True, ensure_views: bool = True, token: str | None = None,
) -> dict:
    """Provision a multi-repo solution via solution.create_solution and link all fleet repos to Master Project."""
    cfg = _ensure_manifest(manifest, workspace_root=workspace_root)
    number = cfg["master_project"] if project_number is None else _pos_int(project_number, "project_number")
    if owner is not None:
        _login(owner, "owner")
    if human is not None:
        _login(human, "human")
    if session is not None and (not isinstance(session, str) or not SESSION.fullmatch(session)):
        raise ValueError("Specify a stable alphanumeric session ID.")

    repos = cfg["repositories"]
    primary_owner = owner or cfg.get("owner") or repos[0]["owner"]
    grouped: dict[str, list[dict]] = {}
    for entry in repos:
        grouped.setdefault(entry["owner"].casefold(), []).append(entry)

    gh_call, auth_token = _gh_fn(), (token if token is not None else os.getenv("GITHUB_CLASSIC_TOKEN"))
    auth_owner = primary_owner if preview else gh_call("api", "--hostname", "github.com", "user", token=auth_token)["login"]
    if not preview and owner and owner.casefold() != auth_owner.casefold():
        raise ValueError(f"Authenticate gh as {owner} to create a solution in that personal account.")

    cs_results, owner_key = [], auth_owner.casefold()
    personal_entries = grouped.get(owner_key) or []
    if personal_entries:
        short_names = [e["name"] for e in personal_entries]
        sol_primary = cfg["solution"] if cfg["solution"].casefold() in {n.casefold() for n in short_names} else short_names[0]
        args = SimpleNamespace(
            solution=sol_primary, repos=[n for n in short_names if n.casefold() != sol_primary.casefold()],
            owner=auth_owner, project=str(number), human=human or cfg.get("human"),
            secret=[f"{e['name']}:{s}" for e in personal_entries for s in e.get("secrets", ())],
            public=bool(public), session=session, preview=bool(preview), setup_hosts=False, workspace=None,
        )
        prev_env = os.environ.get("GITHUB_CLASSIC_TOKEN")
        if not preview and token is not None:
            os.environ["GITHUB_CLASSIC_TOKEN"] = token
        try:
            res = solution.create_solution(args)
        finally:
            if not preview and token is not None:
                os.environ.pop("GITHUB_CLASSIC_TOKEN", None) if prev_env is None else os.environ.__setitem__("GITHUB_CLASSIC_TOKEN", prev_env)
        cs_results.append({"owner": auth_owner, "primary": sol_primary, "result": res})

    has_cross = any(k != owner_key for k in grouped)
    link_report = (
        link_repos_to_master_project(
            cfg, project_number=number, owner=auth_owner, token=auth_token, public=public,
            ensure_labels=ensure_labels, ensure_views=ensure_views and (has_cross or not personal_entries), preview=False,
        )
        if not preview and (has_cross or ensure_labels or not personal_entries) else None
    )
    hosts_report = (
        audit_and_heal_fleet_drift(
            cfg, workspace_root=workspace_root, hosts=hosts, apply_changes=not preview,
            include_hosts=True, include_settings=False, token=auth_token,
        )
        if setup_hosts else None
    )
    return {
        "action": "preview" if preview else "orchestrated", "solution": cfg["solution"],
        "master_project": number, "owner": auth_owner, "repositories": [r["repo"] for r in repos],
        "solutions": cs_results, "project_links": link_report, "hosts_scaffold": hosts_report,
    }


def _load_repo_settings_module(script_path: Path | None = None):
    if script_path is not None:
        target = Path(script_path)
        _check_no_symlinks(Path(os.path.abspath(target)))
        if not target.is_file():
            raise FileNotFoundError(f"repo_settings.py not found: {target}")
    else:
        from .._paths import repo_root
        root = repo_root()
        if root is None:
            return None
        target = root / "tools" / "ops" / "repo_settings.py"
        if not target.is_file() or target.is_symlink():
            return None

    mod_name, resolved = "gh_multiagent._loaded_repo_settings", target.resolve()
    with _RS_LOCK:
        existing = sys.modules.get(mod_name)
        if existing is not None and getattr(existing, "__file__", None) and Path(existing.__file__).resolve() == resolved:
            return existing
        spec = importlib.util.spec_from_file_location(mod_name, resolved)
        if spec is None or spec.loader is None:
            raise RuntimeError(f"Could not load {resolved}")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        sys.modules[mod_name] = module
        return module


def _resolve_ws_root(cfg: dict, workspace_root) -> Path | None:
    if workspace_root is not None:
        return Path(workspace_root)
    if cfg.get("workspace_root") is not None:
        return Path(cfg["workspace_root"])
    return Path(cfg["manifest_path"]).parent if cfg.get("manifest_path") else None


def audit_and_heal_fleet_drift(
    manifest, *, workspace_root=None, hosts=None, apply_changes: bool = False,
    include_hosts: bool = True, include_actions: bool = True, include_settings: bool = True,
    contract_doc=None, ruleset_doc=None, contract_path: Path | None = None, ruleset_path: Path | None = None,
    token: str | None = None, api_fn=None, repo_settings_mod=None,
) -> dict:
    """Audit or heal 4-host subagent, zero-human actions, and repo_settings drift across fleet repos in parallel."""
    cfg = _ensure_manifest(manifest, workspace_root=workspace_root)
    targets = cfg["repositories"]
    ws_root = _resolve_ws_root(cfg, workspace_root)
    resolved_ws_root = _validate_root_dir(ws_root) if ws_root is not None else None
    override_hosts = _validate_hosts_field(hosts if isinstance(hosts, str) else list(hosts), cfg["hosts"]) if hosts is not None else None
    loaded_contract, loaded_ruleset, rs_mod, settings_note = contract_doc, ruleset_doc, repo_settings_mod, None

    if include_settings:
        if rs_mod is None:
            rs_mod = _load_repo_settings_module()
        if rs_mod is None:
            settings_note = "scripts/repo_settings.py not found; repository settings drift checks skipped."
        elif loaded_contract is None or loaded_ruleset is None:
            spec_c, spec_r = rs_mod.load_specs(contract_path=contract_path, ruleset_path=ruleset_path)
            loaded_contract, loaded_ruleset = loaded_contract or spec_c, loaded_ruleset or spec_r

    loaded_contract = host_scaffolder._with_scaffold_defaults(loaded_contract) if loaded_contract is not None else host_scaffolder.load_contract(contract_path)
    max_workers = min(4, len(targets))
    eff_token = token if token is not None else (os.getenv("JUDGE_PAT") or os.getenv("GH_TOKEN") or None)

    def _process_target(entry: dict) -> dict:
        slug, target_hosts = entry["repo"], (override_hosts if override_hosts is not None else entry["hosts"])
        item: dict = {"repo": slug, "workspace": None, "ok": True, "hosts": None, "actions": None, "repo_settings": None}
        errors: list[dict] = []
        safe_ws: Path | None = None

        if include_hosts:
            if entry.get("workspace") is None:
                item["hosts"] = {"skipped": True, "reason": "no_workspace_configured", "ok": True}
            else:
                try:
                    safe_ws = _resolve_ws_dir(entry["workspace"], resolved_ws_root)
                    item["workspace"] = str(safe_ws)
                    profile = entry.get("profile")
                    if profile is not None:
                        host_scaffolder.resolve_profile(loaded_contract, profile)  # unknown profile -> clear error
                    prof_kw = {"profile": profile} if profile is not None else {}
                    with _ws_lock(safe_ws):
                        pre_drifts = None
                        if profile is not None and apply_changes:
                            pre_drifts = host_scaffolder.sync_workspace_hosts(safe_ws, loaded_contract, hosts=target_hosts, **prof_kw)["drifts"]
                        host_report = host_scaffolder.sync_workspace_hosts(safe_ws, loaded_contract, hosts=target_hosts, apply_changes=apply_changes, **prof_kw)
                    if pre_drifts is not None:
                        host_report["drifts_healed"] = pre_drifts
                    item["hosts"] = host_report
                    if not host_report.get("ok"):
                        item["ok"] = False
                except Exception as exc:
                    item["ok"], item["hosts"] = False, {"ok": False, "error": str(exc)}
                    errors.append({"repo": slug, "stage": "hosts", "error": str(exc)})

        if include_actions:
            if entry.get("workspace") is None:
                item["actions"] = {"skipped": True, "reason": "no_workspace_configured", "ok": True}
            else:
                try:
                    if safe_ws is None:
                        safe_ws = _resolve_ws_dir(entry["workspace"], resolved_ws_root)
                        item["workspace"] = str(safe_ws)
                    raw_profile = entry.get("profile")
                    action_profile = raw_profile if raw_profile in action_scaffolder.SUPPORTED_PROFILES else "plugin-control-plane"
                    with _ws_lock(safe_ws):
                        actions_report = action_scaffolder.scaffold_repo_actions(
                            safe_ws,
                            profile=action_profile,
                            project_number=cfg["master_project"],
                            apply=apply_changes,
                        )
                    item["actions"] = actions_report
                    if not actions_report.get("ok"):
                        item["ok"] = False
                except Exception as exc:
                    item["ok"], item["actions"] = False, {"ok": False, "error": str(exc)}
                    errors.append({"repo": slug, "stage": "actions", "error": str(exc)})

        if include_settings:
            if not entry.get("apply_settings", True):
                item["repo_settings"] = {"status": "skipped", "skipped": True, "reason": "apply_settings=false", "ok": True}
            elif rs_mod is None:
                item["repo_settings"] = {"status": "skipped", "skipped": True, "reason": "repo_settings_unavailable", "ok": True}
            else:
                try:
                    eff_api = api_fn
                    if eff_api is None and (gh is not _DEFAULT_GH or solution.gh is not _DEFAULT_GH):
                        gh_call = _gh_fn()
                        eff_api = lambda path, method="GET", payload=None, token=None: gh_call(
                            "api", "--hostname", "github.com", "--method", method, path, data=payload, token=token
                        )
                    kwargs = {"apply_changes": apply_changes, "token": eff_token, **({"api_fn": eff_api} if eff_api is not None else {})}
                    rs_report = rs_mod.check_or_apply(slug, loaded_contract, loaded_ruleset, **kwargs)
                    item["repo_settings"] = rs_report
                    if not rs_report.get("ok"):
                        item["ok"] = False
                except Exception as exc:
                    item["ok"], item["repo_settings"] = False, {"ok": False, "error": str(exc)}
                    errors.append({"repo": slug, "stage": "repo_settings", "error": str(exc)})
        if errors:
            item["errors"] = errors
        return item

    results: list[dict] = []
    if targets:
        ordered: list[dict | None] = [None] * len(targets)
        with ThreadPoolExecutor(max_workers=max_workers) as pool:
            for fut, idx in {pool.submit(_process_target, e): i for i, e in enumerate(targets)}.items():
                ordered[idx] = fut.result()
        results = [r for r in ordered if r is not None]

    all_errors = [err for res in results for err in res.get("errors", ())]
    succeeded = sum(1 for res in results if res.get("ok"))
    failed = len(results) - succeeded
    return {
        "mode": "applied" if apply_changes else "checked", "master_project": cfg["master_project"],
        "max_workers": max_workers, "total_targets": len(results), "succeeded": succeeded, "failed": failed,
        "ok": failed == 0, "clean": failed == 0, "results": results, "errors": all_errors,
        **({"note": settings_note} if settings_note else {}),
    }


def _load_local_specs_for_repo(entry: dict, ws_root: Path | None, *, control_repo: str | None = None) -> list[dict]:
    specs: list[dict] = [{"tasks": entry["tasks"], "source": "manifest"}] if entry.get("tasks") else []
    rel_ws = entry.get("workspace")
    is_root_control = bool(control_repo and entry["repo"].casefold() == control_repo.casefold() and ws_root is not None)
    if rel_ws is not None:
        base_ws = _resolve_ws_dir(rel_ws, ws_root)
    elif ws_root is not None and (entry.get("specs") or is_root_control):
        base_ws = _validate_root_dir(ws_root)
    else:
        return specs

    candidate_paths: list[Path] = []
    for rel_spec in entry.get("specs") or ():
        clean_spec = validate_workspace_path(rel_spec, base_ws, label=f"{entry['repo']} spec", allow_dot=False, expect_dir=False)
        spec_path = (base_ws / clean_spec).resolve(strict=False)
        if not spec_path.is_file():
            raise FileNotFoundError(f"Spec file not found: {spec_path}")
        candidate_paths.append(spec_path)
    if rel_ws is not None or is_root_control:
        plans_dir = base_ws / "plans"
        if plans_dir.exists():
            if plans_dir.is_symlink() or not plans_dir.is_dir():
                raise ValueError(f"Plans directory must not be a symlink: {plans_dir}")
            for p in sorted(plans_dir.glob("*.json")):
                if not p.is_symlink() and p.is_file() and p not in candidate_paths:
                    candidate_paths.append(p)
    for path in candidate_paths:
        data = json.loads(_read_safe_file(path, root=base_ws, label=f"{entry['repo']} spec"))
        if isinstance(data, dict):
            specs.append({**data, "source": str(path)})
    return specs


def _find_downstream_matches(cfg: dict, upstream_repo: str, issue_number: int, *, ws_root: Path | None, spec_loader=None) -> list[dict]:
    upstream_cf, control_repo, matched_targets = upstream_repo.casefold(), cfg.get("control_repo"), []
    for entry in cfg["repositories"]:
        downstream_slug = entry["repo"]
        matched_refs, matched_tasks = [], []

        def _check_refs(raw_refs: list, task_key: str | None = None) -> None:
            for raw_ref in raw_refs:
                ref = dependencies.issue_ref(raw_ref, repository=downstream_slug)
                if ref.repository == upstream_cf and ref.number == issue_number:
                    fmt = f"{ref.repository}#{ref.number}"
                    if fmt not in matched_refs:
                        matched_refs.append(fmt)
                    if task_key and task_key not in matched_tasks:
                        matched_tasks.append(task_key)

        _check_refs(entry.get("depends_on_issues") or ())
        specs = spec_loader(entry) if spec_loader is not None else _load_local_specs_for_repo(entry, ws_root, control_repo=control_repo)
        for spec in specs or ():
            if not isinstance(spec, dict):
                continue
            if spec.get("depends_on_issues"):
                _check_refs(spec["depends_on_issues"])
            for task in spec.get("tasks") or ():
                if isinstance(task, dict) and task.get("depends_on_issues"):
                    _check_refs(task["depends_on_issues"], task_key=task.get("key"))
        if matched_refs:
            matched_targets.append({"repo": downstream_slug, "owner": entry["owner"], "name": entry["name"], "matched_refs": matched_refs, "matched_tasks": matched_tasks})
    return matched_targets


def _build_dispatch_payload(target: dict, *, upstream_repo: str, issue_number: int, master_project: int, pr_number=None, merged_sha=None) -> dict:
    payload = {
        "upstream_repo": upstream_repo, "upstream_issue": issue_number,
        "upstream_ref": f"{upstream_repo}#{issue_number}", "downstream_repo": target["repo"],
        "matched_refs": target["matched_refs"], "matched_tasks": target["matched_tasks"], "master_project": master_project,
    }
    if pr_number is not None:
        payload["pr_number"] = pr_number
    if merged_sha is not None:
        payload["merged_sha"] = merged_sha
    return payload


def dispatch_downstream_waves(
    manifest, *, upstream_repo: str, issue_number: int, event_type: str = "multiagent-wave-cascade",
    pr_number: int | None = None, merged_sha: str | None = None, workspace_root=None,
    timeout_seconds: float = 10.0, dry_run: bool = False, token: str | None = None, api_fn=None, spec_loader=None,
) -> dict:
    """Emit parallel repository_dispatch wake-ups to downstream repos referencing upstream depends_on_issues."""
    start_t = time.monotonic()
    cfg = _ensure_manifest(manifest, workspace_root=workspace_root)
    clean_upstream = _repo_slug(upstream_repo, "upstream_repo")
    _pos_int(issue_number, "issue_number")
    if pr_number is not None:
        _pos_int(pr_number, "pr_number")
    if merged_sha is not None and (not isinstance(merged_sha, str) or not SHA.fullmatch(merged_sha)):
        raise ValueError(f"Invalid merged_sha {merged_sha!r}: expected lowercase 40-char SHA.")
    if not isinstance(event_type, str) or not event_type.strip() or len(event_type) > 100:
        raise ValueError(f"Invalid repository_dispatch event_type {event_type!r}.")
    if type(timeout_seconds) not in (int, float) or not math.isfinite(timeout_seconds) or timeout_seconds <= 0:
        raise ValueError(f"timeout_seconds must be a positive finite number, got {timeout_seconds!r}.")

    ws_root = _resolve_ws_root(cfg, workspace_root)
    if ws_root is not None:
        _validate_root_dir(ws_root)
    targets = _find_downstream_matches(cfg, clean_upstream, issue_number, ws_root=ws_root, spec_loader=spec_loader)

    def _payload_for(t: dict) -> dict:
        return _build_dispatch_payload(
            t, upstream_repo=clean_upstream, issue_number=issue_number,
            master_project=cfg["master_project"], pr_number=pr_number, merged_sha=merged_sha,
        )

    dispatched, errors = [], []
    if not targets or dry_run:
        dispatched = [
            {"repo": t["repo"], "endpoint": f"repos/{t['owner']}/{t['name']}/dispatches", "event_type": event_type, "client_payload": _payload_for(t), "ok": True, "dry_run": dry_run}
            for t in targets
        ]
    else:
        gh_call = _gh_fn()
        eff_token = token if token is not None else (os.getenv("JUDGE_PAT") or os.getenv("GH_TOKEN") or None)

        def _emit_one(t: dict) -> dict:
            ep, cp = f"repos/{t['owner']}/{t['name']}/dispatches", _payload_for(t)
            body = {"event_type": event_type, "client_payload": cp}
            if api_fn is not None:
                api_fn(ep, method="POST", payload=body, token=eff_token)
            else:
                gh_call("api", "--hostname", "github.com", "--method", "POST", ep, data=body, token=eff_token)
            return {"repo": t["repo"], "endpoint": ep, "event_type": event_type, "client_payload": cp, "ok": True}

        deadline = start_t + float(timeout_seconds)
        pool = ThreadPoolExecutor(max_workers=min(4, len(targets)))
        try:
            fmap = {pool.submit(_emit_one, t): t for t in targets}
            pending = set(fmap)
            while pending:
                rem = deadline - time.monotonic()
                if rem <= 0:
                    break
                done, pending = wait_futures(pending, timeout=rem, return_when=FIRST_COMPLETED)
                if not done:
                    break
                for fut in done:
                    t = fmap[fut]
                    ep = f"repos/{t['owner']}/{t['name']}/dispatches"
                    try:
                        dispatched.append(fut.result())
                    except Exception as exc:
                        errors.append({"repo": t["repo"], "endpoint": ep, "error": str(exc)})
            for fut in pending:
                fut.cancel()
                t = fmap[fut]
                errors.append({"repo": t["repo"], "endpoint": f"repos/{t['owner']}/{t['name']}/dispatches", "error": f"Timed out after {timeout_seconds}s dispatching to {t['repo']}."})
        finally:
            pool.shutdown(wait=False, cancel_futures=True)
        order_index = {t["repo"]: idx for idx, t in enumerate(targets)}
        dispatched.sort(key=lambda r: order_index.get(r["repo"], 0))
        errors.sort(key=lambda r: order_index.get(r["repo"], 0))

    elapsed_ms = round((time.monotonic() - start_t) * 1000.0, 2)
    return {
        "event_type": event_type, "upstream_repo": clean_upstream, "upstream_issue": issue_number,
        "master_project": cfg["master_project"], "dry_run": dry_run, "matched_repos": [t["repo"] for t in targets],
        "dispatched": dispatched, "errors": errors, "elapsed_ms": elapsed_ms,
        "within_sla": elapsed_ms < (timeout_seconds * 1000.0), "ok": not errors,
    }


def build_parser(parser: argparse.ArgumentParser | None = None) -> argparse.ArgumentParser:
    """Create or populate the fleet-ops CLI argument parser ready for __main__.py wiring."""
    cli = parser or argparse.ArgumentParser(prog="gh-multiagent fleet-ops", description="Multi-repo fleet operations.")
    cli.add_argument("--manifest", type=Path, default=Path("workspace-repos.yaml"), help="Path to workspace-repos.yaml.")
    cli.add_argument("--project", type=int, default=None, help="Master Project number.")
    mode = cli.add_mutually_exclusive_group()
    mode.add_argument("--apply", action="store_true", help="Apply 4-host scaffolds and repo settings.")
    mode.add_argument("--check", action="store_true", help="Check 4-host and repo settings drift.")
    mode.add_argument("--dry-run", action="store_true", help="Preview cascade or provisioning.")
    cli.add_argument("--dispatch-issue", type=int, default=None, help="Upstream issue number for dispatch.")
    cli.add_argument("--upstream-repo", default=None, help="Upstream OWNER/REPO.")
    cli.add_argument("--pr", type=int, default=None, help="Optional merged PR number.")
    cli.add_argument("--sha", default=None, help="Optional merged commit SHA.")
    cli.add_argument("--timeout", type=float, default=10.0, help="Dispatch timeout seconds.")
    cli.add_argument("--workspace", type=Path, default=None, help="Workspace root.")
    cli.add_argument("--hosts", default=None, help="Hosts CSV or 'all'.")
    cli.add_argument("--cs", action="store_true", help="Run /cs provisioning.")
    cli.add_argument("--link-project", action="store_true", help="Link repos to Master Project.")
    cli.add_argument("--public", action="store_true", help="Create repos as public.")
    cli.add_argument("--human", default=None, help="Human assignee login.")
    cli.add_argument("--session", default=None, help="Session ID.")
    cli.add_argument("--json", action="store_true", help="Emit JSON output.")
    return cli


def _format_human_summary(result: dict) -> str:
    if "dispatched" in result:
        st = "OK" if result["ok"] else "FAILED"
        return f"[{st}] wave-cascade {result['upstream_repo']}#{result['upstream_issue']} dispatched={len(result['dispatched'])} errors={len(result['errors'])} elapsed_ms={result['elapsed_ms']}\n"
    if "results" in result:
        st = "CLEAN" if result["ok"] else "DRIFT/ERROR"
        return f"[{st}] fleet-ops mode={result['mode']} project=#{result['master_project']} targets={result['total_targets']} succeeded={result['succeeded']} failed={result['failed']}\n"
    return json.dumps(result, indent=2) + "\n"


def run_cli(args: argparse.Namespace) -> tuple[dict, int]:
    """Execute parsed fleet-ops arguments and return (payload, exit_code)."""
    if args.project is not None:
        _pos_int(args.project, "--project")
    if (args.dispatch_issue is not None) != (args.upstream_repo is not None):
        raise ValueError("Specify both --dispatch-issue NUMBER and --upstream-repo OWNER/REPO.")

    ws_root = args.workspace if args.workspace is not None else Path(os.path.abspath(args.manifest)).parent
    _validate_root_dir(ws_root)
    cfg = load_workspace_repos(args.manifest, workspace_root=ws_root)
    if args.project is not None:
        cfg = {**cfg, "master_project": args.project}
    selected_hosts = host_scaffolder._parse_hosts_arg(args.hosts) if args.hosts is not None else None

    if args.dispatch_issue is not None:
        res = dispatch_downstream_waves(
            cfg, upstream_repo=args.upstream_repo, issue_number=args.dispatch_issue, pr_number=args.pr,
            merged_sha=args.sha, workspace_root=ws_root, timeout_seconds=args.timeout, dry_run=bool(args.check or args.dry_run),
        )
        return res, (0 if res["ok"] else 1)

    if args.cs:
        preview = bool(args.check or args.dry_run) and not args.apply
        res = orchestrate_fleet_cs(
            cfg, project_number=cfg["master_project"], human=args.human, session=args.session,
            public=bool(args.public), preview=preview, setup_hosts=bool(args.workspace is not None),
            hosts=selected_hosts, workspace_root=ws_root,
        )
        ok = True if args.dry_run else (bool(res["hosts_scaffold"].get("ok", True)) if isinstance(res.get("hosts_scaffold"), dict) else True)
        res["ok"] = ok
        return res, (0 if ok else 1)

    if args.link_project:
        preview = bool(args.check or args.dry_run) and not args.apply
        res = link_repos_to_master_project(cfg, project_number=cfg["master_project"], public=bool(args.public), preview=preview)
        res["ok"] = True
        return res, 0

    res = audit_and_heal_fleet_drift(cfg, workspace_root=ws_root, hosts=selected_hosts, apply_changes=bool(args.apply))
    return res, (0 if res["ok"] else 1)


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint for gh_multiagent.fleet_ops."""
    args = build_parser().parse_args(argv)
    try:
        result, code = run_cli(args)
    except (ValueError, TypeError, RuntimeError, OSError, APIError) as error:
        print(f"gh-multiagent: {error}", file=sys.stderr)
        return 1
    print(json.dumps(result, indent=2) if args.json else _format_human_summary(result), end="" if not args.json else "\n")
    return code


if __name__ == "__main__":
    sys.exit(main())
