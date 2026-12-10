"""Build deterministic, byte-limited chunks of a committed UTF-8 source file."""

import hashlib
from itertools import accumulate
import re
import tokenize

MAX_TEXT = 8192
CHUNK_FORMAT_VERSION = 3
MAX_LINES = 80
MIN_SYMBOL_LINES = 20
SYMBOL_LABEL_BYTES = 96


class ChunkError(ValueError):
    """A source path cannot be represented in the collection schema."""


def chunk_id(path, tagged):
    return hashlib.sha256(f"{path}\0{tagged}".encode("utf-8")).hexdigest()[:32]


def top_dir(path):
    parts = path.split("/")[:-1]
    prefix = "/".join(parts[:2]) or "."
    if len(prefix.encode()) > 128 and parts:
        prefix = parts[0]
    if len(prefix.encode()) > 128 or len(path.encode()) > 512:
        raise ChunkError("A tracked path exceeds the collection's UTF-8 byte limit.")
    return prefix


def _windows(path, directory, lines, first, stop, context, *, heading_path=None, breaks=()):
    def header(first, last):
        return f"// File: {heading_path or path}:{first + 1}-{last}{context}\n"

    def row(first, last, body):
        tagged = header(first, last) + body.decode("utf-8")
        return dict(id=chunk_id(path, tagged), top_dir=directory, file_path=path, start_line=first + 1,
                    end_line=last, text=tagged)

    while first < stop:
        last, size = first, 0
        while last < min(first + MAX_LINES, stop):
            size += len(lines[last])
            if len(header(first, last + 1).encode()) + size > MAX_TEXT:
                break
            last += 1
        if breaks and last < stop:
            # End near the window limit at an actual paragraph break when possible.
            for cut in range(last, max(first + 10, last - 12), -1):
                if cut in breaks:
                    last = cut
                    break
        if last == first:
            # Split an oversized line at UTF-8 character boundaries. Each part
            # still points to the exact original line in the checkout.
            data = lines[first]
            capacity = MAX_TEXT - len(header(first, first + 1).encode())
            offset = 0
            while offset < len(data):
                piece = data[offset:offset + capacity].decode("utf-8", "ignore").encode()
                yield row(first, first + 1, piece)
                offset += len(piece)
            first += 1
        else:
            yield row(first, last, b"".join(lines[first:last]))
            if last == stop:
                break
            first = last - 10 if last - first > 10 else last
            if breaks:
                first = next((i for i in range(first, last + 1) if i in breaks), first)


def legacy_chunks(path, source):
    """Reproduce the v1 IDs stored in existing indexes and private Checks."""
    lines = [line.encode() for line in source.splitlines(keepends=True)]
    yield from _windows(path, top_dir(path), lines, 0, len(lines), "")


_FENCE = re.compile(r"^ {0,3}(\x60{3,}|~{3,})(.*)$")
_HEADING = re.compile(r"^ {0,3}(#{1,6})(?:[ \t]+(.*)|$)")
OUTPUT_PATH = re.compile(
    r"(?:archive/)?control/iterations/[0-9]{4}/(?:(?!(?:prompts|outputs)/)(?P<followup>[^/]+)/)?outputs/0[1-4]\.md"
)
_STATUS = re.compile(r"^ {0,3}(?:\*\*Status:\*\*|\*\*Status\*\*:|Status:)\s*([a-z]+)\b", re.I)
_STATES = {"pending": "pending", "complete": "complete", "completed": "complete",
           "verified": "complete", "blocked": "blocked"}


def _outside_fences(lines):
    fence = ""
    for i, line in enumerate(lines):
        marker = _FENCE.match(line.rstrip("\r\n"))
        if marker:
            run, tail = marker.groups()
            if fence:
                if run.startswith(fence) and not tail.strip():
                    fence = ""
            elif run[0] == "~" or run[0] not in tail:
                fence = run
            continue
        if not fence:
            yield i, line


def output_status(path, source):
    """Return the explicitly filed status for a numbered executor output."""
    if OUTPUT_PATH.fullmatch(path):
        for _, line in _outside_fences(source.splitlines()):
            match = _STATUS.match(line)
            if match:
                return _STATES.get(match[1].lower())
    return None


def _label(value, limit=SYMBOL_LABEL_BYTES):
    # Keep metadata on one line and reserve the field separator for our headers.
    value = " ".join(value.replace("|", " ").split())
    encoded = value.encode()
    if len(encoded) > limit:
        return encoded[:limit - 3].decode("utf-8", "ignore") + "…"
    return value


def _markdown_sections(lines):
    headings = []
    first, previous, context = 0, -1, ""
    for i, line in _outside_fences(lines):
        match = _HEADING.match(line.rstrip("\r\n"))
        if not match:
            continue
        level = len(match[1])
        title = re.sub(r"[ \t]+#+[ \t]*$", "", match[2] or "").strip()
        if not title:
            continue
        # Keep a title or a run of subheadings with the text it introduces.
        if any(line.strip() for line in lines[previous + 1:i]):
            yield first, i, context
            first = i
        headings = [(depth, name) for depth, name in headings if depth < level]
        headings.append((level, _label(title, 64)))
        context = " | Section: " + " > ".join(name for _, name in headings)
        previous = i
    yield first, len(lines), context


_PY_DECL = re.compile(r"(?:async[ \t]+def|def|class)[ \t]+([^\W\d]\w*)")


def _python_symbols(lines):
    # Token positions exclude strings, nested suites and continued expressions.
    iterator = iter(lines)
    decorator = None
    start = True
    try:
        for token in tokenize.generate_tokens(lambda: next(iterator, "")):
            if token.type == tokenize.NEWLINE:
                start = True
            elif token.type not in (tokenize.NL, tokenize.COMMENT, tokenize.INDENT, tokenize.DEDENT,
                                    tokenize.ENDMARKER) and start:
                start = False
                line, column = token.start
                if column:
                    continue
                if token.string == "@":
                    if decorator is None:
                        decorator = line - 1
                    continue
                if token.string in ("async", "def", "class"):
                    match = _PY_DECL.match(lines[line - 1])
                    if match:
                        yield line - 1 if decorator is None else decorator, match[1]
                decorator = None
    except (SyntaxError, tokenize.TokenError):
        # An incomplete source file can still be indexed at the ordinary limits.
        return


# Recognize left-margin JS/TS declarations at delimiter depth zero. Quoted
# strings, templates, comments and single-line regexes do not change depth.
_JS_TOKENS = re.compile(r"""
    //[^\n]* | /\*[\s\S]*?(?:\*/|\Z)
  | "(?:\\[\s\S]|[^"\\\n])*"? | '(?:\\[\s\S]|[^'\\\n])*'?
  | \x60(?:\\[\s\S]|[^\x60\\])*(?:\x60|\Z)
  | /(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\[\n])+/[a-z]*
  | ^(?:(?:export|default|declare|async|abstract)[ \t]+)*
    (?:(?:class|interface|type|enum|namespace|const|let|var)[ \t]+|function\b[ \t]*\*?[ \t]*)
    (?P<name>(?:[^\W\d]|\$)[\w$]*)
  | (?P<opening>[\[\{\(]) | (?P<closing>[\]\}\)])
""", re.MULTILINE | re.VERBOSE)


def _js_symbols(lines):
    source = "\n".join(line.rstrip("\r\n") for line in lines)
    depth, line, position = 0, 0, 0
    for token in _JS_TOKENS.finditer(source):
        if token.lastgroup == "opening":
            depth += 1
        elif token.lastgroup == "closing":
            depth = max(0, depth - 1)
        elif token.lastgroup == "name" and not depth:
            line += source.count("\n", position, token.start())
            position = token.start()
            yield line, token["name"]


def _code_sections(lines, symbols, heading_path):
    # A substantial declaration owns its windows. Keep adjacent short ones
    # together instead of embedding individual constants or overloads.
    first, names, previous_large = 0, [], False
    offsets = [0, *accumulate(len(line) for line in lines)]
    longest_header = f"// File: {heading_path}:{len(lines)}-{len(lines)} | Symbol: \n"
    body_limit = MAX_TEXT - len(longest_header.encode()) - SYMBOL_LABEL_BYTES
    for i, (at, name) in enumerate(symbols):
        end = symbols[i + 1][0] if i + 1 < len(symbols) else len(lines)
        large = end - at >= MIN_SYMBOL_LINES
        if not names and at >= MIN_SYMBOL_LINES:
            yield first, at, ""
            first = at
        fits = end - first <= MAX_LINES and offsets[end] - offsets[first] <= body_limit
        if names and (large or previous_large or not fits):
            yield first, at, " | Symbol: " + _label(", ".join(names))
            first, names = at, []
        names.append(name)
        previous_large = large
    context = " | Symbol: " + _label(", ".join(names)) if names else ""
    yield first, len(lines), context


def _contextual_chunks(path, source, status):
    directory = top_dir(path)
    lines = source.splitlines(keepends=True)
    encoded = [line.encode() for line in lines]
    # The file_path field retains the literal Git path.
    heading_path = re.sub(r"[\x00-\x1f\x7f-\x9f\u2028\u2029|]",
                          lambda m: f"\\u{ord(m[0]):04x}", path)
    suffix = path.rsplit(".", 1)[-1].lower()
    breaks = ()
    if suffix in ("md", "markdown"):
        sections = _markdown_sections(lines)
        breaks = {i + 1 for i, line in _outside_fences(lines) if not line.strip()}
    elif suffix == "py":
        sections = _code_sections(encoded, list(_python_symbols(lines)), heading_path)
    elif suffix in ("js", "jsx", "mjs", "cjs", "ts", "tsx", "mts", "cts"):
        sections = _code_sections(encoded, list(_js_symbols(lines)), heading_path)
    else:
        sections = [(0, len(lines), "")]
    status_tag = " | Status: " + status if status else ""
    for first, stop, context in sections:
        yield from _windows(path, directory, encoded, first, stop, context + status_tag,
                            heading_path=heading_path, breaks=breaks)


def chunks(path, source):
    """Generate current index rows using only the stored path and Git blob."""
    yield from _contextual_chunks(path, source, output_status(path, source))


def verification_chunks(path, source):
    """Resolve references made before, during or after in-place migration."""
    seen = set()
    formats = [chunks(path, source), legacy_chunks(path, source)]
    match = OUTPUT_PATH.fullmatch(path)
    if match and match["followup"]:
        # v2 gave these Markdown passages section headers without a status.
        formats.append(_contextual_chunks(path, source, None))
    for rows in formats:
        for row in rows:
            if row["id"] not in seen:
                seen.add(row["id"])
                yield row
