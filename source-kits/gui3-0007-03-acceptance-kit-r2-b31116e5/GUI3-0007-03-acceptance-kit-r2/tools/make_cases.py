"""Build the Executor 03 acceptance cases (GUI3 0007): one change per disposable copy.

Each case directory holds:
  release/              copy of the delivery files (one intended change at most)
  drive-inventory.json  copy of the supplied Drive snapshot (one intended change at most)
  case.json             id, change, intended layer, expectation, diagnostic tokens, input hashes, edit log

Inputs are only read. Run with `python3 -I make_cases.py --profile r4|mini ...`.
"""
import argparse
import gzip
import io
import json
import shutil
import sys
import tarfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import fixturelib as fl  # noqa: E402

PROFILES = {
    'r4': {
        'latest': '1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK', 'releases': '1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM',
        'charts': '1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7', 'bridge': '1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M',
        'tree': '20d8a05f2785d3a21c32559a1b9d2b5430042c0b',
        'qa_member': 'packages/gui3-echarts-offline-bridge/before-5.6.0-f1-index4.svg',
        'qa_source': 'before-5.6.0-f1-index4.svg',
        'plain_member': 'packages/gui3-tree/notes.md',
        'held_member': 'packages/gui3-patterns/gui3-patterns-0.1.0-alpha.1.tgz',
        'held_source': 'gui3-patterns-0.1.0-alpha.1.tgz',
        'alt_repo_source': 'GUI3-UIUX-Conventions-Repository-2026-11-30-r3.1.zip',
        'alt_tree': '2ce48023a311d4c1219e8e675325c08116480d73',
        'stale_source': 'GUI3-UIUX-Conventions-Repository-2026-11-30-r3.1.sha256',
        'demo_pkg': '@gui3/table', 'tgz_pkg': '@gui3/charts',
    },
    'mini01': {
        'latest': 'mini-latest-root', 'releases': 'mini-releases-folder', 'charts': 'mini-folder-charts',
        'bridge': 'mini-folder-bridge', 'tree': '685fe683948400a0717d352126baeb382b5a6a39',
        'qa_member': 'packages/gui3-echarts-offline-bridge/before-5.6.0-f1-index4.svg',
        'qa_source': 'before-5.6.0-f1-index4.svg',
        'plain_member': 'packages/gui3-charts/notes.md',
        'held_member': 'packages/gui3-patterns/gui3-patterns-0.1.0-alpha.1.tgz',
        'held_source': 'gui3-patterns-0.1.0-alpha.1.tgz',
        'alt_repo_source': 'alt-tree-GUI3-Mini-Repository-2026-11-30-r4.zip',
        'alt_tree': 'beb346fb3d8aec319eb7bb9d427f5480bc79eb36',
        'stale_source': 'GUI3-UIUX-Conventions-Repository-2026-11-30-r3.1.sha256',
        'demo_pkg': '@gui3/echarts-offline-bridge', 'tgz_pkg': '@gui3/charts',
    },
    'mini02': {  # diagnostic only: 02's own miniature fixture and selection (not 01's frozen inventory)
        'latest': '1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK', 'releases': '1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM',
        'charts': '1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7', 'bridge': '1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M',
        'tree': '71a15e1d3508e928b4d0efa399e93b51b5d61985',
        'qa_member': 'packages/gui3-echarts-offline-bridge/before-5.6.0-f1-index4.svg',
        'qa_source': 'before-5.6.0-f1-index4.svg',
        'plain_member': 'packages/gui3-table/notes.md',
        'held_member': 'packages/gui3-patterns/gui3-patterns-0.1.0-alpha.1.tgz',
        'held_source': 'gui3-patterns-0.1.0-alpha.1.tgz',
        'alt_repo_source': 'alt-tree-mini02-repository.zip',
        'alt_tree': '6784f98da4e350a94dca1542cabf5aa7918248f0',
        'stale_source': 'GUI3-UIUX-Conventions-Repository-2026-11-30-r3.1.sha256',
        'demo_pkg': '@gui3/table', 'tgz_pkg': '@gui3/charts',
    },
    'mini': {
        'latest': 'MINI-latest-root', 'releases': 'MINI-releases', 'charts': 'MINI-charts-folder',
        'bridge': 'MINI-bridge-folder', 'tree': None,
        'qa_member': 'packages/gui3-echarts-offline-bridge/before-5.6.0-f1-index4.svg',
        'qa_source': 'before-5.6.0-f1-index4.svg',
        'plain_member': 'packages/gui3-table/notes.md',
        'held_member': 'packages/gui3-patterns/gui3-patterns-0.1.0-alpha.1.tgz',
        'held_source': 'gui3-patterns-0.1.0-alpha.1.tgz',
        'alt_repo_source': 'alt-tree-GUI3-Mini-Fixture-Repository-2026-11-30-m1.zip',
        'alt_tree': None,
        'stale_source': 'GUI3-Mini-Fixture-2026-11-30-m0.sha256',
        'demo_pkg': '@gui3/table', 'tgz_pkg': '@gui3/charts',
    },
}
PLAIN_TEXT = b'# Notes\n\nOpen the demo page beside this file to try the component.\n'
DUP_BRIDGE_ID = 'FIXTURE03-duplicate-bridge-folder'
STALE_NODE_ID = 'FIXTURE03-stale-release-file'


def delivery_names(base):
    receipts = sorted(p.name for p in base.iterdir() if p.suffix == '.sha256')
    if len(receipts) != 1:
        raise SystemExit(f'expected exactly one .sha256 receipt in {base}, found {receipts}')
    listed = list(fl.read_receipt(base / receipts[0]))
    runtime = [n for n in listed if n.endswith('.zip') and 'Working' in n]
    repo = [n for n in listed if n.endswith('.zip') and 'Repository' in n]
    bundle = [n for n in listed if n.endswith('.bundle')]
    if not (len(runtime) == len(repo) == len(bundle) == 1):
        raise SystemExit(f'cannot classify receipt entries {listed}')
    return {'receipt': receipts[0], 'runtime': runtime[0], 'repo': repo[0], 'bundle': bundle[0]}


def working_package(manifest, name):
    for p in manifest.get('workingPackages', []):
        if p.get('name') == name:
            return p
    raise SystemExit(f'{name} not found in release-manifest.json workingPackages; adapt make_cases.py')


def mutate_tarball(data):
    """Flip one letter's case inside a non-identity file; size, name and version unchanged."""
    raw = gzip.decompress(data)
    with tarfile.open(fileobj=io.BytesIO(raw)) as t:
        for m in t.getmembers():
            if m.isfile() and m.size >= 8 and m.name != 'package/package.json' \
                    and m.name.lower().endswith(('readme.md', '.css', 'license', '.md', '.js', '.mjs', '.cjs')):
                break
        else:
            raise SystemExit('no mutable member in tarball')
    buf = bytearray(raw)
    for i in range(m.offset_data, m.offset_data + m.size):
        if 97 <= buf[i] <= 122:
            buf[i] -= 32
            return gzip.compress(bytes(buf), mtime=0), f'{m.name} byte {i - m.offset_data} case-flipped'
    raise SystemExit('no lowercase byte to flip')


class Builder:
    def __init__(self, base, inventory, sources, out, prof):
        self.base, self.inventory, self.sources, self.out, self.p = base, inventory, sources, out, prof
        self.n = delivery_names(base)
        self.cases = []

    def new_case(self, cid):
        d = self.out / cid
        (d / 'release').mkdir(parents=True)
        for f in self.base.iterdir():
            if f.is_file():
                shutil.copy2(f, d / 'release' / f.name)
        shutil.copy2(self.inventory, d / 'drive-inventory.json')
        return d

    def refresh_receipt(self, d, name):
        rec = fl.read_receipt(d / 'release' / self.n['receipt'])
        rec[name] = fl.file_sha256(d / 'release' / name)
        fl.write_receipt(d / 'release' / self.n['receipt'], list(rec.items()))
        return f'test-only outer receipt: {name} -> {rec[name]}'

    def runtime_edit(self, d, fn):
        path = d / 'release' / self.n['runtime']
        members, dirs = fl.read_zip(path)
        log = fn(members)
        fl.write_zip(path, members, dirs)
        log.append(self.refresh_receipt(d, self.n['runtime']))
        log += self.refresh_snapshot(d, self.n['runtime'])
        return log

    def refresh_snapshot(self, d, name):
        inv = json.loads((d / 'drive-inventory.json').read_text())
        ids = fl.set_snapshot_file_digest(inv, name, self.p['releases'], d / 'release' / name)
        (d / 'drive-inventory.json').write_text(json.dumps(inv, indent=2) + '\n')
        return [f'test-only snapshot: releases/{name} node(s) {ids} digest/bytes set to the candidate file']

    def finish(self, d, cid, **meta):
        inputs = {f'release/{f.name}': fl.file_sha256(f) for f in sorted((d / 'release').iterdir())}
        inputs['drive-inventory.json'] = fl.file_sha256(d / 'drive-inventory.json')
        meta.update(id=cid, inputs=inputs, delivery=self.n)
        (d / 'case.json').write_text(json.dumps(meta, indent=2) + '\n')
        self.cases.append(meta)

    # ---------------------------------------------------------------- cases
    def build(self):
        p, n = self.p, self.n
        runtime_ok = (self.base / n['runtime']).is_file()
        manifest = json.loads(fl.read_zip(self.base / n['runtime'])[0][fl.MANIFEST][1]) if runtime_ok else None
        if not runtime_ok:
            print(f'PARTIAL: {n["runtime"]} absent in base; runtime-ZIP cases N1-N4, N6, N9b are not built')

        d = self.new_case('P0-pristine')
        self.finish(d, 'P0-pristine', expect='pass', layer='all', blessed=False, log=[],
                    change='none: byte-identical copies of the delivery files and Drive snapshot',
                    mustMention=[], note='also confirm report: 13 identities incl. bridge, 13 local demos, '
                    'Containers alpha.4 standalone + alpha.3 compatibility accepted, optional static export external')

        def add_member(member, data):
            def fn(m):
                like = next((i for name, (i, _) in m.items() if name.startswith(member.rsplit('/', 1)[0] + '/')), None)
                m[member] = (fl.new_info(member, like), data)
                return fl.rebless(m, added=[member])
            return fn

        if runtime_ok:
            qa = (self.sources / p['qa_source']).read_bytes()
            d = self.new_case('N1-raw-bridge-qa-blessed')
            log = self.runtime_edit(d, add_member(p['qa_member'], qa))
            self.finish(d, 'N1-raw-bridge-qa-blessed', expect='fail', layer='selection membership (independent selection)',
                        blessed=True, log=log, change=f'added raw bridge QA capture {p["qa_member"]} and rebuilt the '
                        'candidate manifest, SHA256SUMS and outer receipt', mustMention=[[p['qa_member']]])

            d = self.new_case('N2-ordinary-unapproved-blessed')
            log = self.runtime_edit(d, add_member(p['plain_member'], PLAIN_TEXT))
            self.finish(d, 'N2-ordinary-unapproved-blessed', expect='fail', layer='selection membership (no Dev filename pattern)',
                        blessed=True, log=log, change=f'added innocuous {p["plain_member"]} and rebuilt manifest, sums, receipt',
                        mustMention=[[p['plain_member']]])

            table_demo = working_package(manifest, p['demo_pkg'])['dedicatedDemoAtlas']['member'] if manifest else None
            d = self.new_case('N3-missing-demo')

            def drop_demo(m):
                del m[table_demo]
                return fl.rebless(m, removed=[table_demo])
            log = self.runtime_edit(d, drop_demo)
            self.finish(d, 'N3-missing-demo', expect='fail', layer='required dedicated demo (independent selection)',
                        blessed=True, log=log, change=f'removed {table_demo}; manifest, sums and receipt rebuilt',
                        mustMention=[[p['demo_pkg']], [table_demo, table_demo.rsplit('/', 1)[-1]]],
                        note=f'dedicated demo of {p["demo_pkg"]} removed' + ('; Table adopted design guide (gui3-table-atlas) must not satisfy it' if p['demo_pkg'] == '@gui3/table' else ' (fixture has no Table; scoped substitute)'))

            held = (self.sources / p['held_source']).read_bytes()
            d = self.new_case('N4-held-patterns-tarball')
            log = self.runtime_edit(d, add_member(p['held_member'], held))
            self.finish(d, 'N4-held-patterns-tarball', expect='fail', layer='held package identity',
                        blessed=True, log=log, change=f'added held @gui3/patterns 0.1.0-alpha.1 tarball '
                        f'(sha256 {fl.sha256(held)}) and rebuilt manifest, sums, receipt',
                        mustMention=[['@gui3/patterns', 'gui3-patterns', p['held_member']]])

        inv = json.loads(Path(self.inventory).read_text())
        bridge_nodes = fl.find_nodes(inv, lambda x: fl.node_id(x)[1] == p['bridge'])
        if len(bridge_nodes) != 1:
            raise SystemExit(f'expected one bridge node {p["bridge"]} in the snapshot, found {len(bridge_nodes)}')

        d = self.new_case('N5a-bridge-misplaced-parent')
        inv_a = json.loads(Path(self.inventory).read_text())
        node = fl.find_nodes(inv_a, lambda x: fl.node_id(x)[1] == p['bridge'])[0][0]
        k, old = fl.set_parent(node, p['latest'])
        (d / 'drive-inventory.json').write_text(json.dumps(inv_a, indent=2) + '\n')
        self.finish(d, 'N5a-bridge-misplaced-parent', expect='fail', layer='Drive ownership (snapshot)', blessed=False,
                    log=[f'snapshot: bridge {p["bridge"]} {k} {old} -> {p["latest"]}'],
                    change='bridge folder re-parented from Charts to the Latest root in the copied snapshot',
                    mustMention=[[p['bridge']], [p['charts'], p['latest'], 'parent']])

        d = self.new_case('N5b-bridge-duplicated')
        inv_b = json.loads(Path(self.inventory).read_text())
        node, container, key = fl.find_nodes(inv_b, lambda x: fl.node_id(x)[1] == p['bridge'])[0]
        dup = json.loads(json.dumps(node))
        dup[fl.node_id(dup)[0]] = DUP_BRIDGE_ID
        log = [f'snapshot: cloned bridge folder as {DUP_BRIDGE_ID}']
        if any(pk in dup for pk in fl.PARENT_KEYS):
            fl.set_parent(dup, p['latest'])
            log.append(f'snapshot: duplicate parent -> {p["latest"]}')
        if isinstance(container, list):
            container.append(dup)
        else:
            raise SystemExit('bridge node is not inside a list; adapt duplication for this snapshot schema')
        for child, cont, _ in fl.find_nodes(inv_b, lambda x: any(x.get(pk) in (p['bridge'], [p['bridge']])
                                                                 for pk in fl.PARENT_KEYS)):
            c2 = json.loads(json.dumps(child))
            c2[fl.node_id(c2)[0]] = 'FIXTURE03-dup-' + fl.node_id(child)[1]
            fl.set_parent(c2, DUP_BRIDGE_ID)
            cont.append(c2)
            log.append(f'snapshot: cloned child {fl.node_id(child)[1]} under duplicate')
        (d / 'drive-inventory.json').write_text(json.dumps(inv_b, indent=2) + '\n')
        self.finish(d, 'N5b-bridge-duplicated', expect='fail', layer='Drive ownership (snapshot)', blessed=False,
                    log=log, change='second gui3-echarts-offline-bridge folder (with copied children) at the Latest root',
                    mustMention=[[DUP_BRIDGE_ID, 'duplicate', 'more than one']])

        if runtime_ok:
            charts = working_package(manifest, p['tgz_pkg']) if manifest else None
            tgz = charts['npmArchive']
            d = self.new_case('N6-changed-tarball-blessed')

            def change_tgz(m):
                old = m[tgz][1]
                new, how = mutate_tarball(old)
                m[tgz] = (m[tgz][0], new)
                return [f'{tgz}: {how}; sha256 {fl.sha256(old)} -> {fl.sha256(new)}'] + fl.rebless(m, changed=[(tgz, old)])
            log = self.runtime_edit(d, change_tgz)
            self.finish(d, 'N6-changed-tarball-blessed', expect='fail', layer='package tarball identity (independent selection)',
                        blessed=True, log=log, change=f'one byte changed inside {tgz} (same name/version); all candidate '
                        'digests, sums and receipt updated', mustMention=[[p['tgz_pkg'], tgz], [charts['sha256']]])

        d = self.new_case('N7-source-zip-other-tree')
        shutil.copy2(self.sources / p['alt_repo_source'], d / 'release' / n['repo'])
        log = [f'repository ZIP replaced by bytes of {p["alt_repo_source"]}', self.refresh_receipt(d, n['repo'])]
        log += self.refresh_snapshot(d, n['repo'])
        self.finish(d, 'N7-source-zip-other-tree', expect='fail', layer='source tree (repo ZIP vs recorded tree / bundle)',
                    blessed=True, log=log, change='repo ZIP from a different Git tree under the expected name, with a '
                    'matching test receipt', mustMention=[[n['repo'], 'tree']] +
                    ([[p['tree'], p['alt_tree']]] if p['tree'] else []))

        stale = self.sources / p['stale_source']
        d = self.new_case('N8a-stale-release-file-local')
        shutil.copy2(stale, d / 'release' / stale.name)
        self.finish(d, 'N8a-stale-release-file-local', expect='fail', layer='four-file delivery (local folder)',
                    blessed=False, log=[f'added {stale.name} to the release folder copy'],
                    change='old release file present beside the four r4 files', mustMention=[[stale.name]])

        d = self.new_case('N8b-stale-release-file-snapshot')
        inv_c = json.loads(Path(self.inventory).read_text())
        rel = fl.find_nodes(inv_c, lambda x: any(x.get(pk) in (p['releases'], [p['releases']]) for pk in fl.PARENT_KEYS))
        if not rel:
            raise SystemExit('no releases-folder children found in the snapshot; adapt N8b for this schema')
        child, cont, _ = rel[0]
        c2 = json.loads(json.dumps(child))
        c2[fl.node_id(c2)[0]] = STALE_NODE_ID
        for tk in ('title', 'name'):
            if tk in c2:
                c2[tk] = stale.name
        for hk in ('sha256', 'sha256Checksum'):
            if hk in c2:
                c2[hk] = fl.file_sha256(stale)
        for sk in ('size', 'bytes', 'fileSize'):
            if sk in c2:
                c2[sk] = stale.stat().st_size if isinstance(c2[sk], int) else str(stale.stat().st_size)
        cont.append(c2)
        (d / 'drive-inventory.json').write_text(json.dumps(inv_c, indent=2) + '\n')
        self.finish(d, 'N8b-stale-release-file-snapshot', expect='fail', layer='four-file delivery (Drive snapshot)',
                    blessed=False, log=[f'snapshot: added {stale.name} as {STALE_NODE_ID} under releases'],
                    change='old release file listed in the releases folder snapshot', mustMention=[[stale.name, STALE_NODE_ID]])

        d = self.new_case('N9a-swapped-outer-digests')
        rec = fl.read_receipt(d / 'release' / n['receipt'])
        rec[n['repo']], rec[n['bundle']] = rec[n['bundle']], rec[n['repo']]
        fl.write_receipt(d / 'release' / n['receipt'], list(rec.items()))
        self.finish(d, 'N9a-swapped-outer-digests', expect='fail', layer='outer receipt', blessed=False,
                    log=['outer receipt: repo ZIP and bundle digests swapped'],
                    change='repository ZIP and bundle digests exchanged in the outer receipt',
                    mustMention=[[n['repo'], n['bundle']]], checksumLayerExpected=True)

        if runtime_ok:
            d = self.new_case('N9b-wrong-runtime-digest')
            rec = fl.read_receipt(d / 'release' / n['receipt'])
            h = rec[n['runtime']]
            rec[n['runtime']] = h[:-1] + ('0' if h[-1] != '0' else '1')
            fl.write_receipt(d / 'release' / n['receipt'], list(rec.items()))
            self.finish(d, 'N9b-wrong-runtime-digest', expect='fail', layer='outer receipt', blessed=False,
                        log=[f'outer receipt: {n["runtime"]} last hex digit changed'],
                        change='incorrect outer digest for the runtime ZIP', mustMention=[[n['runtime']]],
                        checksumLayerExpected=True)
        return self.cases


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--profile', choices=sorted(PROFILES), required=True)
    ap.add_argument('--base', type=Path, required=True, help='dir with the delivery files (read only)')
    ap.add_argument('--inventory', type=Path, required=True, help='Drive snapshot JSON (read only)')
    ap.add_argument('--sources', type=Path, required=True, help='dir with mutation source files')
    ap.add_argument('--out', type=Path, required=True)
    a = ap.parse_args()
    if a.out.exists():
        sys.exit(f'refusing to overwrite {a.out}')
    a.out.mkdir(parents=True)
    cases = Builder(a.base.resolve(), a.inventory.resolve(), a.sources.resolve(), a.out.resolve(),
                    PROFILES[a.profile]).build()
    index = {'profile': a.profile, 'base': {f.name: fl.file_sha256(f) for f in sorted(a.base.iterdir())},
             'inventory': fl.file_sha256(a.inventory), 'cases': [c['id'] for c in cases]}
    (a.out / 'cases-index.json').write_text(json.dumps(index, indent=2) + '\n')
    print(f'{len(cases)} cases written to {a.out}')


if __name__ == '__main__':
    main()
