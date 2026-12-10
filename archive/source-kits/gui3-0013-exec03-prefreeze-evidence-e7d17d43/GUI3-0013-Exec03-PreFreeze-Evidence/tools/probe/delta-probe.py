#!/usr/bin/env python3
"""Executor 03 independent GOV-COV-001 fault probes against the incremental checker.

Usage: python3 -I delta-probe.py <checker-dir> <out-dir>
Each case copies the r5 pilot registry, mutates only the head copy, and runs
coverage-delta.mjs diff + check by its real path (never via a symlink).
"""
import json, shutil, subprocess, sys, copy, hashlib
from pathlib import Path

CHK, OUT = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
CLI = str(CHK / 'coverage-delta.mjs')
BASE_KIT = CHK / 'samples/r5-pilot-registry'
INV = str(CHK / 'samples/latest-before.json')  # identical Drive inventory on both sides


def run(args):
    p = subprocess.run(['node', CLI, *args], capture_output=True, text=True)
    return p.returncode, p.stdout, p.stderr


def mk_head(name, mutate):
    head = OUT / name / 'head-kit'
    if head.exists():
        shutil.rmtree(head)
    shutil.copytree(BASE_KIT, head)
    if mutate:
        mutate(head)
    return head


def jedit(path, fn):
    d = json.loads(path.read_text())
    fn(d)
    path.write_text(json.dumps(d, indent=2) + '\n')


def decisions_for(delta, rows):
    return {'schema': 1, 'base': delta['base'], 'head': delta['head'], 'rows': rows}


# ---- mutations -------------------------------------------------------------
def retire_assertion(h):
    def f(d):
        c = next(x for x in d['checks'] if x['id'] == 'UI.WORKBENCH.CHROMIUM')
        c['assert']['required'].remove('focusReturned')
        del c['assert']['properties']['focusReturned']
    jedit(h / 'policy/controls.json', f)


def wrong_host_pin(h):
    jedit(h / 'assets/repository/package-catalog.json',
          lambda d: d['compatibility'][0].__setitem__('version', '0.1.0-alpha.4'))


def drop_fact(h):
    def f(d):
        s = next(x for x in d['scenarios'] if x['id'] == 'N07.WORKSPACE')
        s['steps'] = [st for st in s['steps'] if st.get('fact') != 'focusReturned']
    jedit(h / 'policy/scenarios.json', f)


def containers_peer_change(h):
    # A change to the Containers alpha.5 record: consumers must be computed.
    def f(d):
        p = next(x for x in d['packages'] if x['name'] == '@gui3/containers')
        p['publicExports'] = [e for e in p['publicExports'] if e != './styles.css']
    jedit(h / 'assets/repository/package-catalog.json', f)


def unrelated_lint_change(h):
    def f(d):
        p = next(x for x in d['packages'] if x['name'] == '@gui3/lint')
        p['publicExports'] = [e for e in p['publicExports'] if e != './stylelint-config']
    jedit(h / 'assets/repository/package-catalog.json', f)


def primitives_change(h):
    def f(d):
        p = next(x for x in d['packages'] if x['name'] == '@gui3/primitives')
        p['publicExports'] = [e for e in p['publicExports'] if e != './Combobox']
    jedit(h / 'assets/repository/package-catalog.json', f)


def compat_sha_change(h):
    jedit(h / 'assets/repository/package-catalog.json',
          lambda d: d['compatibility'][0].__setitem__('sha256', '0' * 64))


CASES = [
    ('no-change', None, 'none'),
    ('retired-assertion-unmapped', retire_assertion, 'none'),
    ('retired-assertion-decided', retire_assertion, 'retire'),
    ('wrong-host-pin-unmapped', wrong_host_pin, 'none'),
    ('dropped-observed-fact-unmapped', drop_fact, 'none'),
    ('missing-export-containers-unmapped', containers_peer_change, 'none'),
    ('missing-export-containers-unknown-scope', containers_peer_change, 'cover-star'),
    ('missing-export-lint-scoped', unrelated_lint_change, 'cover-lint'),
    ('missing-export-containers-a5-scoped', containers_peer_change, 'cover-pkg:@gui3/containers'),
    ('missing-export-primitives-transitive', primitives_change, 'cover-pkg:@gui3/primitives'),
    ('compat-a3-digest-transitive', compat_sha_change, 'cover-pkg:@gui3/containers'),
]

results = []
for name, mutate, mode in CASES:
    head = mk_head(name, mutate)
    common = ['--base', INV, '--head', INV, '--base-kit', str(BASE_KIT), '--head-kit', str(head)]
    dx, dout, derr = run(['diff', *common])
    delta = json.loads(dout) if dout.strip() else {}
    (OUT / name / 'delta.json').write_text(dout)
    changes = delta.get('changes', [])
    rows = []
    for ch in changes:
        if mode == 'retire' and ch['kind'] == 'changed':
            rows.append({'key': ch['key'], 'rules': ['GOV-COV-001'], 'owner': '01', 'reason': 'probe',
                         'disposition': 'cover', 'surface': 'ui', 'packages': ['@gui3/containers'],
                         'checks': ['UI.WORKBENCH.CHROMIUM'], 'cases': ['N07.WORKSPACE'], 'expected': 'probe', 'fault': 'probe'})
        elif mode == 'retire':
            rows.append({'key': ch['key'], 'rules': ['GOV-COV-001'], 'owner': '01',
                         'reason': 'Independent probe: explicit retirement of one required assertion.',
                         'disposition': 'retired', 'reviewer': '03',
                         'decisionRef': 'probe://exec03/retire-focusReturned',
                         'retirementReason': 'Probe of the retirement path; not a real decision.'})
        elif mode == 'cover-star':
            rows.append({'key': ch['key'], 'rules': ['GOV-COV-001'], 'owner': '01', 'reason': 'probe',
                         'disposition': 'cover', 'surface': 'non-ui', 'packages': ['*'],
                         'checks': ['PKG.IDENTITY'], 'cases': [], 'expected': 'probe', 'fault': 'probe'})
        elif mode.startswith('cover-pkg:'):
            rows.append({'key': ch['key'], 'rules': ['GOV-COV-001'], 'owner': '01', 'reason': 'probe',
                         'disposition': 'cover', 'surface': 'non-ui', 'packages': [mode.split(':',1)[1]],
                         'checks': ['PKG.IDENTITY'], 'cases': [], 'expected': 'probe', 'fault': 'probe'})
        elif mode == 'cover-lint':
            rows.append({'key': ch['key'], 'rules': ['GOV-COV-001'], 'owner': '01', 'reason': 'probe',
                         'disposition': 'cover', 'surface': 'non-ui', 'packages': ['@gui3/lint'],
                         'checks': ['STYLE.CONTRACT', 'ARCH.IMPORTS'], 'cases': [], 'expected': 'probe', 'fault': 'probe'})
    dec = OUT / name / 'decisions.json'
    dec.write_text(json.dumps(decisions_for(delta, rows) if delta else {}, indent=2))
    cx, cout, cerr = run(['check', *common, '--decisions', str(dec)])
    (OUT / name / 'routing.json').write_text(cout)
    routing = json.loads(cout) if cout.strip() else {}
    rec = {
        'case': name, 'diffExit': dx, 'checkExit': cx,
        'changeKeys': [f"{c['kind']}:{c['key']}" for c in changes],
        'mappingStatus': routing.get('mappingStatus'),
        'routingKeys': sorted(k for k in routing.keys()),
        'stderr': (derr + cerr).strip()[:300],
        'routingSha256': hashlib.sha256(cout.encode()).hexdigest(),
    }
    for k in ('selection', 'fullRun', 'full', 'consumers', 'missing', 'findings', 'commands', 'blocking'):
        if k in routing:
            rec[k] = routing[k]
    results.append(rec)
    print(f"{name:45s} diff={dx} check={cx} status={rec['mappingStatus']} changes={rec['changeKeys']}")

(OUT / 'delta-probes.json').write_text(json.dumps(results, indent=2) + '\n')
