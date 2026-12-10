import base64, hashlib, json, os, re, sys
chooser, v11, manifest_p, site_dir, out_p = sys.argv[1:6]
H = lambda b: hashlib.sha256(b).hexdigest()
RE = re.compile(rb'<script type="application/octet-stream" id="embedded-([a-z0-9.-]+)">([A-Za-z0-9+/=\s]*)</script>')
def extract(p):
    raw = open(p, 'rb').read()
    out = {}
    for m in RE.finditer(raw):
        b = base64.b64decode(re.sub(rb'\s+', b'', m.group(2)))
        t = b.decode('utf-8', 'replace')
        out[m.group(1).decode()] = {'sha256': H(b), 'bytes': len(b), 'title': (re.search(r'<title>([^<]*)</title>', t, re.I) or [None, None])[1],
            'engineTag': sorted(set(re.findall(r'["\'](\d+\.\d+\.\d+-gui3-offline-bridge)["\']', t))),
            'react': sorted(set(re.findall(r'["\'](19\.\d+\.\d+)["\']', t)))[:4],
            'gui3Labels': sorted(set(re.findall(r'@gui3/(?:charts|table) 0\.1\.0(?:-alpha\.\d+)?', t))),
            '_bytes': b}
    return raw, out
craw, cp = extract(chooser); vraw, vp = extract(v11)
m = json.load(open(manifest_p))
res = {'chooser': {'sha256': H(craw), 'bytes': len(craw), 'payloadIds': sorted(cp)}, 'v11': {'sha256': H(vraw), 'bytes': len(vraw), 'payloadIds': sorted(vp)}, 'checks': []}
def chk(i, exp, obs, ok, note=None): res['checks'].append({'id': i, 'expected': exp, 'observed': obs, 'status': 'passed' if ok else 'failed', **({'note': note} if note else {})})
EXPECT = {'n11-0.1.0': '67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4', 'n10-alpha.2-n11-0.1.0': '9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7'}
for k, exp in EXPECT.items():
    g = cp.get(k); chk(f'ID-ROUTE-{k}', exp, g and {x: g[x] for x in g if x != '_bytes'}, bool(g) and g['sha256'] == exp and m['routes'][k]['portablePayload']['sha256'] == exp)
for k, r in m['routes'].items():
    g = cp.get(k); pp = r['portablePayload']
    chk(f'ID-MANIFEST-PAYLOAD-{k}', pp, g and {'sha256': g['sha256'], 'bytes': g['bytes']}, bool(g) and g['sha256'] == pp['sha256'] and g['bytes'] == pp['bytes'])
for k, v in vp.items():
    g = cp.get(k); chk(f'ID-HIST-{k}', v['sha256'], g and g['sha256'], bool(g) and g['sha256'] == v['sha256'])
extra = sorted(set(cp) - set(vp) - set(EXPECT)); chk('ID-NO-UNDECLARED-PAYLOADS', 'only v11 payloads + the two staged routes', extra, not extra)
# hosted files
files = {}
for root, _, fs in os.walk(site_dir):
    for f in fs:
        p = os.path.join(root, f); rel = '/' + os.path.relpath(p, site_dir).replace(os.sep, '/')
        b = open(p, 'rb').read(); files[rel] = {'sha256': H(b), 'bytes': len(b)}
inv = {('/' + k if not k.startswith('/') else k): v for k, v in m['hostedInventory'].items()}
mism = [p for p, v in inv.items() if files.get('/dist' + p, {}).get('sha256') != v['sha256'] or files.get('/dist' + p, {}).get('bytes') != v['bytes']]
unlisted = [p for p in files if p[len('/dist'):] not in inv and p != '/dist/.openai/hosting.json']
hm = m['site']['hostingManifest']; hj = files.get('/dist/.openai/hosting.json')
chk('ID-SITE-INVENTORY', f"{len(inv)} inventory files + .openai/hosting.json equal manifest", {'archiveFiles': len(files), 'mismatched': mism, 'unlisted': unlisted, 'hostingJson': hj}, not mism and not unlisted and hj == hm)
for k, r in m['routes'].items():
    bad = [p for p, v in r['hostedFiles'].items() if files.get('/dist' + p, {}).get('sha256') != v['sha256']]
    chk(f'ID-SITE-ROUTE-{k}', r['hostedPath'], {'files': list(r['hostedFiles']), 'mismatched': bad}, not bad)
reg = files.get('/dist/charts.registry-0.1.0.json')
chk('ID-SITE-STABLE-REGISTRY', 'bd73b796780c4c731bf16ce045a3a0b6d11b6385e8bc7798313ac9ce23807674', reg, reg and reg['sha256'] == 'bd73b796780c4c731bf16ce045a3a0b6d11b6385e8bc7798313ac9ce23807674')
res['siteFiles'] = files
res['hostingJson'] = open(os.path.join(site_dir, 'dist/.openai/hosting.json')).read()
os.makedirs(os.path.dirname(out_p), exist_ok=True)
# write extracted staged-route payloads for F-1 and direct-host checks
for k in EXPECT:
    if k in cp: open(os.path.join(os.path.dirname(out_p), f'embedded-{k}.html'), 'wb').write(cp[k]['_bytes'])
for d in (cp, vp):
    for v in d.values(): v.pop('_bytes', None)
res['embedded'] = cp; res['v11Embedded'] = vp
json.dump(res, open(out_p, 'w'), indent=1)
for c in res['checks']: print(c['status'], c['id'], '' if c['status'] == 'passed' else json.dumps(c['observed'])[:300])
print('hosting.json:', res['hostingJson'])
for k in EXPECT: print(k, {x: cp[k][x] for x in ('title', 'engineTag', 'react', 'gui3Labels')})
