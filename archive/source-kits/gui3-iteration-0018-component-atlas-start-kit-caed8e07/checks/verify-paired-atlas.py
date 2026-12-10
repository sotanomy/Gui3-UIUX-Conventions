"""Replay the planning snapshot and optional negative controls using the Python standard library."""
import argparse
import copy
import csv
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ROLES = ('latestPackage', 'devPackage', 'latestAtlas', 'devAtlas')

def read(relative):
    return json.loads((ROOT / relative).read_text(encoding='utf-8'))

def require(condition, message):
    if not condition:
        raise ValueError(message)

def unique(items, key, scope):
    indexed = {row[key]: row for row in items}
    require(len(indexed) == len(items), f'Duplicate {key} in {scope}')
    return indexed

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def verify(data, ledger, coverage, targets, compatibility, catalog, *, local_bytes=True):
    owners = {root: unique(rows, 'id', root) for root, rows in data['items'].items()}
    for root, files in owners.items():
        for file in files.values():
            require(file['parent'] in files or file['parent'] == data['roots'][root], f"Missing parent for {root}/{file['path']}")
    coverage_by_id = unique(coverage, 'Latest ID', 'Latest source coverage')
    require(set(coverage_by_id) == set(owners['latest']), 'Incomplete Latest source coverage')
    for file_id, row in coverage_by_id.items():
        peer = owners['dev'].get(row['Dev owner or item ID'])
        require(peer and peer['url'] == row['Dev URL'] and row['Use in iteration'], 'Missing Dev owner or use for ' + file_id)
        require(row['Latest URL'] == owners['latest'][file_id]['url'], 'Stale Latest source link for ' + file_id)
    selected = unique(data['packages'], 'key', 'package selection')
    register = {r[0]: r for r in data['distribution'][1:]}
    demos = {r[0]: r for r in data['atlases'][1:]}
    require(set(selected) == {k for k, r in register.items() if r[1]=='Include'}, 'Selected package set differs from Distribution')
    require(register['gui3-patterns'][1] == 'Hold' and register['gui3-icons'][1] == 'Reference', 'Scoped disposition changed without new baseline')
    require(selected['gui3-atlas-framework']['version'] == '0.1.0-alpha.1', 'Site or candidate version substituted for the scoped package')
    observations = unique(ledger['files'], 'id', 'downloaded bytes')
    referenced = set()
    for key, p in selected.items():
        dist, demo = register[key], demos[key]
        require(dist[3] == dist[4] == dist[5] == p['version'] == demo[1], f'{key} version mismatch')
        require((p['pin'] or '') == dist[6], f'{key} formal pin mismatch')
        require(p['packageSha256'] == p['releaseZipPackageSha256'] == p['atlasBindingSha256'] == dist[8] == dist[10] == demo[12], f'{key} package binding mismatch')
        require(p['atlasSha256'] == p['registeredLatestAtlasSha256'] == p['releaseZipAtlasSha256'] == demo[8] == demo[9] == demo[11], f'{key} dedicated Atlas mismatch')
        for role in ROLES:
            root = 'latest' if role.startswith('latest') else 'dev'
            file_id = p[role]
            item, evidence = owners[root].get(file_id), observations.get(file_id)
            expected = p['packageSha256' if role.endswith('Package') else 'atlasSha256']
            require(item and evidence and file_id not in referenced, f'{key} missing or reused {role} ID')
            require(evidence['key'] == key and evidence['role'] == role and evidence['bytes'] == item['bytes'] and evidence['sha256'] == expected, f'{key} {role} observed bytes differ')
            if role == 'devPackage' or role.endswith('Atlas'):
                link = dist[7] if role == 'devPackage' else demo[3 if root=='dev' else 4]
                require(file_id in link, f'{key} {role} disagrees with register URL')
            referenced.add(file_id)
        if local_bytes:
            for field, sha in [('localPackage', 'packageSha256'), ('localAtlas', 'atlasSha256')]:
                require(digest(ROOT/p[field]) == p[sha], f'{key} local {field} digest mismatch')
    require(referenced == set(observations), 'Unbound file observations')
    bridge = selected['gui3-echarts-offline-bridge']
    bridge_owner = [x for x in owners['latest'].values() if x['kind']=='folder' and x['path'].split('/')[-1] == bridge['key']]
    require(len(bridge_owner)==1 and bridge_owner[0]['path']=='gui3-charts/gui3-echarts-offline-bridge', 'Bridge must have one nested Latest owner')
    require(owners['latest'][bridge['latestPackage']]['parent']==bridge_owner[0]['id'], 'Bridge package is outside its owner')
    require(owners['dev'][bridge['devPackage']]['path'].startswith('gui3-echarts-offline-bridge/'), 'Missing separate Dev bridge identity')
    require({c['root'] for c in compatibility} == {'latest', 'dev'} and len(compatibility)==2, 'Missing shared-host companion')
    require(len({c['sha256'] for c in compatibility}) == 1 and all(owners[c['root']][c['id']]['bytes'] == c['bytes'] for c in compatibility), 'Shared-host package mismatch')
    require(selected['gui3-containers']['version']=='0.1.0-alpha.5' and all('alpha.3' in selected[k]['hostScope'] for k in ('gui3-charts','gui3-forms','gui3-table','gui3-tree')), 'Standalone/shared host scope mismatch')
    if local_bytes:
        require(digest(ROOT/'compatibility/gui3-containers-0.1.0-alpha.3.tgz') == compatibility[0]['sha256'], 'Shared-host local package mismatch')
    parents=unique(catalog, 'id', 'v12 container catalog')
    unique(targets, 'componentId', 'component target IDs')
    require({owner:sum(t['owner']==owner for t in targets) for owner in ('01','02')}=={'01':8,'02':8}, 'Expected eight scoped components for each author')
    for t in targets:
        require(t['parentContainer'] in parents and t['packageKey'] in selected, 'Unresolved component source or parent')
        require(selected[t['packageKey']]['version'] == t['selectedVersion'], 'Component selected version mismatch')
        require(len(set(t['stateIds'])) == len(t['stateIds']) >= 3 and t['status']=='PLANNED', 'Incomplete planned state contract')
    return len(selected), len(referenced), len(coverage), len(targets)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--self-test',action='store_true')
    args=parser.parse_args()
    with (ROOT/'inputs/latest-source-coverage.csv').open(encoding='utf-8-sig',newline='') as stream:
        coverage=list(csv.DictReader(stream))
    values=[read('inputs/paired-roots.json'),read('evidence/selected-file-digests.json'),coverage,read('contracts/component-targets.json'),read('evidence/shared-host-compatibility.json'),read('inputs/v12-container-catalog.json')]
    counts=verify(*values)
    print('PASS • %d selected pairs, %d original file observations, %d Latest sources, %d planned component IDs' % counts)
    if args.self_test:
        mutations={
            'mismatched downloaded digest':lambda v: v[1]['files'][0].update(sha256='0'*64),
            'missing Dev owner':lambda v: v[2][0].update({'Dev owner or item ID':'missing'}),
            'wrong Latest link':lambda v: v[2][0].update({'Latest URL':'missing'}),
            'held package selected':lambda v: v[0]['packages'].append({'key':'gui3-patterns'}),
            'extra nested bridge owner':lambda v: v[0]['items']['latest'].append(dict(next(i for i in v[0]['items']['latest'] if i['path']=='gui3-charts/gui3-echarts-offline-bridge'),id='duplicate-bridge')),
            'Site preview used as selected package':lambda v: next(p for p in v[0]['packages'] if p['key']=='gui3-atlas-framework').update(version='Site v12'),
            'shared host silently upgraded':lambda v: next(p for p in v[0]['packages'] if p['key']=='gui3-tree').update(hostScope='alpha.5'),
            'unknown parent container':lambda v: v[3][0].update(parentContainer='unregistered')
        }
        for label, change in mutations.items():
            amended=copy.deepcopy(values)
            change(amended)
            if label=='extra nested bridge owner':
                original=next(x for x in amended[2] if x['Latest path']=='gui3-charts/gui3-echarts-offline-bridge')
                amended[2].append(dict(original,**{'Latest ID':'duplicate-bridge'}))
            try:verify(*amended,local_bytes=False)
            except ValueError as exc:print(f'PASS • rejected {label} ({exc})')
            else:raise ValueError('Invalid fixture accepted: '+label)
    return 0
if __name__=='__main__':
    try:sys.exit(main())
    except (OSError,ValueError,KeyError) as error:
        print(f'FAIL • {error}',file=sys.stderr);sys.exit(1)
