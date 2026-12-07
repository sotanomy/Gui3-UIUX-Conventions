"""Knowledge Pit-Crew sidecar: two-speed, non-blocking ``origin/ai-context`` publisher (stdlib only).

Layer A (every push to main): board snapshot, AST code graph + GRAPH_REPORT.md, STACK_DOCS/ lock summaries.
Layer B (release tags): interleaved A/B benchmark + dead-export scan -> releases/<tag>-PERF-AND-DIET.md.
All writes go to the orphan branch ``ai-context`` only; no PR or merge is ever opened.
"""
import argparse
import ast
import json
import os
import re
import statistics
import subprocess
import sys
import tempfile
import time
from pathlib import Path

try:
    from ..orchestration.scale_federation import build_snapshot, snapshot_text
except ImportError:  # run as a plain script
    from gh_multiagent.orchestration.scale_federation import build_snapshot, snapshot_text

AI_CONTEXT_BRANCH = "ai-context"
FORBIDDEN_TRIGGERS = ("pull_request", "pull_request_target", "issues", "issue_comment")
DEFAULT_EXCLUDE = (".git", "node_modules", "__pycache__", ".venv", "dist", "build")


# ---------------------------------------------------------------- Layer A: board snapshot

def build_board_snapshot(plan_paths, *, generated_from=""):
    """Zero-GraphQL snapshot from plan JSON files ({"tasks": [...]} or a bare task list)."""
    tasks = []
    for p in plan_paths:
        data = json.loads(Path(p).read_text(encoding="utf-8"))
        items = data.get("tasks", []) if isinstance(data, dict) else data
        for t in items:
            key = t.get("key", t.get("id"))
            if key is not None:
                tasks.append({**t, "key": key})
    return build_snapshot(tasks, generated_from)


# ---------------------------------------------------------------- Layer A: code graph

def _py_files(root, exclude):
    for dirpath, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in exclude)
        for f in sorted(files):
            if f.endswith(".py"):
                yield Path(dirpath) / f


def _module_id(path, root):
    parts = list(path.relative_to(root).with_suffix("").parts)
    if parts[-1] == "__init__":
        parts.pop()
    return ".".join(parts) or path.parent.name


def _resolve_module(name, modules):
    """Longest known module prefix of dotted ``name`` (or None)."""
    parts = name.split(".")
    while parts:
        cand = ".".join(parts)
        if cand in modules:
            return cand
        parts.pop()
    return None


def _parse_module(path, root):
    tree = ast.parse(path.read_text(encoding="utf-8", errors="replace"), filename=str(path))
    mod = _module_id(path, root)
    is_pkg = path.name == "__init__.py"
    return {"id": mod, "path": path.relative_to(root).as_posix(), "tree": tree,
            "pkg": mod if is_pkg else mod.rpartition(".")[0],
            "loc": len(path.read_text(encoding="utf-8", errors="replace").splitlines())}


def _import_targets(info, modules):
    """Yield (module_target, imported_name|None, alias) for each import of a known module."""
    for node in ast.walk(info["tree"]):
        if isinstance(node, ast.Import):
            for a in node.names:
                tgt = _resolve_module(a.name, modules)
                if tgt:
                    yield tgt, None, a.asname or a.name.split(".")[0], a.name
        elif isinstance(node, ast.ImportFrom):
            base = node.module or ""
            if node.level:
                pkg = info["pkg"].split(".") if info["pkg"] else []
                pkg = pkg[:len(pkg) - (node.level - 1)] if node.level > 1 else pkg
                base = ".".join(pkg + ([base] if base else []))
            for a in node.names:
                sub = f"{base}.{a.name}" if base else a.name
                if sub in modules:
                    yield sub, None, a.asname or a.name, sub
                else:
                    tgt = _resolve_module(base, modules) if base else None
                    if tgt:
                        yield tgt, a.name, a.asname or a.name, base


def _top_defs(tree):
    return [n for n in tree.body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef))]


def _label_propagation(ids, adj):
    label = {i: i for i in ids}
    for _ in range(20):
        changed = False
        for i in ids:
            if not adj[i]:
                continue
            counts = {}
            for n in adj[i]:
                counts[label[n]] = counts.get(label[n], 0) + 1
            best = min(counts, key=lambda l: (-counts[l], l))
            if best != label[i]:
                label[i], changed = best, True
        if not changed:
            break
    groups = {}
    for i, l in label.items():
        groups.setdefault(l, []).append(i)
    return sorted(sorted(g) for g in groups.values())


def build_code_graph(root, *, exclude=DEFAULT_EXCLUDE):
    root = Path(root)
    infos = {}
    for p in _py_files(root, exclude):
        try:
            info = _parse_module(p, root)
        except SyntaxError:
            continue
        infos[info["id"]] = info
    modules = set(infos)
    nodes, edges = [], set()
    defs_of = {m: {d.name for d in _top_defs(i["tree"])} for m, i in infos.items()}
    refs = {}
    for m in sorted(infos):
        info = infos[m]
        imap = {}  # local alias -> (module, name|None)
        for tgt, name, alias, _ in _import_targets(info, modules):
            if tgt != m:
                edges.add((m, tgt, "import"))
            imap[alias] = (tgt, name)
        used = set()
        for n in ast.walk(info["tree"]):
            if isinstance(n, ast.Name):
                used.add(n.id)
            elif isinstance(n, ast.Attribute):
                used.add(n.attr)
            elif isinstance(n, ast.ImportFrom):
                used.update(a.name for a in n.names)
        refs[m] = used
        nodes.append({"id": m, "kind": "module", "path": info["path"], "loc": info["loc"],
                      "refs": sorted(used)})
        for d in _top_defs(info["tree"]):
            src = f"{m}:{d.name}"
            nodes.append({"id": src, "kind": "class" if isinstance(d, ast.ClassDef) else "function",
                          "module": m, "line": d.lineno, "public": not d.name.startswith("_")})
            for c in ast.walk(d):
                if not (isinstance(c, ast.Call)):
                    continue
                dst = None
                f = c.func
                if isinstance(f, ast.Name):
                    if f.id in defs_of[m]:
                        dst = f"{m}:{f.id}"
                    elif f.id in imap and imap[f.id][1] in defs_of.get(imap[f.id][0], ()):
                        dst = f"{imap[f.id][0]}:{imap[f.id][1]}"
                elif isinstance(f, ast.Attribute) and isinstance(f.value, ast.Name) and f.value.id in imap:
                    tm, tn = imap[f.value.id]
                    if tn is None and f.attr in defs_of.get(tm, ()):
                        dst = f"{tm}:{f.attr}"
                if dst and dst != src:
                    edges.add((src, dst, "call"))
    nodes.sort(key=lambda n: n["id"])
    edge_list = [{"src": s, "dst": d, "kind": k} for s, d, k in sorted(edges)]
    ids = sorted(modules)
    fwd = {i: set() for i in ids}
    rev = {i: set() for i in ids}
    adj = {i: set() for i in ids}
    for s, d, k in edges:
        if k == "import":
            fwd[s].add(d); rev[d].add(s); adj[s].add(d); adj[d].add(s)

    def reverse_closure(start):
        seen, todo = set(), [start]
        while todo:
            for p in rev[todo.pop()]:
                if p not in seen:
                    seen.add(p); todo.append(p)
        return len(seen - {start})

    blast = {i: reverse_closure(i) for i in ids}
    fan_in = {i: len(rev[i]) for i in ids}
    mean = sum(fan_in.values()) / len(ids) if ids else 0
    loc = {i: infos[i]["loc"] for i in ids}
    god = sorted((i for i in ids if fan_in[i] >= 2 and fan_in[i] > mean),
                 key=lambda i: (-fan_in[i], -loc[i], i))[:5]
    return {"nodes": nodes, "edges": edge_list,
            "communities": _label_propagation(ids, adj),
            "blast_radius": blast,
            "god_nodes": [{"id": i, "fan_in": fan_in[i], "loc": loc[i], "blast_radius": blast[i]} for i in god]}


def render_graph_report(graph):
    mods = [n for n in graph["nodes"] if n["kind"] == "module"]
    defs = [n for n in graph["nodes"] if n["kind"] != "module"]
    lines = ["# GRAPH_REPORT", "",
             f"- Modules: {len(mods)}", f"- Definitions: {len(defs)}", f"- Edges: {len(graph['edges'])}", "",
             "## Subsystem communities", ""]
    for i, c in enumerate(graph["communities"], 1):
        lines.append(f"{i}. {', '.join(c)}")
    lines += ["", "## Caller blast radius (transitive reverse-dependents)", ""]
    for m, n in sorted(graph["blast_radius"].items(), key=lambda kv: (-kv[1], kv[0])):
        lines.append(f"- `{m}`: {n}")
    lines += ["", "## God-node diet candidates", ""]
    if graph["god_nodes"]:
        for g in graph["god_nodes"]:
            lines.append(f"- `{g['id']}`: fan-in {g['fan_in']}, {g['loc']} lines, blast radius {g['blast_radius']}")
    else:
        lines.append("- none")
    return "\n".join(lines) + "\n"


def find_dead_exports(graph):
    """Public module-level defs whose name no other module imports or references."""
    refs = {n["id"]: set(n["refs"]) for n in graph["nodes"] if n["kind"] == "module"}
    dead = []
    for n in graph["nodes"]:
        if n["kind"] == "module" or not n.get("public"):
            continue
        name = n["id"].split(":", 1)[1]
        if name in ("main",) or name.startswith("test"):
            continue
        if not any(name in r for m, r in refs.items() if m != n["module"]):
            dead.append(n["id"])
    return sorted(dead)


# ---------------------------------------------------------------- Layer A: STACK_DOCS

_PKG_BLOCK = re.compile(r"\[\[package\]\](.*?)(?=\n\[\[|\Z)", re.S)


def _lock_blocks(text):
    out = {}
    for b in _PKG_BLOCK.findall(text):
        n = re.search(r'^name\s*=\s*"([^"]+)"', b, re.M)
        v = re.search(r'^version\s*=\s*"([^"]+)"', b, re.M)
        if n:
            out[n.group(1)] = v.group(1) if v else ""
    return out


def _parse_manifest(name, text):
    if name == "package-lock.json":
        data = json.loads(text)
        deps = {k.split("node_modules/")[-1]: v.get("version", "") for k, v in (data.get("packages") or {}).items() if k}
        return deps or {k: v.get("version", "") for k, v in (data.get("dependencies") or {}).items()}
    if name in ("poetry.lock", "uv.lock", "Cargo.lock"):
        return _lock_blocks(text)
    if name == "go.sum":
        deps = {}
        for ln in text.splitlines():
            parts = ln.split()
            if len(parts) >= 2:
                deps[parts[0]] = parts[1].replace("/go.mod", "")
        return deps
    if name == "pyproject.toml":
        m = re.search(r"^dependencies\s*=\s*\[(.*?)\]", text, re.M | re.S)
        deps = {}
        for s in re.findall(r'"([^"]+)"', m.group(1) if m else ""):
            d = re.match(r"([A-Za-z0-9_.\-]+)\s*(.*)", s)
            if d:
                deps[d.group(1)] = d.group(2)
        poetry = re.search(r"\[tool\.poetry\.dependencies\](.*?)(?=\n\[|\Z)", text, re.S)
        for k, v in re.findall(r'^([A-Za-z0-9_.\-]+)\s*=\s*"?([^"\n]*)"?', poetry.group(1) if poetry else "", re.M):
            if k != "python":
                deps[k] = v
        return deps
    deps = {}  # requirements*.txt
    for ln in text.splitlines():
        ln = ln.split("#")[0].strip()
        if ln and not ln.startswith("-"):
            d = re.match(r"([A-Za-z0-9_.\-\[\]]+)\s*(.*)", ln)
            if d:
                deps[d.group(1)] = d.group(2)
    return deps


def _is_manifest(name):
    return name in ("package-lock.json", "poetry.lock", "uv.lock", "Cargo.lock", "go.sum", "pyproject.toml") \
        or (name.startswith("requirements") and name.endswith(".txt"))


def summarize_stack_docs(root, *, exclude=DEFAULT_EXCLUDE, top=10):
    root = Path(root)
    docs = {}
    for dirpath, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in exclude)
        for f in sorted(files):
            if not _is_manifest(f):
                continue
            p = Path(dirpath) / f
            rel = p.relative_to(root).as_posix()
            try:
                deps = _parse_manifest(f, p.read_text(encoding="utf-8", errors="replace"))
            except (ValueError, AttributeError):
                deps = {}
            lines = [f"# {rel}", "", f"- Dependencies: {len(deps)}", "", f"## Top {top} pinned entries", ""]
            lines += [f"- `{k}` {v}".rstrip() for k, v in sorted(deps.items())[:top]] or ["- none"]
            docs[f"STACK_DOCS/{rel.replace('/', '__')}.md"] = "\n".join(lines) + "\n"
    return dict(sorted(docs.items()))


# ---------------------------------------------------------------- Layer B

def _default_runner(cmd):
    t0 = time.perf_counter()
    subprocess.run(cmd, shell=True, check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return time.perf_counter() - t0


def interleaved_ab_benchmark(prev_cmd, new_cmd, *, rounds=5, runner=None, threshold_pct=10.0):
    """Run prev (A) and new (B) alternately ABAB... on the same VM; runner(cmd) -> seconds."""
    runner = runner or _default_runner
    prev, new, order = [], [], []
    for _ in range(rounds):
        prev.append(runner(prev_cmd)); order.append("A")
        new.append(runner(new_cmd)); order.append("B")
    pm = statistics.median(prev) if prev else 0.0
    nm = statistics.median(new) if new else 0.0
    delta = round((nm - pm) / pm * 100, 2) if pm else 0.0
    return {"rounds": rounds, "prev_median": pm, "new_median": nm, "delta_pct": delta,
            "regression": delta > threshold_pct, "order": order}


def render_perf_and_diet(tag, prev_tag, bench, graph):
    lines = [f"# {tag} PERF-AND-DIET", "", f"## Interleaved A/B benchmark ({prev_tag} -> {tag})", ""]
    if bench:
        lines += [f"- Rounds: {bench['rounds']} (order {''.join(bench['order'])})",
                  f"- {prev_tag} median: {bench['prev_median']:.6f}s",
                  f"- {tag} median: {bench['new_median']:.6f}s",
                  f"- Delta: {bench['delta_pct']:+.2f}%",
                  f"- Regression: {'YES' if bench['regression'] else 'no'}"]
    else:
        lines.append("- not run")
    lines += ["", "## Dead exports", ""]
    dead = find_dead_exports(graph)
    lines += [f"- `{d}`" for d in dead] or ["- none"]
    lines += ["", "## God-node diet candidates", ""]
    lines += [f"- `{g['id']}` (fan-in {g['fan_in']}, {g['loc']} lines)" for g in graph["god_nodes"]] or ["- none"]
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------- workflow validator

def _indent(line):
    return len(line) - len(line.lstrip())


def _section(lines, key):
    """Return (header_rest, body_lines) of the block ``key:`` at the shallowest indent where it appears."""
    for i, ln in enumerate(lines):
        m = re.match(rf"^(\s*)[\"']?{re.escape(key)}[\"']?\s*:\s*(.*)$", ln)
        if m:
            ind = len(m.group(1))
            body = []
            for nxt in lines[i + 1:]:
                if nxt.strip() and not nxt.strip().startswith("#") and _indent(nxt) <= ind:
                    break
                body.append(nxt)
            return m.group(2).split("#")[0].strip(), body
    return None, []


def validate_pitcrew_workflow(text):
    lines = text.splitlines()
    violations = []
    on_rest, on_body = _section(lines, "on")
    triggers, bodies = set(), {}
    if on_rest:  # inline: "on: push" or "on: [push, pull_request]"
        triggers = {t.strip(" '\"") for t in on_rest.strip("[]").split(",") if t.strip()}
    else:
        body = [l for l in on_body if l.strip() and not l.strip().startswith("#")]
        if body:
            ind = min(_indent(l) for l in body)
            current = None
            for l in on_body:
                if not l.strip() or l.strip().startswith("#"):
                    continue
                m = re.match(r"^\s*[\"']?([A-Za-z_]+)[\"']?\s*:", l)
                if _indent(l) == ind and m:
                    current = m.group(1)
                    triggers.add(current)
                    bodies[current] = [l.split(":", 1)[1]]
                elif current:
                    bodies[current].append(l)
    for t in FORBIDDEN_TRIGGERS:
        if t in triggers:
            violations.append(f"forbidden trigger: {t}")
    if "push" not in triggers:
        violations.append("missing trigger: push to main")
    elif not re.search(r"\bmain\b", "\n".join(bodies.get("push", []))):
        violations.append("push trigger must target branch main")
    if not re.search(r"cancel-in-progress\s*:\s*true\b", text):
        violations.append("missing concurrency cancel-in-progress: true")
    if "release" not in triggers:
        violations.append("missing trigger: release types [published]")
    elif "published" not in "\n".join(bodies.get("release", [])):
        violations.append("release trigger must use types: [published]")
    return violations


# ---------------------------------------------------------------- tree + publish

def build_ai_context_tree(root, out_dir, *, plan_paths=(), generated_from="", release_tag=None, prev_tag=None, bench=None):
    out = Path(out_dir)
    graph = build_code_graph(root)
    files = {
        "board-snapshot.json": snapshot_text(build_board_snapshot(plan_paths, generated_from=generated_from)),
        "code-graph.json": json.dumps(graph, sort_keys=True, indent=2) + "\n",
        "GRAPH_REPORT.md": render_graph_report(graph),
    }
    files.update(summarize_stack_docs(root))
    if release_tag:
        files[f"releases/{release_tag}-PERF-AND-DIET.md"] = render_perf_and_diet(
            release_tag, prev_tag or "previous", bench, graph)
    for rel, content in files.items():
        p = out / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content, encoding="utf-8")
    return sorted(files)


def _git(workspace, *args, env=None, input=None):
    r = subprocess.run(["git", "-C", str(workspace), *args], capture_output=True, text=True, env=env, input=input)
    if r.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {r.stderr.strip()}")
    return r.stdout.strip()


def publish_ai_context(workspace, tree_dir, *, branch=AI_CONTEXT_BRANCH, remote="origin", push=False,
                       message="chore(ai-context): refresh knowledge pit-crew"):
    """Commit ``tree_dir`` as a parentless commit on refs/heads/ai-context via plumbing; never touches HEAD/worktree."""
    if branch != AI_CONTEXT_BRANCH:
        raise ValueError(f"refusing to publish to {branch!r}: only {AI_CONTEXT_BRANCH!r} is allowed")
    tree_dir = Path(tree_dir)
    files = sorted(p for p in tree_dir.rglob("*") if p.is_file())
    if not files:
        raise ValueError("tree_dir is empty")
    with tempfile.TemporaryDirectory() as tmp:
        env = dict(os.environ, GIT_INDEX_FILE=str(Path(tmp) / "index"))
        for k, v in (("NAME", "gh-multiagent-pitcrew"), ("EMAIL", "pitcrew@users.noreply.github.com")):
            env.setdefault(f"GIT_AUTHOR_{k}", v)
            env.setdefault(f"GIT_COMMITTER_{k}", v)
        for p in files:
            sha = _git(workspace, "hash-object", "-w", str(p))
            _git(workspace, "update-index", "--add", "--cacheinfo", f"100644,{sha},{p.relative_to(tree_dir).as_posix()}", env=env)
        tree = _git(workspace, "write-tree", env=env)
        commit = _git(workspace, "commit-tree", tree, "-m", message, env=env)
    _git(workspace, "update-ref", f"refs/heads/{AI_CONTEXT_BRANCH}", commit)
    if push:
        _git(workspace, "push", "--force-with-lease", remote, f"refs/heads/{AI_CONTEXT_BRANCH}:refs/heads/{AI_CONTEXT_BRANCH}")
    return {"branch": AI_CONTEXT_BRANCH, "commit": commit, "tree": tree, "files": len(files), "pushed": bool(push)}


# ---------------------------------------------------------------- CLI

def main(argv=None):
    ap = argparse.ArgumentParser(prog="pitcrew_sidecar", description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("graph"); s.add_argument("--root", default=".")
    s = sub.add_parser("snapshot"); s.add_argument("plans", nargs="*"); s.add_argument("--generated-from", default="")
    s = sub.add_parser("stack-docs"); s.add_argument("--root", default=".")
    s = sub.add_parser("bench"); s.add_argument("--prev-cmd", required=True); s.add_argument("--new-cmd", required=True)
    s.add_argument("--rounds", type=int, default=5)
    s = sub.add_parser("validate-workflow"); s.add_argument("file")
    s = sub.add_parser("build"); s.add_argument("--root", default="."); s.add_argument("--out", required=True)
    s.add_argument("--plan", action="append", default=[]); s.add_argument("--generated-from", default="")
    s.add_argument("--tag"); s.add_argument("--prev-tag"); s.add_argument("--prev-cmd"); s.add_argument("--new-cmd")
    s.add_argument("--rounds", type=int, default=5)
    s = sub.add_parser("publish"); s.add_argument("--workspace", default="."); s.add_argument("--tree", required=True)
    s.add_argument("--branch", default=AI_CONTEXT_BRANCH); s.add_argument("--remote", default="origin")
    s.add_argument("--push", action="store_true"); s.add_argument("--message", default="chore(ai-context): refresh knowledge pit-crew")
    a = ap.parse_args(argv)
    code = 0
    if a.cmd == "graph":
        res = build_code_graph(a.root)
    elif a.cmd == "snapshot":
        res = build_board_snapshot(a.plans, generated_from=a.generated_from)
    elif a.cmd == "stack-docs":
        res = summarize_stack_docs(a.root)
    elif a.cmd == "bench":
        res = interleaved_ab_benchmark(a.prev_cmd, a.new_cmd, rounds=a.rounds)
    elif a.cmd == "validate-workflow":
        v = validate_pitcrew_workflow(Path(a.file).read_text(encoding="utf-8"))
        res, code = {"valid": not v, "violations": v}, (1 if v else 0)
    elif a.cmd == "build":
        bench = interleaved_ab_benchmark(a.prev_cmd, a.new_cmd, rounds=a.rounds) if a.tag and a.prev_cmd and a.new_cmd else None
        res = {"written": build_ai_context_tree(a.root, a.out, plan_paths=a.plan, generated_from=a.generated_from,
                                                release_tag=a.tag, prev_tag=a.prev_tag, bench=bench)}
    else:
        try:
            res = publish_ai_context(a.workspace, a.tree, branch=a.branch, remote=a.remote, push=a.push, message=a.message)
        except (ValueError, RuntimeError) as e:
            res, code = {"error": str(e)}, 2
    print(json.dumps(res, sort_keys=True, indent=2))
    return code


if __name__ == "__main__":
    sys.exit(main())
