# GUI3 UIUX Conventions agent for Glean

`agents/gui3-uiux-conventions/` is a Glean agent in the [Glean Agent Specification](https://developers.glean.com/guides/agents/specification) format. It answers the same four kinds of request as the `gui3-conventions` and `gui3-ui-review` Claude skills:

| Glean skill | Does | Same as in the repository |
| --- | --- | --- |
| `query-conventions` | finds the rule, checklist item, law, token or atlas for a UI question | `npm run -s conventions -- find "<words>"`, `rule <id>` |
| `answer-convention-question` | answers a question from the sources, with citations | `ask "<question>"` |
| `review-ui` | reviews pasted HTML, CSS or TSX, or a screenshot, and returns a verdict, the fixes to make first and the rules | `npm run -s ui-review -- <file\|url\|image> [--render]` |
| `example-html-page` | gives a dense table page with toolbar, inspector, readout line and dialog | `example table` |

`instructions.md` carries a digest of the inside-page standard, the checklist and the ten laws, so the agent can answer even before Glean has indexed the repository.

## Keep it current

The folder is written from the repository's own sources. After the standards, checklist, laws or tokens change:

```sh
npm run -s conventions -- glean --write   # rewrite the folder
npm run -s conventions -- glean --check   # exit 1 if it is out of date
```

Edit the generator (`tools/conventions/gui3-conventions.mjs`, `GLEAN_*`), not the files. Never change `id` in `spec.yaml`: Glean uses it to match the agent on every import.

## What Glean can review

Glean runs no repository code, so its `review-ui` skill does by reading what `ui-review` does by measuring:

| Input in Glean chat | What the agent does |
| --- | --- |
| HTML, CSS or TSX pasted or attached | checks each `suggest` rule and the aesthetic ramps line by line, with the same severities |
| a screenshot or image attached | answers the fifteen visual rubric items (`V1-anatomy` … `V15-states`) PASS, FAIL or CAN'T TELL |
| a page link | asks for a screenshot or the HTML, since it can't render the page; `ui-review <url> --render` measures it in the repository |

Every review ends in the same shape as the Claude skill: a verdict (FAIL, NEEDS WORK, PASS WITH NOTES, PASS), at most five fixes with token roles and rule IDs, a findings table, the rubric and what was not checked. Whether a chat accepts an image depends on your Glean's file-upload settings.

## Run it on Claude Sonnet

The skills are written for Claude Sonnet 5: numbered steps, every check as a list item with its severity, fixed verdict rules and a fixed report shape, so the model doesn't have to infer what to do. `spec.yaml` leaves `model.name` out, which runs the agent on your Glean's default model. Model set IDs differ per Glean, so the committed folder can't name Sonnet. To pin it, ask your Glean admin for the agentic model set ID that runs Claude Sonnet and write an import copy with it:

```sh
npm run -s conventions -- glean --out /tmp/glean/gui3-uiux-conventions --model <sonnet model set id>
cd /tmp/glean && python3 -m zipfile -c /tmp/gui3-uiux-conventions.zip gui3-uiux-conventions/
```

Without `autoUpgrade`, a named model stays pinned. Keep `model.mode: ADVANCED`; `FAST` lowers the reasoning effort the review steps rely on.

## Put it in Glean

Pick one way.

1. **Import API.** Zip the folder so the zip holds one top-level folder, then send it to `POST /rest/api/v1/agents/{agent_id}/import` with a Glean client API token ([Import agent](https://developers.glean.com/api/client-api/agents/import-agent)):

   ```sh
   cd tools/glean/agents && python3 -m zipfile -c /tmp/gui3-uiux-conventions.zip gui3-uiux-conventions/
   ```

2. **Headless builder.** With the Glean plugin for Claude Code (`/plugin marketplace add gleanwork/claude-plugins`, `/plugin install glean@glean-plugins`), copy the folder to `.glean/agents/gui3-uiux-conventions/` in a scratch checkout and run the plugin's push. See [Create an agent with the headless builder](https://docs.glean.com/agents/create-agents/create-agent-via-headless-builder). Don't commit `.glean/` here: the repository layout allows no new hidden root folder.

3. **Agent Builder.** Create a chat agent by hand: paste `instructions.md` as its instructions, add the four skills, pick Claude Sonnet as the model if your Glean lists it, and set company knowledge to the sources below.

## What a Glean admin sets up

These can't be set from the repository:

- **Search sources.** `gleanSearchConfig.urls` limits company search to the repository's standards, tokens, laws, atlas catalog and containers on GitHub. That works only when Glean's GitHub datasource indexes `sotanomy/Gui3-UIUX-Conventions`. If it doesn't, connect it, or swap `urls` for the `datasourceInstances` your Glean uses. Removing `gleanSearchConfig` turns company search off; the agent then answers from its instructions alone.
- **API token and permission** to import or create agents, if you use the import API or the headless builder (an admin may also have to enable the Claude Code plugin).
- **Model.** `model.mode: ADVANCED` leaves the model to Glean's default. Pin Claude Sonnet with `glean --out <dir> --model <set id>` as above, only if your Glean offers it.
- **File uploads.** Screenshot review needs chat file uploads turned on for images.
- **Sharing.** Who can find and run the agent is set in Glean after import.
