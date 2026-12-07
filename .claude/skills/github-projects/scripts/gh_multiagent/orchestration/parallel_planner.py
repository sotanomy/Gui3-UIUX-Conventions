"""Parallel planner: AST import/call graph, write-cone conflict graph, Welsh-Powell waves, mock-stub seams.

Entry point (for a later ``plan-parallel`` CLI/MCP wiring)::

    plan_parallel(args: dict) -> dict      # JSON-able report
      args = {"tasks": [{"key": "A", "paths": ["pkg/a.py", ...]}, ...],
              "root": "optional dir; python files under it are scanned for the import/call graph",
              "stub_dir": "tests/stubs"}
      -> {"waves": [[keys]], "edges": [[a, b, reason]], "cones": {key: [paths]},
          "stubs": [{"path", "owner", "for_module", "content"}], "cone_overlap": 0}
    Raises ValueError when leaf cones cannot be made strictly file-disjoint.
"""
import ast
from pathlib import Path


def _module_name(path, root):
    rel = Path(path).resolve().relative_to(Path(root).resolve()).with_suffix("")
    parts = list(rel.parts)
    if parts and parts[-1] == "__init__":
        parts.pop()
    return ".".join(parts)


def build_import_graph(files, root):
    """Returns {module: {"path", "imports": [mods in set], "functions": {name: [args]}, "calls": {mod: [names]}}}."""
    infos = {}
    trees = {}
    for f in sorted(files):
        mod = _module_name(f, root)
        tree = ast.parse(Path(f).read_text(), filename=str(f))
        trees[mod] = tree
        funcs = {n.name: [a.arg for a in n.args.posonlyargs + n.args.args] for n in tree.body
                 if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))}
        infos[mod] = {"path": str(Path(f).resolve().relative_to(Path(root).resolve())), "functions": funcs,
                      "imports": set(), "calls": {}}
    known = set(infos)
    for mod, tree in trees.items():
        alias = {}  # local name -> (module, attr|None)
        for n in ast.walk(tree):
            if isinstance(n, ast.Import):
                for a in n.names:
                    if a.name in known:
                        infos[mod]["imports"].add(a.name)
                        alias[a.asname or a.name] = (a.name, None)
            elif isinstance(n, ast.ImportFrom):
                base = n.module or ""
                if n.level:
                    pkg = mod.split(".") if infos[mod]["path"].endswith("__init__.py") else mod.split(".")[:-1]
                    pkg = pkg[:len(pkg) - (n.level - 1)]
                    base = ".".join(pkg + ([n.module] if n.module else []))
                for a in n.names:
                    full = f"{base}.{a.name}" if base else a.name
                    if full in known:
                        infos[mod]["imports"].add(full)
                        alias[a.asname or a.name] = (full, None)
                    elif base in known:
                        infos[mod]["imports"].add(base)
                        alias[a.asname or a.name] = (base, a.name)
        for n in ast.walk(tree):
            if isinstance(n, ast.Call):
                fn = n.func
                if isinstance(fn, ast.Name) and fn.id in alias and alias[fn.id][1]:
                    infos[mod]["calls"].setdefault(alias[fn.id][0], set()).add(alias[fn.id][1])
                elif (isinstance(fn, ast.Attribute) and isinstance(fn.value, ast.Name)
                      and fn.value.id in alias and alias[fn.value.id][1] is None):
                    infos[mod]["calls"].setdefault(alias[fn.value.id][0], set()).add(fn.attr)
    for i in infos.values():
        i["imports"] = sorted(i["imports"])
        i["calls"] = {k: sorted(v) for k, v in sorted(i["calls"].items())}
    return infos


def conflict_graph(tasks, graph=None):
    """Edges (a, b, reason): overlapping write paths ('overlap') or one writes a module another's module imports ('seam')."""
    path_mod = {i["path"]: m for m, i in (graph or {}).items()}
    keys = sorted(t["key"] for t in tasks)
    paths = {t["key"]: set(t.get("paths") or []) for t in tasks}
    edges = {}
    for i, a in enumerate(keys):
        for b in keys[i + 1:]:
            if paths[a] & paths[b]:
                edges[(a, b)] = "overlap"
                continue
            for x, y in ((a, b), (b, a)):
                for p in paths[x]:
                    m = path_mod.get(p)
                    for q in paths[y]:
                        n = path_mod.get(q)
                        if m and n and m in graph[n]["imports"]:
                            edges.setdefault((a, b), "seam")
    return [[a, b, r] for (a, b), r in sorted(edges.items())]


def welsh_powell(keys, edges):
    adj = {k: set() for k in keys}
    for a, b, *_ in edges:
        adj[a].add(b)
        adj[b].add(a)
    color = {}
    for k in sorted(keys, key=lambda k: (-len(adj[k]), k)):
        used = {color[n] for n in adj[k] if n in color}
        c = 0
        while c in used:
            c += 1
        color[k] = c
    waves = [[] for _ in range(max(color.values(), default=-1) + 1)]
    for k in sorted(color):
        waves[color[k]].append(k)
    return waves


def make_stub(module, info, stub_dir="tests/stubs"):
    """Stub file spec for ``module``: same function signatures, bodies raise NotImplementedError."""
    lines = [f'"""Mock stub for {module}; generated seam so dependents can proceed in parallel."""', ""]
    for name, args in sorted(info["functions"].items()):
        lines += [f"def {name}({', '.join(args)}):", f"    raise NotImplementedError({module + '.' + name!r})", ""]
    return {"path": f"{stub_dir}/{module.replace('.', '_')}_stub.py", "for_module": module,
            "content": "\n".join(lines)}


def plan_parallel(args):
    tasks = args.get("tasks") or []
    keys = [t["key"] for t in tasks]
    if len(set(keys)) != len(keys):
        raise ValueError("Duplicate task keys.")
    root = args.get("root")
    graph = None
    if root:
        files = [p for p in Path(root).rglob("*.py")]
        graph = build_import_graph(files, root)
    edges = conflict_graph(tasks, graph)
    waves = welsh_powell(keys, edges)
    cones = {t["key"]: sorted(set(t.get("paths") or [])) for t in tasks}

    # stubs: a 'seam' edge means the later-wave task depends on the earlier one's module; stub is owned by the dependent
    stubs, owners = [], {}
    wave_of = {k: i for i, w in enumerate(waves) for k in w}
    path_mod = {i["path"]: m for m, i in (graph or {}).items()}
    for a, b, reason in edges:
        if reason != "seam":
            continue
        for dep, owner in ((a, b), (b, a)):  # dep writes module imported by owner's module
            for p in cones[dep]:
                m = path_mod.get(p)
                if m and any(path_mod.get(q) and m in graph[path_mod[q]]["imports"] for q in cones[owner]):
                    s = make_stub(m, graph[m], args.get("stub_dir", "tests/stubs"))
                    if s["path"] in owners:
                        continue
                    owners[s["path"]] = owner
                    s["owner"] = owner
                    s["wave"] = wave_of[owner]
                    stubs.append(s)
                    cones[owner] = sorted(set(cones[owner]) | {s["path"]})
    overlap = _cone_overlap(cones, waves)
    if overlap:
        raise ValueError(f"Leaf cones are not file-disjoint within a wave: {overlap}")
    return {"waves": waves, "edges": edges, "cones": cones, "stubs": sorted(stubs, key=lambda s: s["path"]),
            "cone_overlap": 0}


def _cone_overlap(cones, waves):
    """Pairs sharing a file within the same wave (stub paths must also be owned by exactly one cone globally)."""
    bad = []
    for w in waves:
        seen = {}
        for k in w:
            for p in cones[k]:
                if p in seen:
                    bad.append((seen[p], k, p))
                seen[p] = k
    owner = {}
    for k, ps in cones.items():
        for p in ps:
            if "/stubs/" in p or p.endswith("_stub.py"):
                if owner.setdefault(p, k) != k:
                    bad.append((owner[p], k, p))
    return bad
