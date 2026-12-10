#!/usr/bin/env bash
# Posts one stage line to the release epic (the "(Epic)" issue of the milestone titled "vX.Y.Z ·" for package.json's version).
# Best effort: long-running workflows report progress to a GitHub issue and never fail because the comment could not be posted.
set -uo pipefail
stage="${1:?stage text}"
repo="${GITHUB_REPOSITORY:?}"
ver="v$(node -p "require('./package.json').version" 2>/dev/null || echo 0)"
epic=$(gh api "repos/$repo/issues?state=all&per_page=100&sort=created&direction=desc" \
  --jq "[.[]|select(.pull_request==null)|select((.title|endswith(\"(Epic)\")) and ((.milestone.title // \"\")|startswith(\"$ver \")))][0].number" 2>/dev/null || true)
[ -n "${epic:-}" ] && [ "$epic" != "null" ] || { echo "epic-progress: no epic for $ver, skipped"; exit 0; }
run="${GITHUB_SERVER_URL:-https://github.com}/$repo/actions/runs/${GITHUB_RUN_ID:-0}"
gh api -X POST "repos/$repo/issues/$epic/comments" \
  -f body="**$ver progress** ($(date -u +%H:%M) UTC): $stage · [workflow run]($run)" >/dev/null 2>&1 \
  && echo "epic-progress: #$epic <- $stage" || echo "epic-progress: comment failed (ignored)"
exit 0
