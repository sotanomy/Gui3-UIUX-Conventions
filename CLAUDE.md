# Working on GUI3 with Claude

@./AGENTS.md

Use the planning skill to open the plan, slot prompt and output from your Issue or dispatch message and run the record check. Keep the named follow-up directory when the assignment supplies one. [Open a pinned assignment](skills/gui3-plan-and-dispatch/SKILL.md#open-a-pinned-assignment) · [Repository instructions](AGENTS.md)

Use `python3 scripts/rag_search.py "<query>"` as the primary search before scanning directories. It combines Gemini semantic retrieval with BM25 and returns paths, line ranges and source text. Use `--dir` at any depth or pass several quoted queries in one call.

The same command uses the private GitHub workflow through authenticated `gh` when the three local service credentials are absent. [Search access and Actions secrets](docs/code-search.md)

Read the matching lines at the indexed revision and follow the root and package `AGENTS.md` instructions. When a path is flagged as stale in the checkout, `--local-delta` can find matching lines in branch edits and untracked files.
