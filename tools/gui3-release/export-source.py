#!/usr/bin/env python3
"""Export editable GUI3 sources from a local commit against a verified binary release."""
import argparse
import base64
from contextlib import contextmanager
from hashlib import sha256, sha512
from io import BytesIO
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import subprocess
import sys
import tarfile
import unicodedata
from zipfile import BadZipFile, ZIP_DEFLATED, ZipFile, ZipInfo

STREAM = 'gui3-uiux-conventions'
IMPORTER = 'tools/gui3-release/sync-source.py'
CACHE = {'.git', 'node_modules', '__pycache__', '.cache', '.pytest_cache', '.vite', '.turbo', 'coverage'}
PRIVATE = {'.npmrc', '.netrc', '_netrc', '.git-credentials', 'credentials.json', 'id_rsa', 'id_ed25519'}
ARCHIVES = ('.zip', '.tgz', '.tar', '.tar.gz', '.tar.xz', '.tar.bz2', '.7z', '.rar', '.whl', '.gz', '.xz')
ROOT_FILES = {'package.json', 'package-lock.json', 'pnpm-workspace.yaml', 'pnpm-lock.yaml',
              'yarn.lock', 'tsconfig.json', 'LICENSE', 'LICENSE.md', 'NOTICE', 'NOTICE.md'}
CODE = {'.js', '.jsx', '.cjs', '.mjs', '.ts', '.tsx', '.css', '.scss', '.html', '.py', '.json', '.svg'}
DEVICES = re.compile(r'(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\..*)?', re.I)


def fail(message):
    raise ValueError(message)


def digest(data):
    return sha256(data).hexdigest()


def portable(path):
    for part in path.split('/'):
        if (not part or part in {'.', '..'} or part.endswith((' ', '.')) or DEVICES.fullmatch(part)
                or re.fullmatch(r'\.?git~[0-9]+', part, re.I)
                or any(ord(c) < 32 or c in '<>:"\\|?*' for c in part)):
            fail('Unsafe or nonportable path: ' + repr(path))
    return path


def under(path, roots):
    return any(path == root or path.startswith(root + '/') for root in roots)


def excluded(name):
    parts = name.casefold().split('/')
    return (bool(CACHE.intersection(parts)) or parts[-1] in PRIVATE
            or parts[-1] == '.env' or parts[-1].startswith('.env.')
            or parts[-1].endswith(('.pem', '.p12', '.pfx', '.key', '.pyc', '.tsbuildinfo')))


def git(repo, *args):
    result = subprocess.run(['git', '-C', str(repo), *args], capture_output=True, check=False)
    if result.returncode:
        fail(result.stderr.decode(errors='replace').strip() or 'Git command failed')
    return result.stdout


@contextmanager
def blobs(repo):
    process = subprocess.Popen(['git', '-C', str(repo), 'cat-file', '--batch'],
                               stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    def read(oid):
        process.stdin.write((oid + '\n').encode('ascii'))
        process.stdin.flush()
        header = process.stdout.readline().split()
        if len(header) != 3 or header[1] != b'blob':
            fail('Missing Git file object ' + oid)
        data = process.stdout.read(int(header[2]))
        if len(data) != int(header[2]) or process.stdout.read(1) != b'\n':
            fail('Incomplete Git object ' + oid)
        return data
    try:
        yield read
    finally:
        process.stdin.close()
        process.stdout.close()
        process.wait()


def git_tree(repo, commit):
    files = {}
    for entry in git(repo, 'ls-tree', '-rz', commit).split(b'\0'):
        if entry:
            meta, path = entry.split(b'\t', 1)
            mode, _, oid = meta.decode('ascii').split()
            files[path.decode('utf-8')] = (mode, oid)
    return files


def package_slug(name):
    if not re.fullmatch(r'@gui3/[a-z0-9]+(?:-[a-z0-9]+)*', name):
        fail('Expected a GUI3 package name: ' + repr(name))
    return 'gui3-' + name.split('/')[1]


def verify_tarball(z, row, key):
    member = portable(row[key])
    packed = z.read(member)
    if digest(packed) != row['sha256']:
        fail('Tarball SHA-256 mismatch: ' + member)
    with tarfile.open(fileobj=BytesIO(packed), mode='r:gz') as tf:
        manifests = [m for m in tf if m.name == 'package/package.json']
        if len(manifests) != 1 or not manifests[0].isfile():
            fail('Expected one regular package/package.json in ' + member)
        package = json.load(tf.extractfile(manifests[0]))
    match_identity(package, row, member)


def match_identity(package, row, origin):
    if any(package.get(k) != row[k] for k in ('name', 'version')):
        fail('Package identity/version mismatch in ' + origin)


def read_release(binary):
    with ZipFile(binary) as z:
        if len(z.infolist()) != len(set(z.namelist())):
            fail('Duplicate file names in binary release')
        manifest = json.loads(z.read('release-manifest.json'))
        rows = manifest['workingPackages']
        if (not rows or manifest.get('workingPackageCount', len(rows)) != len(rows)
                or len({r['name'] for r in rows}) != len(rows)):
            fail('Empty, incomplete or repeated working-package list')
        for row in rows:
            package_slug(row['name'])
            verify_tarball(z, row, 'npmArchive')
        for row in manifest.get('compatibilityArchives', []):
            package_slug(row['name'])
            verify_tarball(z, row, 'path')
    return manifest


def local_archives(raw, path):
    """Return only file archives actually referenced by npm manifests and locks."""
    document = json.loads(raw)
    base = posixpath.dirname(path)
    def walk(value):
        if not isinstance(value, (list, dict)):
            return
        if isinstance(value, dict):
            resolved = value.get('resolved')
            if isinstance(resolved, str) and resolved.endswith(ARCHIVES) and '://' not in resolved:
                yield resolved, value.get('integrity')
        for child in value.values() if isinstance(value, dict) else value:
            if isinstance(child, str) and child.startswith('file:') and child.endswith(ARCHIVES):
                yield child, None
            elif isinstance(child, (list, dict)):
                yield from walk(child)
    for reference, integrity in walk(document):
        local = reference.removeprefix('file:')
        if not re.match(r'^(?:[a-z]+:|/)', local, re.I):
            normalized = posixpath.normpath(posixpath.join(base, local))
            if not normalized.startswith('../'):
                yield normalized, integrity


def put(z, path, data, mode='100644'):
    entry = ZipInfo(path)  # fixed timestamp for repeatable exports
    entry.create_system = 3
    entry.external_attr = int(mode, 8) << 16
    entry.compress_type = ZIP_DEFLATED
    z.writestr(entry, data)


def encoded(value):
    return (json.dumps(value, indent=2, sort_keys=True, ensure_ascii=False) + '\n').encode()


def export(args):
    repo = args.repo.resolve()
    output = args.output.resolve()
    if output.exists():
        fail('Output already exists: ' + str(output))
    commit = git(repo, 'rev-parse', '--verify', '--end-of-options', args.ref + '^{commit}').decode().strip()
    files = git_tree(repo, commit)
    release = read_release(args.release_zip)
    working = release['workingPackages']
    compatibility = release.get('compatibilityArchives', [])
    source_rows = [('packages/' + package_slug(r['name']), r) for r in working]
    for row in compatibility:
        source_rows.append(('compatibility/' + package_slug(row['name']) + '-' + row['version'], row))
    roots = [p for p, _ in source_rows]
    for requested in args.extra_root:
        root = portable(requested.rstrip('/'))
        if excluded(root) or not any(under(n, [root]) for n in files):
            fail('No eligible committed source at extra root: ' + root)
        roots.append(root)
    roots.extend(['atlas', 'references', 'tools/gui3-release', 'tools/gui3-dev-kits', 'tools/gui3-atlas',
                  'development', 'plans-specs', 'skills', 'prompts'])
    active = {r['name'] for r in working}
    held = {package_slug(r['name']) for r in release.get('held', []) if r['name'] not in active}
    def held_path(n):
        parts = n.split('/')
        return len(parts) >= 2 and parts[0] in ('packages', 'development', 'compatibility') and any(
            parts[1] == slug or parts[1].startswith(slug + '-') for slug in held)
    candidates = {n for n in files if (n in ROOT_FILES or under(n, roots))
                  and not held_path(n) and not excluded(n)}
    chosen = {n for n in candidates if not n.casefold().endswith(ARCHIVES)}
    explicit_archives = {n for n in args.extra_root if n in candidates and n.casefold().endswith(ARCHIVES)}
    chosen.update(explicit_archives)
    for requested in args.extra_root:
        if not any(under(n, [requested.rstrip('/')]) for n in chosen):
            fail('No eligible source at extra root: ' + requested)
    if IMPORTER not in chosen:
        fail('Commit the release importer at ' + IMPORTER)
    def read_file(n):
        if files[n][0] not in ('100644', '100755'):
            fail('Selected Git symlink or submodule requires an explicit source decision: ' + n)
        return read(files[n][1])
    with blobs(repo) as read:
        for root, row in source_rows:
            manifest = root + '/package.json'
            if manifest not in chosen:
                fail('Missing committed package manifest: ' + manifest)
            match_identity(json.loads(read_file(manifest)), row, manifest)
            implementation = [n for n in chosen if under(n, [root])
                              and (PurePosixPath(n).suffix in CODE) and PurePosixPath(n).name != 'package.json'
                              and PurePosixPath(n).name not in ('package-lock.json','tsconfig.json','node.graph.json')]
            if not implementation:
                fail('Package contains no committed implementation: ' + root)
        missing_inputs = {}
        locks = {}
        for n in sorted(chosen):
            if PurePosixPath(n).name in ('package.json', 'package-lock.json', 'npm-shrinkwrap.json'):
                for dep, integrity in local_archives(read_file(n), n):
                    if dep not in files:
                        missing_inputs.setdefault(dep, set()).add(n)
                    elif held_path(dep) or excluded(dep):
                        fail('A selected manifest references an excluded archive: ' + dep)
                    else:
                        chosen.add(dep)
                        if isinstance(integrity, str):
                            locks.setdefault(dep, set()).add(integrity)
        # The importer receipt also identifies locked kit assets and offline download
        # targets which npm's `file:` notation cannot express.
        receipt_path = '.gui3-source-inventory.json'
        if receipt_path in files:
            receipt = json.loads(read_file(receipt_path))
            if receipt.get('format') != 'gui3-source-inventory-v1' or receipt.get('stream') != STREAM:
                fail('Unrecognized source inventory: ' + receipt_path)
            for path, expected in receipt['files'].items():
                if path in candidates and path.casefold().endswith(ARCHIVES) and path not in chosen:
                    if digest(read_file(path)) != expected:
                        fail('Previously owned archive changed: ' + path
                             + '. Review the change and select the new input with --extra-root ' + path)
                    chosen.add(path)
        # On the first publication there may be no receipt yet. Authored kit
        # checklists specify pinned inputs relative to the package root.
        for n in sorted(chosen):
            if PurePosixPath(n).name == 'input-checksums.json':
                for item in json.loads(read_file(n)):
                    if not isinstance(item, dict) or not isinstance(item.get('path'), str):
                        continue
                    if not item['path'].casefold().endswith(ARCHIVES):
                        continue
                    parent = posixpath.dirname(n)
                    rel = portable(item['path'])
                    locations = [posixpath.join(parent, rel), posixpath.join(posixpath.dirname(parent), rel)]
                    found = [path for path in locations if path in candidates and digest(read_file(path)) == item.get('sha256')]
                    if not found:
                        fail('Pinned kit input missing or changed: ' + rel + ' in ' + n)
                    chosen.update(found)
        for n in candidates - chosen:
            if n.startswith('atlas/') and '/dist/' in n and n.casefold().endswith(ARCHIVES):
                vendor = n.replace('/dist/', '/vendor/')
                if vendor in chosen and files[vendor][1] == files[n][1]:
                    chosen.add(n)  # the offline application serves this exact dependency as a download
        names = {}
        for n in sorted(chosen):
            portable(n)
            parts = n.split('/')
            for i in range(1, len(parts) + 1):
                prefix = '/'.join(parts[:i])
                key = unicodedata.normalize('NFC', prefix).casefold()
                if names.setdefault(key, prefix) != prefix:
                    fail('Case or Unicode collision: ' + n)
        release_id = str(release['releaseSnapshot']) + '-' + str(release['revision'])
        metadata = {'format': 'gui3-release-source-v1', 'stream': STREAM, 'release': release_id,
                    'gitCommit': commit, 'binaryRelease': args.release_zip.name,
                    'binaryReleaseSha256': file_digest(args.release_zip), 'files': {},
                    'workingPackages': [{k:r[k] for k in ('name','version','status','sha256','npmArchive') if k in r}
                                        for r in working],
                    'held': release.get('held', []), 'approvedPins': release.get('approvedPins', []),
                    'compatibilityArchives': compatibility,
                    'uncommittedLocalArchiveReferences': {k:sorted(v) for k,v in sorted(missing_inputs.items())}}
        for dep in locks:
            data = read_file(dep)
            for integrity in locks[dep]:
                allowed = {f'{name}-' + base64.b64encode(fn(data).digest()).decode()
                           for name, fn in (('sha256',sha256),('sha512',sha512))}
                if not allowed.intersection(integrity.split()):
                    fail('Locked dependency integrity mismatch: ' + dep)
        # 'x' prevents replacing an existing release, including a concurrent publication.
        z = ZipFile(output, 'x', compression=ZIP_DEFLATED)
        try:
            with z:
                for n in sorted(chosen):
                    data = read_file(n)
                    put(z, 'source/' + n, data, files[n][0])
                    metadata['files'][n] = digest(data)
                put(z, 'sync-source.py', read_file(IMPORTER))
                if 'tools/gui3-release/stage-source.py' in chosen:
                    put(z, 'stage-source.py', read_file('tools/gui3-release/stage-source.py'))
                put(z, 'release-source.json', encoded(metadata))
                guide = (f'# GUI3 release source {release_id}\n\nGit commit `{commit}`. Extract this ZIP outside your checkout. '
                         'From the extracted folder, preview the changes, then apply them and inspect Git status.\n\n'
                         '```powershell\npy -3 sync-source.py --repo "C:\\path\\to\\gui3-uiux-conventions"\n'
                         'py -3 sync-source.py --repo "C:\\path\\to\\gui3-uiux-conventions" --apply\n```\n\n'
                         'After review, save the release-only path list outside your checkout and stage those paths.\n\n'
                         "```powershell\n$repo = 'C:\\path\\to\\gui3-uiux-conventions'\n"
                         "$list = Join-Path $env:TEMP ('gui3-' + [guid]::NewGuid() + '.paths')\n"
                         'py -3 sync-source.py --repo $repo --write-pathspec $list\n'
                         'if ($LASTEXITCODE -eq 0) { git -C $repo --literal-pathspecs add -f --pathspec-from-file=$list --pathspec-file-nul }\n'
                         'git -C $repo diff --cached --stat\n```\n\n'
                         'On macOS or Linux use `python3`. See `sync-source.py --help` for first-import options. '
                         'The source manifest records package status, the binary release checksum, and any local tarballs '
                         'that package manifests reference but which are supplied separately from the commit.\n')
                put(z, 'README.md', guide.encode())
        except BaseException:
            output.unlink(missing_ok=True)
            raise
    print(f'{len(chosen)} files, {len(working)} working packages, {release_id}, {commit}')
    if missing_inputs:
        print(f'{len(missing_inputs)} local archive references outside the commit recorded in release-source.json.')
    print('SHA-256:', file_digest(output))


def file_digest(path):
    h = sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo', required=True, type=Path)
    parser.add_argument('--ref', required=True, help='Local release tag, branch or commit')
    parser.add_argument('--release-zip', required=True, type=Path, help='Binary ZIP with release-manifest.json')
    parser.add_argument('--output', required=True, type=Path, help='New source ZIP path')
    parser.add_argument('--extra-root', action='append', default=[], help='Additional committed path or tree (repeatable)')
    try:
        export(parser.parse_args())
    except (OSError, ValueError, KeyError, tarfile.TarError, BadZipFile) as exc:
        sys.exit('Export failed: ' + str(exc))
