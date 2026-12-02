#!/usr/bin/env python3
"""Search indexed GUI3 source with Gemini, BM25 and reciprocal rank fusion."""

import argparse
import json
import os
import urllib.request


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


def search(query, directory, k):
    model = "models/gemini-embedding-001"
    result = post("Gemini", "https://generativelanguage.googleapis.com/v1beta/" + model + ":embedContent", {
        "model": model,
        "content": {"parts": [{"text": query}]},
        "taskType": "RETRIEVAL_QUERY",
        "outputDimensionality": 768,
    }, "x-goog-api-key", os.environ["GEMINI_API_KEY"])
    vector = result.get("embedding", {}).get("values")
    if not isinstance(vector, list) or len(vector) != 768:
        raise SystemExit("Gemini returned an invalid query embedding.")
    expression = 'file_path != "__meta__"'
    if directory is not None:
        expression += " and top_dir == " + json.dumps(directory, ensure_ascii=False)
    fields = ["file_path", "start_line", "end_line", "text"]
    candidate_limit = max(32, k)
    result = post("Zilliz", os.environ["ZILLIZ_URI"].rstrip("/") + "/v2/vectordb/entities/hybrid_search", {
        "collectionName": "code_chunks",
        "search": [
            {"annsField": "embedding", "data": [vector], "filter": expression, "limit": candidate_limit},
            {"annsField": "sparse", "data": [query], "filter": expression, "limit": candidate_limit},
        ],
        "rerank": {"strategy": "rrf", "params": {"k": 60}},
        "limit": k,
        "outputFields": fields,
    }, "Authorization", "Bearer " + os.environ["ZILLIZ_TOKEN"])
    if result.get("code") != 0 or not isinstance(result.get("data"), list):
        raise SystemExit("Zilliz rejected the hybrid search or returned an invalid result.")
    try:
        return [{field: hit[field] for field in fields} for hit in result["data"]]
    except (KeyError, TypeError):
        raise SystemExit("Zilliz returned an incomplete hit.") from None


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query")
    parser.add_argument("--dir", dest="directory", help="Exact top_dir, e.g. packages/gui3-containers")
    parser.add_argument("-k", type=int, default=8, help="Number of results (default 8)")
    args = parser.parse_args(argv)
    if not args.query.strip() or not 1 <= args.k <= 16384:
        parser.error("Supply a nonempty query and a result count between 1 and 16384.")
    return parser, args


def redact_hits(hits):
    # Protect output even if an older index contains a configured credential.
    for hit in hits:
        for field, value in hit.items():
            if isinstance(value, str):
                for name in ("ZILLIZ_URI", "ZILLIZ_TOKEN", "GEMINI_API_KEY"):
                    value = value.replace(os.environ[name], "[redacted]")
                hit[field] = value
    return hits


def main():
    parser, args = parse_args()
    names = ("ZILLIZ_URI", "ZILLIZ_TOKEN", "GEMINI_API_KEY")
    missing = [name for name in names if not os.environ.get(name)]
    if len(missing) == len(names) and os.environ.get("GITHUB_ACTIONS") != "true":
        helper = os.path.join(os.path.dirname(os.path.abspath(__file__)), "rag_search_github.py")
        cmd = ["python3", helper, "-k", str(args.k)]
        if args.directory is not None:
            cmd.append("--dir=" + args.directory)
        try:
            os.execvp("python3", [*cmd, "--", args.query])
        except OSError:
            parser.exit(1, "Run scripts/rag_search_github.py with your Python interpreter.\n")
    if missing:
        parser.exit(1, "Missing environment variables: " + ", ".join(missing) + "\n")
    try:
        hits = search(args.query, args.directory, args.k)
    except Exception:
        parser.exit(1, "Invalid service configuration or search response.\n")
    print(json.dumps(redact_hits(hits), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
