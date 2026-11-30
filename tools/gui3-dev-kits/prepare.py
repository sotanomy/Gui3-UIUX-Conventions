"""Prepare a locked development kit from the release archive and current Git sources."""
import argparse
import hashlib
import io
import json
import shutil
import tempfile
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
IGNORE_DIRS = {'.git', 'node_modules', '__pycache__', '.venv', 'dist', 'artifacts', 'vendor'}


def safe_path(root, relative):
    path = (root / relative).resolve()
    if not path.is_relative_to(root):
        raise ValueError(f'Path escapes its root: {relative}')
    return path


def obtain_kit(plan, args):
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


def mount_for_file(rel, mounts):
    for mount in mounts:
        prefix = mount['repo'] + '/'
        if rel.startswith(prefix):
            return mount['kit'] + rel[len(prefix):]
    raise ValueError(f'Missing source mapping for {rel}')


def prepare(plan, data, out):
    if out.exists():
        raise ValueError('Choose a new output directory')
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
        mounts = sorted(plan['mapping'], key=lambda x: len(x['repo']), reverse=True)
        # A deletion in Git should be reflected in the prepared kit.
        for relative in plan['tracked']:
            if not safe_path(REPO, relative).is_file():
                safe_path(tree, mount_for_file(relative, mounts)).unlink(missing_ok=True)
        for mount in mounts:
            directory = safe_path(REPO, mount['repo'])
            if not directory.is_dir():
                continue
            for file in directory.rglob('*'):
                rel = file.relative_to(directory)
                if file.is_symlink() or any(part in IGNORE_DIRS for part in rel.parts):
                    continue
                if file.is_file():
                    target = safe_path(tree, mount['kit'] + rel.as_posix())
                    target.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copyfile(file, target)
        tree.rename(out)


def main():
    kits = json.loads((HERE / 'kits.json').read_text(encoding='utf-8'))
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('kit', choices=kits)
    source = cli.add_mutually_exclusive_group(required=True)
    source.add_argument('--r3', type=Path, help='Full r3 distribution ZIP')
    source.add_argument('--archive', type=Path, help="Original developer's ZIP")
    cli.add_argument('--out', required=True, type=Path, help='New output directory')
    args = cli.parse_args()
    try:
        plan = kits[args.kit]
        prepare(plan, obtain_kit(plan, args), args.out.resolve())
    except (OSError, ValueError, KeyError, zipfile.BadZipFile) as err:
        cli.exit(1, str(err) + '\n')
    print(f"Prepared {args.kit} in {args.out.resolve()}")


if __name__ == '__main__':
    main()
