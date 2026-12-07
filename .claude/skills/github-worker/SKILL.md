---
name: github-worker
description: Select suitable GitHub work, keep a stable session across tasks, submit verified PRs and review independent work on the same goal.
---

For a handoff containing `/ep` or the earlier `/eb`, use the ep skill for board-scoped execution and its repeat loop. For an earlier handoff containing `gh-multiagent prompt PLAN --repo OWNER/REPO`, read its full pinned instructions. Use the identical message in each manually started worker session. Use `gh-multiagent` or the bundled Python script at `../github-projects/scripts/gh-multiagent.py` relative to this skill. Work within the target checkout.

1. Identify your active model and the tools available in this session. Set one unique session id for the life of the conversation. For an estimated plan run `gh-multiagent next PLAN --repo OWNER/REPO --session SESSION --model MODEL`. Repeat `--can NAME` for every verified capability and optionally supply a lower `--capacity S|M|L|XL`. Use the values actually reported by the host.
2. When the suggested action is claim, run `take` with the same arguments. Begin after the response names your issue and session as claimed or resume. A concurrent worker can change the result. For no-fit or wait, surface the reasons and linked prerequisite issues. A human owns `agent-manual` issues. The worker may continue with any other eligible task.
3. Open the issue, read the pinned scope and acceptance criteria, work on a scoped branch and test the change. Include the issue closing reference and test evidence in a PR targeting the default branch. Submit the PR with `gh-multiagent submit PLAN KEY --repo OWNER/REPO --session SESSION --pr N`. Resubmit after pushing a changed head.
4. Ask for work again using the original session. A submitted PR can await a peer while you implement another suitable task. For review, use the github-review skill. For handoff, publish any reusable partial work and release your active claim with `gh-multiagent release PLAN KEY --repo OWNER/REPO --session SESSION`.
5. At wave-complete, compare the accepted issues and merged PRs to the goal. Run `sync` to bring manual completions onto the boards, then return evidence to the planner.

For an unestimated v1 plan, read `status` and claim a specific ready issue with `gh-multiagent claim PLAN KEY --repo OWNER/REPO --session SESSION`. A retry preserves the current owner.

When the host reports a catalogued model family such as `GPT-6`, keep that exact identity and pass an explicit usable `--capacity`. The router bounds it to the lowest supported variant in that family and checks all task capabilities. Use the same identity and capacity when reviewing. For idle boards, keep the original scope with `/ep --wait SECONDS`; a newly ready issue or eligible peer review can wake the session.
