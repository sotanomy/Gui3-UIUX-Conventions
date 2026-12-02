# GUI3 conventions coverage — Iteration 0013 executor prompts

## Current dispatch

Resume **02**. 01 delivered the active v1.1.0 catalog. The current 02 runner descends from archived v1.0.0. 03 has finished its pre-freeze checks. The next reviewer dispatch belongs to 04 after it publishes a new integrated kit.

| Slot | Current action | Next handoff |
|---|---|---|
| 01 | Catalog v1.1.0 filed | Respond only to a scoped catalog defect |
| 02 | Repair F-03-006 and replay on Node 24 in both browsers | Fresh runner and test receipt bound to 01’s v1.1.0 |
| 04 | Verify the replacement when 02 files it | One smoke-tested integrated kit and direct notification to 03 |
| 03 | Parked after addendum 1 | Independent verdict and JSON matrix on 04’s new freeze |

[Shared plan](https://docs.google.com/document/d/1Wez4MROkaiJWai8qQMn67FI66p8q-iYREoLObgzUl68/edit) · [01 active catalog](https://docs.google.com/document/d/1utL61GNGWyiDtl49YsG4IPf3DHqsc9sRK_zfZzgdR0k/edit) · [03 addendum and replay](https://drive.google.com/file/d/1JIoT8OCnTwc5kMABQUY25B9YrLfq4A8C/view)

## 01 · Gemini Carbon A — Catalog filed

```text
Your Iteration 0013 catalog v1.1.0 is filed at a39a7a6561cba074f4f510c468a856d6ecd0b3e0.
Keep the versioned patch, schema, fixtures and receipts available to 02 and 04. Pause this
slot. Resume only if a specific catalog defect is returned against this revision. Give any
owner repair its own revision, digest and evidence.

Full assignment: https://docs.google.com/document/d/1KEFyTV4O3Ayj-ToHs2yDPqP3-Aky6DCQtMYXKRFDYVw/edit
v1.1.0 frozen catalog: https://docs.google.com/document/d/1utL61GNGWyiDtl49YsG4IPf3DHqsc9sRK_zfZzgdR0k/edit
Output folder: https://drive.google.com/drive/folders/1JxLIBeyVqPkjEKMm6QV3MOST_wciGNzm
Development router: https://docs.google.com/document/d/1NVF5VtJ6WIXInSWaYUb7HXedQMyip4MaxQlMG3O0ZPA/edit
```

## 02 · Gemini Carbon B — Repair the runner now

```text
Resume GUI3 Iteration 0013 as Executor 02. Repair F-03-006. Use 01’s frozen v1.1.0 catalog
at a39a7a6561cba074f4f510c468a856d6ecd0b3e0. The submitted runner
c7140d0b512d9b12865852d7520783072ad8a027 uses archived catalog 0631330d. The planner
verified that your scoped changes apply cleanly to v1.1.0. Create a fresh repair branch on
the active catalog, replay your runner changes and adapt them to the changed DSL, fixtures
and dependency graph. Preserve the original handoff.

Confirm git merge-base --is-ancestor a39a7a6561cba074f4f510c468a856d6ecd0b3e0 HEAD exits
0. Match the frozen-manifest SHA-256
b42b5d2502b04361919d05b940325b8d5b458a9dfb177fed66838250acdf6958. Verify the
catalog/index.json digest
8617c8ceffca7fa2c0c52461d57ba80937cdede738e523d35dfcac2a0ce22751.

On Node 24, run npm test, the changed-selection positive and fault cases, and two full
runs of coverage:full. Exercise Chromium and Firefox on the repaired stack. The previous
full report blocked all 13 Firefox entries. Include the N11 chart-table region in the axe
scan, report its finding accurately, and keep any unresolved N13 visual result on HOLD.

File a new patch or bundle, parent, commit, tree, SHA-256, catalog identity, exact
commands, exits and evidence in 02 output for 04. If browser provisioning blocks, file the
repaired source promptly and identify the exact outstanding replay so 04 can assist on
that revision.

Full assignment: https://docs.google.com/document/d/1KiYQBlvttkqQ8h6AFrlkMuiyNH5UZN6E8yb2eLyhpJY/edit
01 catalog and materialization instructions: https://docs.google.com/document/d/1utL61GNGWyiDtl49YsG4IPf3DHqsc9sRK_zfZzgdR0k/edit
03 report and exact ancestry replay: https://drive.google.com/file/d/1JIoT8OCnTwc5kMABQUY25B9YrLfq4A8C/view
Output folder: https://drive.google.com/drive/folders/1dnp7iri4vw-38f0qa54IkFwMqBFJQFgh
Development router: https://docs.google.com/document/d/1NVF5VtJ6WIXInSWaYUb7HXedQMyip4MaxQlMG3O0ZPA/edit
```

## 03 · Claude Opus 5.5 — Park until the integrated kit arrives

```text
Your 0013 pre-freeze work is complete. Reuse the expected matrix and addendum 1. The r5
transport issue F-03-004 is closed. 04 owns the next handoff through the shared
assignment.

Resume only when 04 supplies a new integrated 0013 kit URL, byte count, SHA-256, base,
commit and tree. On a repeated generic prompt with no new freeze identity, leave the
record unchanged and end the turn. Answer an explicit status request in one line. Keep
prior baseline, Atlas and catalog evidence available for the review.

Once the new freeze arrives, verify its identities and perform the independent acceptance
replay. File verdict.md and matrix.json with the same decision, SHA-256, commit and tree.
Include failures, owners and exact reruns. Return both links to 04.

Full assignment: https://docs.google.com/document/d/1KFdViHjW1x73qvCiXl7tnl6DBlTt69opXnWs_GXHeVo/edit
Filed addendum 1: https://drive.google.com/file/d/1JIoT8OCnTwc5kMABQUY25B9YrLfq4A8C/view
04 freezes: https://drive.google.com/drive/folders/1HygAGJCtt35CvU_3N1EfwUApA7fk6hcw
Output folder: https://drive.google.com/drive/folders/1g4PTZ7ZS7xM20ieHDQ8BskSak7XPxymI
Development router: https://docs.google.com/document/d/1NVF5VtJ6WIXInSWaYUb7HXedQMyip4MaxQlMG3O0ZPA/edit
```

## 04 · GPT Sol 6.2 — Verify replacement, freeze, then notify 03

```text
The planner has routed F-03-006 to 02. Stage verification can continue. Resume integration
on 02’s new owner receipt. Compare the tested catalog commit with
a39a7a6561cba074f4f510c468a856d6ecd0b3e0 and its frozen-manifest digest. Verify Git
ancestry, original patch bytes, commits, trees, scope and recorded runtime evidence. The
stale c7140d0b runner failed the v1.1.0 ancestry test with exit 1. Return any new mismatch
to 02 with its exact replay.

Run the assigned pre-review controls, assemble a compact kit and smoke-test it from a
clean extraction. Post one direct handoff for 03 in the shared assignment with URL, bytes,
whole-file SHA-256, base, commit and tree. Include verified parts if needed for 03’s
download limit. This new identity is the reviewer’s resume signal.

After the actual verdict and matrix match the freeze, run Phase 5 on that exact stack,
check the real hosted event and SHA, and run the debt audit. Record any HOLD with its
owner and exact rerun, preserve release and Container Atlas pins, and return the
integration receipt to the planner.

Full assignment: https://docs.google.com/document/d/1oHgFj87PnsSV6vW4ByRfeN5rt-L2MJI2cmy91-eNR50/edit
01 catalog: https://docs.google.com/document/d/1utL61GNGWyiDtl49YsG4IPf3DHqsc9sRK_zfZzgdR0k/edit
02 repair output: https://drive.google.com/drive/folders/1dnp7iri4vw-38f0qa54IkFwMqBFJQFgh
03 verdict output: https://drive.google.com/drive/folders/1g4PTZ7ZS7xM20ieHDQ8BskSak7XPxymI
Output folder: https://drive.google.com/drive/folders/1HygAGJCtt35CvU_3N1EfwUApA7fk6hcw
Development router: https://docs.google.com/document/d/1NVF5VtJ6WIXInSWaYUb7HXedQMyip4MaxQlMG3O0ZPA/edit
```
