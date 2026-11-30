"""Reconstruct a locked development kit in a fresh directory using current checkout files."""
import argparse
import hashlib
import io
import json
import os
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path, PurePosixPath, PureWindowsPath

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
SKIP = {'.git', '.venv', '__pycache__', 'node_modules', 'dist', 'artifacts', 'vendor'}


def safe_path(root, relative):
    posix = PurePosixPath(relative)
    if (not relative or '\\' in relative or posix.is_absolute() or '..' in posix.parts
            or PureWindowsPath(relative).drive):
        raise ValueError(f'Use a repository-relative path: {relative}')
    path = root.joinpath(*posix.parts)
    if not path.resolve().is_relative_to(root) or path == root:
        raise ValueError(f'Path outside its root: {relative}')
    return path


def read_kit(plan, args):
    if args.archive:
        data = args.archive.read_bytes()
    elif plan['r3Member']:
        with zipfile.ZipFile(args.r3) as release:
            data = release.read(plan['r3Member'])
    else:
        raise ValueError(f"Supply --archive with {plan['archive']} from {plan['source']}")
    if hashlib.sha256(data).hexdigest() != plan['sha256']:
        raise ValueError(f"SHA-256 mismatch for {plan['archive']}")
    return data


def checkout_files(directories):
    """Respect Git ignores. Also support a source ZIP extracted without .git."""
    if (REPO / '.git').exists():
        args = ['git', '-C', str(REPO), 'ls-files', '-z', '--cached', '--others', '--exclude-standard',
                '--', *directories]
        result = subprocess.run(args, check=True, capture_output=True)
        return {os.fsdecode(raw) for raw in result.stdout.split(b'\0') if raw}
    paths = set()
    for name in directories:
        for root, dirs, names in os.walk(safe_path(REPO, name)):
            dirs[:] = [d for d in dirs if d not in SKIP and not (Path(root) / d).is_symlink()]
            paths.update((Path(root) / n).relative_to(REPO).as_posix() for n in names)
    return paths


def overlay(plan, tree):
    mounts = {m['repo']: m for m in plan['mapping']}
    tracked = set(plan['tracked'])
    current = checkout_files(list(mounts))
    writes = []
    for relative in sorted(tracked | current):
        prefix = next((p for p in mounts if relative.startswith(p + '/')), None)
        if prefix is None:
            raise ValueError(f'No source mount for {relative}')
        rel = relative[len(prefix) + 1:]
        parts = PurePosixPath(rel).parts
        mount = mounts[prefix]
        if parts[0] in mount.get('separateProjects', []) or any(p in SKIP for p in parts):
            continue
        target_name = mount['kit'] + rel
        for other in mounts.values():
            if (other['kit'].startswith(mount['kit']) and other['kit'] != mount['kit']
                    and target_name.startswith(other['kit'])):
                raise ValueError(f"Edit the package's canonical source in {other['repo']}: {relative}")
        source = safe_path(REPO, relative)
        if source.resolve() != source:
            raise ValueError(f'Symlink in source path: {relative}')
        target = safe_path(tree, target_name)
        if source.is_file():
            writes.append((source, target))
        elif relative in tracked:
            target.unlink(missing_ok=True)
    for source, target in writes:
        if target.is_dir():
            # Replacing a former source directory is valid after all its files are deleted.
            target.rmdir()
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)


def prepare(plan, data, out):
    if os.path.lexists(out):
        raise ValueError('Choose a new output directory')
    # Building inside an input mount can feed outputs into a future run.
    protected = [safe_path(REPO, m['repo']) for m in plan['mapping']] + [REPO / '.git']
    if any(out.is_relative_to(directory) for directory in protected):
        raise ValueError('Choose an output directory outside the input source folders')
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='gui3-kit-', dir=out.parent) as scratch:
        tree = Path(scratch).resolve() / 'kit'
        tree.mkdir()
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            for item in archive.infolist():
                if item.is_dir():
                    continue
                target = safe_path(tree, item.filename)
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(archive.read(item))
                if (item.external_attr >> 16) & 0o111:
                    target.chmod(target.stat().st_mode | 0o111)
        overlay(plan, tree)
        # Exclusive creation also refuses a second process using the same output.
        out.mkdir()
        for item in tree.iterdir():
            item.rename(out / item.name)


def main():
    kits = json.loads((HERE / 'kits.json').read_text(encoding='utf-8'))
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('kit', choices=kits)
    source = cli.add_mutually_exclusive_group(required=True)
    source.add_argument('--r3', type=Path, help='Full r3 distribution ZIP')
    source.add_argument('--archive', type=Path, help='Original developer kit ZIP')
    cli.add_argument('--out', required=True, type=Path, help='New output directory')
    args = cli.parse_args()
    try:
        out = args.out.parent.resolve() / args.out.name
        if not args.out.name or args.out.name in {'.', '..'}:
            raise ValueError('Choose a new output directory')
        plan = kits[args.kit]
        prepare(plan, read_kit(plan, args), out)
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError, zipfile.BadZipFile) as err:
        cli.exit(1, str(err) + '\n')
    print(f'Prepared {args.kit} in {out}')


if __name__ == '__main__':
    main()
