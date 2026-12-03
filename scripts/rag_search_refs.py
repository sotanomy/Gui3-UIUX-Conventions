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
    state = {"commits": commits, "count": len(hits), "initializing": "__meta__" not in after}
    print(STATE_MARKER + json.dumps(state))
    matches = []
    for hit in hits:
        path = hit["file_path"]
        key = chunk_id(path, hit["text"])
        print(HIT_MARKER + json.dumps([path, key]))
        matches.append({"path": path, "id": key, "start_line": hit["start_line"], "end_line": hit["end_line"]})
    return {"state": state, "matches": matches}


if __name__ == "__main__":
    try:
        event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8"))
        report = emit_references(event["inputs"])
        if "GUI3_SEARCH_REPORT" in os.environ:
            Path(os.environ["GUI3_SEARCH_REPORT"]).write_text(json.dumps(report), encoding="utf-8")
    except Exception:
        raise SystemExit("Could not prepare the private search references.") from None
