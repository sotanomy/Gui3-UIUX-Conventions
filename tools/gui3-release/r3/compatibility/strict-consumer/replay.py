"""Replay the four-package smoke against files from an extracted release or its ZIP."""
import argparse
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import shutil
import subprocess
import tempfile
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
BRIDGE_KIT = 'packages/gui3-echarts-offline-bridge/gui3-echarts-offline-bridge-5.6.1-review-kit.zip'


def stage(input_name, data, expected, directory):
    actual = hashlib.sha256(data).hexdigest()
    if actual != expected[input_name]:
        raise ValueError(f'Unexpected SHA-256 for {input_name}: {actual}')
    (directory / input_name).write_bytes(data)


def collect(read, names, directory):
    checksums = json.loads((HERE / 'input-sha256.json').read_text())
    for relative in names:
        path = PurePosixPath(relative)
        if path.name in checksums and path.parts[0] in ('packages', 'compatibility'):
            stage(path.name, read(relative), checksums, directory)
    missing = set(checksums) - {file.name for file in directory.iterdir()}
    if missing:
        with ZipFile(io.BytesIO(read(BRIDGE_KIT))) as kit:
            for member in kit.namelist():
                path = PurePosixPath(member)
                if path.name in missing and path.parent.name == 'packages':
                    stage(path.name, kit.read(member), checksums, directory)
                    missing.remove(path.name)
    if missing:
        raise ValueError('Missing input tarballs: ' + ', '.join(sorted(missing)))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('release', nargs='?', type=Path, default=HERE.parent.parent,
                        help='The extracted release root or the original release ZIP')
    release = parser.parse_args().release.resolve()
    npm = shutil.which('npm')
    if not npm:
        parser.error('Install Node.js and npm before running the replay.')
    with tempfile.TemporaryDirectory(prefix='gui3-shared-consumer-') as temp:
        consumer = Path(temp)
        inputs = consumer / 'inputs'
        inputs.mkdir()
        if release.is_dir():
            names = [p.relative_to(release).as_posix() for subtree in ['packages', 'compatibility']
                     for p in (release / subtree).rglob('*.tgz')]
            collect(lambda name: (release / name).read_bytes(), names, inputs)
        else:
            with ZipFile(release) as archive:
                collect(archive.read, archive.namelist(), inputs)
        for file in ['package.json', 'package-lock.json', 'smoke.mjs']:
            shutil.copy2(HERE / file, consumer / file)
        subprocess.run([npm, 'ci', '--offline', '--strict-peer-deps', '--ignore-scripts',
                        '--cache', str(consumer / 'empty-cache'), '--no-audit', '--no-fund'],
                       cwd=consumer, check=True)
        subprocess.run([npm, 'ls', '--all'], cwd=consumer, check=True, stdout=subprocess.DEVNULL)
        subprocess.run([npm, 'test'], cwd=consumer, check=True)


if __name__ == '__main__':
    main()
