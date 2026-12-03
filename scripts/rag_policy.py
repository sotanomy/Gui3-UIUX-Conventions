"""Path selection shared by committed indexing and local source discovery."""

from fnmatch import fnmatchcase
from typing import NamedTuple

MAX_FILE = 500 * 1024
SKIP_DIRS = {
    ".git", "node_modules", "out", "dist", "build", ".build", ".next", "target",
    "vendor", ".rag-index", "__pycache__", ".venv",
}
LOCKFILES = {"package-lock.json", "yarn.lock", "pnpm-lock.yaml", "cargo.lock"}
SKIP_SUFFIXES = (
    ".min.js", ".nls.json", ".map", ".wasm", ".db", ".zip", ".tgz", ".gz",
    ".bundle", ".pdf", ".xlsx", ".docx", ".pptx", ".png", ".jpg", ".jpeg",
    ".gif", ".ico", ".woff", ".woff2", ".ttf", ".otf", ".so", ".dll", ".exe",
    ".pyc", ".pem", ".key", ".p12",
)


def _matches_path(pattern, parts):
    # Offsets are the positions after matching the preceding pattern segments.
    offsets = {0}
    for index, segment in enumerate(pattern):
        if segment == "**":
            first = min(offsets)
            if index == len(pattern) - 1:
                return first < len(parts)
            offsets = range(first, len(parts) + 1)
        else:
            offsets = {n + 1 for n in offsets if n < len(parts) and fnmatchcase(parts[n], segment)}
            if not offsets:
                return False
    return True  # A matched directory also covers its contents.


class _Rule(NamedTuple):
    pattern: tuple
    anchored: bool
    directory: bool
    include: bool

    def matches(self, parts):
        targets = parts[:-1] if self.directory else parts
        if self.anchored:
            return _matches_path(self.pattern, targets)
        return any(fnmatchcase(name, self.pattern[0]) for name in targets)


def parse_ignore(text):
    """Read ordered, case-sensitive .ragignore globs. Later matching rules win."""
    rules = []
    for line in text.removeprefix("\ufeff").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        include = line.startswith("!")
        pattern = line[1:] if include else line
        name = pattern.strip("/")
        if name:
            rules.append(_Rule(tuple(name.split("/")), pattern.startswith("/") or "/" in name,
                               pattern.endswith("/"), include))
    return tuple(rules)


def eligible_path(path, rules=()):
    """Decide eligibility for a repository-relative path before opening a file."""
    parts = tuple(path.split("/"))
    lower = [part.lower() for part in parts]
    if (path in {"__meta__", "__sync_target__"} or any(p in ("", ".", "..") for p in parts)
            or any(p in SKIP_DIRS or p.startswith("out-") for p in lower[:-1])
            or any(p == ".env" or p.startswith(".env.") for p in lower)
            or lower[-1] in LOCKFILES or lower[-1].endswith(SKIP_SUFFIXES)):
        return False
    for rule in reversed(rules):
        if rule.matches(parts):
            return rule.include
    return True
