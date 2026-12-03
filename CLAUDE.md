# Working on GUI3 with Claude

@./AGENTS.md

For implementation work, open your [iteration folder on main](control/iterations/), read your slot prompt at the planning merge SHA and file your verified output in the same folder. The [repository instructions](AGENTS.md) and [planning skill](skills/gui3-plan-and-dispatch/SKILL.md) cover publication, parallel work and handoff.

Use `python3 scripts/rag_search.py "<query>"` as the primary search before scanning directories. It combines Gemini semantic retrieval with BM25 and returns paths, line ranges and source text. Use `--dir` at any depth or pass several quoted queries in one call.

The same command uses the private GitHub workflow through authenticated `gh` when the three local service credentials are absent. [Search access and Actions secrets](docs/code-search.md)

Read the matching lines at the indexed revision and follow the root and package `AGENTS.md` instructions. When a path is flagged as stale in the checkout, `--local-delta` can find matching lines in branch edits and untracked files.
