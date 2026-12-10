"""Independent baseline facts for downloaded r4 release files (Executor 03, GUI3 0007).

Checks whatever of the four files are present in DIR against the outer receipt
and the frozen r4 identity (tree, paths). Missing files are reported BLOCKED.
Run with `python3 -I baseline_r4.py DIR`.
"""
import json
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import fixturelib as fl  # noqa: E402
from selfcheck import zip_tree  # noqa: E402

FROZEN = {
    'receipt': 'GUI3-Latest-Standard-2026-11-30-r4.sha256',
    'files': {  # name -> (sha256, bytes) from register Refresh!A71:B88 (independent of the receipt)
        'GUI3-Latest-Standard-Working-Release-2026-11-30-r4.zip':
            ('99eb908dfa9444c9e1f336f1b6db65533c786e5be4a00a813bfd37271e863f17', 95767377),
        'GUI3-UIUX-Conventions-Repository-2026-11-30-r4.zip':
            ('62d9feaef721ce55b288523bb1aa6ccf63a7475c70363684ded972dea068e1d2', 7796582),
        'GUI3-UIUX-Conventions-Repository-2026-11-30-r4.bundle':
            ('4095659ec93370ef0ca8c03b186e1cbc46807fb0ccbc010d869b9f1a592385f0', 22114068),
    },
    'tree': '20d8a05f2785d3a21c32559a1b9d2b5430042c0b', 'trackedPaths': 2082,
}


def main():
    d = Path(sys.argv[1])
    rows = []
    rec = fl.read_receipt(d / FROZEN['receipt'])
    rows.append(('receipt names exactly the three downloads', set(rec) == set(FROZEN['files']), sorted(rec)))
    for name, (sha, size) in FROZEN['files'].items():
        rows.append((f'receipt digest = register digest for {name}', rec.get(name) == sha, rec.get(name)))
        p = d / name
        if not p.exists():
            rows.append((f'download {name}', None, 'BLOCKED: file not available locally'))
            continue
        got = fl.file_sha256(p)
        rows.append((f'download {name} sha256+bytes', got == sha and p.stat().st_size == size, f'{got} {p.stat().st_size}'))
    repo = d / 'GUI3-UIUX-Conventions-Repository-2026-11-30-r4.zip'
    if repo.exists():
        with zipfile.ZipFile(repo) as z:
            files = [i for i in z.infolist() if not i.is_dir()]
            execs = [i.filename for i in files if (i.external_attr >> 16) & 0o111]
            links = [i.filename for i in files if (i.external_attr >> 16) & 0o170000 == 0o120000]
            roots = sorted({i.filename.split('/', 1)[0] for i in files})
        tree = zip_tree(repo)
        rows.append(('repo ZIP tree = recorded tree', tree == FROZEN['tree'], tree))
        rows.append(('repo ZIP tracked paths = 2,082', len(files) == FROZEN['trackedPaths'], len(files)))
        rows.append(('repo ZIP opens on repository root (no wrapper dir)', 'README.md' in roots and 'package.json' in roots,
                     ','.join(roots[:25])))
        rows.append(('executable members', True, execs))
        rows.append(('symlink members', True, links))
    out = [{'check': c, 'result': 'BLOCKED' if ok is None else ('PASS' if ok else 'FAIL'), 'observed': o}
           for c, ok, o in rows]
    print(json.dumps(out, indent=2))
    sys.exit(1 if any(r['result'] == 'FAIL' for r in out) else 0)


if __name__ == '__main__':
    main()
