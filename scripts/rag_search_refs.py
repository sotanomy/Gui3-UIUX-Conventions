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
MAX_DISPATCH_BYTES = 60 * 1024
FILTER_KEYS = {"status", "kinds", "tiers", "iteration", "min_iteration", "include_archive"}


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


def parse_request(inputs):
    directory = inputs.get("directory") or None
    k = int(inputs.get("limit") or "8")
    raw = inputs.get("batch")
    if raw:
        if inputs.get("query") or len(raw.encode("utf-8")) > MAX_DISPATCH_BYTES:
            raise ValueError("Invalid batch request")
        item = json.loads(raw)
        if (not isinstance(item, dict) or item.keys() - {"version", "queries", "filters"}
                or type(item.get("version")) is not int or item["version"] != 2
                or not isinstance(item.get("queries"), list)):
            raise ValueError("Invalid search request version or queries")
        queries, filters = item["queries"], item.get("filters", {})
        if not isinstance(filters, dict) or filters.keys() - FILTER_KEYS:
            raise ValueError("Invalid search filter names")
    else:
        queries, filters = [inputs.get("query")], {}
    filters = rag_search.validate_request(queries, directory, k, **filters)
    return bool(raw), queries, directory, k, filters


def safe_references(hits):
    # Redacting a body would generate an ID that no Git reader could verify.
    return [hit for hit in hits if all(rag_search.redact_text(hit[name]) == hit[name]
                                       for name in ("file_path", "text"))]


def emit_references(inputs):
    modern, queries, directory, k, filters = parse_request(inputs)
    before = index_state()
    if modern:
        groups = rag_search.search_many(queries, directory, k, **filters)
    else:
        groups = [rag_search.search(queries[0], directory, k)]
    after = index_state()
    commits = list(dict.fromkeys(sha for sha in (
        after.get("__meta__"), after.get("__sync_target__"), before.get("__meta__"),
        before.get("__sync_target__"), os.environ["GITHUB_SHA"]) if sha))
    state = {"commits": commits, "initializing": "__meta__" not in after,
             "indexed_commit": after.get("__meta__"), "pending_commit": after.get("__sync_target__")}
    matches, counts = [], []
    if len(groups) != len(queries) or any(len(group) > k for group in groups):
        raise ValueError("Invalid search result group sizes")
    for number, hits in enumerate(groups):
        hits = safe_references(hits)
        if not modern:
            # Legacy clients compute the original line-window IDs. Only the
            # comparison against a committed source blob can supply those IDs.
            if __package__:
                from .rag_search_github import legacy_matches
            else:
                from rag_search_github import legacy_matches
            hits = safe_references(legacy_matches(hits, commits))
        counts.append(len(hits))
        for hit in hits:
            path = hit["file_path"]
            match = {"path": path, "id": chunk_id(path, hit["text"]),
                     "start_line": hit["start_line"], "end_line": hit["end_line"]}
            if modern:
                match["group"] = number
            matches.append(match)
    state["count"] = len(matches)
    if modern:
        state.update(version=2, counts=counts)
    print(STATE_MARKER + json.dumps(state))
    for match in matches:
        entry = [match["path"], match["id"]]
        if modern:
            entry.extend([match["group"], match["start_line"], match["end_line"]])
        print(HIT_MARKER + json.dumps(entry))
    return {"state": state, "matches": matches}


if __name__ == "__main__":
    try:
        event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8"))
        report = emit_references(event["inputs"])
        if "GUI3_SEARCH_REPORT" in os.environ:
            Path(os.environ["GUI3_SEARCH_REPORT"]).write_text(json.dumps(report), encoding="utf-8")
    except Exception:
        raise SystemExit("Could not prepare the private search references.") from None
