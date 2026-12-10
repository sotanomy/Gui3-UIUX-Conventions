"""GUI3 0007 / Executor 03 fixture library.

Rewrites copies of a release delivery (runtime ZIP, repository ZIP, Git bundle,
outer .sha256 receipt) and a Drive-inventory snapshot so that each copy carries
exactly one intended defect. Optionally "re-blesses" the candidate's own
bookkeeping (release-manifest.json, SHA256SUMS.txt, outer receipt) so that the
defect is internally consistent and only an independent selection can catch it.

Never writes to its inputs. Standard library only. Run with `python3 -I`.
"""
import copy
import hashlib
import json
import re
import zipfile
from collections import OrderedDict
from pathlib import Path, PurePosixPath

MANIFEST = 'release-manifest.json'
SUMS = 'SHA256SUMS.txt'
BOOKKEEPING = (MANIFEST, SUMS)
FIXED_TIME = (2026, 11, 30, 12, 0, 0)
SHA_RE = re.compile(r'^[0-9a-f]{64}$')


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def file_sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


# ---------------------------------------------------------------- ZIP I/O
def read_zip(path):
    """Return OrderedDict name -> (ZipInfo, bytes) for file members, plus dir entries."""
    members, dirs = OrderedDict(), []
    with zipfile.ZipFile(path) as z:
        for info in z.infolist():
            if info.is_dir():
                dirs.append(info)
            else:
                if info.filename in members:
                    raise ValueError('duplicate ZIP member ' + info.filename)
                members[info.filename] = (info, z.read(info))
    return members, dirs


def write_zip(path, members, dirs):
    with zipfile.ZipFile(path, 'w') as z:
        for info in dirs:
            z.writestr(copy.copy(info), b'')
        for name, (info, data) in members.items():
            ni = copy.copy(info)
            z.writestr(ni, data, compress_type=info.compress_type)


def new_info(name, like=None):
    info = zipfile.ZipInfo(name, FIXED_TIME)
    info.compress_type = like.compress_type if like else zipfile.ZIP_DEFLATED
    info.external_attr = like.external_attr if like else (0o100644 << 16)
    info.create_system = like.create_system if like else 3
    return info


# ------------------------------------------------------- manifest helpers
def _walk(node, fn, parent=None, key=None):
    fn(node, parent, key)
    if isinstance(node, dict):
        for k in list(node):
            if k in node:
                _walk(node[k], fn, node, k)
    elif isinstance(node, list):
        for i in range(len(node) - 1, -1, -1):
            if i < len(node):
                _walk(node[i], fn, node, i)


def find_file_list(manifest, member_names):
    """Locate the manifest's per-file list: list of dicts with a path key and sha256."""
    best = None

    def visit(node, parent, key):
        nonlocal best
        if not (isinstance(node, list) and node and all(isinstance(e, dict) for e in node)):
            return
        for pk in ('path', 'member', 'file', 'name', 'zipPath', 'relativePath'):
            for hk in ('sha256', 'SHA256', 'sha256sum', 'hash'):
                if all(isinstance(e.get(pk), str) and isinstance(e.get(hk), str) for e in node):
                    hits = sum(1 for e in node if e[pk] in member_names)
                    if hits and (best is None or hits > best[0]):
                        best = (hits, node, pk, hk)

    _walk(manifest, visit)
    if best is None:
        strings = None

        def visit_str(node, parent, key):
            nonlocal strings
            if isinstance(node, list) and node and all(isinstance(e, str) for e in node):
                hits = sum(1 for e in node if e in member_names)
                if hits and (strings is None or hits > strings[0]):
                    strings = (hits, node)
        _walk(manifest, visit_str)
        if strings is None:
            raise ValueError('cannot locate per-file list in release-manifest.json; adapt find_file_list()')
        return strings[1], None, None, None
    _, lst, pk, hk = best
    size_key = next((k for k in ('bytes', 'size', 'byteCount', 'sizeBytes', 'length') if k in lst[0]), None)
    return lst, pk, hk, size_key


def _dump_like(original_text, obj):
    indent = None
    m = re.search(r'\n( +)"', original_text)
    if m:
        indent = len(m.group(1))
    elif '\n\t"' in original_text:
        indent = '\t'
    ensure_ascii = all(ord(c) < 128 for c in original_text)
    out = json.dumps(obj, indent=indent, ensure_ascii=ensure_ascii)
    if original_text.endswith('\n'):
        out += '\n'
    return out


def parse_sums(text):
    rows = []
    for line in text.splitlines():
        if not line.strip():
            continue
        m = re.match(r'^([0-9a-fA-F]{64}) ([ *])(.+)$', line)
        if not m:
            raise ValueError('unparsed SHA256SUMS line: ' + line)
        rows.append([m.group(1).lower(), m.group(2), m.group(3)])
    return rows


def rebless(members, added=(), removed=(), changed=()):
    """Refresh release-manifest.json and SHA256SUMS.txt in `members` (in place).

    added/removed/changed are member names already applied to `members`
    (changed = same name, new bytes; old bytes passed via `changed` tuples
    (name, old_bytes)). Returns a log of edits.
    """
    log = []
    if MANIFEST in members:
        info, raw = members[MANIFEST]
        text = raw.decode('utf-8')
        man = json.loads(text, object_pairs_hook=OrderedDict)
        names = set(members) | {n for n, _ in changed} | set(removed)
        lst, pk, hk, sk = find_file_list(man, names)
        old_len = len(lst)
        by_path = {e[pk]: e for e in lst} if pk else {}
        if pk is None:  # manifest lists member paths as plain strings
            for name in removed:
                if name in lst:
                    lst.remove(name)
                    log.append(f'manifest: dropped entry {name}')
            for name in added:
                lst.append(name)
                log.append(f'manifest: added entry {name}')
        # removed
        for name in removed:
            if pk and name in by_path:
                lst.remove(by_path[name])
                log.append(f'manifest: dropped file entry {name}')

            def strip_refs(node, parent, key, name=name):
                if isinstance(node, dict) and any(v == name for v in node.values()) and node is not by_path.get(name):
                    if isinstance(parent, dict):
                        del parent[key]
                        log.append(f'manifest: dropped record {key!r} referencing {name}')
                    elif isinstance(parent, list):
                        parent.remove(node)
                        log.append(f'manifest: dropped list record referencing {name}')
            _walk(man, strip_refs)
        # changed: update file entry and every other reference to the old digest
        for name, old in changed:
            old_sha, new_sha = sha256(old), sha256(members[name][1])
            if name in by_path:
                by_path[name][hk] = new_sha
                if sk:
                    by_path[name][sk] = len(members[name][1])

            def swap(node, parent, key, old_sha=old_sha, new_sha=new_sha):
                if node == old_sha and parent is not None:
                    parent[key] = new_sha
            _walk(man, swap)
            log.append(f'manifest: {name} sha256 {old_sha} -> {new_sha} (all references)')
        # added: clone the closest sibling entry's shape
        for name in (added if pk else []):
            parent_dir = str(PurePosixPath(name).parent)
            template = next((e for e in lst if str(PurePosixPath(e[pk]).parent) == parent_dir), lst[0])
            entry = OrderedDict((k, v) for k, v in template.items())
            entry[pk] = name
            entry[hk] = sha256(members[name][1])
            if sk:
                entry[sk] = len(members[name][1])
            lst.append(entry)
            log.append(f'manifest: added file entry {name} (shape cloned from {template[pk]})')
        # count fields that tracked the list length
        def recount(node, parent, key):
            if isinstance(node, int) and not isinstance(node, bool) and node == old_len and isinstance(key, str) \
                    and re.search(r'(file|member|entr)', key, re.I) and re.search(r'count|total|number', key, re.I):
                parent[key] = len(lst)
                log.append(f'manifest: {key} {old_len} -> {len(lst)}')
        if old_len != len(lst):
            _walk(man, recount)
        members[MANIFEST] = (info, _dump_like(text, man).encode('utf-8'))
    if SUMS in members:
        info, raw = members[SUMS]
        text = raw.decode('utf-8')
        rows = parse_sums(text)
        was_sorted = [r[2] for r in rows] == sorted(r[2] for r in rows)
        rows = [r for r in rows if r[2] in members]
        listed = {r[2] for r in rows}
        mode = rows[0][1] if rows else ' '
        for name in added:
            if name not in listed:
                rows.append(['', mode, name])
        for r in rows:
            r[0] = sha256(members[r[2]][1])
        if was_sorted:
            rows.sort(key=lambda r: r[2])
        nl = '\r\n' if '\r\n' in text else '\n'
        members[SUMS] = (info, (nl.join(f'{h} {m}{p}' for h, m, p in rows) + nl).encode('utf-8'))
        log.append(f'SHA256SUMS.txt: rebuilt {len(rows)} entries')
    return log


# ------------------------------------------------------ consistency audit
def audit_runtime_zip(path):
    """Internal-consistency facts for a runtime ZIP (not a release verdict)."""
    members, _ = read_zip(path)
    facts = {'members': len(members), 'problems': []}
    if MANIFEST in members:
        man = json.loads(members[MANIFEST][1])
        lst, pk, hk, sk = find_file_list(man, set(members))
        facts['manifestEntries'] = len(lst)
        listed = {e[pk] for e in lst} if pk else set(lst)
        for e in lst:
            path = e[pk] if pk else e
            if path not in members:
                facts['problems'].append('manifest lists absent member ' + path)
            elif pk and sha256(members[path][1]) != e[hk]:
                facts['problems'].append('manifest digest differs for ' + path)
        for n in members:
            if n not in listed and n not in BOOKKEEPING:
                facts['problems'].append('member not in manifest ' + n)
    if SUMS in members:
        rows = parse_sums(members[SUMS][1].decode())
        facts['sumsEntries'] = len(rows)
        for h, _, p in rows:
            if p not in members:
                facts['problems'].append('SHA256SUMS lists absent member ' + p)
            elif sha256(members[p][1]) != h:
                facts['problems'].append('SHA256SUMS digest differs for ' + p)
        for n in members:
            if n != SUMS and n not in {r[2] for r in rows}:
                facts['problems'].append('member not in SHA256SUMS ' + n)
    return facts


def read_receipt(path):
    return {p: h for h, _, p in parse_sums(Path(path).read_text())}


def write_receipt(path, mapping_in_order):
    Path(path).write_text(''.join(f'{h}  {n}\n' for n, h in mapping_in_order))


def audit_receipt(release_dir, receipt_name):
    rec = read_receipt(Path(release_dir) / receipt_name)
    problems = []
    for name, h in rec.items():
        p = Path(release_dir) / name
        if not p.exists():
            problems.append('receipt names absent file ' + name)
        elif file_sha256(p) != h:
            problems.append('receipt digest differs for ' + name)
    return problems


# ------------------------------------------------------ Drive snapshot ops
PARENT_KEYS = ('parentId', 'parent', 'parent_id', 'parents', 'parentIds')


def find_nodes(obj, pred):
    out = []
    _walk(obj, lambda n, p, k: out.append((n, p, k)) if isinstance(n, dict) and pred(n) else None)
    return out


def node_id(n):
    for k in ('id', 'driveId', 'fileId', 'folderId'):
        if isinstance(n.get(k), str):
            return k, n[k]
    return None, None


def set_parent(node, new_parent):
    for k in PARENT_KEYS:
        if k in node:
            old = node[k]
            node[k] = [new_parent] if isinstance(old, list) else new_parent
            return k, old
    raise ValueError('node has no recognised parent key: ' + json.dumps(node)[:200])


def set_snapshot_file_digest(inv, filename, parent_id, data_path):
    """Make a copied Drive snapshot describe a candidate file as uploaded (test-only)."""
    out = []
    for node, _, _ in find_nodes(inv, lambda x: (x.get('title') == filename or x.get('name') == filename)
                                 and any(x.get(pk) in (parent_id, [parent_id]) for pk in PARENT_KEYS)):
        for hk in ('sha256', 'sha256Checksum'):
            if hk in node:
                node[hk] = file_sha256(data_path)
        for sk in ('bytes', 'size', 'fileSize'):
            if sk in node:
                size = Path(data_path).stat().st_size
                node[sk] = size if isinstance(node[sk], int) else str(size)
        out.append(node_id(node)[1])
    return out
