# Private code search

From a checkout of this repository, use the same command in Codex and in a terminal.

```sh
python3 scripts/rag_search.py "Where is keyboard focus restored?"
python3 scripts/rag_search.py "Activity Bar" --dir packages/gui3-containers -k 4
```

Each JSON hit identifies a file on `main`, its inclusive one-based line range and matching text. The search combines Gemini dense retrieval with Zilliz BM25 using reciprocal rank fusion. `--dir` matches the first two directory components, one for a shallower directory, or `.` for root files.

## Access from Codex

When the three service variables are absent, the CLI uses the authenticated GitHub CLI to dispatch **Search code index** on `main` in this private repository. GitHub uses the repository secrets to run the query. The command waits for its own run, reads paths and chunk IDs from the private run log, then returns matching source from the indexed Git revision. It checks each chunk ID before showing the text. A shallow checkout can retrieve the referenced file through GitHub. The GitHub identity needs read access to repository contents and permission to dispatch workflows and read their logs. During the first build, the CLI reports that results cover only the chunks indexed so far. [Search workflow](../.github/workflows/search-rag.yml)

For direct search, bind your personal `ZILLIZ_URI`, `ZILLIZ_TOKEN` and `GEMINI_API_KEY` to the terminal or cloud task, then run the same command. The CLI reads the environment and calls both services using the Python standard library. A partially configured session reports the missing names. Personal task bindings and GitHub Actions secrets are configured separately.

## Automatic indexing

Set `ZILLIZ_URI`, `ZILLIZ_TOKEN` and `GEMINI_API_KEY` as repository Actions secrets. Use the HTTPS Zilliz Cloud endpoint, a dedicated `code_chunks` collection supporting full-text search, and a Gemini API project with access to `gemini-embedding-001`. Indexing sends eligible committed source to Gemini for embedding and stores the text and vectors in Zilliz. Queries go to both services. [Repository Actions secrets](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/settings/secrets/actions)

**Sync code search** builds the first index automatically, then processes the Git diff from its saved commit on each push to `main`. A daily run at 08:37 UTC catches up after a service failure or quota reset. Use **Run workflow** on `main` for an immediate sync. An interrupted build reuses stored chunks. The run summary shows the exact commit confirmed by Zilliz. Pull requests run the index regression tests with local fixtures. [Sync runs](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/workflows/sync-rag.yml)

For a direct connectivity check from a session with the service variables set, run `uv run --with pymilvus --with google-genai python3 scripts/sync_zilliz.py --init-only` followed by `python3 scripts/rag_search.py "test connectivity"`. The local sync command without flags retains its first-run guard. The workflow explicitly selects `--auto-bootstrap`.
