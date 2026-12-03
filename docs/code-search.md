# Private code search

From a checkout of this repository, use the same command in Codex and in a terminal.

```sh
python3 scripts/rag_search.py "Where is keyboard focus restored?"
python3 scripts/rag_search.py "focus trap" "Activity Bar keyboard" --dir packages -k 4
python3 scripts/rag_search.py "what did slot 02 verify?" --dir control/iterations/0020 --kind output --status complete
```

One query returns a JSON list of hits with paths, inclusive one-based line ranges and source text. Several queries return an ordered list of `{"query": ..., "hits": [...]}` groups. Each has its own ranking and `-k` limit. Up to 16 queries share one Gemini embedding request and, in hosted mode, one GitHub workflow run. The CLI preserves empty groups and repeated queries. Run `python3 scripts/rag_search.py --help` for accepted options.

## Narrow a search

| Option | Scope |
| --- | --- |
| `--dir` | Any repository directory and its descendants, such as `packages`, `packages/gui3-containers` or `control/iterations/0020/outputs`. Use `.` for root files. |
| `--kind`, `--tier` | Select path-based document types and repository areas. Examples include `--kind code,spec`, `--kind plan,output`, `--tier control` and `--tier packages`. Repeat an option or combine its values with commas. Different options intersect. |
| `--iteration`, `--min-iteration` | Select an iteration or set its inclusive floor, for example `--min-iteration 19`. Both numbered folders and original flat iteration plans are recognized. |
| `--status` | Select the filed `pending`, `complete` or `blocked` status of slots 01–04 in either `NNNN/outputs/` or `NNNN/<follow-up>/outputs/`. The default omits pending outputs. Use `--status all` to include them alongside other sources. |
| `--include-archive` | Include eligible source-kit and historical Dev mirrors in a broad query. An explicit archive tier or a directory inside an archive also selects those sources. |

Search combines Gemini dense retrieval with Zilliz BM25 and reciprocal rank fusion. It fetches extra candidates, collapses identical source bodies from mirror paths and preserves the first rank for the passage. Among retrieved copies it favors packages, Latest Standard, iteration records, Dev and source kits in that order. Markdown section and code symbol headers give context to a passage. The text following the first header line comes from the committed source.

## Work on a branch

The CLI prints the indexed commit to stderr. A hit with `stale_in_worktree: true` points to a path that changed or was deleted in this checkout. Open the indexed commit to read its reported lines. A null value means Git could not establish whether those local lines match, for example in a shallow checkout. When a synchronization spans two revisions, a verified hit can also carry its own `indexed_commit`.

Add `--local-delta` for a case-insensitive literal search over eligible changed or untracked files. This local scan prints up to five file and line locations per query to stderr. It examines at most 256 files or 16 MiB and honors the directory, metadata and ignore rules. If the indexed commit is unavailable locally, it scans edits relative to local `HEAD`. Only committed `main` content goes into the hosted index.

## Access from Codex

When the three service variables are absent, the CLI dispatches **Search code index** on `main` using authenticated `gh`. The workflow uses the repository’s Gemini and Zilliz credentials. Each run publishes its ranked file references as annotations in a private GitHub Check. The CLI reads that run’s report through the GitHub API and verifies every chunk ID against the indexed Git revision before returning source text. A shallow checkout can retrieve the referenced file through GitHub. [Search workflow](../.github/workflows/search-rag.yml)

The GitHub identity needs access to read repository contents and checks, dispatch workflows and track their runs. A private run log provides a fallback when Check access is unavailable. The Check contains revision identifiers, grouped ranks, file locations and chunk IDs. The client reconstructs the source locally or from the pinned GitHub blob. Legacy single-query clients receive source-verifiable line windows. During an initial build the CLI reports that the index is still being populated.

For direct search, bind your personal `ZILLIZ_URI`, `ZILLIZ_TOKEN` and `GEMINI_API_KEY` to the terminal or cloud task, then run the same command. The CLI reads the environment and calls both services using the Python standard library. A partially configured session reports the missing names. Personal task bindings and GitHub Actions secrets are configured separately.

## GitHub Actions secrets

In this repository, open **Settings → Secrets and variables → Actions → Secrets → New repository secret**. The indexing and search workflows both read `secrets.ZILLIZ_URI` (the HTTPS Zilliz Cloud endpoint), `secrets.ZILLIZ_TOKEN` and `secrets.GEMINI_API_KEY`. Enter the three names without the `secrets.` prefix. The **Variables** tab supplies GitHub's separate `vars.*` context. [Repository Actions secrets](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/settings/secrets/actions)

From this checkout, a maintainer with access to list Actions secrets can check which names are configured with `gh secret list --app actions --json name`. An agent with workflow access can verify the integration by running the search above. Keep values out of plans, commits, PRs and logs. If a key or token was saved as a plain variable, rotate it with its provider, update the corresponding repository secret and remove the plain copy.

## Automatic indexing

Use a dedicated Zilliz `code_chunks` collection supporting full-text search and a Gemini API project with access to `gemini-embedding-001`. Indexing sends eligible committed source to Gemini for embedding and stores the text and vectors in Zilliz. Queries go to both services.

The tracked ignore file excludes selected generated rollups, replay dumps, patches, bundled HTML and font payloads. Its path globs and exceptions apply to the revision being indexed. A policy or chunk-format change reconciles the committed tree in the existing collection, reuses unchanged chunk IDs and removes stale rows after the new rows have been written. Each chunk fits the 8,192-byte text field, including its header. [Index rules](../.ragignore) · [Retrieval assessment](../control/iterations/0021/retrieval-review.md)

**Sync code search** builds the first index automatically, then processes the Git diff from its saved commit on each push to `main`. A daily run at 08:37 UTC catches up after a service failure or quota reset. Use **Run workflow** on `main` for an immediate sync. An interrupted build reuses stored chunks. The run summary shows the exact commit confirmed by Zilliz and counts of new embeddings and stale rows removed during the run. Pull requests run the index regression tests with local fixtures. [Sync runs](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/workflows/sync-rag.yml)

For iteration work, the planning PR puts the numbered plan, each executor prompt and its pending output on `main` before dispatch. The work or slot PR later replaces the pending output with the verified handoff. Both merges trigger the same sync. The files are readable at their merge commits immediately. Search the full iteration directory after the sync and open a returned line range at its indexed revision. [Browse the iterations](../control/iterations/)

The original 0021 retrieval handoffs and the later repository operations handoffs reuse slots 01–04. Pass the exact output directory to select the assignment. Compare the CLI's indexed commit with the sync summary, then open each result at that revision. A pending query returns an empty list once every output in its scope is complete.

```sh
followup=control/iterations/0021/repository-operations/outputs
python3 scripts/rag_search.py "assigned repository operations work" --dir "$followup" --kind output
python3 scripts/rag_search.py "assigned repository operations work" --dir "$followup" --kind output --status pending
python3 scripts/rag_search.py "verified semantic retrieval" --dir control/iterations/0021/outputs --kind output --status complete
python3 scripts/rag_search.py "iteration 0020 recover the 0019 record slot 02" --dir control/iterations -k 5
```

For direct setup from a session with the service variables set, `uv run --with pymilvus --with google-genai python3 scripts/sync_zilliz.py --init-only` creates or checks the collection. To query an existing index, run `python3 scripts/rag_search.py "test connectivity"`. The local sync command without flags retains its first-run guard. The workflow explicitly selects `--auto-bootstrap`.
