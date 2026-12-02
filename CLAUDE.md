# Finding GUI3 code

Use `python3 scripts/rag_search.py "<query>" [--dir <top_dir>]` as the primary search before scanning directories. It combines Gemini semantic retrieval with BM25 and returns paths, line ranges and source text. For example, pass `--dir packages/gui3-containers` to scope a question to the Containers package.

The same command uses the private GitHub workflow through authenticated `gh` when the three service variables are absent.

Open the matching lines in the checkout and follow the root and package `AGENTS.md` instructions. The index covers the last synchronized commit on `main`. Use targeted local searches for newer edits, an empty index or unavailable credentials.
