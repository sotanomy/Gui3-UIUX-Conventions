"""Prove each acceptance case differs from P0 by exactly its intended change (Executor 03, GUI3 0007).

This is a fixture-integrity check, not a release checker: it reports which
files/members changed versus the pristine copy and whether the candidate's own
bookkeeping (manifest, SHA256SUMS, outer receipt) is internally consistent.
Run with `python3 -I selfcheck.py CASES_DIR`.
"""
import json
import os
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import fixturelib as fl  # noqa: E402

EXPECT = {  # case -> (changed delivery files, runtime member delta kind, inventory changed, receipt consistent)
    'P0-pristine': (set(), None, False, True),
    'N1-raw-bridge-qa-blessed': ({'runtime', 'receipt'}, 'added', True, True),
    'N2-ordinary-unapproved-blessed': ({'runtime', 'receipt'}, 'added', True, True),
    'N3-missing-demo': ({'runtime', 'receipt'}, 'removed', True, True),
    'N4-held-patterns-tarball': ({'runtime', 'receipt'}, 'added', True, True),
    'N5a-bridge-misplaced-parent': (set(), None, True, True),
    'N5b-bridge-duplicated': (set(), None, True, True),
    'N6-changed-tarball-blessed': ({'runtime', 'receipt'}, 'changed', True, True),
    'N7-source-zip-other-tree': ({'repo', 'receipt'}, None, True, True),
    'N8a-stale-release-file-local': ({'extra'}, None, False, True),
    'N8b-stale-release-file-snapshot': (set(), None, True, True),
    'N9a-swapped-outer-digests': ({'receipt'}, None, False, False),
    'N9b-wrong-runtime-digest': ({'receipt'}, None, False, False),
}


def zip_tree(path):
    """Git tree ID of a repository ZIP's file contents (mode 755 when any exec bit set)."""
    with tempfile.TemporaryDirectory() as t:
        work, gitdir = Path(t) / 'w', Path(t) / 'g'
        work.mkdir()
        with zipfile.ZipFile(path) as z:
            for i in z.infolist():
                p = (work / i.filename).resolve()
                if not str(p).startswith(str(work.resolve())):
                    raise ValueError('unsafe member ' + i.filename)
                if i.is_dir():
                    p.mkdir(parents=True, exist_ok=True)
                    continue
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_bytes(z.read(i))
                os.chmod(p, 0o755 if (i.external_attr >> 16) & 0o111 else 0o644)
        env = dict(os.environ, GIT_DIR=str(gitdir), GIT_WORK_TREE=str(work))
        subprocess.run(['git', 'init', '-q'], env=env, check=True)
        subprocess.run(['git', '-c', 'core.autocrlf=false', 'add', '-A', '-f'], env=env, check=True)
        return subprocess.check_output(['git', 'write-tree'], env=env).decode().strip()


def member_digests(path):
    if not Path(path).is_file():
        return {}
    members, _ = fl.read_zip(path)
    return {n: fl.sha256(d) for n, (_, d) in members.items()}


def main():
    root = Path(sys.argv[1]).resolve()
    names = None
    base = root / 'P0-pristine'
    from make_cases import delivery_names
    names = delivery_names(base / 'release')
    base_files = {f.name: fl.file_sha256(f) for f in (base / 'release').iterdir()}
    base_members = member_digests(base / 'release' / names['runtime'])
    base_inv = fl.file_sha256(base / 'drive-inventory.json')
    base_tree = zip_tree(base / 'release' / names['repo'])
    rows, ok_all = [], True
    for cdir in sorted(p for p in root.iterdir() if p.is_dir()):
        cid = cdir.name
        files = {f.name: fl.file_sha256(f) for f in (cdir / 'release').iterdir()}
        role = {v: k for k, v in names.items()}
        changed = {role.get(f, 'extra') for f in set(files) | set(base_files) if files.get(f) != base_files.get(f)}
        members = member_digests(cdir / 'release' / names['runtime'])
        added = sorted(set(members) - set(base_members))
        removed = sorted(set(base_members) - set(members))
        modified = sorted(n for n in set(members) & set(base_members) if members[n] != base_members[n])
        content_changes = [n for n in added + removed + modified if n not in fl.BOOKKEEPING]
        rt = cdir / 'release' / names['runtime']
        audit = fl.audit_runtime_zip(rt) if rt.is_file() else {'problems': [], 'note': 'runtime ZIP absent (partial base)'}
        rec_problems = [x for x in fl.audit_receipt(cdir / 'release', names['receipt'])
                        if not (x.startswith('receipt names absent file') and not (base / 'release' / x.split(' ', 4)[-1]).exists())]
        inv_changed = fl.file_sha256(cdir / 'drive-inventory.json') != base_inv
        tree = zip_tree(cdir / 'release' / names['repo']) if 'repo' in changed else base_tree
        exp = EXPECT.get(cid)
        checks = []
        if exp:
            want_files, delta, want_inv, consistent = exp
            checks.append(('delivery files changed as intended', changed == want_files))
            checks.append(('exactly one runtime content change' if delta else 'no runtime content change',
                           len(content_changes) == (1 if delta else 0)
                           and (delta is None or bool({'added': added, 'removed': removed, 'changed': modified}[delta]))))
            checks.append(('inventory changed only where intended', inv_changed == want_inv))
            checks.append(('candidate manifest/SHA256SUMS consistent', not audit['problems']))
            checks.append(('outer receipt consistent' if consistent else 'outer receipt inconsistent (intended)',
                           (not rec_problems) == consistent))
        ok = all(v for _, v in checks) if checks else False
        ok_all &= ok
        rows.append({'case': cid, 'ok': ok, 'deliveryFilesChanged': sorted(changed), 'runtimeContentChanges': content_changes,
                     'membersAdded': added, 'membersRemoved': removed, 'membersModified': modified,
                     'manifestEntries': audit.get('manifestEntries'), 'sumsEntries': audit.get('sumsEntries'),
                     'innerProblems': audit['problems'], 'receiptProblems': rec_problems,
                     'inventoryChanged': inv_changed, 'repoZipTree': tree, 'checks': checks})
    out = {'casesDir': str(root), 'baselineRepoTree': base_tree, 'allIntended': ok_all, 'rows': rows}
    (root / 'selfcheck.json').write_text(json.dumps(out, indent=2) + '\n')
    for r in rows:
        print(f"{'OK ' if r['ok'] else 'BAD'} {r['case']:34} files={','.join(r['deliveryFilesChanged']) or '-':16} "
              f"content={r['runtimeContentChanges'] or '-'} inv={'Y' if r['inventoryChanged'] else '-'} "
              f"inner={len(r['innerProblems'])} receipt={len(r['receiptProblems'])} tree={r['repoZipTree'][:12]}")
    print('ALL INTENDED' if ok_all else 'SELF-CHECK FAILED')
    sys.exit(0 if ok_all else 1)


if __name__ == '__main__':
    main()
