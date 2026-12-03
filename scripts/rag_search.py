#!/usr/bin/env python3
"""Search indexed GUI3 source with Gemini, BM25 and reciprocal rank fusion."""

import argparse
import json
import os
import urllib.request

if __package__:
    from . import rag_query
else:
    import rag_query

MODEL = "models/gemini-embedding-001"
DIM = 768
MAX_QUERIES = 16
MAX_HITS = 16384
MAX_QUERY_BYTES = 8192
MAX_REQUEST_BYTES = 60 * 1024
SECRET_NAMES = ("ZILLIZ_URI", "ZILLIZ_TOKEN", "GEMINI_API_KEY")
FIELDS = ("file_path", "start_line", "end_line", "text")


def post(service, url, payload, credential_header, credential):
    request = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"),
                                     headers={"Content-Type": "application/json"}, method="POST")
    request.add_unredirected_header(credential_header, credential)
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            if response.status != 200:
                raise SystemExit(f"{service} returned HTTP {response.status}.")
            return json.load(response)
    except urllib.error.HTTPError as exc:
        raise SystemExit(f"{service} returned HTTP {exc.code}.") from None
    except (OSError, ValueError):
        raise SystemExit(f"{service} connection or JSON response failed.") from None


def validate_request(queries, directory, k, *, status=None, kinds=(), tiers=(), iteration=None,
                     min_iteration=None, include_archive=False):
    if not isinstance(queries, (list, tuple)) or not 1 <= len(queries) <= MAX_QUERIES:
        raise ValueError(f"Supply between 1 and {MAX_QUERIES} queries.")
    if any(not isinstance(q, str) or not q.strip() or len(q.encode()) > MAX_QUERY_BYTES for q in queries):
        raise ValueError(f"Each query must be nonempty and at most {MAX_QUERY_BYTES} UTF-8 bytes.")
    if type(k) is not int or not 1 <= k <= MAX_HITS // len(queries):
        raise ValueError(f"Supply a positive result count with at most {MAX_HITS} hits across all queries.")
    directory = rag_query.normalize_directory(directory)
    filters = rag_query.normalize_filters(status, kinds, tiers, iteration, min_iteration, include_archive)
    request = {"queries": queries, "directory": directory, "k": k, **filters}
    if len(json.dumps(request, ensure_ascii=False).encode()) > MAX_REQUEST_BYTES:
        raise ValueError("The combined search request exceeds 60 KiB.")
    return filters


def query_vectors(queries):
    requests = [{"model": MODEL, "content": {"parts": [{"text": query}]},
                 "taskType": "RETRIEVAL_QUERY", "outputDimensionality": DIM} for query in queries]
    single = len(queries) == 1
    method, payload = ("embedContent", requests[0]) if single else ("batchEmbedContents", {"requests": requests})
    result = post("Gemini", f"https://generativelanguage.googleapis.com/v1beta/{MODEL}:{method}",
                  payload, "x-goog-api-key", os.environ["GEMINI_API_KEY"])
    embeddings = [result.get("embedding")] if single else result.get("embeddings")
    if not isinstance(embeddings, list) or len(embeddings) != len(queries):
        raise SystemExit("Gemini returned an incomplete query embedding batch.")
    vectors = [e.get("values") if isinstance(e, dict) else None for e in embeddings]
    if any(not isinstance(v, list) or len(v) != DIM for v in vectors):
        raise SystemExit("Gemini returned an invalid query embedding.")
    return vectors


def hybrid_candidates(query, vector, expression, limit):
    result = post("Zilliz", os.environ["ZILLIZ_URI"].rstrip("/") + "/v2/vectordb/entities/hybrid_search", {
        "collectionName": "code_chunks",
        "consistencyLevel": "Strong",
        "search": [
            {"annsField": "embedding", "data": [vector], "filter": expression, "limit": limit},
            {"annsField": "sparse", "data": [query], "filter": expression, "limit": limit},
        ],
        "rerank": {"strategy": "rrf", "params": {"k": 60}},
        "limit": limit,
        "outputFields": list(FIELDS),
    }, "Authorization", "Bearer " + os.environ["ZILLIZ_TOKEN"])
    if result.get("code") != 0 or not isinstance(result.get("data"), list):
        raise SystemExit("Zilliz rejected the hybrid search or returned an invalid result.")
    try:
        return [{field: hit[field] for field in FIELDS} for hit in result["data"]]
    except (KeyError, TypeError):
        raise SystemExit("Zilliz returned an incomplete hit.") from None


def search_many(queries, directory, k, *, status=None, kinds=(), tiers=(), iteration=None,
                min_iteration=None, include_archive=False):
    filters = validate_request(queries, directory, k, status=status, kinds=kinds, tiers=tiers,
                               iteration=iteration, min_iteration=min_iteration, include_archive=include_archive)
    directory = rag_query.normalize_directory(directory)
    expression = rag_query.search_expression(directory, **filters)
    groups = []
    for query, vector in zip(queries, query_vectors(queries)):
        limit = min(MAX_HITS, max(32, 4 * k))
        while True:
            candidates = hybrid_candidates(query, vector, expression, limit)
            eligible = (hit for hit in candidates if rag_query.matches_hit(
                hit["file_path"], hit["text"], directory, **filters))
            hits = rag_query.distinct_passages(eligible, k)
            if len(hits) == k or len(candidates) < limit or limit == MAX_HITS:
                groups.append(hits)
                break
            # A selective status or many mirrors can exhaust the first window.
            limit = min(MAX_HITS, 2 * limit)
    return groups


def search(query, directory, k):
    return search_many([query], directory, k)[0]


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("queries", metavar="query", nargs="+", help="One or more independent queries")
    parser.add_argument("--dir", dest="directory", help="Repository directory at any depth, or '.' for root files")
    parser.add_argument("-k", type=int, default=8, help="Results per query (default 8)")
    parser.add_argument("--status", choices=rag_query.STATUSES, help="Status of an iteration slot output")
    parser.add_argument("--kind", dest="kinds", action="append", default=[],
                        help="Repeat or separate with commas: " + ", ".join(rag_query.KINDS))
    parser.add_argument("--tier", dest="tiers", action="append", default=[],
                        help="Repeat or separate with commas: " + ", ".join(rag_query.TIERS))
    parser.add_argument("--iteration", help="Restrict results to a numbered iteration")
    parser.add_argument("--min-iteration", help="Earliest numbered iteration to return")
    parser.add_argument("--include-archive", action="store_true", help="Include source kits and archived Dev copies")
    parser.add_argument("--local-delta", action="store_true", help="Also check changed local files for literal matches")
    args = parser.parse_intermixed_args(argv)
    try:
        args.directory = rag_query.normalize_directory(args.directory)
        filters = validate_request(args.queries, args.directory, args.k, **filters_from_args(args))
    except ValueError as exc:
        parser.error(str(exc))
    for field, value in filters.items():
        setattr(args, field, value)
    args.query = args.queries[0]  # Legacy single-query callers.
    return parser, args


def filters_from_args(args):
    fields = ("status", "kinds", "tiers", "iteration", "min_iteration", "include_archive")
    return {name: getattr(args, name) for name in fields}


def redact_text(text):
    for name in SECRET_NAMES:
        if value := os.environ.get(name):
            text = text.replace(value, "[redacted]")
    return text


def redact_hits(hits):
    # Protect output even if an older index contains a configured credential.
    for hit in hits:
        for field, value in hit.items():
            if isinstance(value, str):
                hit[field] = redact_text(value)
    return hits


def main(*, hosted_only=False):
    if __package__:
        from .rag_search_github import search_many_on_github
        from .rag_search_refs import index_state
        from .rag_worktree import annotate_worktree
    else:
        from rag_search_github import search_many_on_github
        from rag_search_refs import index_state
        from rag_worktree import annotate_worktree

    parser, args = parse_args()
    filters = filters_from_args(args)
    missing = [name for name in SECRET_NAMES if not os.environ.get(name)]
    hosted = hosted_only or len(missing) == len(SECRET_NAMES) and os.environ.get("GITHUB_ACTIONS") != "true"
    if missing and not hosted:
        parser.exit(1, "Missing environment variables: " + ", ".join(missing) + "\n")
    try:
        if hosted:
            state, groups = search_many_on_github(args.queries, args.directory, args.k, **filters)
        else:
            before = index_state()
            groups = search_many(args.queries, args.directory, args.k, **filters)
            after = index_state()
            state = {"indexed_commit": after.get("__meta__"), "pending_commit": after.get("__sync_target__"),
                     "initializing": "__meta__" not in after,
                     "commits": list(dict.fromkeys([*after.values(), *before.values()]))}
        groups = annotate_worktree(groups, args.queries, state, args.directory,
                                   local_delta=args.local_delta, **filters)
    except Exception:
        parser.exit(1, "Invalid service configuration or search response.\n")
    output = [dict(query=redact_text(query), hits=redact_hits(hits)) for query, hits in zip(args.queries, groups)]
    print(json.dumps(output[0]["hits"] if len(output) == 1 else output, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
