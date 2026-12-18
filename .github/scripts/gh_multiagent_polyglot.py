#!/usr/bin/env python3
"""Zero-Block Polyglot Sidecar helper (v0.15.0): SystemVerilog + Python + TypeScript knowledge for `origin/ai-context`.

Stdlib only and self-contained: `setup-actions --pack polyglot-sidecar` installs a byte-identical copy as
`.github/scripts/gh_multiagent_polyglot.py` for the six `0N-*.yml` workflows. Every command is $0 by default; a
POOL_ORDER model is used only when its key is set, and any model failure falls back to deterministic output.
Commands: graph, pool, mission, fence, gate, worker, sync, forensics, checkpoint, fuzz, publish (see `--help`).
"""
from __future__ import annotations

import argparse
import ast
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

AI_CONTEXT_BRANCH = "ai-context"
MISSION_MAX_BYTES = 8 * 1024
FORENSICS_TAIL = 150
POOL_PROVIDERS = ("gemini", "openai", "claude", "copilot")
DEFAULT_POOL_ORDER = "gemini,openai,claude,copilot"
POOL_KEYS = {"gemini": "GEMINI_API_KEY", "openai": "OPENAI_API_KEY", "claude": "ANTHROPIC_API_KEY",
             "copilot": "COPILOT_TOKEN"}
POOL_MODELS = {"gemini": "gemini-3.8-flash", "openai": "gpt-6-luna", "claude": "claude-haiku-5-5",
               "copilot": "openai/gpt-6-luna"}
EXCLUDE_DIRS = frozenset({".git", "node_modules", "__pycache__", ".venv", "venv", "build", "dist", "obj_dir", ".tox",
                          "sim_build", ".mypy_cache", ".pytest_cache"})
LANG_SUFFIXES = {".sv": "sv", ".svh": "sv", ".v": "sv", ".py": "py", ".ts": "ts", ".tsx": "ts"}
LOCKFILES = ("package-lock.json", "poetry.lock", "uv.lock", "Cargo.lock", "go.sum", "Pipfile.lock")
SV_MODULE_RE = re.compile(r"\bmodule\s+(\w+)\s*(?:import\s+[^;]+;\s*)?(#\s*\((?:[^()]|\([^()]*\))*\)\s*)?\((.*?)\)\s*;",
                          re.S)
SV_PORT_RE = re.compile(r"\b(input|output|inout)\s+(?:(?:wire|logic|reg|bit|var)\s+)?(?:signed\s+|unsigned\s+)?"
                        r"(\[[^\]]+\])?\s*(\w+)")
SV_INCLUDE_RE = re.compile(r'`include\s+"([^"]+)"')
TS_IMPORT_RE = re.compile(r"""(?:import\s[^'"]*?from\s*|import\s*\(\s*|require\s*\(\s*|import\s+)['"]([^'"]+)['"]""")
ERROR_RE = re.compile(r"(error|fail(ed|ure)?|traceback|exception|assert)", re.I)
LOG_PREFIX_RE = re.compile(r"^(?:[^\t]*\t){0,2}﻿?\d{4}-\d\d-\d\dT[\d:.]+Z\s?")
ANSI_RE = re.compile(r"\x1b\[[0-9;]*[A-Za-z]")


# ---------------------------------------------------------------- files and graph

def iter_files(root, suffixes=None):
    root = Path(root)
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in EXCLUDE_DIRS and not d.startswith(".") or d == ".github")
        for name in sorted(filenames):
            path = Path(dirpath) / name
            if suffixes is None or path.suffix in suffixes:
                yield path


def _read(path, limit=2_000_000):
    try:
        data = Path(path).read_bytes()[:limit]
    except OSError:
        return ""
    return data.decode("utf-8", errors="replace")


def _strip_sv_comments(text):
    return re.sub(r"//[^\n]*", "", re.sub(r"/\*.*?\*/", "", text, flags=re.S))


def parse_sv(text):
    """Modules with ports, instantiated submodules and includes from SystemVerilog/Verilog source."""
    clean = _strip_sv_comments(text)
    modules = []
    for match in SV_MODULE_RE.finditer(clean):
        ports = []
        for direction, rng, name in SV_PORT_RE.findall(match.group(3)):
            ports.append({"name": name, "direction": direction, "width": sv_width(rng), "range": rng or ""})
        end = clean.find("endmodule", match.end())
        body = clean[match.end(): end if end != -1 else len(clean)]
        modules.append({"name": match.group(1), "ports": ports, "body": body})
    return modules, SV_INCLUDE_RE.findall(clean)


def sv_width(rng):
    if not rng:
        return 1
    m = re.fullmatch(r"\[\s*(\d+)\s*:\s*(\d+)\s*\]", rng.strip())
    return abs(int(m.group(1)) - int(m.group(2))) + 1 if m else 0  # 0 = parameterised width


def _py_imports(text):
    try:
        tree = ast.parse(text)
    except (SyntaxError, ValueError):
        return []
    out = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            out += [a.name for a in node.names]
        elif isinstance(node, ast.ImportFrom) and node.module:
            out.append("." * node.level + node.module)
    return sorted(set(out))


def build_graph(root):
    """Deterministic polyglot graph: files per language, SV modules/instances/includes, Python and TS imports."""
    root = Path(root)
    files, sv_modules = [], {}
    for path in iter_files(root, LANG_SUFFIXES):
        rel = path.relative_to(root).as_posix()
        lang = LANG_SUFFIXES[path.suffix]
        text = _read(path)
        entry = {"path": rel, "lang": lang, "lines": text.count("\n") + (1 if text and not text.endswith("\n") else 0)}
        if lang == "sv":
            mods, includes = parse_sv(text)
            entry["modules"] = [m["name"] for m in mods]
            entry["includes"] = includes
            for m in mods:
                sv_modules[m["name"]] = {"file": rel, "ports": m["ports"], "body": m["body"]}
        elif lang == "py":
            entry["imports"] = _py_imports(text)
        else:
            entry["imports"] = sorted(set(TS_IMPORT_RE.findall(text)))
        files.append(entry)
    edges = []
    names = set(sv_modules)
    for name, mod in sorted(sv_modules.items()):
        for child in sorted({m for m in re.findall(r"^\s*(\w+)\s+(?:#\s*\(|\w+\s*\()", mod["body"], re.M) if m in names}):
            if child != name:
                edges.append({"from": name, "to": child, "kind": "instantiates"})
    counts = {lang: sum(1 for f in files if f["lang"] == lang) for lang in ("sv", "py", "ts")}
    return {"schema": "gh-multiagent/polyglot-graph/v1", "counts": counts, "files": files, "sv_edges": edges,
            "sv_modules": {k: {"file": v["file"], "ports": v["ports"]} for k, v in sorted(sv_modules.items())}}


def cross_lang_map(root, graph):
    """SV module -> Python / TypeScript files that mention it by name (cocotb benches, drivers, register maps)."""
    root = Path(root)
    texts = {f["path"]: _read(root / f["path"]) for f in graph["files"] if f["lang"] in ("py", "ts")}
    rows = {}
    for name in graph["sv_modules"]:
        pat = re.compile(rf"\b{re.escape(name)}\b")
        rows[name] = {"py": sorted(p for p, t in texts.items() if p.endswith(".py") and pat.search(t)),
                      "ts": sorted(p for p, t in texts.items() if not p.endswith(".py") and pat.search(t))}
    return rows


def render_cross_lang_map(graph, rows):
    lines = ["# CROSS_LANG_MAP", "", f"Files: {graph['counts']['sv']} SystemVerilog, {graph['counts']['py']} Python, "
             f"{graph['counts']['ts']} TypeScript; {len(graph['sv_modules'])} RTL modules.", ""]
    if not rows:
        lines.append("No SystemVerilog modules found.")
    else:
        lines += ["| RTL module | Defined in | Python | TypeScript |", "| --- | --- | --- | --- |"]
        for name, row in sorted(rows.items()):
            lines.append(f"| `{name}` | `{graph['sv_modules'][name]['file']}` | {', '.join(row['py']) or '-'} | "
                         f"{', '.join(row['ts']) or '-'} |")
    return "\n".join(lines) + "\n"


def render_hardware_spec(name, mod):
    lines = [f"# {name}", "", f"Defined in `{mod['file']}`.", "", "| Port | Direction | Width |", "| --- | --- | --- |"]
    for p in mod["ports"]:
        lines.append(f"| `{p['name']}` | {p['direction']} | {p['width'] or 'param ' + p['range']} |")
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------- lockfiles

def parse_lockfile(name, text):
    """{package: version} from a lockfile (npm, poetry/uv/Cargo TOML-style, go.sum, Pipfile.lock, requirements pins)."""
    deps = {}
    try:
        if name == "package-lock.json":
            for key, meta in (json.loads(text).get("packages") or {}).items():
                if key and isinstance(meta, dict) and meta.get("version"):
                    deps[key.split("node_modules/")[-1]] = meta["version"]
        elif name == "Pipfile.lock":
            doc = json.loads(text)
            for section in ("default", "develop"):
                for pkg, meta in (doc.get(section) or {}).items():
                    deps[pkg] = str(meta.get("version", "")).lstrip("=")
        elif name == "go.sum":
            for line in text.splitlines():
                parts = line.split()
                if len(parts) >= 2:
                    deps[parts[0]] = parts[1].split("/")[0]
        elif name.startswith("requirements") and name.endswith(".txt"):
            for line in text.splitlines():
                m = re.match(r"^\s*([A-Za-z0-9_.\-\[\]]+)\s*==\s*([^\s;#]+)", line)
                if m:
                    deps[m.group(1).lower()] = m.group(2)
        else:
            for block in text.split("[[package]]")[1:]:
                n = re.search(r'^name\s*=\s*"([^"]+)"', block, re.M)
                v = re.search(r'^version\s*=\s*"([^"]+)"', block, re.M)
                if n and v:
                    deps[n.group(1)] = v.group(1)
    except (ValueError, AttributeError):
        return {}
    return dict(sorted(deps.items()))


def find_lockfiles(root):
    root = Path(root)
    out = {}
    for path in iter_files(root):
        if path.name in LOCKFILES or re.fullmatch(r"requirements[\w.-]*\.txt", path.name):
            out[path.relative_to(root).as_posix()] = parse_lockfile(path.name, _read(path))
    return out


def render_stack_docs(locks):
    docs = {}
    index = ["# STACK_DOCS (lockfile-only)", "", "Resolved versions read only from lockfiles; manifests are ignored.", ""]
    for rel, deps in sorted(locks.items()):
        slug = re.sub(r"[^A-Za-z0-9]+", "-", rel).strip("-").lower()
        index.append(f"- [`{rel}`]({slug}.md): {len(deps)} pinned packages")
        body = [f"# {rel}", "", "| Package | Version |", "| --- | --- |"] + [f"| `{k}` | {v} |" for k, v in deps.items()]
        docs[f"{slug}.md"] = "\n".join(body) + "\n"
    if not locks:
        index.append("No lockfiles found.")
    docs["README.md"] = "\n".join(index) + "\n"
    return docs


# ---------------------------------------------------------------- model pool

def parse_pool_order(raw):
    order = [p.strip().lower() for p in (raw or DEFAULT_POOL_ORDER).split(",") if p.strip()]
    bad = [p for p in order if p not in POOL_PROVIDERS]
    if bad or len(set(order)) != len(order) or not order:
        raise ValueError(f"POOL_ORDER {raw!r} must be a comma list of unique providers from {POOL_PROVIDERS}.")
    return order


def resolve_pool(order, env=None):
    env = os.environ if env is None else env
    active = [p for p in parse_pool_order(order) if (env.get(POOL_KEYS[p]) or "").strip()]
    return {"order": parse_pool_order(order), "active": active, "cost": "$0" if not active else "pool",
            "solo_ready": "gemini" in active}


def _provider_request(provider, prompt, key, env):
    model = env.get(f"POOL_MODEL_{provider.upper()}") or POOL_MODELS[provider]
    if provider == "gemini":
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        body = {"contents": [{"parts": [{"text": prompt}]}]}
        headers = {"x-goog-api-key": key}
    elif provider == "claude":
        url = "https://api.anthropic.com/v1/messages"
        body = {"model": model, "max_tokens": 1500, "messages": [{"role": "user", "content": prompt}]}
        headers = {"x-api-key": key, "anthropic-version": "2023-06-01"}
    else:
        url = ("https://api.openai.com/v1/chat/completions" if provider == "openai"
               else "https://models.github.ai/inference/chat/completions")
        body = {"model": model, "messages": [{"role": "user", "content": prompt}]}
        headers = {"Authorization": f"Bearer {key}"}
    return url, body, headers


def _provider_text(provider, doc):
    if provider == "gemini":
        return "".join(p.get("text", "") for p in doc["candidates"][0]["content"]["parts"])
    if provider == "claude":
        return "".join(b.get("text", "") for b in doc["content"] if b.get("type") == "text")
    return doc["choices"][0]["message"]["content"]


def pool_complete(prompt, order=DEFAULT_POOL_ORDER, env=None, urlopen=None, timeout=60):
    """First provider in POOL_ORDER with a key that answers; None when no key is set or every call fails ($0)."""
    env = os.environ if env is None else env
    opener = urlopen or urllib.request.urlopen
    for provider in resolve_pool(order, env)["active"]:
        url, body, headers = _provider_request(provider, prompt, env[POOL_KEYS[provider]].strip(), env)
        req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"), method="POST",
                                     headers={"Content-Type": "application/json", **headers})
        try:
            with opener(req, timeout=timeout) as resp:
                text = _provider_text(provider, json.loads(resp.read().decode("utf-8", errors="replace")))
        except (urllib.error.URLError, OSError, ValueError, KeyError, IndexError, TypeError):
            continue
        if text and text.strip():
            return {"provider": provider, "text": text.strip()}
    return None


# ---------------------------------------------------------------- missions and cones

def slugify(raw):
    return re.sub(r"[^a-z0-9]+", "-", (raw or "").lower()).strip("-")[:48].rstrip("-") or "mission"


def plan_cones(graph, mission="", limit=8):
    """Disjoint cones = top-level directories (second level under src/, rtl/, hw/), ranked by mission keyword hits."""
    words = {w for w in re.findall(r"[a-z0-9_]{3,}", mission.lower())}
    groups = {}
    for f in graph["files"]:
        parts = f["path"].split("/")
        depth = 2 if parts[0] in ("src", "rtl", "hw", "packages", "plugins") and len(parts) > 2 else 1
        key = "/".join(parts[:depth]) if len(parts) > 1 else "."
        groups.setdefault(key, []).append(f)
    cones = []
    for key, items in groups.items():
        score = sum(1 for it in items for w in words if w in it["path"].lower())
        cones.append({"cone": slugify(key if key != "." else "root"),
                      "allowed_paths": [f"{key}/**"] if key != "." else [it["path"] for it in items],
                      "languages": sorted({it["lang"] for it in items}), "files": len(items), "score": score})
    cones.sort(key=lambda c: (-c["score"], -c["files"], c["cone"]))
    return cones[:limit]


def cap_bytes(text, limit=MISSION_MAX_BYTES):
    data = text.encode("utf-8")
    if len(data) <= limit:
        return text
    marker = "\n\n[truncated to 8 KB]\n"
    cut = data[: limit - len(marker.encode("utf-8"))].decode("utf-8", errors="ignore")
    return cut + marker


def render_mission(title, details, graph, cones, pool, brief=None):
    lines = [f"# MISSION_CTX · {title}", "", details.strip() or "(no details)", "",
             f"Pool: order `{','.join(pool['order'])}`, active `{','.join(pool['active']) or 'none'}` ({pool['cost']}).",
             f"Graph: {graph['counts']['sv']} SV, {graph['counts']['py']} Python, {graph['counts']['ts']} TypeScript files; "
             f"{len(graph['sv_modules'])} RTL modules, {len(graph['sv_edges'])} instantiation edges.", "", "## Cones", ""]
    for c in cones:
        lines.append(f"- `{c['cone']}`: {', '.join(c['allowed_paths'][:4])} ({c['files']} files, {'/'.join(c['languages'])})")
    if graph["sv_modules"]:
        lines += ["", "## RTL modules", ""] + [f"- `{n}` in `{m['file']}` ({len(m['ports'])} ports)"
                                                 for n, m in list(graph["sv_modules"].items())[:40]]
    if brief:
        lines += ["", f"## Brief ({brief['provider']})", "", brief["text"]]
    return cap_bytes("\n".join(lines) + "\n")


# ---------------------------------------------------------------- fence and gate

def glob_to_regex(pattern):
    out, i = "", 0
    while i < len(pattern):
        if pattern.startswith("**/", i):
            out, i = out + "(?:.*/)?", i + 3
        elif pattern.startswith("**", i):
            out, i = out + ".*", i + 2
        elif pattern[i] == "*":
            out, i = out + "[^/]*", i + 1
        elif pattern[i] == "?":
            out, i = out + "[^/]", i + 1
        else:
            out, i = out + re.escape(pattern[i]), i + 1
    return re.compile(rf"\A{out}\Z")


def fence_violations(changed, allowed):
    pats = [glob_to_regex(p.strip()) for p in allowed if p.strip()]
    return sorted(f for f in changed if f and not any(p.match(f) for p in pats))


def _run(cmd, cwd, timeout=1800):
    try:
        proc = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout)
    except (OSError, subprocess.SubprocessError) as exc:
        return 127, str(exc)
    return proc.returncode, (proc.stdout + proc.stderr)[-2000:]


def verilator_command(root, sv_files):
    inc_dirs = sorted({p.parent.relative_to(root).as_posix() or "." for p in iter_files(root, {".svh"})})
    return ["verilator", "--lint-only", "-Wall", *[f"-I{d}" for d in inc_dirs], *sv_files]


def run_gate(root, *, which=shutil.which, runner=_run):
    """$0 pre-PR gate. A language with no files or no installed tool is `skipped`, never a silent pass of a failure."""
    root = Path(root)
    results = []
    sv = [p.relative_to(root).as_posix() for p in iter_files(root, {".sv", ".v"})]
    if not sv:
        results.append({"gate": "verilator", "status": "skipped", "reason": "no .sv/.v files"})
    elif not which("verilator"):
        results.append({"gate": "verilator", "status": "skipped", "reason": "verilator not installed"})
    else:
        code, out = runner(verilator_command(root, sv), root)
        results.append({"gate": "verilator", "status": "pass" if code == 0 else "fail", "output": out})
    py = [p.relative_to(root).as_posix() for p in iter_files(root, {".py"})]
    if py:
        code, out = runner([sys.executable, "-m", "py_compile", *py], root)
        results.append({"gate": "py_compile", "status": "pass" if code == 0 else "fail", "output": out})
        uses_pytest = any((root / n).exists() for n in ("pytest.ini", "conftest.py", "tests/conftest.py")) or \
            "[tool.pytest" in _read(root / "pyproject.toml")
        if uses_pytest and which("pytest"):
            code, out = runner(["pytest", "-q"], root)
            results.append({"gate": "pytest", "status": "pass" if code in (0, 5) else "fail", "output": out})
        elif (root / "tests/multiagent").is_dir():
            code, out = runner([sys.executable, "-m", "unittest", "discover", "-s", "tests/multiagent"], root)
            results.append({"gate": "unittest", "status": "pass" if code == 0 else "fail", "output": out})
        elif (root / "tests").is_dir():
            code, out = runner([sys.executable, "-m", "unittest", "discover", "-s", "tests", "-t", "."], root)
            results.append({"gate": "unittest", "status": "pass" if code == 0 else "fail", "output": out})
    else:
        results.append({"gate": "python", "status": "skipped", "reason": "no .py files"})
    if not (root / "tsconfig.json").is_file():
        results.append({"gate": "tsc", "status": "skipped", "reason": "no tsconfig.json"})
    elif not which("tsc"):
        results.append({"gate": "tsc", "status": "skipped", "reason": "tsc not installed"})
    else:
        code, out = runner(["tsc", "--noEmit"], root)
        results.append({"gate": "tsc", "status": "pass" if code == 0 else "fail", "output": out})
    return {"ok": all(r["status"] != "fail" for r in results), "gates": results}


def _git(root, *args, env=None, check=True):
    proc = subprocess.run(["git", "-C", str(root), *args], capture_output=True, text=True, env=env)
    if check and proc.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {proc.stderr.strip()}")
    return proc.stdout.strip()


def changed_files(root, base):
    tracked = _git(root, "diff", "--name-only", base).splitlines()
    untracked = _git(root, "ls-files", "--others", "--exclude-standard").splitlines()
    return sorted(set(tracked) | set(untracked))


def run_worker(root, *, task, allowed, command="", order=DEFAULT_POOL_ORDER, env=None, urlopen=None):
    """Apply one cone task inside its fence: run `command`, else ask the pool for a unified diff limited to the cone."""
    root = Path(root)
    if command:
        code, out = _run(["bash", "-c", command], root)
        return {"mode": "command", "ok": code == 0, "output": out}
    pats = [glob_to_regex(p) for p in allowed]
    ctx, size = [], 0
    for path in iter_files(root):
        rel = path.relative_to(root).as_posix()
        if any(p.match(rel) for p in pats) and size < 40_000:
            text = _read(path, 8000)
            ctx.append(f"--- {rel}\n{text}")
            size += len(text)
    prompt = (f"Task: {task}\nOnly edit files matching {allowed}. Reply with one unified diff (git apply format) and "
              "nothing else.\n\n" + "\n".join(ctx))
    answer = pool_complete(prompt, order, env, urlopen)
    if not answer:
        return {"mode": "pool", "ok": True, "applied": False, "reason": "no pool key configured or no answer ($0 no-op)"}
    diff = re.sub(r"^```\w*\n|```\s*$", "", answer["text"].strip(), flags=re.M)
    proc = subprocess.run(["git", "-C", str(root), "apply", "--whitespace=nowarn", "-"], input=diff + "\n",
                          capture_output=True, text=True)
    return {"mode": "pool", "provider": answer["provider"], "ok": proc.returncode == 0, "applied": proc.returncode == 0,
            "output": proc.stderr[-1000:]}


# ---------------------------------------------------------------- forensics

def slice_failure(log_text, *, workflow="CI", run_url="", head_sha="", conclusion="failure"):
    """Exactly five lines from the last 150 log lines: header, run, first error, last error, final line."""
    lines = [LOG_PREFIX_RE.sub("", ANSI_RE.sub("", ln)).strip() for ln in log_text.splitlines()[-FORENSICS_TAIL:]]
    lines = [ln for ln in lines if ln]
    errors = [ln for ln in lines if ERROR_RE.search(ln)]

    def clip(text):
        return (text[:200] + "...") if len(text) > 200 else text
    out = [f"# LAST_CI_FAILURE · {workflow} · {conclusion}",
           f"- Run: {run_url or 'n/a'} · head {head_sha[:7] or 'n/a'}",
           f"- First error: {clip(errors[0]) if errors else 'n/a'}",
           f"- Last error: {clip(errors[-1]) if errors else 'n/a'}",
           f"- Tail: {clip(lines[-1]) if lines else 'n/a'}"]
    return "\n".join(out) + "\n"


# ---------------------------------------------------------------- release checkpoint

def tree_stats(root):
    stats = {}
    for path in iter_files(root, LANG_SUFFIXES):
        text = _read(path)
        stats[path.relative_to(root).as_posix()] = {"lang": LANG_SUFFIXES[path.suffix], "lines": text.count("\n"),
                                                    "bytes": len(text.encode("utf-8"))}
    return stats


def _timed(cmd, cwd):
    start = time.perf_counter()
    _run(cmd, cwd, timeout=600)
    return time.perf_counter() - start


def interleaved_bench(prev, new, rounds=3, timer=_timed):
    cmd = [sys.executable, "-m", "compileall", "-q", "-f", "."]
    a, b = [], []
    for _ in range(rounds):
        a.append(timer(cmd, prev))
        b.append(timer(cmd, new))
    med = lambda xs: sorted(xs)[len(xs) // 2]  # noqa: E731
    return {"prev_s": round(med(a), 3), "new_s": round(med(b), 3), "rounds": rounds,
            "delta_pct": round((med(b) - med(a)) / med(a) * 100, 1) if med(a) else 0.0}


def _workflow_perms(root):
    out = {}
    for path in sorted((Path(root) / ".github/workflows").glob("*.y*ml")):
        text = _read(path)
        perms = sorted(set(re.findall(r"^\s+([a-z-]+):\s*(write|read|none)\s*$", text, re.M)))
        out[path.name] = {"permissions": [f"{k}: {v}" for k, v in perms],
                          "pull_request_target": "pull_request_target" in text}
    return out


def checkpoint_reports(prev, new, tag, prev_tag, bench=None):
    ps, ns = tree_stats(prev), tree_stats(new)
    perf = [f"# PERF_REPORT · {prev_tag or 'none'} -> {tag}", "", "| Language | Files | Lines | Bytes |", "| --- | --- | --- | --- |"]
    for lang in ("sv", "py", "ts"):
        pf = [v for v in ps.values() if v["lang"] == lang]
        nf = [v for v in ns.values() if v["lang"] == lang]
        cell = lambda key, a, b: f"{sum(x[key] for x in a)} -> {sum(x[key] for x in b)}"  # noqa: E731
        perf.append(f"| {lang} | {len(pf)} -> {len(nf)} | {cell('lines', pf, nf)} | {cell('bytes', pf, nf)} |")
    if bench:
        perf += ["", f"Same-VM interleaved `compileall` median ({bench['rounds']} rounds): {bench['prev_s']}s -> "
                 f"{bench['new_s']}s ({bench['delta_pct']:+}%)."]
    pl, nl = find_lockfiles(prev), find_lockfiles(new)
    sec = [f"# SECURITY_MIGRATION · {prev_tag or 'none'} -> {tag}", "", "## Dependencies (lockfiles)", ""]
    changes = 0
    for rel in sorted(set(pl) | set(nl)):
        a, b = pl.get(rel, {}), nl.get(rel, {})
        for pkg in sorted(set(a) | set(b)):
            if a.get(pkg) != b.get(pkg):
                changes += 1
                if changes <= 200:
                    sec.append(f"- `{rel}` `{pkg}`: {a.get(pkg, 'added')} -> {b.get(pkg, 'removed')}")
    if not changes:
        sec.append("No lockfile changes.")
    sec += ["", "## Workflow permissions", ""]
    pw, nw = _workflow_perms(prev), _workflow_perms(new)
    wf_changes = [n for n in sorted(set(pw) | set(nw)) if pw.get(n) != nw.get(n)]
    for name in wf_changes:
        sec.append(f"- `{name}`: {', '.join((pw.get(name) or {}).get('permissions', [])) or 'absent'} -> "
                   f"{', '.join((nw.get(name) or {}).get('permissions', [])) or 'absent'}"
                   + (" ⚠️ pull_request_target" if (nw.get(name) or {}).get("pull_request_target") else ""))
    if not wf_changes:
        sec.append("No workflow permission changes.")
    growth = sorted(((ns[p]["lines"] - ps.get(p, {}).get("lines", 0), p) for p in ns), reverse=True)[:10]
    largest = sorted(((v["lines"], p) for p, v in ns.items()), reverse=True)[:10]
    ref = [f"# REFACTOR_TARGETS · {tag}", "", "## Largest growth", ""] + \
          [f"- `{p}`: {d:+} lines" for d, p in growth if d > 0] + ["", "## Largest files", ""] + \
          [f"- `{p}`: {n} lines" for n, p in largest]
    return {"PERF_REPORT.md": "\n".join(perf) + "\n", "SECURITY_MIGRATION.md": "\n".join(sec) + "\n",
            "REFACTOR_TARGETS.md": "\n".join(ref) + "\n"}


# ---------------------------------------------------------------- fuzz fixtures

def cocotb_vectors(width):
    if width <= 0:
        width = 32
    top = (1 << width) - 1
    alt = int("01" * ((width + 1) // 2), 2) & top
    return sorted({0, 1 & top, top, max(top - 1, 0), alt, (~alt) & top, 1 << (width - 1)})


COCOTB_TEST = '''"""cocotb boundary stimulus for {name} (generated by gh-multiagent; data in {name}.json)."""
import json
from pathlib import Path

import cocotb
from cocotb.triggers import Timer

VECTORS = json.loads((Path(__file__).with_name("{name}.json")).read_text())


@cocotb.test()
async def boundary_stimulus(dut):
    for port, values in VECTORS["inputs"].items():
        for value in values:
            getattr(dut, port).value = value
            await Timer(1, units="ns")
'''


def schema_cases(schema, limit=64):
    """Boundary instances for an object JSON Schema: minimal valid, per-property edges and each missing required key."""
    props = schema.get("properties") or {}
    required = [r for r in schema.get("required", []) if r in props]

    def sample(spec):
        if "enum" in spec and spec["enum"]:
            return spec["enum"][0]
        if "const" in spec:
            return spec["const"]
        t = spec.get("type")
        t = t[0] if isinstance(t, list) and t else t
        if t in ("integer", "number"):
            return spec.get("minimum", 0)
        if t == "boolean":
            return False
        if t == "array":
            return []
        if t == "object":
            return {}
        return "x" * max(int(spec.get("minLength", 1)), 1) if "pattern" not in spec else None
    base = {k: v for k in required if (v := sample(props[k])) is not None}
    cases = [{"name": "minimal", "valid": True, "instance": base}]
    for key, spec in sorted(props.items()):
        if not isinstance(spec, dict):
            continue
        t = spec.get("type")
        if "minLength" in spec and spec["minLength"] > 0:
            cases.append({"name": f"{key}.minLength-1", "valid": False, "instance": {**base, key: "x" * (spec["minLength"] - 1)}})
        if "maxLength" in spec:
            cases.append({"name": f"{key}.maxLength", "valid": True, "instance": {**base, key: "x" * spec["maxLength"]}})
            cases.append({"name": f"{key}.maxLength+1", "valid": False, "instance": {**base, key: "x" * (spec["maxLength"] + 1)}})
        for bound, delta, ok in (("minimum", -1, False), ("maximum", 1, False)):
            if bound in spec and isinstance(spec[bound], (int, float)):
                cases.append({"name": f"{key}.{bound}", "valid": True, "instance": {**base, key: spec[bound]}})
                cases.append({"name": f"{key}.{bound}{'+' if delta > 0 else '-'}1", "valid": ok,
                              "instance": {**base, key: spec[bound] + delta}})
        for i, value in enumerate(spec.get("enum", [])[:8]):
            cases.append({"name": f"{key}.enum[{i}]", "valid": True, "instance": {**base, key: value}})
        if t in ("integer", "number", "boolean", "array", "object"):
            cases.append({"name": f"{key}.wrong-type", "valid": False, "instance": {**base, key: "not-a-" + str(t)}})
    for key in required:
        cases.append({"name": f"missing.{key}", "valid": False, "instance": {k: v for k, v in base.items() if k != key}})
    return cases[:limit]


def build_fuzz_pack(root, graph, pool=None):
    root = Path(root)
    files = {}
    for name, mod in list(graph["sv_modules"].items())[:50]:
        inputs = {p["name"]: cocotb_vectors(p["width"]) for p in mod["ports"] if p["direction"] == "input"}
        files[f"cocotb/{name}.json"] = json.dumps({"module": name, "file": mod["file"], "inputs": inputs}, indent=2) + "\n"
        files[f"cocotb/test_{name}_boundary.py"] = COCOTB_TEST.format(name=name)
    count = 0
    for path in iter_files(root, {".json"}):
        if not path.name.endswith(".schema.json") or count >= 50:
            continue
        try:
            schema = json.loads(_read(path))
        except ValueError:
            continue
        if not isinstance(schema, dict) or not isinstance(schema.get("properties"), dict):
            continue
        rel = path.relative_to(root).as_posix()
        slug = re.sub(r"[^A-Za-z0-9]+", "-", rel).strip("-").lower()
        files[f"json-schema/{slug}.json"] = json.dumps({"schema": rel, "cases": schema_cases(schema)}, indent=2,
                                                       ensure_ascii=False) + "\n"
        count += 1
    modules = [k for k in files if k.startswith("cocotb/") and k.endswith(".json")]
    manifest = {"schema": "gh-multiagent/fuzz-fixtures/v1", "cocotb_modules": len(modules), "json_schemas": count,
                "pool": pool or {"active": [], "cost": "$0"}}
    files["MANIFEST.json"] = json.dumps(manifest, indent=2) + "\n"
    return files


# ---------------------------------------------------------------- publish

def write_tree(out_dir, files):
    out_dir = Path(out_dir)
    for rel, text in files.items():
        dest = out_dir / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(text, encoding="utf-8")
    return sorted(files)


def publish_overlay(workspace, src_dir, *, remote="origin", message="chore(ai-context): polyglot sidecar", push=True,
                    retries=4):
    """Overlay `src_dir` onto the current `ai-context` tip (or a new orphan root) and push with an explicit lease."""
    src_dir = Path(src_dir)
    files = sorted(p for p in src_dir.rglob("*") if p.is_file())
    if not files:
        return {"published": False, "reason": "nothing to publish"}
    ident = {"GIT_AUTHOR_NAME": "github-actions[bot]", "GIT_COMMITTER_NAME": "github-actions[bot]",
             "GIT_AUTHOR_EMAIL": "41898282+github-actions[bot]@users.noreply.github.com",
             "GIT_COMMITTER_EMAIL": "41898282+github-actions[bot]@users.noreply.github.com"}
    last = ""
    for attempt in range(retries + 1):
        if push:
            _git(workspace, "fetch", "--quiet", remote, f"+refs/heads/{AI_CONTEXT_BRANCH}:refs/remotes/{remote}/{AI_CONTEXT_BRANCH}",
                 check=False)
        tip = _git(workspace, "rev-parse", "-q", "--verify", f"refs/remotes/{remote}/{AI_CONTEXT_BRANCH}", check=False) \
            if push else _git(workspace, "rev-parse", "-q", "--verify", f"refs/heads/{AI_CONTEXT_BRANCH}", check=False)
        with tempfile.TemporaryDirectory() as tmp:
            env = {**os.environ, **{k: os.environ.get(k, v) for k, v in ident.items()}, "GIT_INDEX_FILE": str(Path(tmp) / "idx")}
            if tip:
                _git(workspace, "read-tree", tip, env=env)
            for p in files:
                sha = _git(workspace, "hash-object", "-w", str(p))
                _git(workspace, "update-index", "--add", "--cacheinfo", f"100644,{sha},{p.relative_to(src_dir).as_posix()}",
                     env=env)
            tree = _git(workspace, "write-tree", env=env)
            if tip and _git(workspace, "rev-parse", f"{tip}^{{tree}}") == tree:
                return {"published": False, "reason": "no change", "commit": tip}
            commit = _git(workspace, "commit-tree", tree, *(["-p", tip] if tip else []), "-m", message, env=env)
        if not push:
            _git(workspace, "update-ref", f"refs/heads/{AI_CONTEXT_BRANCH}", commit)
            return {"published": True, "commit": commit, "pushed": False, "files": len(files)}
        proc = subprocess.run(["git", "-C", str(workspace), "push", f"--force-with-lease=refs/heads/{AI_CONTEXT_BRANCH}:{tip}",
                               remote, f"{commit}:refs/heads/{AI_CONTEXT_BRANCH}"], capture_output=True, text=True)
        if proc.returncode == 0:
            return {"published": True, "commit": commit, "pushed": True, "files": len(files), "attempts": attempt + 1}
        last = proc.stderr.strip()[-300:]
        time.sleep(min(2 ** attempt, 8) if attempt < retries else 0)
    return {"published": False, "reason": f"push rejected after {retries + 1} attempts: {last}"}


# ---------------------------------------------------------------- CLI

def _emit(obj):
    print(json.dumps(obj, indent=2, ensure_ascii=False))


def main(argv=None):
    p = argparse.ArgumentParser(prog="gh_multiagent_polyglot", description=__doc__.splitlines()[0])
    sub = p.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("graph"); g.add_argument("--root", default="."); g.add_argument("--out")
    po = sub.add_parser("pool"); po.add_argument("--order", default=os.environ.get("POOL_ORDER", DEFAULT_POOL_ORDER))
    m = sub.add_parser("mission"); m.add_argument("--root", default="."); m.add_argument("--title", required=True)
    m.add_argument("--details", default=""); m.add_argument("--out", required=True)
    m.add_argument("--order", default=os.environ.get("POOL_ORDER", DEFAULT_POOL_ORDER))
    f = sub.add_parser("fence"); f.add_argument("--root", default="."); f.add_argument("--base", required=True)
    f.add_argument("--allowed", required=True, help="comma-separated globs")
    ga = sub.add_parser("gate"); ga.add_argument("--root", default=".")
    w = sub.add_parser("worker"); w.add_argument("--root", default="."); w.add_argument("--task", default="")
    w.add_argument("--allowed", required=True); w.add_argument("--command", default="")
    w.add_argument("--order", default=os.environ.get("POOL_ORDER", DEFAULT_POOL_ORDER))
    s = sub.add_parser("sync"); s.add_argument("--root", default="."); s.add_argument("--out", required=True)
    fo = sub.add_parser("forensics"); fo.add_argument("--log", required=True); fo.add_argument("--out", required=True)
    fo.add_argument("--workflow", default="CI"); fo.add_argument("--run-url", default=""); fo.add_argument("--head-sha", default="")
    fo.add_argument("--conclusion", default="failure")
    c = sub.add_parser("checkpoint"); c.add_argument("--prev", default=""); c.add_argument("--new", required=True)
    c.add_argument("--tag", required=True); c.add_argument("--prev-tag", default=""); c.add_argument("--out", required=True)
    c.add_argument("--rounds", type=int, default=3)
    fz = sub.add_parser("fuzz"); fz.add_argument("--root", default="."); fz.add_argument("--out", required=True)
    fz.add_argument("--order", default=os.environ.get("POOL_ORDER", DEFAULT_POOL_ORDER))
    pb = sub.add_parser("publish"); pb.add_argument("--workspace", default="."); pb.add_argument("--src", required=True)
    pb.add_argument("--message", default="chore(ai-context): polyglot sidecar"); pb.add_argument("--no-push", action="store_true")
    a = p.parse_args(argv)
    try:
        if a.cmd == "graph":
            graph = build_graph(a.root)
            if a.out:
                write_tree(a.out, {"CODE_GRAPH.json": json.dumps(graph, indent=2) + "\n"})
            _emit({"counts": graph["counts"], "sv_modules": len(graph["sv_modules"])})
        elif a.cmd == "pool":
            _emit(resolve_pool(a.order))
        elif a.cmd == "mission":
            graph = build_graph(a.root)
            cones = plan_cones(graph, f"{a.title} {a.details}")
            pool = resolve_pool(a.order)
            brief = pool_complete(f"Summarise the engineering mission in at most 12 bullet points for parallel agents.\n"
                                  f"Mission: {a.title}\n{a.details}\nCones: {json.dumps(cones)}", a.order) if pool["active"] else None
            slug = slugify(a.title)
            ctx = render_mission(a.title, a.details, graph, cones, pool, brief)
            write_tree(a.out, {f"missions/{slug}/MISSION_CTX.md": ctx,
                               f"missions/{slug}/cones.json": json.dumps({"mission": slug, "cones": cones}, indent=2) + "\n"})
            _emit({"mission": slug, "bytes": len(ctx.encode("utf-8")), "cones": len(cones), "pool": pool["active"]})
        elif a.cmd == "fence":
            bad = fence_violations(changed_files(a.root, a.base), a.allowed.split(","))
            _emit({"ok": not bad, "violations": bad})
            return 0 if not bad else 1
        elif a.cmd == "gate":
            report = run_gate(a.root)
            _emit(report)
            return 0 if report["ok"] else 1
        elif a.cmd == "worker":
            report = run_worker(a.root, task=a.task, allowed=a.allowed.split(","), command=a.command, order=a.order)
            _emit(report)
            return 0 if report["ok"] else 1
        elif a.cmd == "sync":
            graph = build_graph(a.root)
            rows = cross_lang_map(a.root, graph)
            files = {"CODE_GRAPH.json": json.dumps(graph, indent=2) + "\n", "CROSS_LANG_MAP.md": render_cross_lang_map(graph, rows)}
            for name, mod in graph["sv_modules"].items():
                files[f"HARDWARE_SPECS/{name}.md"] = render_hardware_spec(name, mod)
            for rel, text in render_stack_docs(find_lockfiles(a.root)).items():
                files[f"STACK_DOCS/lockfiles/{rel}"] = text
            _emit({"written": len(write_tree(a.out, files)), "counts": graph["counts"]})
        elif a.cmd == "forensics":
            text = slice_failure(Path(a.log).read_text(encoding="utf-8", errors="replace"), workflow=a.workflow,
                                 run_url=a.run_url, head_sha=a.head_sha, conclusion=a.conclusion)
            write_tree(a.out, {"LAST_CI_FAILURE.md": text})
            _emit({"lines": text.count("\n")})
        elif a.cmd == "checkpoint":
            bench = interleaved_bench(a.prev, a.new, a.rounds) if a.prev and a.rounds > 0 else None
            reports = checkpoint_reports(a.prev or a.new, a.new, a.tag, a.prev_tag, bench)
            write_tree(a.out, {f"releases/{a.tag}/{k}": v for k, v in reports.items()})
            _emit({"tag": a.tag, "prev_tag": a.prev_tag, "reports": sorted(reports)})
        elif a.cmd == "fuzz":
            files = build_fuzz_pack(a.root, build_graph(a.root), resolve_pool(a.order))
            _emit({"written": len(write_tree(Path(a.out) / "fuzz-fixtures", files))})
        elif a.cmd == "publish":
            report = publish_overlay(a.workspace, a.src, message=a.message, push=not a.no_push)
            _emit(report)
    except (ValueError, RuntimeError, OSError) as exc:
        print(json.dumps({"ok": False, "error": str(exc)}), file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
