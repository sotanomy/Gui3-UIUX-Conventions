"""Build a small, controlled, r4-shaped release fixture (Executor 03, GUI3 0007).

Output directory layout:
  base/                     the four delivery files (runtime ZIP, repo ZIP, bundle, receipt)
  selection-mini.json       03-provisional selection (NOT 01's schema; for fixture self-test only)
  drive-inventory-mini.json 03-provisional Drive snapshot (synthetic IDs)
  sources/                  inputs used by mutations (alt-tree repo ZIP, stale release file)

Real package tarballs are taken from --tarballs (hash-verified against the r4
catalog values below); demo pages are small stubs. Run with `python3 -I`.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import fixturelib as fl  # noqa: E402

STEM = 'GUI3-Mini-Fixture-2026-11-30-m1'
RUNTIME = 'GUI3-Mini-Fixture-Working-Release-2026-11-30-m1.zip'
REPO_ZIP = 'GUI3-Mini-Fixture-Repository-2026-11-30-m1.zip'
BUNDLE = 'GUI3-Mini-Fixture-Repository-2026-11-30-m1.bundle'
RECEIPT = 'GUI3-Mini-Fixture-2026-11-30-m1.sha256'
TAG = 'release/mini-fixture-2026-11-30-m1'

PKGS = [  # name, version, dir, tarball, sha256 (r4 catalog), demo filename
    ('@gui3/charts', '0.1.0', 'gui3-charts', 'gui3-charts-0.1.0.tgz',
     'c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c', 'GUI3-Charts-Atlas-0.1.0.html'),
    ('@gui3/echarts-offline-bridge', '5.6.1', 'gui3-echarts-offline-bridge', 'gui3-echarts-offline-bridge-5.6.1.tgz',
     'afce9a2ee455003f364bedd0f29891c13c8510d38d9c292b5eb22bf121012f9b', 'GUI3-ECharts-Offline-Bridge-Atlas-5.6.1.html'),
    ('@gui3/table', '0.1.0-alpha.2', 'gui3-table', 'gui3-table-0.1.0-alpha.2.tgz',
     'cfb6ca762f6e8dd428ba357ff044205022981558cd0c067ecd6af13ab0e169e7', 'GUI3-Table-Atlas-0.1.0-alpha.2.html'),
    ('@gui3/containers', '0.1.0-alpha.4', 'gui3-containers', 'gui3-containers-0.1.0-alpha.4.tgz',
     '598e38f9e69802057637ebed27631b727f5320267d905d450779507c65e94051', 'GUI3-Containers-Atlas-0.1.0-alpha.4.html'),
]
COMPAT = ('@gui3/containers', '0.1.0-alpha.3', 'gui3-containers-0.1.0-alpha.3.tgz',
          'fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e')
IDS = {  # synthetic Drive IDs for the mini snapshot
    'latest': 'MINI-latest-root', 'releases': 'MINI-releases', 'charts': 'MINI-charts-folder',
    'bridge': 'MINI-bridge-folder', 'table': 'MINI-table-folder', 'containers': 'MINI-containers-folder',
}


def demo_html(title):
    return (f'<!doctype html><html lang="en"><meta charset="utf-8"><title>{title}</title>'
            f'<body><main><h1>{title}</h1><button id="act">Run</button><output id="out"></output>'
            '<script>act.onclick=()=>{out.textContent="ok"}</script></main></body></html>\n').encode()


def git(cwd, *args, env=None):
    return subprocess.check_output(['git', '-C', str(cwd), *args], env=env).decode().strip()


def build_repo(work, variant):
    repo = work / f'repo-{variant}'
    repo.mkdir()
    env = dict(os.environ, GIT_AUTHOR_NAME='fixture', GIT_AUTHOR_EMAIL='fixture@invalid',
               GIT_COMMITTER_NAME='fixture', GIT_COMMITTER_EMAIL='fixture@invalid',
               GIT_AUTHOR_DATE='2026-11-30T12:00:00Z', GIT_COMMITTER_DATE='2026-11-30T12:00:00Z')
    git(repo, 'init', '-q', '--initial-branch=main', env=env)
    (repo / 'README.md').write_text('# GUI3 mini fixture repository\n\nRun `sh tools/check.sh`.\n')
    (repo / 'tools').mkdir()
    (repo / 'tools' / 'check.sh').write_text('#!/bin/sh\ntest -f README.md && echo mini-check-ok\n')
    os.chmod(repo / 'tools' / 'check.sh', 0o755)
    (repo / 'config').mkdir()
    (repo / 'config' / 'package-catalog.json').write_text(json.dumps(
        {'packages': [{'name': n, 'version': v, 'packageSha256': s} for n, v, _, _, s, _ in PKGS]}, indent=2) + '\n')
    if variant == 'alt':
        (repo / 'README.md').write_text('# GUI3 mini fixture repository (different tree)\n')
    git(repo, 'add', '-A', env=env)
    git(repo, 'commit', '-q', '-m', f'mini fixture {variant}', env=env)
    git(repo, 'tag', TAG, env=env)
    return repo


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--tarballs', required=True, type=Path, help='dir holding the real tarballs (any layout)')
    ap.add_argument('--out', required=True, type=Path)
    a = ap.parse_args()
    out = a.out.resolve()
    if out.exists():
        sys.exit(f'refusing to overwrite {out}')
    found = {p.name: p for p in a.tarballs.rglob('*.tgz')}
    base, sources = out / 'base', out / 'sources'
    base.mkdir(parents=True)
    sources.mkdir()

    members = {}

    def add(name, data):
        members[name] = (fl.new_info(name), data)

    add('START-HERE.html', demo_html('GUI3 mini fixture — start here'))
    working, files_meta = [], []
    for name, ver, d, tgz, sha, demo in PKGS:
        data = found[tgz].read_bytes()
        assert fl.sha256(data) == sha, f'{tgz} hash mismatch'
        add(f'packages/{d}/{tgz}', data)
        add(f'packages/{d}/{demo}', demo_html(f'{name} {ver} dedicated demo'))
        working.append({'name': name, 'version': ver, 'npmArchive': f'packages/{d}/{tgz}', 'sha256': sha,
                        'dedicatedDemoAtlas': {'member': f'packages/{d}/{demo}', 'version': ver, 'tarballSha256': sha,
                                               'sha256': fl.sha256(members[f'packages/{d}/{demo}'][1])}})
    cdata = found[COMPAT[2]].read_bytes()
    assert fl.sha256(cdata) == COMPAT[3]
    add(f'compatibility/{COMPAT[2]}', cdata)
    add('references/gui3-ui-container/GUI3-UI-Container-Reference.html', demo_html('UI Container interactive reference'))
    for n, (_, data) in members.items():
        files_meta.append({'path': n, 'sha256': fl.sha256(data), 'bytes': len(data)})
    manifest = {'release': STEM, 'workingPackageCount': len(working), 'workingPackages': working,
                'compatibility': [{'name': COMPAT[0], 'version': COMPAT[1], 'archive': f'compatibility/{COMPAT[2]}',
                                   'sha256': COMPAT[3], 'usedBy': ['@gui3/charts', '@gui3/table']}],
                'externalReferences': [{'title': 'Full UI Container static export', 'optional': True,
                                        'url': 'https://example.invalid/ui-container-export'}],
                'fileCount': len(files_meta), 'files': files_meta}
    add(fl.MANIFEST, (json.dumps(manifest, indent=2) + '\n').encode())
    sums = ''.join(f'{fl.sha256(d)}  {n}\n' for n, (_, d) in sorted(members.items()))
    add(fl.SUMS, sums.encode())
    order = ['START-HERE.html', fl.MANIFEST, fl.SUMS] + sorted(n for n in members if n not in
                                                              ('START-HERE.html', fl.MANIFEST, fl.SUMS))
    with zipfile.ZipFile(base / RUNTIME, 'w', zipfile.ZIP_DEFLATED) as z:
        for n in order:
            z.writestr(members[n][0], members[n][1])

    with tempfile.TemporaryDirectory() as t:
        work = Path(t)
        repo = build_repo(work, 'main')
        git(repo, 'archive', '--format=zip', '-o', str(base / REPO_ZIP), 'HEAD')
        git(repo, 'bundle', 'create', str(base / BUNDLE), 'HEAD', 'refs/heads/main', 'refs/tags/' + TAG)
        commit, tree = git(repo, 'rev-parse', 'HEAD'), git(repo, 'rev-parse', 'HEAD^{tree}')
        alt = build_repo(work, 'alt')
        git(alt, 'archive', '--format=zip', '-o', str(sources / ('alt-tree-' + REPO_ZIP)), 'HEAD')
        alt_tree = git(alt, 'rev-parse', 'HEAD^{tree}')
    fl.write_receipt(base / RECEIPT, [(n, fl.file_sha256(base / n)) for n in (RUNTIME, REPO_ZIP, BUNDLE)])
    (sources / 'GUI3-Mini-Fixture-2026-11-30-m0.sha256').write_text(
        '0' * 64 + '  GUI3-Mini-Fixture-Working-Release-2026-11-30-m0.zip\n')

    selection = {
        'schema': '03-provisional-mini/1 (replace with 01 selection schema)',
        'release': STEM, 'repository': {'tag': TAG, 'commit': commit, 'tree': tree},
        'releaseFiles': {'parentId': IDS['releases'], 'files': [RUNTIME, REPO_ZIP, BUNDLE, RECEIPT]},
        'packages': [{'name': w['name'], 'version': w['version'], 'member': w['npmArchive'], 'sha256': w['sha256'],
                      'demo': w['dedicatedDemoAtlas']['member'], 'demoSha256': w['dedicatedDemoAtlas']['sha256']}
                     for w in working],
        'compatibility': manifest['compatibility'],
        'held': [{'name': '@gui3/patterns', 'version': '0.1.0-alpha.1'}],
        'allowedMembers': {f['path']: f['sha256'] for f in files_meta},
        'bookkeeping': [fl.MANIFEST, fl.SUMS],
        'bridge': {'name': '@gui3/echarts-offline-bridge', 'driveFolderId': IDS['bridge'],
                   'driveParentId': IDS['charts'], 'zipDir': 'packages/gui3-echarts-offline-bridge/'},
    }
    (out / 'selection-mini.json').write_text(json.dumps(selection, indent=2) + '\n')
    nodes = [
        {'id': IDS['latest'], 'title': 'Latest Standard', 'mimeType': 'folder', 'parentId': None},
        {'id': IDS['releases'], 'title': 'releases', 'mimeType': 'folder', 'parentId': IDS['latest']},
        {'id': IDS['charts'], 'title': 'gui3-charts', 'mimeType': 'folder', 'parentId': IDS['latest']},
        {'id': IDS['bridge'], 'title': 'gui3-echarts-offline-bridge', 'mimeType': 'folder', 'parentId': IDS['charts']},
        {'id': IDS['table'], 'title': 'gui3-table', 'mimeType': 'folder', 'parentId': IDS['latest']},
        {'id': IDS['containers'], 'title': 'gui3-containers', 'mimeType': 'folder', 'parentId': IDS['latest']},
    ]
    for i, n in enumerate((RUNTIME, REPO_ZIP, BUNDLE, RECEIPT)):
        nodes.append({'id': f'MINI-release-file-{i}', 'title': n, 'parentId': IDS['releases'],
                      'sha256': fl.file_sha256(base / n), 'size': (base / n).stat().st_size})
    nodes.append({'id': 'MINI-bridge-tgz', 'title': PKGS[1][3], 'parentId': IDS['bridge'], 'sha256': PKGS[1][4]})
    inv = {'schema': '03-provisional-mini/1 (replace with 01 drive-inventory schema)',
           'capturedAt': '2026-11-30T12:00:00Z', 'observation': 'synthetic', 'nodes': nodes}
    (out / 'drive-inventory-mini.json').write_text(json.dumps(inv, indent=2) + '\n')
    (out / 'mini-facts.json').write_text(json.dumps(
        {'commit': commit, 'tree': tree, 'altTree': alt_tree, 'runtime': RUNTIME, 'repoZip': REPO_ZIP,
         'bundle': BUNDLE, 'receipt': RECEIPT, 'tag': TAG, 'ids': IDS}, indent=2) + '\n')
    print(json.dumps({'out': str(out), 'tree': tree, 'altTree': alt_tree}, indent=2))


if __name__ == '__main__':
    main()
