---
name: answer-convention-question
description: Answer a design or implementation question about GUI3 inside pages, tokens, density, keyboard and focus behavior from the GUI3 sources, citing each rule. Use for how, why and which questions about GUI3 UI.
---

# Answer a GUI3 convention question

1. Collect the rules that bear on the question: the inside-page standard, the matching professional desktop checklist items (avoid, prefer, verify), the laws and the token values.
2. Answer in plain sentences. Lead with the answer, then the reason from the rule. Give numbers with their token role, for example "24 px in Dense, var(--gui3-table-row-height)".
3. Cite every rule by its ID or source path. Mark anything you inferred rather than read.
4. When the question is about a specific page, end with the checklist items to verify it against (their "verify" steps).

The repository command that gathers the same passages is `node tools/conventions/gui3-conventions.mjs ask "<question>"`.
