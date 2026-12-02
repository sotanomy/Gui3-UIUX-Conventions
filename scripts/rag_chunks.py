"""Build deterministic, byte-limited chunks of a committed UTF-8 source file."""

import hashlib

MAX_TEXT = 8192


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


def chunks(path, source):
    directory = top_dir(path)
    lines = [line.encode("utf-8") for line in source.splitlines(keepends=True)]

    def header(first, last):
        return f"// File: {path}:{first + 1}-{last}\n"

    def row(first, last, body):
        tagged = header(first, last) + body.decode("utf-8")
        return dict(id=chunk_id(path, tagged), top_dir=directory, file_path=path, start_line=first + 1,
                    end_line=last, text=tagged)

    first = 0
    while first < len(lines):
        last, size = first, 0
        while last < min(first + 80, len(lines)):
            size += len(lines[last])
            if len(header(first, last + 1).encode()) + size > MAX_TEXT:
                break
            last += 1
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
            if last == len(lines):
                break
            first = last - 10 if last - first > 10 else last
