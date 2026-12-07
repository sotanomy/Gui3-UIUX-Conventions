"""Build and query line-addressable snapshots of committed Git blobs."""
import fnmatch
import json
import os
import re
import subprocess
from pathlib import PurePosixPath
from urllib.parse import quote

from ..runtime.providers import Models
from .storage import SQLite, Zilliz, digest

REPO = re.compile(r"[A-Za-z0-9][A-Za-z0-9-]*/[A-Za-z0-9_.-]+\Z")
SHA = re.compile(r"[0-9a-f]{40}\Z")
POLICY = ".github/source-index.json"
DROP_DIRS = {".git", "node_modules", "vendor", "dist", "build", ".venv", ".ssh", ".aws", ".gnupg", "__pycache__"}
SENSITIVE = re.compile(r"(^\.env($|\.)|^id_(rsa|dsa|ed25519|ecdsa)|\.(pem|p12|pfx|key|keystore)$|^(secrets?|credentials?)([._-]|$))", re.I)
SECRET_TEXT = re.compile(r"-----BEGIN (?:[A-Z0-9 ]* )?PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|AIza)[A-Za-z0-9_]{30,}")
EXTENSIONS = {".py",".md",".js",".jsx",".ts",".tsx",".rs",".go",".c",".h",".cpp",".hpp",".java",".kt",".swift",".rb",".cs",".sh",".toml",".yaml",".yml",".json",".sql",".css"}
MAX_BYTES = 256 * 1024


def git(*args):
    return subprocess.check_output(["git", *args], stderr=subprocess.DEVNULL)


def revision(value):
    if value != "HEAD" and not SHA.fullmatch(value):
        raise ValueError("Use HEAD or a full, lowercase, 40-character commit SHA.")
    return git("rev-parse", "--verify", value + "^{commit}").decode().strip()


def policy_at(paths):
    if POLICY not in paths:
        return {"include": ["*"], "exclude": []}
    data = json.loads(git("cat-file", "blob", paths[POLICY][1]))
    if not isinstance(data, dict) or set(data) - {"include", "exclude"}:
        raise ValueError("Invalid source index policy.")
    for k in ("include", "exclude"):
        if not isinstance(data.get(k), list) or not all(isinstance(v, str) for v in data[k]):
            raise ValueError(f"{POLICY} needs an array of {k} patterns.")
    return data


def chunks(sha):
    raw = git("ls-tree", "-r", "-l", "-z", sha)
    files = {}
    saw_policy = False
    for entry in raw.split(b"\0"):
        if not entry:
            continue
        meta, name = entry.split(b"\t", 1)
        mode, kind, oid, size = meta.split()
        if name == POLICY.encode():
            saw_policy = True
        if mode not in (b"100644", b"100755") or kind != b"blob" or int(size) > MAX_BYTES:
            continue
        try:
            path = name.decode("utf-8")
        except UnicodeDecodeError:
            continue
        files[path] = (int(size), oid.decode())
    if saw_policy and POLICY not in files:
        raise ValueError("The index policy must be a regular UTF-8 file within the size limit.")
    policy = policy_at(files)
    for name, (_, oid) in files.items():
        path = PurePosixPath(name)
        if (path.suffix.lower() not in EXTENSIONS or any(p in DROP_DIRS or SENSITIVE.search(p) for p in path.parts)
                or any(ord(c) < 32 for c in name)
                or not any(fnmatch.fnmatchcase(name, g) for g in policy["include"])
                or any(fnmatch.fnmatchcase(name, g) for g in policy["exclude"])):
            continue
        blob = git("cat-file", "blob", oid)
        if b"\0" in blob:
            continue
        try:
            text = blob.decode("utf-8")
        except UnicodeDecodeError:
            continue
        if SECRET_TEXT.search(text):
            continue
        # GitHub's line anchors count LF delimiters. Preserve the original line numbers.
        lines = text.split("\n")
        if lines and lines[-1] == "":
            lines.pop()
        start = 1
        section, size = [], 0
        for number, line in enumerate(lines, 1):
            length = len(line.encode()) + 1
            if section and (len(section) == 40 or size + length > 6000):
                yield make_chunk(sha, name, start, section)
                section, size = [], 0
            if length > 6000:
                continue
            if not section:
                start = number
            section.append(line)
            size += length
        if section and any(line.strip() for line in section):
            yield make_chunk(sha, name, start, section)


def make_chunk(sha, path, start, section):
    return {"id": digest(sha, path, start), "path": path, "start": start, "end": start + len(section) - 1,
            "text": "\n".join(section)}


def run_source(args):
    if not REPO.fullmatch(args.repo):
        raise ValueError("Specify a GitHub repository as OWNER/REPO.")
    remote = subprocess.run(["git", "config", "--get", "remote.origin.url"], capture_output=True, text=True).stdout.strip()
    match = re.fullmatch(r"(?:https?://(?:[^/@]+@)?github\.com/|(?:ssh://git@github\.com/|git@github\.com:))(.+?)(?:\.git)?/?", remote, re.I)
    if match and match[1].casefold() != args.repo.casefold():
        raise ValueError("The checkout origin differs from --repo. Run from the intended repository.")
    sha = revision(args.ref)
    models = Models(args.profile)
    space = digest("source-format-1", args.repo.lower(), models.identity())
    if models.store == "zilliz":
        store = Zilliz(space, sha, models.dimension, create=args.command == "index")
    else:
        file = args.db or os.path.join(os.fsdecode(git("rev-parse", "--absolute-git-dir")).strip(), "multiagent-source.sqlite3")
        store = SQLite(file, space, sha, create=args.command == "index")
    try:
        total = store.ready()
        if args.command == "index":
            if total is None:
                batch, total = [], 0
                for chunk in chunks(sha):
                    batch.append(chunk)
                    if len(batch) == 16:
                        write_batch(store, models, batch)
                        total += len(batch)
                        batch = []
                if batch:
                    write_batch(store, models, batch)
                    total += len(batch)
                store.finish(total)
            return json.dumps({"repository": args.repo, "commit": sha, "chunks": total, "store": models.store,
                               "embedding": models.model})
        if total is None:
            raise ValueError(f"No complete index for {args.repo} at {sha}. Run index with the same model and storage settings.")
        if not 1 <= args.limit <= 12 or not 1 <= len(args.question.strip()) <= 4000:
            raise ValueError("Provide a question of 1–4000 characters and a limit of 1–12.")
        hits = store.search(models.embed([args.question], query=True)[0], args.limit) if total else []
        if not hits:
            return f"No matching passages in {args.repo} at {sha}."
        sources = []
        for i, hit in enumerate(hits, 1):
            path, first, last = hit["path"], hit["start"], hit["end"]
            label = f"{path} L{first}–{last}".replace("[", r"\[").replace("]", r"\]")
            url = f"https://github.com/{args.repo}/blob/{sha}/{quote(path, safe='/')}#L{first}-L{last}"
            sources.append(f"{i}. [{label}]({url})")
        answer = models.answer(args.question, hits) if args.command == "ask" else "Retrieved sources"
        return answer + "\n\n" + "\n".join(sources)
    finally:
        store.close()


def write_batch(store, models, batch):
    vectors = models.embed([row["path"] + "\n" + row["text"] for row in batch])
    store.write(batch, vectors)
