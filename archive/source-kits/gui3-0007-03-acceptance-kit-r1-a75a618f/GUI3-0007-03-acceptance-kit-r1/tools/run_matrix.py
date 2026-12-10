"""Run a release checker over the Executor 03 acceptance cases and grade each diagnostic (GUI3 0007).

The checker command is a template; placeholders are filled per case:
  {release}    case release/ directory (four delivery files, maybe an extra)
  {runtime} {repo} {bundle} {receipt}   absolute paths of the four files
  {inventory}  case drive-inventory.json
  {selection}  --selection (01's frozen selection; never modified)
  {report}     path for a machine-readable report the checker may write
  {case}       case id

Grading:
  expect=pass  PASS iff exit 0.
  expect=fail  PASS iff exit != 0 and every mustMention group has at least one
               token present in stdout/stderr/report. Exit != 0 with only generic
               checksum wording and no expected token = FAIL(wrong-layer).
Run with `python3 -I run_matrix.py ...`.
"""
import argparse
import datetime
import json
import platform
import re
import shlex
import shutil
import subprocess
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import fixturelib as fl  # noqa: E402

GENERIC = re.compile(r'sha-?256|checksum|digest|hash', re.I)


def grade(case, code, text):
    if case['expect'] == 'pass':
        return ('PASS' if code == 0 else 'FAIL(rejected known-good)'), []
    if code == 0:
        return 'FAIL(missed: exit 0)', []
    missing = [g for g in case['mustMention'] if not any(tok in text for tok in g)]
    if not missing:
        return 'PASS', []
    lines = [ln for ln in text.splitlines() if ln.strip()]
    if lines and all(GENERIC.search(ln) for ln in lines if re.search(r'fail|error|mismatch|unexpected|missing', ln, re.I)):
        return 'FAIL(wrong-layer: generic checksum only)', missing
    return 'FAIL(diagnostic lacks expected path/identity/parent)', missing


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--cases', type=Path, required=True)
    ap.add_argument('--checker-cmd', required=True)
    ap.add_argument('--checker-rev', required=True, help='e.g. commit + SHA-256 of the checker bundle/patch')
    ap.add_argument('--selection', type=Path, required=True)
    ap.add_argument('--selection-label', default='', help='e.g. 01 selection-r4.json Drive ID')
    ap.add_argument('--out', type=Path, required=True)
    ap.add_argument('--offline', action='store_true', help='run each command inside `unshare -rn` (no network)')
    ap.add_argument('--only', nargs='*')
    ap.add_argument('--timeout', type=int, default=1800)
    a = ap.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    env = {'date': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
           'platform': platform.platform(), 'python': platform.python_version(),
           'node': shutil.which('node') and subprocess.run(['node', '--version'], capture_output=True, text=True).stdout.strip(),
           'git': subprocess.run(['git', '--version'], capture_output=True, text=True).stdout.strip(),
           'offline': a.offline}
    sel_sha = fl.file_sha256(a.selection)
    rows = []
    for cdir in sorted(p for p in a.cases.iterdir() if p.is_dir() and (p / 'case.json').exists()):
        case = json.loads((cdir / 'case.json').read_text())
        if a.only and case['id'] not in a.only:
            continue
        rel = cdir / 'release'
        n = case['delivery']
        report = a.out / f'{case["id"]}.report.json'
        report.unlink(missing_ok=True)
        fields = {'release': rel, 'inventory': cdir / 'drive-inventory.json', 'selection': a.selection.resolve(),
                  'report': report.resolve(), 'case': case['id'], **{k: rel / v for k, v in n.items()}}
        cmd = shlex.split(a.checker_cmd.format(**{k: str(v) for k, v in fields.items()}))
        if a.offline:
            cmd = ['unshare', '-rn'] + cmd
        before = {k: fl.file_sha256(cdir / k) for k in case['inputs']}
        if before != case['inputs']:
            raise SystemExit(f'{case["id"]}: case inputs drifted before run')
        t0 = time.time()
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=a.timeout)
            code, out, err = proc.returncode, proc.stdout, proc.stderr
        except subprocess.TimeoutExpired as e:
            code, out, err = 'timeout', e.stdout or '', e.stderr or ''
        dur = round(time.time() - t0, 2)
        after = {k: fl.file_sha256(cdir / k) for k in case['inputs']}
        rep_text = report.read_text() if report.exists() else ''
        verdict, missing = grade(case, code if code != 'timeout' else -1, out + '\n' + err + '\n' + rep_text)
        if after != before:
            verdict = 'FAIL(checker modified its inputs)'
        (a.out / f'{case["id"]}.stdout.txt').write_text(out)
        (a.out / f'{case["id"]}.stderr.txt').write_text(err)
        diag = [ln for ln in (out + '\n' + err).splitlines()
                if any(tok in ln for g in case['mustMention'] for tok in g)][:6] or (out + err).strip().splitlines()[-6:]
        rows.append({'case': case['id'], 'change': case['change'], 'layer': case['layer'], 'expect': case['expect'],
                     'command': shlex.join(cmd), 'exit': code, 'seconds': dur, 'verdict': verdict,
                     'missingTokens': missing, 'diagnostic': diag, 'inputs': case['inputs'],
                     'reportSha256': fl.file_sha256(report) if report.exists() else None})
        print(f'{verdict:52} exit={code!s:7} {case["id"]}')
    summary = {'environment': env, 'checkerRev': a.checker_rev, 'checkerCmd': a.checker_cmd,
               'selection': {'path': str(a.selection), 'sha256': sel_sha, 'label': a.selection_label},
               'passed': sum(r['verdict'] == 'PASS' for r in rows), 'total': len(rows), 'rows': rows}
    (a.out / 'matrix.json').write_text(json.dumps(summary, indent=2) + '\n')
    md = [f'# Acceptance matrix — {env["date"]}', '',
          f'Checker: `{a.checker_rev}` · selection sha256 `{sel_sha}` · offline={a.offline}', '',
          '| Case | Expect | Exit | Verdict | Diagnostic |', '|---|---|---|---|---|']
    for r in rows:
        d = ' / '.join(r['diagnostic'])[:300].replace('|', '\\|')
        md.append(f'| {r["case"]} | {r["expect"]} | {r["exit"]} | {r["verdict"]} | {d} |')
    (a.out / 'matrix.md').write_text('\n'.join(md) + '\n')
    sys.exit(0 if summary['passed'] == summary['total'] else 1)


if __name__ == '__main__':
    main()
