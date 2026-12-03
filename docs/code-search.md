# Private code search

From a checkout of this repository, use the same command in Codex and in a terminal.

```sh
python3 scripts/rag_search.py "Where is keyboard focus restored?"
python3 scripts/rag_search.py "Activity Bar" --dir packages/gui3-containers -k 4
```

Each JSON hit identifies a file at the indexed revision of `main`, its inclusive one-based line range and matching text. The search combines Gemini dense retrieval with Zilliz BM25 using reciprocal rank fusion. `--dir` matches the first two directory components, one for a shallower directory, or `.` for root files.

## Access from Codex

When the three service variables are absent, the CLI dispatches **Search code index** on `main` using authenticated `gh`. The workflow uses the repository’s Gemini and Zilliz credentials. Each run publishes its ranked file references as annotations in a private GitHub Check. The CLI reads that run’s report through the GitHub API and verifies every chunk ID against the indexed Git revision before returning source text. A shallow checkout can retrieve the referenced file through GitHub. [Search workflow](../.github/workflows/search-rag.yml)

The GitHub identity needs access to read repository contents and checks, dispatch workflows and track their runs. Older workflows and identities with log-only result access can still use the private run log. The check report contains revision identifiers, file locations, ranks and chunk IDs. During an initial index build, the CLI indicates that results cover the chunks stored so far.

For direct search, bind your personal `ZILLIZ_URI`, `ZILLIZ_TOKEN` and `GEMINI_API_KEY` to the terminal or cloud task, then run the same command. The CLI reads the environment and calls both services using the Python standard library. A partially configured session reports the missing names. Personal task bindings and GitHub Actions secrets are configured separately.

## GitHub Actions secrets

In this repository, open **Settings → Secrets and variables → Actions → Secrets → New repository secret**. The indexing and search workflows both read `secrets.ZILLIZ_URI` (the HTTPS Zilliz Cloud endpoint), `secrets.ZILLIZ_TOKEN` and `secrets.GEMINI_API_KEY`. Enter the three names without the `secrets.` prefix. The **Variables** tab supplies GitHub's separate `vars.*` context. [Repository Actions secrets](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/settings/secrets/actions)

From this checkout, a maintainer with access to list Actions secrets can check which names are configured with `gh secret list --app actions --json name`. An agent with workflow access can verify the integration by running the search above. Keep values out of plans, commits, PRs and logs. If a key or token was saved as a plain variable, rotate it with its provider, update the corresponding repository secret and remove the plain copy.

## Automatic indexing

Use a dedicated Zilliz `code_chunks` collection supporting full-text search and a Gemini API project with access to `gemini-embedding-001`. Indexing sends eligible committed source to Gemini for embedding and stores the text and vectors in Zilliz. Queries go to both services.

**Sync code search** builds the first index automatically, then processes the Git diff from its saved commit on each push to `main`. A daily run at 08:37 UTC catches up after a service failure or quota reset. Use **Run workflow** on `main` for an immediate sync. An interrupted build reuses stored chunks. The run summary shows the exact commit confirmed by Zilliz. Pull requests run the index regression tests with local fixtures. [Sync runs](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/workflows/sync-rag.yml)

For iteration work, the planning PR puts the numbered plan, each executor prompt and its pending output on `main` before dispatch. The work or slot PR later replaces the pending output with the verified handoff. Both merges trigger the same sync. The files are readable at their merge commits immediately. Search the full iteration directory after the sync and open a returned line range at its indexed revision. [Browse the iterations](../control/iterations/)

```sh
python3 scripts/rag_search.py "iteration 0020 recover the 0019 record slot 02" --dir control/iterations -k 5
```

For direct setup from a session with the service variables set, `uv run --with pymilvus --with google-genai python3 scripts/sync_zilliz.py --init-only` creates or checks the collection. To query an existing index, run `python3 scripts/rag_search.py "test connectivity"`. The local sync command without flags retains its first-run guard. The workflow explicitly selects `--auto-bootstrap`.
