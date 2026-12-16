# Develop an Atlas the meta-cowork way

An Atlas looks and behaves the way the GUI3 UIUX conventions say: the [desktop checklist](../packages/gui3-standards/contracts/pro-desktop-checklist.json), the N03 tokens and the ten GUI3 laws. How an Atlas gets built, checked, scored and improved follows [meta-cowork-framework](https://github.com/sotanomy/meta-cowork-framework): several seats with their own roles, KPIs that every change is measured against, rules that bind every seat, two places where checks run, and a loop that keeps improving the Atlas. [`config/atlas-cowork.json`](../config/atlas-cowork.json) is the contract; this page explains it.

## The item

Each piece of Atlas work is one item, `GUI3-ATLAS-<NN>` with the Atlas number, for example `GUI3-ATLAS-19` for Inside Pages. Its pull request is its one thread (LAW-C2E-05): the item ID goes in the title, and the receipts and ballots go in the branch.

## Seats and roles

| Who | Owns |
|---|---|
| Tier 1 architects, one per vendor seat (`SCH-ANTHROPIC-01`, `SCH-OPENAI-01`, `SCH-GOOGLE-01`) | One CRE ballot per item revision, written only to their own file. Ratify new rules and tokens. |
| Tier 2 builders | Build the change, seal the cloud receipt, open and update the pull request. |
| Tier 3 scouts | Preflight: the atlas contract test, the DOM and accessibility journey, token and literal-size lint. |
| The sponsor | Merges and releases that no standing order covers. A limit the sponsor sets applies at once. |

A seat reviews on three axes, each 0 to 100: **consistency** (35 %), whether every page follows the conventions, the checklist and the tokens in the same way; **reliability** (35 %), whether keys, focus, IME, timers, unmount, errors, two editor groups and every density keep working; and **extensibility** (30 %), whether the next page, rule or token can be added without touching the others and a test catches a break. A blocking finding is a P0 veto.

## KPIs

| KPI | Target | Measured by |
|---|---|---|
| Cloud receipt for the pull request head | PASS | `npm run cowork:receipt` |
| Repository checks on the laptop runners | green | pull request checks |
| Separated atlas suite in Chromium and Firefox | green | laptop |
| CRE composite of each seat that voted | 80 or more | ballot |
| Lowest axis of any ballot | 80 or more | ballot |
| Ballots with a P0 veto | 0 | ballot |
| Inside pages checklist rules shown by a page | 100 % | `tests/functional/inside-pages-atlas.test.mjs` |
| Page variables that resolve to an N03 token | 100 % | the same test |
| Literal font sizes, overlay widths and hex colors in atlas source | 0 | the same test |
| axe-core WCAG 2.2 AA violations over every page | 0 | DOM journey |
| Console errors while every page opens | 0 | DOM journey |

## Where checks run

- **In a vendor cloud** such as Claude Code on the web, run `npm run cowork:receipt -- --item GUI3-ATLAS-19 --cloud claude_max_cloud` on a clean tree. It runs doctor, check, the tests, the laws, Tokens, Standards, a rebuild of every atlas and of the Pages bundle, and fails if a rebuild changed a committed file. It writes `receipts/<item>/<short_sha>.verify.json`, sealed so that an edit shows. The seal is the one meta-cowork's `cloud_verify_receipt.py --check` reads. Commit the receipt; it still covers the commit it names when only `receipts/` changed after it. The command refuses the laptop, WSL and CI runners.
- **On the laptop**, the self-hosted runners run Repository checks for the pull request and, on `main`, the release workflow with Chromium and Firefox. The laptop writes no receipt (LAW-C2E-07).

## Ballots and the gate

Each seat writes its ballot with meta-cowork's scorer into the GUI3 folder, so the root keeps its ten directories:

```sh
python3 ../meta-cowork-framework/components/brick-triad-ratchet/tools/triad_board_scorer.py --reviews-dir receipts/reviews \
  rate --item GUI3-ATLAS-19 --seat SCH-ANTHROPIC-01 --revision <short_sha> \
  --consistency 86 --reliability 84 --extensibility 82 --stress-tested --delta-hint "What the next round should attack"
```

`npm run cowork:gate -- --item GUI3-ATLAS-19` then tells whether the item is ready: a PASS receipt covers HEAD, every seat that voted is at or above the thresholds and no seat vetoes. It also prints the phase the Triad ratchet gives: one seat is P2, two seats at 80 or more P3, and P4 needs three seats averaging 88 or two at 90. It exits 0 when ready and 1 when not.

An item merges with green laptop checks, a PASS receipt for its head, no veto and every voting seat at or above 80, and with either a passing ballot from a second vendor seat or the sponsor's word.

## The improvement loop

The `delta_hint` of each ballot says what the next round should attack. A round picks one Atlas, collects the open hints and the KPIs that slipped, builds the fix as a new item revision, seals a receipt and asks the seats for new ballots (LAW-C2E-08). Rounds never change the laws, the CI workflows or this contract; the sponsor or a Board vote changes those. A scheduled round needs the sponsor to set it up.
