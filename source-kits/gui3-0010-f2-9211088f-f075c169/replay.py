"""Rehydrate and verify the exact checkout, with the r5 commit as the shallow boundary."""
import hashlib
from pathlib import Path
import subprocess as sp
import sys
kit = Path(__file__).resolve().parent
repo = Path(sys.argv[1]).resolve()
base = '6db2fa4720dd21761ae8a3631e52c732efa4282a'
commit = '9211088feec272a5383b0157c2b2ba9f5d6deee8'
repo.mkdir(exist_ok=False)
def git(*args, **kw):
    return sp.run(['git','-C',str(repo),*args],check=True,**kw)
for line in (kit/'SHA256SUMS').read_text().splitlines():
    digest, name = line.split('  ',1)
    if hashlib.sha256((kit/name).read_bytes()).hexdigest() != digest:
        raise ValueError(name)
git('init','-q')
with (kit/'r5-shallow.pack').open('rb') as pack:
    git('index-pack','--stdin',stdin=pack)
(repo/'.git/shallow').write_text(base+'\n')
git('update-ref','refs/tags/release/repo-2026-12-01-r5',base)
git('bundle','verify',str(kit/'0010-combined.bundle'))
git('fetch',str(kit/'0010-combined.bundle'),'HEAD')
git('checkout','--detach',commit)
for ref,expected in [('HEAD',commit),('HEAD^','4f47d3a7872230fdb55c1ffc29e5dae421fce48a'),('HEAD^{tree}','a86e0d1e3a6893fb5876123e75b0172c9fbf8757')]:
    if git('rev-parse',ref,capture_output=True,text=True).stdout.strip()!=expected: raise ValueError(ref)
git('fsck','--full','--no-dangling')
