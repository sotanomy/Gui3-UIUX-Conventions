"""Verify each package's independent offline Atlas and tarball in a GUI3 release ZIP."""
import argparse
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import tarfile
import zipfile


def require(condition,message):
    if not condition:
        raise ValueError(message)


def verify(path):
    with zipfile.ZipFile(path) as archive:
        manifest=json.loads(archive.read('release-manifest.json'))
        report=json.loads(archive.read('verification/offline-entry-checks.json'))
        passed={'packages/'+r['package']+'/'+r['file']:r['sha256'] for r in report['rows'] if r['status']=='pass'}
        seen=set()
        for package in manifest['workingPackages']:
            name=package['name']
            atlas=package.get('dedicatedDemoAtlas')
            require(isinstance(atlas,dict),f'{name} needs a dedicatedDemoAtlas record')
            member=atlas['member']
            require(member not in seen,f'{member} serves more than one package')
            seen.add(member)
            folder=PurePosixPath(package['npmArchive']).parent
            require(PurePosixPath(member).parent==folder and member.endswith('.html'),f'{name} needs package-local HTML')
            archive_bytes=archive.read(package['npmArchive'])
            require(hashlib.sha256(archive_bytes).hexdigest()==package['sha256']==atlas['tarballSha256'],f'{name} tarball checksum mismatch')
            with tarfile.open(fileobj=io.BytesIO(archive_bytes),mode='r:gz') as tgz:
                identity=json.load(tgz.extractfile('package/package.json'))
            require(identity['name']==name and identity['version']==package['version']==atlas['version'],f'{name} version mismatch')
            require(hashlib.sha256(archive.read(member)).hexdigest()==atlas['sha256']==passed.get(member),f'{name} atlas bytes or offline check mismatch')
            for key in ['sourceId','latestId','devUrl','latestUrl']:
                require(bool(atlas.get(key)),f'{name} lacks {key}')
        require(len(seen)==manifest['workingPackageCount']==len(manifest['workingPackages']), 'Package/Atlas count mismatch')
        return len(seen)


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('zip_file',type=Path)
    print(f'{verify(cli.parse_args().zip_file)} distinct package Atlases verified.')
