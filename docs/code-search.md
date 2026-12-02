# Private code search

From the repository root, search `main` with ordinary Python 3.

```sh
python3 scripts/rag_search.py "Where is keyboard focus restored?"
python3 scripts/rag_search.py "Activity Bar" --dir packages/gui3-containers -k 4
```

Each JSON hit identifies a committed file, its inclusive one-based line range and the matching text. `--dir` matches the first two directory components, one component for a shallower path, or `.` for a root file. The search combines Gemini dense retrieval and Zilliz BM25 using reciprocal rank fusion.

## Set up the collection

Use a private Zilliz Cloud database that supports full-text search and a Gemini API key with access to `gemini-embedding-001`. Use a dedicated `code_chunks` collection for this repository. The sync sends eligible committed source text to Gemini for embedding and stores it with the vectors in Zilliz. Search sends the query to both services.

Set `ZILLIZ_URI`, `ZILLIZ_TOKEN` and `GEMINI_API_KEY` as repository Actions secrets and as environment variables in the session that runs the CLI. Use the HTTPS cluster endpoint shown in Zilliz Connect. A local search requires no Python packages. [Repository Actions secrets](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/settings/secrets/actions)

## Bootstrap and verify in Colab

Open a checkout of the private repository’s `main` branch in Colab. Add the three named values to Colab Secrets and grant that notebook access. Load them into the runtime without displaying them.

```python
import os
from google.colab import userdata

for name in ("ZILLIZ_URI", "ZILLIZ_TOKEN", "GEMINI_API_KEY"):
    os.environ[name] = userdata.get(name)
```

From the checkout root, run the commands below. In a Colab notebook use a `%%bash` cell, or install the two sync packages with `%pip install pymilvus google-genai` and invoke the scripts directly.

```sh
uv run --with pymilvus --with google-genai python3 scripts/sync_zilliz.py --init-only
python3 scripts/rag_search.py "test connectivity"
uv run --with pymilvus --with google-genai python3 scripts/sync_zilliz.py --full
```

An empty JSON array is a successful search against an initialized empty collection. Run the first full sync once before relying on search results. Then pushes to `main` and manual runs synchronize from the saved Git commit. Run one writer at a time, including manual Colab runs. If a checkpoint is unavailable after history is rewritten, use `--full` to reconcile from the current `main` checkout. A full reconciliation reuses stored IDs and removes obsolete rows.
