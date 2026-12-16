---
name: query-conventions
description: Find the GUI3 rule, checklist item, law, token or atlas that covers a UI question and quote it with its source file. Use when someone asks what the convention is for a control, size, spacing, color, layout or behavior.
---

# Query the GUI3 conventions

1. Turn the question into the GUI3 terms used in the sources: inside page, page toolbar, data plane, inspector, readout line, density (Dense, Compact, Comfortable, Touch), label column, checklist item IDs such as `command-emphasis`, law IDs such as `GUI3-LAW-004`, and token roles such as `--gui3-control-height`.
2. Look first in the rule digest of your instructions. Then search the GUI3 sources for the exact passage.
3. Answer with the rule in one or two sentences, the exact value and token role where one exists, and the source path. Name the checklist item or law ID.
4. If two sources disagree, quote both and say which is newer (the inside-page standard and the checklist govern inside pages; the laws govern the repository).
5. If the sources do not cover it, say so and name the closest rule. Never invent a value.

The same lookup runs offline in the repository: `node tools/conventions/gui3-conventions.mjs find "<words>"` and `node tools/conventions/gui3-conventions.mjs rule <id>`.
