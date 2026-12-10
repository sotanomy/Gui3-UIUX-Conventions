# Working on GUI3 with Claude

@./AGENTS.md

Use the planning skill to open the plan, slot prompt and output from your Issue or dispatch message and run the record check. Keep the named follow-up directory when the assignment supplies one. [Open a pinned assignment](skills/gui3-plan-and-dispatch/SKILL.md#open-a-pinned-assignment) · [Repository instructions](AGENTS.md)

Use `PYTHONPATH=. python3 tools/rag/rag_search.py "<query>"` as the primary search before scanning directories. It combines Gemini semantic retrieval with BM25 and returns paths, line ranges and source text. Use `--dir` at any depth or pass several quoted queries in one call.

The same command uses the private GitHub workflow through authenticated `gh` when the three local service credentials are absent. [Search access and Actions secrets](docs/code-search.md)

Read the matching lines at the indexed revision and follow the root and package `AGENTS.md` instructions. When a path is flagged as stale in the checkout, `--local-delta` can find matching lines in branch edits and untracked files.

<!-- gh-multiagent:ai-context-bridge:start -->
## Turn 1: read `origin/ai-context` first (gh-multiagent)

Before scanning the tree, read the Zero-Block sidecar knowledge on the orphan `ai-context` branch:

```bash
git fetch --quiet origin ai-context 2>/dev/null || true
git show origin/ai-context:LAST_CI_FAILURE.md 2>/dev/null
git show origin/ai-context:CROSS_LANG_MAP.md 2>/dev/null | head -n 80
git ls-tree --name-only origin/ai-context missions/ 2>/dev/null
```

- `missions/<slug>/MISSION_CTX.md` (at most 8 KB) and `cones.json` hold the mission brief and the disjoint `allowed_paths` cones.
- `HARDWARE_SPECS/`, `STACK_DOCS/lockfiles/`, `releases/<tag>/` and `fuzz-fixtures/` are generated; read them, never edit them.
- Stay inside your cone's `allowed_paths`; never commit to `ai-context` from a session, the workflows own it.
<!-- gh-multiagent:ai-context-bridge:end -->
