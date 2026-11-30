#!/usr/bin/env python3
"""Rebuild both historical GUI3 ZIPs from the distributed reference TAR.XZ.

Usage: python restore-reference-zips.py GUI3-Offline-Reference-Trees.tar.xz DIRECTORY
Requirements for exact historical compression: Python 3.8+ and Node.js 24.22.3.
Opening the expanded sources in the TAR.XZ only needs a standard archiver.
"""
import argparse, base64, hashlib, json, os, pathlib, shutil, struct, subprocess, sys
import tarfile, tempfile, zipfile, zlib
from contextlib import contextmanager

EXPECTED = {
    "GUI3-Atlas-Iteration-0002-r1-Source.zip": "d43c8680bd0ec0df7457913cd46b79a00cc0f0c104acf97c9fa2278042cc65dd",
    "ui-container-atlas-v0.8.1-html.zip": "33d45fd25df57116e26674dc7a45cf600ec2f0e25344c6c180de95dab198a834",
}
NODE_WORKER = """
const fs = require('node:fs'), zlib = require('node:zlib');
function readExactly(size) {
  const b = Buffer.alloc(size); let n = 0;
  while (n < size) { const k = fs.readSync(0,b,n,size-n,null); if (!k) throw Error('input ended early'); n+=k; }
  return b;
}
function send(b) { let n=0; while(n < b.length)n+=fs.writeSync(1,b,n,b.length-n); }
while (true) {
  const size=readExactly(4).readUInt32LE(0); if(size===0xffffffff)break;
  const data=zlib.deflateRawSync(readExactly(size),{level:9});
  const h=Buffer.alloc(4);h.writeUInt32LE(data.length,0);send(h);send(data);
}
"""
def digest(b):
    return hashlib.sha256(b).hexdigest()

def file_hash(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
    return h.hexdigest()

def safe(root,name):
    p=pathlib.PurePosixPath(name)
    if not name or p.is_absolute() or '..' in p.parts or '\\' in name or ':' in name:
        raise ValueError("Unsafe archive member: "+name)
    return root.joinpath(*p.parts)

def extract(tar_path,root):
    with tarfile.open(tar_path,'r|xz') as t:
        for m in t:
            out=safe(root,m.name);out.parent.mkdir(parents=True,exist_ok=True)
            if m.isfile():
                with t.extractfile(m) as src,out.open('xb') as dest:shutil.copyfileobj(src,dest)
            elif m.islnk():
                original=safe(root,m.linkname)
                if not original.is_file() or out.exists():raise ValueError("Invalid hard link in reference TAR")
                try:os.link(original,out)
                except OSError:shutil.copyfile(original,out)
            elif m.isdir():out.mkdir(exist_ok=True)
            else:raise ValueError("Unsupported member: "+m.name)

@contextmanager
def compressor():
    node=shutil.which("node")
    if not node:raise RuntimeError("Exact reconstruction needs Node.js 24.22.3 on PATH. The TAR.XZ can be opened directly.")
    p=subprocess.Popen([node,'-e',NODE_WORKER],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    try:
        def encode(data):
            p.stdin.write(struct.pack('<I',len(data)));p.stdin.write(data);p.stdin.flush()
            header=p.stdout.read(4)
            if len(header)!=4:raise RuntimeError("Node compression process stopped")
            length=struct.unpack('<I',header)[0];encoded=p.stdout.read(length)
            if len(encoded)!=length:raise RuntimeError("Incomplete compressor output")
            return encoded
        yield encode
    finally:
        try:p.stdin.write(struct.pack('<I',0xffffffff));p.stdin.close()
        except (OSError,ValueError):pass
        if p.poll() is None:p.wait()
        p.stdout.close()

def restore(tar_path,outdir):
    outdir.mkdir(parents=True,exist_ok=True)
    if any((outdir/name).exists() for name in EXPECTED):
        raise RuntimeError("Choose an output folder without an existing historical ZIP.")
    with tempfile.TemporaryDirectory() as stage,tempfile.TemporaryDirectory(dir=outdir) as result:
        stage=pathlib.Path(stage);result=pathlib.Path(result);extract(tar_path,stage)
        records=json.loads((stage/'zip-layout/reconstruction.json').read_text('utf-8'))
        if {r['archive'] for r in records}!=set(EXPECTED):raise ValueError("Unknown release archive set")
        with compressor() as node:
            for r in records:
                path=result/r['archive']
                with path.open('xb') as out:
                    for name,prefix,kind,expected,literal in r['entries']:
                        raw=safe(stage,name).read_bytes()
                        if kind=='store':encoded=raw
                        elif kind=='zlib6':
                            c=zlib.compressobj(6,zlib.DEFLATED,-15);encoded=c.compress(raw)+c.flush()
                        elif kind=='node9':encoded=node(raw)
                        elif kind=='literal':encoded=safe(stage,literal).read_bytes()
                        else:raise ValueError("Unknown codec")
                        if digest(encoded)!=expected:
                            raise ValueError("Historical compression differs for "+name+
                                             ". Use Python with zlib 1.3.2 and Node.js 24.22.3.")
                        out.write(base64.b64decode(prefix));out.write(encoded)
                    out.write(base64.b64decode(r['tail']))
                if path.stat().st_size!=r['bytes'] or file_hash(path)!=EXPECTED[r['archive']]:
                    raise ValueError("Historical ZIP checksum mismatch")
                with zipfile.ZipFile(path) as z:
                    if z.testzip() is not None:raise ValueError("ZIP CRC mismatch")
        for name in EXPECTED:
            (result/name).replace(outdir/name)
            print(name,EXPECTED[name],flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tar_xz',type=pathlib.Path)
    parser.add_argument('destination',type=pathlib.Path)
    args=parser.parse_args()
    try:restore(args.tar_xz,args.destination)
    except (OSError,RuntimeError,ValueError,zipfile.BadZipFile) as exc:sys.exit(str(exc))
