"""Build a local-only Forms review tarball from the published, hash-pinned Dev ZIP."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
import json, shutil, sys, subprocess, tarfile, tempfile

root = Path(__file__).resolve().parent
source = Path(sys.argv[1]).resolve()
EXPECTED_ARCHIVE_HASH = '8e5d8d0fd1511c779c16ae19a7dac1e75bdf94b83abf4fcf54f128fe6d74563a'
text = sha256(source.read_bytes()).hexdigest()
assert text == EXPECTED_ARCHIVE_HASH, 'Expected original N09 alpha.1 Developer Kit'
npm = shutil.which('npm')
git = shutil.which('git')
assert npm and git, 'Install Node/npm and Git'
with tempfile.TemporaryDirectory(prefix='forms-review-',dir=root) as temp:
    temp = Path(temp)
    with ZipFile(source) as archive:
        for info in archive.infolist():
            parts=Path(info.filename).parts
            if parts[:2] != ('source','gui3-forms') or len(parts)<3 or info.is_dir() or '..' in parts or parts[2]=='dist':
                continue
            destination=temp.joinpath(*parts[2:]); destination.parent.mkdir(parents=True,exist_ok=True)
            destination.write_bytes(archive.read(info))
    for filename in ('package.json','registry/forms.registry.json'):
        p=temp/filename; data=json.loads(p.read_text(encoding='utf-8'))
        data['version']='0.1.0-alpha.1-review.1'
        if filename=='package.json': data['private']=True
        p.write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')
    for args in ([git,'apply','--check',str(root/'n09-summary-reveal.patch')],[git,'apply',str(root/'n09-summary-reveal.patch')],[npm,'run','check'],[npm,'pack','--silent','--pack-destination',str(temp)]):
        subprocess.run(args,cwd=temp,check=True)
    tarball=temp/'gui3-forms-0.1.0-alpha.1-review.1.tgz'
    out=root/'review-candidate'
    out.mkdir(exist_ok=True)
    with tarfile.open(tarball, 'r:gz') as archive:
        for member in archive:
            if not member.isfile():continue
            parts=Path(member.name).parts; assert parts[0]=='package' and '..' not in parts
            p=out.joinpath(*parts[1:]);p.parent.mkdir(parents=True,exist_ok=True)
            p.write_bytes(archive.extractfile(member).read())
    print('Private review tarball SHA-256',sha256(tarball.read_bytes()).hexdigest())
