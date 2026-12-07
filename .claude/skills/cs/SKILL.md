---
name: cs
description: Run /cs to initialize a solution with a personal GitHub Project, linked repositories, a milestone and human-owned tasks for tokens, API keys and secrets.
---

In Kimi Code, `/skill:cs` loads this workflow. Use `python3 "${KIMI_SKILL_DIR}/../github-projects/scripts/gh-multiagent.py"` for the bundled command in the target checkout.

Use this skill to create a solution before implementation planning. For example, `/cs atlas --repo atlas-api --repo atlas-web --secret atlas-api:DEPLOY_TOKEN --human octocat`. The solution name identifies the primary repository. Each `--repo` names another repository under the same personal account. Use `--project NUMBER` if the operator selected an existing Project. New repositories default to private. Use `--public` only for an explicit request to create public repositories.

1. Use the supplied solution name, related repositories and credential **names**. Ask for a solution name when missing. When credentials have yet to be identified, use the default human task to confirm requirements. Secret values belong in the repository's GitHub Actions settings. A human enters them directly.
2. Run the bundled `../github-projects/scripts/gh-multiagent.py cs` with Python 3.10+ and the literal arguments. Resolve the script relative to this skill. The command works outside a checkout. Pass the session's stable ID as `--session ID` for a live run. A requested `--preview` is an offline operation.
3. For `initialized`, report the Project number, repository links, boards, milestone, manual issues and assignee. The `handoff` is pinned to the initialization plan. Verification becomes eligible after the human closes the required setup issues as completed. The `solution_handoff` opens the shared board across repositories. Use its Project number with `/cp --repo OWNER/COMPONENT --project NUMBER` for each component's work.
4. For `publish-plan`, use the cp skill's planning PR workflow to publish the returned manifest at the indicated path on the primary repository's default branch. After merge, rerun the same cs arguments and session. After an interruption use the recorded session and inputs to resume.
5. With `--setup-actions` (recommended for new solutions) `/cs` also scaffolds the zero-human autoland release and pit-crew workflows (`setup-actions`: `claude-cloud-autoland-release.yml`, `ai-context-pitcrew.yml`, `board-gc-and-federation.yml` and `.claude/skills/cloud-ship/SKILL.md`), so later `/solo` and `/cr` runs take the cloud fast-path.
