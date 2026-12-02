"""Return Git references for a private Actions search, without logging source text."""

import json
import os
from pathlib import Path
import re

if __package__:
    from . import rag_search
    from .rag_chunks import chunk_id
else:
    import rag_search
    from rag_chunks import chunk_id

STATE_MARKER = "GUI3_RAG_STATE "
HIT_MARKER = "GUI3_RAG_HIT "
COMMIT_PATTERN = r"(?:[0-9a-f]{40}|[0-9a-f]{64})"


def index_state():
    result = rag_search.post(
        "Zilliz", os.environ["ZILLIZ_URI"].rstrip("/") + "/v2/vectordb/entities/get",
        {"collectionName": "code_chunks", "id": ["__meta__", "__sync_target__"],
         "outputFields": ["id", "text"], "consistencyLevel": "Strong"},
        "Authorization", "Bearer " + os.environ["ZILLIZ_TOKEN"],
    )
    if result.get("code") != 0 or not isinstance(result.get("data"), list):
        raise SystemExit("Zilliz could not read the index checkpoint.")
    return {row["id"]: row["text"] for row in result["data"]
            if row.get("id") in ("__meta__", "__sync_target__")
            and re.fullmatch(COMMIT_PATTERN, row.get("text", ""))}


def emit_references(inputs):
    argv = ["-k", inputs.get("limit") or "8"]
    if inputs.get("directory"):
        argv.append("--dir=" + inputs["directory"])
    _, args = rag_search.parse_args([*argv, "--", inputs["query"]])
    before = index_state()
    hits = rag_search.redact_hits(rag_search.search(args.query, args.directory, args.k))
    after = index_state()
    commits = list(dict.fromkeys([*after.values(), *before.values(), os.environ["GITHUB_SHA"]]))
    print(STATE_MARKER + json.dumps({"commits": commits, "count": len(hits),
                                     "initializing": "__meta__" not in after}))
    for hit in hits:
        path = hit["file_path"]
        print(HIT_MARKER + json.dumps([path, chunk_id(path, hit["text"])]))


if __name__ == "__main__":
    try:
        event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8"))
        emit_references(event["inputs"])
    except Exception:
        raise SystemExit("Could not prepare the private search references.") from None
