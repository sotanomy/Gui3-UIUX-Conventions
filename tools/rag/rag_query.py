"""Scope hybrid search using the existing Zilliz fields and repository paths."""

from collections import Counter
from fnmatch import fnmatchcase
import json
import re

if __package__:
    from .rag_chunks import OUTPUT_PATH, ChunkError, output_status, top_dir
else:
    from rag_chunks import OUTPUT_PATH, ChunkError, output_status, top_dir


ARCHIVE = ("archive/source-kits/*", "archive/dev/previous-dev-releases/*", "archive/dev/release-mirrors/*",
           "archive/dev/previous-versions/*", "archive/dev/*/previous-versions/*", "source-kits/*", "dev/previous-dev-releases/*", "dev/release-mirrors/*", "dev/previous-versions/*", "dev/*/previous-versions/*")
TIERS = {
    "packages": ("packages/*",),
    "latest-standard": ("archive/latest-standard/*", "latest-standard/*"),
    "specs": ("docs/specs/*", "archive/latest-standard/gui3-plans-specs/*", "plans-specs/*", "latest-standard/gui3-plans-specs/*"),
    "control": ("archive/control/*", "control/*"),
    "iterations": ("archive/control/iterations/*", "control/iterations/*"),
    "dev": ("archive/dev/*", "dev/*"),
    "source-kits": ("archive/source-kits/*", "source-kits/*"),
    "archive": ARCHIVE,
}
KINDS = {
    "code": tuple("*." + ext for ext in (
        "py", "ts", "tsx", "js", "jsx", "mjs", "cjs", "sh", "bash", "ps1", "css", "scss",
        "html", "c", "cpp", "h", "cs", "rs", "go", "java", "sql",
    )),
    "spec": (*TIERS["specs"], "*/SPEC.md", "*/specs/*"),
    "test": ("tests/*", "test/*", "*/tests/*", "*/test/*", "*/__tests__/*", "test_*.py",
             "*/test_*.py", "*.test.*", "*.spec.*"),
    "plan": ("archive/control/iterations/*/plan.md", "archive/control/iterations/gui3-execution-plan-iteration-*.md", "control/iterations/*/plan.md", "control/iterations/gui3-execution-plan-iteration-*.md"),
    "prompt": ("tools/workflows/prompts/*", "archive/control/iterations/*/prompts/*", "archive/control/iterations/*/*-prompt*.md", "archive/control/iterations/*/*-Prompt*.md", "prompts/*", "control/iterations/*/prompts/*", "control/iterations/*/*-prompt*.md", "control/iterations/*/*-Prompt*.md"),
    "output": ("archive/control/iterations/*/outputs/*", "archive/control/iterations/*/*handoff*.md", "archive/control/iterations/*/*Handoff*.md", "control/iterations/*/outputs/*", "control/iterations/*/*handoff*.md", "control/iterations/*/*Handoff*.md"),
    "doc": ("*.md", "*.mdx", "*.rst", "*.txt"),
    "skill": ("tools/workflows/skills/*/SKILL.md", ".claude/skills/*/SKILL.md", "archive/control/skills/*", "skills/*/SKILL.md"),
    "config": ("*.json", "*.jsonc", "*.yml", "*.yaml", "*.toml", "*.ini"),
    "data": ("*.json", "*.jsonl", "*.csv", "*.tsv"),
}
STATUSES = ("pending", "complete", "blocked", "all")
ITERATIONS = "control/iterations/"
FLAT_PLANS = ITERATIONS + "gui3-execution-plan-iteration-"
ITERATION_NUMBER = re.compile(r"(?:archive/)?control/iterations/(?:([0-9]{4})/|gui3-execution-plan-iteration-([0-9]{4})-)")


def normalize_directory(directory):
    if directory is None:
        return None
    if not isinstance(directory, str) or "\0" in directory or len(directory.encode()) > 512:
        raise ValueError("Supply a repository-relative directory of at most 512 UTF-8 bytes.")
    if directory in (".", "./"):
        return "."
    directory = directory.removeprefix("./").rstrip("/")
    if not directory or any(part in ("", ".", "..") for part in directory.split("/")):
        raise ValueError("Supply a repository-relative directory or '.' for root files.")
    return directory


def normalize_iteration(value):
    if value is None:
        return None
    if not isinstance(value, (str, int)) or not re.fullmatch(r"[0-9]{1,4}", str(value)) or int(value) == 0:
        raise ValueError("Supply an iteration between 0001 and 9999.")
    return f"{int(value):04d}"


def choices(values, options, label):
    if isinstance(values, str):
        values = (values,)
    if not isinstance(values, (list, tuple)) or any(not isinstance(v, str) for v in values):
        raise ValueError(f"Supply a list of {label} names.")
    names = tuple(dict.fromkeys(v.strip() for value in values for v in value.split(",")))
    if any(v not in options for v in names):
        raise ValueError(f"Choose {label} from {', '.join(options)}.")
    return names


def normalize_filters(status=None, kinds=(), tiers=(), iteration=None, min_iteration=None, include_archive=False):
    if status is not None and status not in STATUSES:
        raise ValueError("Choose status from pending, complete, blocked or all.")
    if not isinstance(include_archive, bool):
        raise ValueError("include_archive must be boolean.")
    return dict(status=status, kinds=choices(kinds, KINDS, "kinds"), tiers=choices(tiers, TIERS, "tiers"),
                iteration=normalize_iteration(iteration), min_iteration=normalize_iteration(min_iteration),
                include_archive=include_archive)


def matches_patterns(path, patterns):
    return any(fnmatchcase(path, pattern) for pattern in patterns)


def archive_visible(directory, tiers, include_archive):
    return (include_archive or bool(set(tiers) & {"archive", "source-kits"})
            or directory is not None and matches_patterns(directory + "/", ARCHIVE))


def matches_hit(path, text, directory=None, *, status=None, kinds=(), tiers=(), iteration=None,
                min_iteration=None, include_archive=False):
    """Exact local predicate, shared by indexed and changed-worktree passages."""
    directory = normalize_directory(directory)
    if directory == "." and "/" in path:
        return False
    if directory not in (None, ".") and not path.startswith(directory + "/"):
        return False
    hidden_archive = not archive_visible(directory, tiers, include_archive) and matches_patterns(path, ARCHIVE)
    if path == "__meta__" or hidden_archive:
        return False
    if tiers and not any(matches_patterns(path, TIERS[t]) for t in tiers):
        return False
    if kinds and not any(matches_patterns(path, KINDS[k]) for k in kinds):
        return False
    if iteration is not None or min_iteration is not None:
        number = ITERATION_NUMBER.match(path)
        if number is None:
            return False
        value = number.group(1) or number.group(2)
        if iteration is not None and value != normalize_iteration(iteration):
            return False
        if min_iteration is not None and value < normalize_iteration(min_iteration):
            return False
    if status == "all":
        return True
    observed = passage_status(path, text)
    return observed != "pending" if status is None else observed == status


def passage_status(path, text):
    if not OUTPUT_PATH.fullmatch(path):
        return None
    if text.startswith(f"// File: {path}:"):
        header, _, text = text.partition("\n")
        tagged = re.search(r" \| Status: (pending|complete|blocked)$", header)
        if tagged:
            return tagged.group(1)
    return output_status(path, text)


def path_range(low, high):
    low = json.dumps(low, ensure_ascii=False)
    high = json.dumps(high, ensure_ascii=False)
    return f"(file_path >= {low} and file_path < {high})"


def prefix_range(prefix):
    # The successor of the last literal character is the exclusive upper bound.
    # A repo path can contain SQL wildcard characters, quotes and backslashes.
    upper = prefix[:-1] + chr(ord(prefix[-1]) + 1)
    return path_range(prefix, upper)


def candidate_pattern(pattern):
    """A server-side superset using only literal prefix, suffix and infix tests."""
    literals = pattern.split("*")
    tests = []
    for index, value in enumerate(literals):
        if not value:
            continue
        if index == 0:
            tests.append(prefix_range(value))
        else:
            escaped = value.replace("\\", "\\\\").replace("_", "\\_").replace("%", "\\%")
            like = "%" + escaped + ("" if index == len(literals) - 1 else "%")
            tests.append("file_path like " + json.dumps(like))
    return "(" + " and ".join(tests) + ")" if len(tests) > 1 else tests[0]


def either(terms):
    return "(" + " or ".join(dict.fromkeys(terms)) + ")"


def search_expression(directory, *, status, kinds, tiers, iteration, min_iteration, include_archive):
    clauses = ['file_path != "__meta__"']
    if directory == ".":
        clauses.append('top_dir == "."')
    elif directory:
        if "/" in directory:
            try:
                partition = top_dir("/".join(directory.split("/")[:2]) + "/x")
            except ChunkError:
                pass  # No representable partition for this literal prefix.
            else:
                clauses.append("top_dir == " + json.dumps(partition, ensure_ascii=False))
        clauses.append(prefix_range(directory + "/"))
    if not archive_visible(directory, tiers, include_archive):
        # The Dev root and previous-versions segment together select old copies.
        clauses.append("not " + either(candidate_pattern(pattern) for pattern in ARCHIVE))
    for values, groups in ((tiers, TIERS), (kinds, KINDS)):
        if values:
            clauses.append(either(candidate_pattern(pattern) for v in values for pattern in groups[v]))
    if iteration is not None:
        clauses.append(either((prefix_range(ITERATIONS + iteration + "/"),
                               prefix_range(FLAT_PLANS + iteration + "-"))))
    if min_iteration is not None:
        # Digits sort before ':'. Both the legacy flat plan and the numbered
        # directory must satisfy the floor. The exact predicate checks the ID.
        clauses.append(either(path_range(prefix + min_iteration, prefix + ":") for prefix in (ITERATIONS, FLAT_PLANS)))
    if status in ("pending", "complete", "blocked"):
        clauses.extend((prefix_range(ITERATIONS), 'file_path like "%/outputs/%"'))
    return " and ".join(clauses)


def mirror_priority(path):
    for priority, prefix in enumerate(("packages/", "atlases/", "catalogs/", "docs/specs/", "archive/latest-standard/", "latest-standard/", "archive/control/iterations/", ITERATIONS, "archive/dev/", "dev/", "archive/source-kits/", "source-kits/")):
        if path.startswith(prefix):
            return priority
    return 5


def distinct_passages(hits, limit):
    """Retain the first rank per passage and occurrence, choosing the best mirror."""
    counts = Counter()
    positions = {}
    result = []
    for hit in hits:
        path, text = hit["file_path"], hit["text"]
        body = text.partition("\n")[2] if text.startswith(f"// File: {path}:") else text
        counts[path, body] += 1
        key = (body, counts[path, body])
        if key not in positions:
            positions[key] = len(result)
            result.append(hit)
        else:
            index = positions[key]
            if mirror_priority(path) < mirror_priority(result[index]["file_path"]):
                result[index] = hit
    return result[:limit]
