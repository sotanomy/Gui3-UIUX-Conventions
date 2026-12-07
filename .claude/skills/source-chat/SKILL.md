---
name: source-chat
description: Find committed source and answer repository questions with clickable line citations using local retrieval, Gemini, a LiteLLM gateway, SQLite or Zilliz.
---

Run from the target Git checkout, using `gh-multiagent` or `python3 ../github-projects/scripts/gh-multiagent.py` with the script path resolved relative to this skill. Read the target's `.github/source-index.json`. For a hosted profile, indexing sends included source to the selected embedding and storage services. Chat sends the question and retrieved passages to the selected answer provider.

Start with the key-free profile:

```sh
gh-multiagent index --repo OWNER/REPO --ref HEAD --profile local
gh-multiagent ask --repo OWNER/REPO --ref HEAD --profile local "Where does a claim become exclusive?"
```

The local answer contains matching quotations. Select `gemini-zilliz`, `litellm-sqlite` or `litellm-zilliz` for generated answers. Use `search` to retrieve links alone. Index and ask must use the same repository, commit, embedding configuration and storage. Read the cited lines at that SHA before relying on them.

On GitHub, dispatch the **Source index** workflow, then **Source chat** on the default branch. Share the answer artifact or the source permalinks with the authorized audience. If a snapshot is missing, identify the requested revision and run the index for it. If retrieval yields insufficient evidence, say which source or revision would resolve the question.
