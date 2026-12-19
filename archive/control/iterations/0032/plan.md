# Iteration 0032 · Build and open trusted personal VSRIX packages from GUI3

[Issue 270](https://github.com/sotanomy/Gui3-UIUX-Conventions/issues/270) · [Project 23](https://github.com/users/sotanomy/projects/23) · [DnC session](https://github.com/sotanomy/vscode-rich-DnC/tree/main/sessions/astra1/01MA6NFA6EJPGQTT9863WHQQ4G)

## Outcome and inputs

A GUI3 developer can build an ordinary React application with Vite and follow the host's trusted personal package workflow. An Atlas can ask a capable native bridge to open an already trusted package by ID and optional archive digest. The host owns admission and the trust decision.

Start from [GUI3 main after PR 269](https://github.com/sotanomy/Gui3-UIUX-Conventions/commit/b7a8a02e81567ec29a521a105097e3b2b2c8dab8). Use the reviewed VSCode Rich v0.3.5 host and SDK, the v0.3.5 Vite plugin, and the Signal Desk example from examples v0.1.3. Obtain their immutable revisions and archive pins from the product team before recording them. Preserve the 21 existing Atlas pins and the three Studio v0.1.2 pins.

## Assignment

Slot 01 has one integration engineer and one Git writer. File the plan alone on `plan/0032-trusted-vsrix`, then add the index entry, runnable prompt and pending output. The coordinator merges the planning PR and supplies its merge SHA before work begins on `feat/gui3-trusted-vsrix`.

| Slot | Scope | Acceptance | Records |
| --- | --- | --- | --- |
| 01 · Integration engineer | Development source synchronizer, generated bridge and mirrors, affected package digests, focused tests, developer guide, README and slot result | A1–A3 · Reproduce the reviewed lock, verify optional native navigation and the Vite route, and validate the existing package set | [Prompt](prompts/01.md) · [Output](outputs/01.md) |

## Integration

The integration engineer returns the verified work commit, source pins and test outcomes to the coordinator. The coordinator opens the work PR and records the planning and delivery links on issue 270. GUI3 package versions and Latest Standard selections stay at their approved revisions.
