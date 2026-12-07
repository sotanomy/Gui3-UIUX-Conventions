#!/usr/bin/env python3
"""Zero-Human GitHub Actions & Cloud-Ship Skill Scaffolder (`action_scaffolder.py`).

Installs the non-blocking GitHub Actions pit-crew and Claude Code Cloud release skill
into any repository initialized by `/cs` (`solution.py`) or healed by `fleet_ops.py`,
so sandboxed cloud/mobile sessions (Claude Code Android/Web, Codex, Copilot, Antigravity)
go from `claude/*` branch push -> rebase -> polyglot tests -> squash-merge -> 2x SHA-256
reproducible GitHub Release -> Milestone & Project closeout -> Drive sync with zero taps.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

WORKFLOW_REL_PATH = ".github/workflows/claude-cloud-autoland-release.yml"
CLOUD_SKILL_REL_PATH = ".claude/skills/cloud-ship/SKILL.md"
PITCREW_REL_PATH = ".github/workflows/ai-context-pitcrew.yml"
BOARD_GC_REL_PATH = ".github/workflows/board-gc-and-federation.yml"
SUPPORTED_PROFILES = ("plugin-control-plane", "gui3-uiux-monorepo")

_WORKFLOW_TEMPLATE = """# x-gh-multiagent-workflow-types: ["release-publish"]
# x-gh-multiagent-contract-schema: schemas/github-feature-contract.json
# x-gh-multiagent-repo-profile: __REPO_PROFILE__
name: "Cloud Agent Auto-Land & Zero-Human Release"

on:
  push:
    branches:
      - 'claude/**'
      - 'codex/**'
      - 'copilot/**'
      - 'antigravity/**'
      - 'main'
  workflow_run:
    # "Verify plugin" is the required check run; "Plugin checks" is the workflow that runs it.
    workflows: ["Verify plugin", "Plugin checks"]
    types: [completed]
  workflow_dispatch:
    inputs:
      release_tag:
        description: 'Optional release tag (e.g. v0.11.0) to cut from main'
        required: false
        type: string
      source_branch:
        description: 'Optional cloud agent branch (e.g. claude/ship-v010) to land first'
        required: false
        type: string
      project_number:
        description: 'Personal GitHub Project v2 number to close out'
        required: false
        default: '__PROJECT_NUM__'
        type: string

permissions:
  contents: write
  issues: write
  pull-requests: write
  checks: read
  actions: read

concurrency:
  group: cloud-autoland-release-${{ github.repository }}-${{ github.event_name }}-${{ github.event.workflow_run.head_branch || github.ref }}
  cancel-in-progress: false

env:
  DEFAULT_PROJECT_NUMBER: '__PROJECT_NUM__'
  GDRIVE_DEFAULT_INFO_SLOT: '__INFO_SLOT__'
  GDRIVE_DEFAULT_ZIP_SLOT: '__ZIP_SLOT__'

jobs:
  autoland-cloud-branch:
    name: "Rebase, Test & Land Cloud Agent Branch"
    if: ${{ (github.event_name == 'push' && github.ref_name != 'main') || (github.event_name == 'workflow_dispatch' && inputs.source_branch != '') }}
    runs-on: ubuntu-latest
    outputs:
      landed: ${{ steps.land.outputs.landed }}
      landed_sha: ${{ steps.land.outputs.landed_sha }}
      release_hint: ${{ steps.prep.outputs.release_hint }}
    steps:
      - name: "Checkout repository with full history"
        uses: actions/checkout@v4
        with:
          fetch-depth: 0
          token: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN || github.token }}

      - name: "Set up Python 3.12"
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: "Set up Node.js 24 (when package.json is present)"
        if: hashFiles('package.json') != ''
        uses: actions/setup-node@v4
        with:
          node-version: '24'

      - name: "Rebase onto main, check L5 guard & align release manifests"
        id: prep
        env:
          GH_TOKEN: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN || github.token }}
          TARGET_BRANCH: ${{ inputs.source_branch || github.ref_name }}
        run: |
          set -euo pipefail
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

          git fetch origin main "$TARGET_BRANCH" --tags
          git checkout -B "$TARGET_BRANCH" "origin/$TARGET_BRANCH"

          if git merge-base --is-ancestor HEAD origin/main; then
            echo "Branch $TARGET_BRANCH is already merged into origin/main."
            echo "skip=true" >> "$GITHUB_OUTPUT"
            exit 0
          fi
          echo "skip=false" >> "$GITHUB_OUTPUT"

          CHANGED=$(git diff --name-only origin/main...HEAD)
          HEAD_MSG=$(git log -1 --pretty=%B)
          if echo "$CHANGED" | grep -E '\\.spec\\.lean$' >/dev/null && ! echo "$HEAD_MSG" | grep -Fq '[human-approved-l5]'; then
            echo "::error::L5 formal specification (*.spec.lean) modified without [human-approved-l5]. Escalating."
            PR_NUM=$(gh pr list --state open --head "$TARGET_BRANCH" --json number -q '.[0].number' 2>/dev/null || true)
            if [ -n "$PR_NUM" ]; then
              gh label create "needs-human" --color "D93F0B" --description "Protected L5 formal path" --force || true
              gh pr edit "$PR_NUM" --add-label "needs-human" || true
            fi
            exit 1
          fi

          if ! git rebase origin/main; then
            git rebase --abort || true
            echo "::error::Automatic rebase of $TARGET_BRANCH onto origin/main hit a merge conflict."
            PR_NUM=$(gh pr list --state open --head "$TARGET_BRANCH" --json number -q '.[0].number' 2>/dev/null || true)
            if [ -n "$PR_NUM" ]; then
              gh label create "ai-fix" --color "FBCA04" --description "Autonomous conflict fix needed" --force || true
              gh pr edit "$PR_NUM" --add-label "ai-fix" || true
              gh pr comment "$PR_NUM" --body "Automated rebase onto \\`main\\` hit a conflict. Please rebase \\`$TARGET_BRANCH\\` onto \\`origin/main\\` and push." || true
            fi
            exit 1
          fi

          python3 - << 'PY'
          import json, os, pathlib, re, subprocess

          msg = subprocess.check_output(["git", "log", "-1", "--pretty=%B"], text=True)
          m = re.search(r"\\[release:\\s*v?(\\d+\\.\\d+\\.\\d+)\\]", msg, re.I)
          hint = m.group(1) if m else ""
          with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
              out.write(f"release_hint={hint}\\n")

          if not hint:
              raise SystemExit(0)

          dirty = False
          for toml_rel in ("plugins/github-multiagent/pyproject.toml", "pyproject.toml"):
              p = pathlib.Path(toml_rel)
              if p.is_file():
                  txt = p.read_text(encoding="utf-8")
                  new_txt = re.sub(r'(?m)^(version\\s*=\\s*")[^"]+(")', rf"\\g<1>{hint}\\2", txt, count=1)
                  if new_txt != txt:
                      p.write_text(new_txt, encoding="utf-8")
                      dirty = True

          for json_rel in (
              "plugins/github-multiagent/.claude-plugin/plugin.json",
              "plugins/github-multiagent/.codex-plugin/plugin.json",
              "plugins/github-multiagent/.cursor-plugin/plugin.json",
              "plugins/github-multiagent/.antigravity-plugin/plugin.json",
              "package.json",
          ):
              p = pathlib.Path(json_rel)
              if p.is_file():
                  data = json.loads(p.read_text(encoding="utf-8"))
                  if "version" in data and data["version"] != hint:
                      data["version"] = hint
                      p.write_text(json.dumps(data, indent=2) + "\\n", encoding="utf-8")
                      dirty = True

          for contract_rel in (
              "plugins/github-multiagent/src/gh_multiagent/schemas/github-feature-contract.json",
              "plugins/github-multiagent/skills/github-projects/scripts/gh_multiagent/schemas/github-feature-contract.json",
          ):
              contract_json = pathlib.Path(contract_rel)
              if contract_json.is_file():
                  data = json.loads(contract_json.read_text(encoding="utf-8"))
                  if "plugin_version" in data and data["plugin_version"] != hint:
                      data["plugin_version"] = hint
                      contract_json.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\\n", encoding="utf-8")
                      dirty = True

          contract_py = pathlib.Path("plugins/github-multiagent/skills/github-projects/scripts/gh_multiagent/contract.py")
          if contract_py.is_file():
              txt = contract_py.read_text(encoding="utf-8")
              new_txt = re.sub(r'("plugin_version"\\s*:\\s*")[^"]+(")', rf"\\g<1>{hint}\\2", txt, count=1)
              if new_txt != txt:
                  contract_py.write_text(new_txt, encoding="utf-8")
                  dirty = True

          gh_py = pathlib.Path("plugins/github-multiagent/src/gh_multiagent/integrations/github.py")
          if not gh_py.is_file():
              gh_py = pathlib.Path("plugins/github-multiagent/skills/github-projects/scripts/gh_multiagent/github.py")
          if gh_py.is_file():
              txt = gh_py.read_text(encoding="utf-8")
              new_txt = re.sub(r'("clientInfo"\\s*:\\s*\\{"name"\\s*:\\s*"github-multiagent",\\s*"version"\\s*:\\s*")[^"]+(")', rf"\\g<1>{hint}\\2", txt, count=1)
              if new_txt != txt:
                  gh_py.write_text(new_txt, encoding="utf-8")
                  dirty = True

          mcp_py = pathlib.Path("plugins/github-multiagent/skills/github-projects/scripts/mcp_server.py")
          if mcp_py.is_file():
              txt = mcp_py.read_text(encoding="utf-8")
              new_txt = re.sub(r'("serverInfo"\\s*:\\s*\\{"name"\\s*:\\s*"github-multiagent",\\s*"version"\\s*:\\s*")[^"]+(")', rf"\\g<1>{hint}\\2", txt, count=1)
              if new_txt != txt:
                  mcp_py.write_text(new_txt, encoding="utf-8")
                  dirty = True

          if dirty:
              # v0.14.0 layout: regenerate the embedded contract fallback, legacy shim copies and living docs.
              for tool, flag in (("tools/dev/contract_fallback.py", "--write"), ("tools/dev/shim_gen.py", "--write"),
                                 ("tools/dev/doc_gen.py", "--generate")):
                  if pathlib.Path(tool).is_file():
                      subprocess.run(["python3", tool, flag], check=True)
              subprocess.run(["git", "add", "-A"], check=True)
              subprocess.run(["git", "commit", "-m", f"chore(release): align version manifests to {hint}"], check=True)
          PY

      - name: "Blueprint pre-landing gate (blueprint_enforcer.py --verify-branch)"
        if: steps.prep.outputs.skip != 'true'
        run: |
          set -euo pipefail
          ENFORCER="plugins/github-multiagent/skills/github-projects/scripts/gh_multiagent/blueprint_enforcer.py"
          if [ -f "$ENFORCER" ]; then
            python3 "$ENFORCER" --verify-branch --workspace . --base origin/main --head HEAD
          else
            echo "skip: blueprint_enforcer.py not present"
          fi

      - name: "Run Polyglot Verification Suite (Python unittest + Contract + Node 24)"
        if: steps.prep.outputs.skip != 'true'
        run: |
          set -euo pipefail
          if [ -d "tests" ] && find tests -name 'test*.py' | grep -q .; then
            if [ -d "plugins/github-multiagent/skills/github-projects/scripts" ]; then
              PYTHONPATH="plugins/github-multiagent/skills/github-projects/scripts${PYTHONPATH:+:$PYTHONPATH}" python3 -m unittest discover -s tests -v
            else
              python3 -m unittest discover -s tests -v
            fi
          fi
          CONTRACT_PY="plugins/github-multiagent/skills/github-projects/scripts/gh_multiagent/contract.py"
          if [ -f "$CONTRACT_PY" ]; then
            python3 "$CONTRACT_PY" --self-check
          fi
          if [ -f "tools/dev/doc_gen.py" ] && [ -f "tools/dev/repo_doctor.py" ]; then
            PYTHONPATH="plugins/github-multiagent/skills/github-projects/scripts${PYTHONPATH:+:$PYTHONPATH}" python3 -m gh_multiagent docs --check --workspace .
            PYTHONPATH="plugins/github-multiagent/skills/github-projects/scripts${PYTHONPATH:+:$PYTHONPATH}" python3 -m gh_multiagent doctor --strict --workspace .
          fi
          if [ -f "package.json" ]; then
            if [ -f "package-lock.json" ]; then
              npm ci --offline --ignore-scripts --no-audit --no-fund || npm ci --ignore-scripts --no-audit --no-fund
            fi
            npm run check --if-present
            __NODE_VERIFY_CMD__
          fi

      - name: "Synchronously Land Verified Branch onto main"
        id: land
        if: steps.prep.outputs.skip != 'true'
        env:
          GH_TOKEN: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN || github.token }}
          HAS_PAT: ${{ (secrets.JUDGE_PAT || secrets.GH_TOKEN) != '' && 'true' || 'false' }}
          TARGET_BRANCH: ${{ inputs.source_branch || github.ref_name }}
        run: |
          set -euo pipefail
          HEAD_TITLE=$(git log -1 --pretty=%s)
          HEAD_BODY=$(git log origin/main..HEAD --pretty=format:"- %s (%h)%n%b")

          if [ "$HAS_PAT" = "true" ]; then
            git push origin "HEAD:refs/heads/$TARGET_BRANCH" --force-with-lease
            PR_NUM=$(gh pr list --state open --head "$TARGET_BRANCH" --base main --json number -q '.[0].number' || true)
            if [ -z "$PR_NUM" ]; then
              gh pr create --base main --head "$TARGET_BRANCH" --title "$HEAD_TITLE" --body "$HEAD_BODY" || true
              PR_NUM=$(gh pr list --state open --head "$TARGET_BRANCH" --base main --json number -q '.[0].number' || true)
            fi
            if [ -n "$PR_NUM" ]; then
              gh pr ready "$PR_NUM" 2>/dev/null || true
              if gh pr merge "$PR_NUM" --squash --admin --delete-branch || gh pr merge "$PR_NUM" --squash --delete-branch; then
                git fetch origin main
                LANDED_SHA=$(git rev-parse origin/main)
                echo "landed=true" >> "$GITHUB_OUTPUT"
                echo "landed_sha=$LANDED_SHA" >> "$GITHUB_OUTPUT"
                exit 0
              fi
            fi
          fi

          git fetch origin main
          git checkout -B main origin/main
          git merge --squash "$TARGET_BRANCH"
          git commit -m "$HEAD_TITLE" -m "$HEAD_BODY"
          if ! git push origin main; then
            echo "::warning title=NOT_LANDED::main refused the direct push (ruleset, no JUDGE_PAT/GH_TOKEN). Open a PR for $TARGET_BRANCH; it squash-merges and releases as soon as Verify plugin is green."
            echo "landed=false" >> "$GITHUB_OUTPUT"
            exit 0
          fi
          if ! git push origin --delete "$TARGET_BRANCH"; then
            echo "::warning::Landed, but branch $TARGET_BRANCH could not be deleted."
          fi
          LANDED_SHA=$(git rev-parse HEAD)
          echo "landed=true" >> "$GITHUB_OUTPUT"
          echo "landed_sha=$LANDED_SHA" >> "$GITHUB_OUTPUT"

  automerge-on-verify-green:
    name: "Instant Squash-Merge on Verify plugin Green (or Mobile Failure Alert)"
    if: ${{ github.event_name == 'workflow_run' && github.event.workflow_run.head_repository.full_name == github.repository }}
    runs-on: ubuntu-latest
    outputs:
      merged: ${{ steps.merge.outputs.merged }}
      merged_sha: ${{ steps.merge.outputs.merged_sha }}
      release_hint: ${{ steps.decide.outputs.release_hint }}
    steps:
      - name: "Checkout trusted main (never the PR head)"
        uses: actions/checkout@v4
        with:
          ref: main
          fetch-depth: 0
          persist-credentials: false

      - name: "Set up Python 3.12"
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: "Decide: merge, alert or skip (same-repo, non-draft, main, no needs-human, approved *.spec.lean)"
        id: decide
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          set -euo pipefail
          if [ ! -f tools/ops/release_audit_and_sync.py ]; then
            echo "::warning title=SKIPPED::tools/ops/release_audit_and_sync.py is not on main; Verify-green auto-merge is off."
            echo "action=skip" >> "$GITHUB_OUTPUT"
            exit 0
          fi
          python3 tools/ops/release_audit_and_sync.py automerge-decision \\
            --repo "$GITHUB_REPOSITORY" --event "$GITHUB_EVENT_PATH" --github-output "$GITHUB_OUTPUT"

      - name: "Squash-merge the green PR (gh pr merge, REST, verified git squash-push)"
        id: merge
        if: steps.decide.outputs.action == 'merge'
        env:
          GH_TOKEN: ${{ github.token }}
          PAT: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN }}
          PR_NUM: ${{ steps.decide.outputs.pr }}
          HEAD_SHA: ${{ steps.decide.outputs.head_sha }}
          HEAD_REF: ${{ steps.decide.outputs.head_ref }}
          SUBJECT: ${{ steps.decide.outputs.subject }}
        run: |
          set -euo pipefail
          merged_sha() {
            gh api "repos/$GITHUB_REPOSITORY/pulls/$PR_NUM" --jq 'select(.merged == true) | .merge_commit_sha'
          }
          if gh pr merge "$PR_NUM" --repo "$GITHUB_REPOSITORY" --squash --delete-branch --match-head-commit "$HEAD_SHA" --subject "$SUBJECT"; then
            echo "Merged PR #$PR_NUM with gh pr merge."
          elif gh api -X PUT "repos/$GITHUB_REPOSITORY/pulls/$PR_NUM/merge" -f merge_method=squash -f sha="$HEAD_SHA" -f commit_title="$SUBJECT"; then
            echo "Merged PR #$PR_NUM with the REST merge endpoint."
            if ! gh api -X DELETE "repos/$GITHUB_REPOSITORY/git/refs/heads/$HEAD_REF"; then
              echo "::warning::Merged, but branch $HEAD_REF could not be deleted."
            fi
          elif [ -n "$PAT" ]; then
            echo "::warning::API merges were refused; trying a verified git squash-push with JUDGE_PAT/GH_TOKEN."
            git config user.name "github-actions[bot]"
            git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
            git remote set-url origin "https://x-access-token:${PAT}@github.com/${GITHUB_REPOSITORY}.git"
            git fetch origin main "$HEAD_SHA"
            git checkout -B main origin/main
            git merge --squash "$HEAD_SHA"
            git commit -m "$SUBJECT"
            LOCAL=$(git rev-parse HEAD)
            git push origin "HEAD:refs/heads/main"
            REMOTE=$(git ls-remote origin refs/heads/main | cut -f1)
            if [ "$REMOTE" != "$LOCAL" ]; then
              echo "::error::Squash-push verification failed: origin/main is $REMOTE, expected $LOCAL."
              exit 1
            fi
            GH_TOKEN="$PAT" gh pr close "$PR_NUM" --repo "$GITHUB_REPOSITORY" --delete-branch --comment "Squash-pushed to main as $LOCAL after Verify plugin went green."
            echo "merged=true" >> "$GITHUB_OUTPUT"
            echo "merged_sha=$LOCAL" >> "$GITHUB_OUTPUT"
            exit 0
          else
            echo "::error::PR #$PR_NUM is green but every merge path was refused (no JUDGE_PAT/GH_TOKEN for the git fallback)."
            exit 1
          fi
          SHA=$(merged_sha)
          if [ -z "$SHA" ]; then
            echo "::error::GitHub does not report PR #$PR_NUM as merged."
            exit 1
          fi
          echo "merged=true" >> "$GITHUB_OUTPUT"
          echo "merged_sha=$SHA" >> "$GITHUB_OUTPUT"

      - name: "Label ai-fix & post the <= 15-line mobile failure alert"
        if: steps.decide.outputs.action == 'alert'
        env:
          GH_TOKEN: ${{ github.token }}
          PR_NUM: ${{ steps.decide.outputs.pr }}
          HEAD_SHA: ${{ steps.decide.outputs.head_sha }}
          HEAD_REF: ${{ steps.decide.outputs.head_ref }}
          CONCLUSION: ${{ steps.decide.outputs.conclusion }}
          POST_COMMENT: ${{ steps.decide.outputs.post_comment }}
          RUN_URL: ${{ github.event.workflow_run.html_url }}
          RUN_ID: ${{ github.event.workflow_run.id }}
        run: |
          set -euo pipefail
          gh label create "ai-fix" --repo "$GITHUB_REPOSITORY" --color "FBCA04" --description "Autonomous fix needed" --force
          gh api -X POST "repos/$GITHUB_REPOSITORY/issues/$PR_NUM/labels" -f "labels[]=ai-fix" > /dev/null
          if [ "$POST_COMMENT" != "true" ]; then
            echo "An alert for $HEAD_SHA is already on PR #$PR_NUM."
            exit 0
          fi
          FAILED_JOBS=()
          while IFS= read -r job; do
            [ -n "$job" ] && FAILED_JOBS+=(--failed-job "$job")
          done < <(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$RUN_ID/jobs?per_page=100" --jq '.jobs[] | select(.conclusion != "success" and .conclusion != "skipped" and .conclusion != null) | .name')
          python3 tools/ops/release_audit_and_sync.py failure-alert --pr "$PR_NUM" --conclusion "$CONCLUSION" \\
            --run-url "$RUN_URL" --head-sha "$HEAD_SHA" --branch "$HEAD_REF" "${FAILED_JOBS[@]}" > alert.md
          gh pr comment "$PR_NUM" --repo "$GITHUB_REPOSITORY" --body-file alert.md

  autorelease-main:
    name: "Cut Reproducible GitHub Release, Close Project #__PROJECT_NUM__ & Sync Drive"
    needs: [autoland-cloud-branch, automerge-on-verify-green]
    if: ${{ !cancelled() && ((github.event_name == 'push' && github.ref_name == 'main') || github.event_name == 'workflow_dispatch' || needs.autoland-cloud-branch.outputs.landed == 'true' || needs.automerge-on-verify-green.outputs.merged == 'true') }}
    runs-on: ubuntu-latest
    steps:
      - name: "Checkout latest main with tags"
        uses: actions/checkout@v4
        with:
          ref: main
          fetch-depth: 0
          token: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN || github.token }}

      - name: "Set up Python 3.12"
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: "Detect Target Release Version & Check Idempotency"
        id: detect
        env:
          GH_TOKEN: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN || github.token }}
          INPUT_TAG: ${{ inputs.release_tag }}
          HINT_VER: ${{ needs.autoland-cloud-branch.outputs.release_hint || needs.automerge-on-verify-green.outputs.release_hint }}
        run: |
          python3 - << 'PY'
          import json, os, pathlib, re, subprocess, tomllib

          raw = (os.environ.get("INPUT_TAG") or os.environ.get("HINT_VER") or "").strip()
          ver = raw.lstrip("v") if raw else ""

          if not ver:
              msg = subprocess.check_output(["git", "log", "-1", "--pretty=%B"], text=True)
              m = re.search(r"\\[release:\\s*v?(\\d+\\.\\d+\\.\\d+)\\]", msg, re.I)
              if m:
                  ver = m.group(1)

          if not ver:
              for toml_rel in ("plugins/github-multiagent/pyproject.toml", "pyproject.toml"):
                  p = pathlib.Path(toml_rel)
                  if p.is_file():
                      doc = tomllib.loads(p.read_text(encoding="utf-8"))
                      ver = doc.get("project", {}).get("version", "")
                      if ver:
                          break

          if not ver and pathlib.Path("package.json").is_file():
              ver = json.loads(pathlib.Path("package.json").read_text(encoding="utf-8")).get("version", "")

          if not ver or not re.fullmatch(r"\\d+\\.\\d+\\.\\d+(?:-[A-Za-z0-9.]+)?", ver):
              with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
                  out.write("should_release=false\\n")
              raise SystemExit(0)

          tag = f"v{ver}"
          force_dispatch = bool((os.environ.get("INPUT_TAG") or "").strip())
          rel_check = subprocess.run(
              ["gh", "release", "view", tag, "--json", "tagName,assets"],
              capture_output=True, text=True
          )
          if rel_check.returncode == 0 and not force_dispatch:
              assets = json.loads(rel_check.stdout).get("assets", [])
              if any(a.get("name", "").endswith(".zip") for a in assets):
                  with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
                      out.write("should_release=false\\n")
                  raise SystemExit(0)

          sha = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
          with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
              out.write("should_release=true\\n")
              out.write(f"version={ver}\\n")
              out.write(f"tag={tag}\\n")
              out.write(f"main_sha={sha}\\n")
          PY

      - name: "Verify main Tests (when triggered directly on main)"
        if: steps.detect.outputs.should_release == 'true' && needs.autoland-cloud-branch.outputs.landed != 'true'
        run: |
          set -euo pipefail
          if [ -d "tests" ] && find tests -name 'test*.py' | grep -q .; then
            if [ -d "plugins/github-multiagent/skills/github-projects/scripts" ]; then
              PYTHONPATH="plugins/github-multiagent/skills/github-projects/scripts${PYTHONPATH:+:$PYTHONPATH}" python3 -m unittest discover -s tests -v
            else
              python3 -m unittest discover -s tests -v
            fi
          fi
          if [ -f "tools/dev/doc_gen.py" ] && [ -f "tools/dev/repo_doctor.py" ]; then
            PYTHONPATH="plugins/github-multiagent/skills/github-projects/scripts${PYTHONPATH:+:$PYTHONPATH}" python3 -m gh_multiagent docs --check --workspace .
            PYTHONPATH="plugins/github-multiagent/skills/github-projects/scripts${PYTHONPATH:+:$PYTHONPATH}" python3 -m gh_multiagent doctor --strict --workspace .
          fi

      - name: "Build & Verify 2x Bit-Identical Reproducible Bundle (.zip + RELEASE-INFO.txt)"
        id: bundle
        if: steps.detect.outputs.should_release == 'true'
        env:
          VER: ${{ steps.detect.outputs.version }}
          TAG: ${{ steps.detect.outputs.tag }}
          MAIN_SHA: ${{ steps.detect.outputs.main_sha }}
          REPO_SLUG: ${{ github.repository }}
        run: |
          python3 - << 'PY'
          import hashlib, os, pathlib, subprocess, zipfile

          ver = os.environ["VER"]
          tag = os.environ["TAG"]
          sha = os.environ["MAIN_SHA"]
          repo_slug = os.environ["REPO_SLUG"]
          repo_short = repo_slug.split("/")[1]
          pkg_name = "github-multiagent" if pathlib.Path("plugins/github-multiagent").is_dir() else repo_short

          dist = pathlib.Path("dist")
          dist.mkdir(parents=True, exist_ok=True)
          zip_path = dist / f"{pkg_name}-{tag}.zip"
          info_path = dist / f"{pkg_name}-{tag}.RELEASE-INFO.txt"

          rb = pathlib.Path("scripts/release_bundle.py")
          used_script = False
          if rb.is_file():
              help_txt = subprocess.run(["python3", str(rb), "--help"], capture_output=True, text=True).stdout
              cmd = ["python3", str(rb)]
              if "output" in help_txt or "dist" in help_txt or "positional arguments" in help_txt:
                  cmd.append(str(dist))
              if "--verify-reproducible" in help_txt:
                  cmd.append("--verify-reproducible")
              if "--ref" in help_txt:
                  cmd.extend(["--ref", sha])
              if "--release-info" in help_txt:
                  cmd.append("--release-info")
              res = subprocess.run(cmd)
              if res.returncode == 0:
                  zips = sorted(dist.glob("*.zip"), key=lambda p: p.stat().st_mtime, reverse=True)
                  if zips:
                      zip_path = zips[0]
                      used_script = True
                  infos = sorted(dist.glob("*RELEASE-INFO*.txt"), key=lambda p: p.stat().st_mtime, reverse=True)
                  if infos:
                      info_path = infos[0]

          def build_deterministic_zip(dest: pathlib.Path) -> str:
              src_root = pathlib.Path("plugins/github-multiagent") if pathlib.Path("plugins/github-multiagent").is_dir() else pathlib.Path(".")
              tracked = subprocess.check_output(["git", "ls-files", str(src_root)], text=True).splitlines()
              files = sorted(
                  pathlib.Path(f) for f in tracked
                  if pathlib.Path(f).is_file() and not f.startswith("dist/")
              )
              with zipfile.ZipFile(dest, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
                  for fpath in files:
                      rel = fpath.relative_to(src_root) if src_root != pathlib.Path(".") else fpath
                      zi = zipfile.ZipInfo(f"{pkg_name}/{rel.as_posix()}", date_time=(1980, 1, 1, 0, 0, 0))
                      zi.compress_type = zipfile.ZIP_DEFLATED
                      zi.external_attr = (0o755 if os.access(fpath, os.X_OK) else 0o644) << 16
                      zi.create_system = 3
                      zf.writestr(zi, fpath.read_bytes())
              return hashlib.sha256(dest.read_bytes()).hexdigest()

          if not used_script or not zip_path.is_file():
              tmp1, tmp2 = dist / "_repro_1.zip", dist / "_repro_2.zip"
              h1, h2 = build_deterministic_zip(tmp1), build_deterministic_zip(tmp2)
              if h1 != h2:
                  raise RuntimeError(f"Reproducibility gate failed: {h1} != {h2}")
              tmp1.replace(zip_path)
              tmp2.unlink(missing_ok=True)

          sha256 = hashlib.sha256(zip_path.read_bytes()).hexdigest()
          if not info_path.is_file():
              commits = subprocess.check_output(["git", "log", "-10", "--pretty=format:- %h %s"], text=True).strip()
              info_path.write_text(
                  f"{pkg_name} {tag}\\n\\n"
                  f"Release: https://github.com/{repo_slug}/releases/tag/{tag}\\n"
                  f"Asset: {zip_path.name} ({zip_path.stat().st_size:,} bytes)\\n"
                  f"SHA-256: {sha256}\\n"
                  f"Revision: {sha} (main)\\n"
                  f"Reproducible: 2x bit-identical SHA-256 verified in GitHub Actions\\n\\n"
                  f"Recent commits:\\n{commits}\\n",
                  encoding="utf-8",
              )

          with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
              out.write(f"zip_path={zip_path.as_posix()}\\n")
              out.write(f"info_path={info_path.as_posix()}\\n")
              out.write(f"sha256={sha256}\\n")
          PY

      - name: "Build Release Matrix (core + schema packs, 2x reproducible)"
        id: matrix
        if: steps.detect.outputs.should_release == 'true'
        continue-on-error: true
        env:
          VER: ${{ steps.detect.outputs.version }}
          MAIN_SHA: ${{ steps.detect.outputs.main_sha }}
        run: |
          set -uo pipefail
          if [ ! -f tools/build/__main__.py ]; then
            echo "tools/build not present; using dist/ assets only."
            echo "ok=false" >> "$GITHUB_OUTPUT"
            exit 0
          fi
          if python3 -m tools.build --out-dir build/dist --version "$VER" --ref "$MAIN_SHA" --verify-reproducible; then
            echo "ok=true" >> "$GITHUB_OUTPUT"
            {
              echo "assets<<ASSET_LIST_EOF"
              find build/dist -type f | sort
              echo "ASSET_LIST_EOF"
            } >> "$GITHUB_OUTPUT"
          else
            echo "Release matrix build failed; falling back to dist/ assets."
            echo "ok=false" >> "$GITHUB_OUTPUT"
          fi

      - name: "Tag & Publish GitHub Release"
        if: steps.detect.outputs.should_release == 'true'
        env:
          GH_TOKEN: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN || github.token }}
          TAG: ${{ steps.detect.outputs.tag }}
          MAIN_SHA: ${{ steps.detect.outputs.main_sha }}
          ZIP_PATH: ${{ steps.bundle.outputs.zip_path }}
          INFO_PATH: ${{ steps.bundle.outputs.info_path }}
          SHA256: ${{ steps.bundle.outputs.sha256 }}
          MATRIX_OK: ${{ steps.matrix.outputs.ok }}
        run: |
          set -euo pipefail
          ASSETS=("$ZIP_PATH" "$INFO_PATH")
          if [ "${MATRIX_OK:-false}" = "true" ]; then
            ASSETS=()
            for f in build/dist/*; do [ -f "$f" ] && ASSETS+=("$f"); done
            for f in build/dist/packs/*.zip; do [ -f "$f" ] && ASSETS+=("$f"); done
          fi
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

          if ! git rev-parse -q --verify "refs/tags/$TAG" >/dev/null; then
            git tag -a "$TAG" "$MAIN_SHA" -m "Release $TAG (SHA-256: $SHA256)"
            git push origin "refs/tags/$TAG"
          fi

          if gh release view "$TAG" >/dev/null 2>&1; then
            gh release upload "$TAG" "${ASSETS[@]}" --clobber
          else
            gh release create "$TAG" "${ASSETS[@]}" \\
              --target "$MAIN_SHA" \\
              --title "$TAG" \\
              --generate-notes
          fi

      - name: "Clean Project #__PROJECT_NUM__ Views (lean-extendable 4-view profile)"
        if: steps.detect.outputs.should_release == 'true'
        continue-on-error: true
        env:
          GH_TOKEN: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN }}
          GITHUB_CLASSIC_TOKEN: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN }}
          HAS_PAT: ${{ (secrets.JUDGE_PAT || secrets.GH_TOKEN) != '' && 'true' || 'false' }}
          PROJECT_NUM: ${{ inputs.project_number || env.DEFAULT_PROJECT_NUMBER }}
        run: |
          set -euo pipefail
          if [ "$HAS_PAT" != "true" ]; then
            echo "::warning title=SKIPPED_MISSING_SECRET::Neither JUDGE_PAT nor GH_TOKEN is configured; Project #$PROJECT_NUM views were not cleaned."
            exit 0
          fi
          SCRIPTS="plugins/github-multiagent/skills/github-projects/scripts"
          if [ -d "$SCRIPTS" ]; then export PYTHONPATH="$SCRIPTS${PYTHONPATH:+:$PYTHONPATH}"; fi
          python3 -m gh_multiagent board --repo "$GITHUB_REPOSITORY" --board "delivery=$PROJECT_NUM" --board "planning=$PROJECT_NUM" --profile lean-extendable --apply --retire

      - name: "Truthful Release Sync Audit (labels, milestone, Project #__PROJECT_NUM__, 4 Drive slots)"
        id: audit
        if: steps.detect.outputs.should_release == 'true'
        env:
          GH_TOKEN: ${{ github.token }}
          JUDGE_PAT: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN }}
          GDRIVE_SA_JSON: ${{ secrets.GDRIVE_SA_JSON }}
          GDRIVE_ACCESS_TOKEN: ${{ secrets.GDRIVE_ACCESS_TOKEN }}
          TAG: ${{ steps.detect.outputs.tag }}
          MATRIX_OK: ${{ steps.matrix.outputs.ok }}
          PROJECT_NUM: ${{ inputs.project_number || env.DEFAULT_PROJECT_NUMBER }}
        run: |
          set -uo pipefail
          if [ ! -f tools/ops/release_audit_and_sync.py ]; then
            echo "::warning title=SKIPPED::tools/ops/release_audit_and_sync.py is not in this repository; no sync audit."
            echo "audit_rc=0" >> "$GITHUB_OUTPUT"
            echo "audit_file=" >> "$GITHUB_OUTPUT"
            exit 0
          fi
          RELEASE_DIR="build/dist"
          if [ "${MATRIX_OK:-false}" != "true" ]; then RELEASE_DIR="dist"; fi
          mkdir -p build/dist
          python3 tools/ops/release_audit_and_sync.py run-release-sync \\
            --repo "$GITHUB_REPOSITORY" --tag "$TAG" --project "$PROJECT_NUM" --workspace . \\
            --release-dir "$RELEASE_DIR" \\
            --out "build/dist/release-sync-audit-$TAG.json" \\
            --receipt "build/release-sync-receipt-$TAG.md" \\
            --step-summary "$GITHUB_STEP_SUMMARY"
          RC=$?
          echo "audit_rc=$RC" >> "$GITHUB_OUTPUT"
          echo "audit_file=build/dist/release-sync-audit-$TAG.json" >> "$GITHUB_OUTPUT"

      - name: "Attach release-sync-audit JSON (14th asset) & append the receipt to the Release notes"
        if: steps.detect.outputs.should_release == 'true' && steps.audit.outputs.audit_file != ''
        env:
          GH_TOKEN: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN || github.token }}
          TAG: ${{ steps.detect.outputs.tag }}
          AUDIT_FILE: ${{ steps.audit.outputs.audit_file }}
        run: |
          set -euo pipefail
          gh release upload "$TAG" "$AUDIT_FILE" --clobber
          gh release view "$TAG" --json body --jq .body > build/release-notes-old.md
          python3 tools/ops/release_audit_and_sync.py merge-notes --notes build/release-notes-old.md \\
            --receipt "build/release-sync-receipt-$TAG.md" --out build/release-notes-new.md
          gh release edit "$TAG" --notes-file build/release-notes-new.md

      - name: "Fail the run when any audited side effect FAILED"
        if: steps.detect.outputs.should_release == 'true' && steps.audit.outputs.audit_rc != '0'
        env:
          AUDIT_RC: ${{ steps.audit.outputs.audit_rc }}
        run: |
          echo "::error::The release sync audit recorded FAILED steps (exit $AUDIT_RC); see the receipt in the run summary and release notes."
          exit 1
"""

_PITCREW_TEMPLATE = r"""# x-gh-multiagent-workflow-types: ["pit-crew"]
# x-gh-multiagent-contract-schema: schemas/github-feature-contract.json
# x-gh-multiagent-repo-profile: __REPO_PROFILE__
name: "AI Context Pit-Crew (Layer A knowledge + Layer B release A/B profile)"

# Zero pull_request / issues triggers: the pit-crew never blocks or comments on PRs.
on:
  push:
    branches:
      - 'main'
  release:
    types: [published]
  schedule:
    - cron: '17 */6 * * *'
  workflow_dispatch:

permissions:
  contents: write

concurrency:
  group: ai-context-pitcrew-${{ github.repository }}-${{ github.event_name }}
  cancel-in-progress: true

jobs:
  snapshot:
    name: "Refresh origin/ai-context knowledge (Project #__PROJECT_NUM__)"
    runs-on: ubuntu-latest
    steps:
      - name: "Checkout repository"
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: "Set up Python 3.12"
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: "Debounce (a newer run cancels this one)"
        if: github.event_name != 'release'
        run: sleep 20

      - name: "Layer A: board snapshot, AST code graph, GRAPH_REPORT.md and STACK_DOCS/"
        env:
          GH_TOKEN: ${{ secrets.JUDGE_PAT || github.token }}
          PROJECT_NUMBER: '__PROJECT_NUM__'
        run: |
          set -uo pipefail
          SCRIPTS="plugins/github-multiagent/skills/github-projects/scripts"
          if [ -d "$SCRIPTS" ]; then export PYTHONPATH="$SCRIPTS${PYTHONPATH:+:$PYTHONPATH}"; fi
          OUT="$RUNNER_TEMP/ai-context-tree"
          mkdir -p "$OUT"
          git fetch origin ai-context:refs/remotes/origin/ai-context 2>/dev/null || true
          if git rev-parse -q --verify refs/remotes/origin/ai-context >/dev/null; then
            # Keep Layer B history and the v0.15.0 polyglot sidecar outputs that this snapshot does not rebuild.
            for keep in releases telemetry missions fuzz-fixtures HARDWARE_SPECS STACK_DOCS/lockfiles CROSS_LANG_MAP.md LAST_CI_FAILURE.md CODE_GRAPH.json; do
              git archive refs/remotes/origin/ai-context "$keep" 2>/dev/null | tar -x -C "$OUT" 2>/dev/null || true
            done
          fi
          PLAN_ARGS=""
          for plan in plans/*.plan.json; do
            if [ -f "$plan" ]; then PLAN_ARGS="$PLAN_ARGS --plan $plan"; fi
          done
          python3 -m gh_multiagent pitcrew build --root . --out "$OUT" $PLAN_ARGS --generated-from "$GITHUB_SHA" || echo "skip: pitcrew unavailable"
          if [ ! -s "$OUT/board-snapshot.json" ]; then
            python3 -m gh_multiagent federate --mode snapshot $PLAN_ARGS --generated-from "$GITHUB_SHA" --out "$OUT/board-snapshot.json" || echo "skip: federate unavailable"
          fi
          if [ -s "$OUT/board-snapshot.json" ]; then
            echo "SNAPSHOT_READY=true" >> "$GITHUB_ENV"
          else
            echo "No snapshot produced; leaving ai-context untouched."
          fi

      - name: "Layer B: interleaved same-VM prev_tag vs new_tag A/B profile"
        if: github.event_name == 'release' && env.SNAPSHOT_READY == 'true'
        env:
          NEW_TAG: ${{ github.event.release.tag_name }}
        run: |
          set -uo pipefail
          SCRIPTS="plugins/github-multiagent/skills/github-projects/scripts"
          if [ -d "$SCRIPTS" ]; then export PYTHONPATH="$SCRIPTS${PYTHONPATH:+:$PYTHONPATH}"; fi
          PREV_TAG=$(git describe --tags --abbrev=0 "${NEW_TAG}^" 2>/dev/null || true)
          if [ -z "$PREV_TAG" ]; then echo "skip: no previous tag"; exit 0; fi
          git worktree add --detach "$RUNNER_TEMP/prev" "$PREV_TAG"
          git worktree add --detach "$RUNNER_TEMP/new" "$NEW_TAG"
          BENCH="python3 -m compileall -q -f ."
          python3 -m gh_multiagent pitcrew build --root . --out "$RUNNER_TEMP/ai-context-tree" \
            --tag "$NEW_TAG" --prev-tag "$PREV_TAG" --rounds 5 \
            --prev-cmd "cd $RUNNER_TEMP/prev && $BENCH" --new-cmd "cd $RUNNER_TEMP/new && $BENCH" || echo "skip: A/B profile unavailable"

      - name: "Publish orphan origin/ai-context with --force-with-lease (never main)"
        if: env.SNAPSHOT_READY == 'true'
        run: |
          set -uo pipefail
          SCRIPTS="plugins/github-multiagent/skills/github-projects/scripts"
          if [ -d "$SCRIPTS" ]; then export PYTHONPATH="$SCRIPTS${PYTHONPATH:+:$PYTHONPATH}"; fi
          export GIT_AUTHOR_NAME="github-actions[bot]" GIT_COMMITTER_NAME="github-actions[bot]"
          export GIT_AUTHOR_EMAIL="41898282+github-actions[bot]@users.noreply.github.com" GIT_COMMITTER_EMAIL="41898282+github-actions[bot]@users.noreply.github.com"
          python3 -m gh_multiagent pitcrew publish --workspace . --tree "$RUNNER_TEMP/ai-context-tree" --push \
            || echo "skip: lease lost to a newer snapshot"
"""

_BOARD_GC_TEMPLATE = r"""# x-gh-multiagent-workflow-types: ["pit-crew"]
# x-gh-multiagent-contract-schema: schemas/github-feature-contract.json
# x-gh-multiagent-repo-profile: __REPO_PROFILE__
name: "Board View GC & Federation Shard Check"

on:
  schedule:
    - cron: '43 3 * * 1'
  workflow_dispatch:
    inputs:
      apply:
        description: 'Apply GC instead of the default report-only dry run'
        required: false
        default: 'false'
        type: string

permissions:
  contents: read
  issues: write

concurrency:
  group: board-gc-federation-${{ github.repository }}
  cancel-in-progress: true

jobs:
  gc-and-federation:
    name: "View GC (lean-extendable) & shard rollover report for Project #__PROJECT_NUM__"
    runs-on: ubuntu-latest
    steps:
      - name: "Checkout repository"
        uses: actions/checkout@v4

      - name: "Set up Python 3.12"
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: "Run view GC and federation shard rollover check"
        env:
          GH_TOKEN: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN || github.token }}
          HAS_PAT: ${{ (secrets.JUDGE_PAT || secrets.GH_TOKEN) != '' && 'true' || 'false' }}
          GITHUB_CLASSIC_TOKEN: ${{ secrets.JUDGE_PAT || secrets.GH_TOKEN }}
          PROJECT_NUMBER: '__PROJECT_NUM__'
          APPLY: ${{ inputs.apply || 'false' }}
          PROJECT_SHARD_COUNTS: ${{ vars.PROJECT_SHARD_COUNTS }}
        run: |
          set -uo pipefail
          if [ "$HAS_PAT" != "true" ]; then
            echo "Neither JUDGE_PAT nor GH_TOKEN is configured; running in report-only mode."
            APPLY=false
          fi
          SCRIPTS="plugins/github-multiagent/skills/github-projects/scripts"
          if [ -d "$SCRIPTS" ]; then export PYTHONPATH="$SCRIPTS${PYTHONPATH:+:$PYTHONPATH}"; fi
          APPLY_FLAG=""
          if [ "$APPLY" = "true" ]; then APPLY_FLAG="--apply"; fi
          RETIRE_FLAG=""
          if [ "$APPLY" = "true" ]; then RETIRE_FLAG="--retire"; fi
          python3 -m gh_multiagent board --repo "$GITHUB_REPOSITORY" --board "delivery=$PROJECT_NUMBER" --board "planning=$PROJECT_NUMBER" --profile lean-extendable $APPLY_FLAG $RETIRE_FLAG || echo "skip: view GC unavailable"
          python3 -m gh_multiagent federate --mode rollover-plan --counts "${PROJECT_SHARD_COUNTS:-0}" || echo "skip: federate rollover unavailable"
"""


def _assert_no_symlink_components(root: Path, rel_path: str) -> Path:
    rel = Path(rel_path)
    if rel.is_absolute() or ".." in rel.parts:
        raise ValueError(f"Action destination escapes workspace: {rel_path}")
    cur = root
    for part in rel.parts[:-1]:
        cur = cur / part
        if cur.is_symlink():
            raise ValueError(f"Refusing to traverse or write through symlink: {cur}")
        if cur.exists() and not cur.is_dir():
            raise ValueError(f"Expected a directory above {root / rel}: {cur}")
    dest = root / rel
    if dest.is_symlink():
        raise ValueError(f"Refusing to traverse or write through symlink: {dest}")
    if dest.exists() and not dest.is_file():
        raise ValueError(f"Expected a regular file or absent destination: {dest}")
    resolved_dest = dest.resolve(strict=False)
    if not resolved_dest.is_relative_to(root):
        raise ValueError(f"Action destination escapes workspace: {dest}")
    return dest


def render_autoland_release_workflow(
    *,
    profile: str = "plugin-control-plane",
    project_number: int = 4,
    info_slot_id: str = "1HWmTNiSho2CyvBc4M-JHPdxzFzJSGs-7",
    zip_slot_id: str = "1i5ZeRJExMAxQpwaf-ExCw03d3RghrDHa",
) -> str:
    """Render contract-compliant `.github/workflows/claude-cloud-autoland-release.yml`."""
    if profile not in SUPPORTED_PROFILES:
        raise ValueError(f"Unknown repo profile {profile!r}; allowed: {SUPPORTED_PROFILES}.")
    if type(project_number) is not int or project_number < 1:
        raise ValueError(f"project_number must be a positive integer (got {project_number!r}).")

    node_verify_cmd = (
        "npm run verify:all -- --base origin/main"
        if profile == "gui3-uiux-monorepo"
        else "npm test --if-present"
    )
    return (
        _WORKFLOW_TEMPLATE
        .replace("__REPO_PROFILE__", profile)
        .replace("__PROJECT_NUM__", str(project_number))
        .replace("__INFO_SLOT__", info_slot_id)
        .replace("__ZIP_SLOT__", zip_slot_id)
        .replace("__NODE_VERIFY_CMD__", node_verify_cmd)
    )


def _render_simple(template: str, profile: str, project_number: int) -> str:
    if profile not in SUPPORTED_PROFILES:
        raise ValueError(f"Unknown repo profile {profile!r}; allowed: {SUPPORTED_PROFILES}.")
    if type(project_number) is not int or project_number < 1:
        raise ValueError(f"project_number must be a positive integer (got {project_number!r}).")
    return template.replace("__REPO_PROFILE__", profile).replace("__PROJECT_NUM__", str(project_number))


def render_pitcrew_workflow(*, profile: str = "plugin-control-plane", project_number: int = 4) -> str:
    """Render `.github/workflows/ai-context-pitcrew.yml` (debounced ai-context snapshot maintainer)."""
    return _render_simple(_PITCREW_TEMPLATE, profile, project_number)


def render_board_gc_workflow(*, profile: str = "plugin-control-plane", project_number: int = 4) -> str:
    """Render `.github/workflows/board-gc-and-federation.yml` (report-only view GC and shard rollover check)."""
    return _render_simple(_BOARD_GC_TEMPLATE, profile, project_number)


def render_cloud_ship_skill(*, project_number: int = 4) -> str:
    """Render `.claude/skills/cloud-ship/SKILL.md` teaching Claude Code Cloud (Android/Web) zero-tap releases."""
    if type(project_number) is not int or project_number < 1:
        raise ValueError(f"project_number must be a positive integer (got {project_number!r}).")
    return f"""---
name: cloud-ship
description: Ship features and publish GitHub Releases end-to-end from Claude Code Cloud (Android/Web) without asking the human to merge PRs or click Publish Release.
---

# Cloud-Ship Protocol (Claude Code Web & Android Zero-Human Release)

In Claude Code Cloud (Web or Android), direct `git push origin main` and `gh release create` are blocked by the cloud sandbox, **so `.github/workflows/claude-cloud-autoland-release.yml` finishes the merge, tag, GitHub Release, Project #{project_number} closeout, and Drive sync automatically whenever you push a `claude/*` branch.**

## Mandatory Steps (Never Ask the User to Merge or Publish Manually)

1. **Run Tests Locally First:** Ensure `python3 -m unittest discover -s tests -v` (and `npm test` if `package.json` exists) pass 100% in your working tree.
2. **Declare the Target Release Version:**
   - Bump `pyproject.toml` / `package.json` (and plugin manifests) to `<X.Y.Z>`, **AND** include `[release: v<X.Y.Z>]` in your final commit message (the GitHub Action automatically aligns any secondary manifest files).
3. **Push Your `claude/*` Branch:**
   ```bash
   git push -u origin HEAD
   ```
   *(If `GH_TOKEN` is available, you may optionally open a PR, or skip PR creation—the Action creates and squash-merges it automatically.)*
4. **Verify Release Live via Git Proxy (Works Even Without `GH_TOKEN`):**
   Poll `git ls-remote --tags origin` until `refs/tags/v<X.Y.Z>` appears (typically 45–90 seconds):
   ```bash
   for i in $(seq 1 18); do
     if git ls-remote --tags origin "refs/tags/v<X.Y.Z>" | grep -q "v<X.Y.Z>"; then
       echo "RELEASE_LIVE: v<X.Y.Z>"
       break
     fi
     sleep 10
   done
   ```
5. **Report Completion:** Once `refs/tags/v<X.Y.Z>` appears on `origin`, report the live GitHub Release URL (`https://github.com/<owner>/<repo>/releases/tag/v<X.Y.Z>`). Never instruct the human to manually click Merge or Publish Release on GitHub.
"""

# ------------------------------------------------------------------------------------------------ v0.15.0 polyglot pack

SIDECAR_SCRIPT_REL_PATH = ".github/scripts/gh_multiagent_polyglot.py"
CLAUDE_MD_REL_PATH = "CLAUDE.md"
BRIDGE_START = "<!-- gh-multiagent:ai-context-bridge:start -->"
BRIDGE_END = "<!-- gh-multiagent:ai-context-bridge:end -->"
POOL_PROVIDERS = ("gemini", "openai", "claude", "copilot")
DEFAULT_POOL_ORDER = "gemini,openai,claude,copilot"
PACK_ALIASES = {"control-plane": "control-plane-autoland", "control-plane-autoland": "control-plane-autoland",
                "polyglot-sidecar": "polyglot-zero-block-sidecar", "polyglot-zero-block-sidecar": "polyglot-zero-block-sidecar"}
PACK_CHOICES = ("control-plane", "polyglot-sidecar", "all")
SIDECAR_WORKFLOWS = (
    ".github/workflows/01-epic-mission-scout.yml",
    ".github/workflows/02-parallel-cone-workers.yml",
    ".github/workflows/03-continuous-polyglot-sync.yml",
    ".github/workflows/04-ci-failure-forensics.yml",
    ".github/workflows/05-release-checkpoint-polyglot.yml",
    ".github/workflows/06-month-end-batch-fuzzer.yml",
)

_SIDECAR_HEADER = """# x-gh-multiagent-workflow-types: ["__WTYPE__"]
# x-gh-multiagent-contract-schema: schemas/github-feature-contract.json
# x-gh-multiagent-repo-profile: __REPO_PROFILE__
# x-gh-multiagent-action-pack: polyglot-zero-block-sidecar
"""

_SIDECAR_SETUP = """      - name: "Checkout repository"
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: "Set up Python 3.12"
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'
"""

_SIDECAR_PUBLISH = """      - name: "Publish to orphan origin/ai-context (lease-protected overlay, never main)"
        env:
          MESSAGE: __MESSAGE__
        run: |
          set -euo pipefail
          if [ -z "$(find "$RUNNER_TEMP/ai-context-out" -type f 2>/dev/null | head -n 1)" ]; then
            echo "Nothing to publish."
            exit 0
          fi
          python3 .github/scripts/gh_multiagent_polyglot.py publish --workspace . --src "$RUNNER_TEMP/ai-context-out" --message "$MESSAGE"
"""

_SCOUT_TEMPLATE = _SIDECAR_HEADER + """name: "01 · Epic Mission Scout (Zero-Block polyglot sidecar)"

# $0 by default: the AST graph and cones are deterministic; POOL_ORDER providers are used only when their key exists.
# Zero pull_request / issues triggers.
on:
  workflow_dispatch:
    inputs:
      mission:
        description: 'Mission title (becomes missions/<slug>/)'
        required: true
        type: string
      details:
        description: 'Mission details, acceptance and constraints'
        required: false
        type: string

permissions:
  contents: write
  actions: read

concurrency:
  group: polyglot-mission-scout-${{ github.repository }}
  cancel-in-progress: false

jobs:
  scout:
    name: "Graphify .sv + .py + .ts and write MISSION_CTX.md (<= 8 KB) + cones.json"
    runs-on: ubuntu-latest
    env:
      POOL_ORDER: '__POOL_ORDER__'
      GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
      OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
      ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
      COPILOT_TOKEN: ${{ secrets.GH_TOKEN }}
    steps:
""" + _SIDECAR_SETUP + """
      - name: "Resolve the model pool (GEMINI_API_KEY solo-ready; OPENAI/ANTHROPIC auto-enabled when present)"
        run: python3 .github/scripts/gh_multiagent_polyglot.py pool

      - name: "Mission context and cones"
        env:
          MISSION: ${{ inputs.mission }}
          DETAILS: ${{ inputs.details }}
        run: |
          set -euo pipefail
          OUT="$RUNNER_TEMP/ai-context-out"
          mkdir -p "$OUT"
          python3 .github/scripts/gh_multiagent_polyglot.py graph --root . --out "$OUT"
          python3 .github/scripts/gh_multiagent_polyglot.py mission --root . --title "$MISSION" --details "$DETAILS" --out "$OUT"

""" + _SIDECAR_PUBLISH.replace("__MESSAGE__", "'chore(ai-context): mission scout'")

_CONE_TEMPLATE = _SIDECAR_HEADER + """name: "02 · Parallel Cone Workers (fenced, gated, green-only auto-merge)"

# Each dispatch is one isolated worker/<cone>-<run> branch. Changes outside allowed_paths fail the run before any PR,
# and only a green $0 gate (verilator lint, py_compile + unittest/pytest, tsc --noEmit) opens an auto-merge PR.
on:
  workflow_dispatch:
    inputs:
      cone:
        description: 'Cone slug from missions/<slug>/cones.json'
        required: true
        type: string
      allowed_paths:
        description: 'Comma-separated glob fence, e.g. rtl/uart/**,tests/uart/**'
        required: true
        type: string
      task:
        description: 'What the worker must change inside the fence'
        required: false
        type: string
      command:
        description: 'Optional deterministic command to run instead of the model pool'
        required: false
        type: string

permissions:
  contents: write
  pull-requests: write

concurrency:
  group: polyglot-cone-${{ github.repository }}-${{ inputs.cone }}
  cancel-in-progress: false

jobs:
  cone:
    name: "Fenced cone worker"
    runs-on: ubuntu-latest
    env:
      POOL_ORDER: '__POOL_ORDER__'
      GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
      OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
      ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
      COPILOT_TOKEN: ${{ secrets.GH_TOKEN }}
      CONE: ${{ inputs.cone }}
      ALLOWED_PATHS: ${{ inputs.allowed_paths }}
      TASK: ${{ inputs.task }}
      WORKER_COMMAND: ${{ inputs.command }}
    steps:
""" + _SIDECAR_SETUP + """
      - name: "Isolated worker/<cone>-<run> branch"
        run: |
          set -euo pipefail
          SLUG=$(printf '%s' "$CONE" | tr -c 'A-Za-z0-9-' '-' | cut -c1-40)
          echo "WORKER_BRANCH=worker/${SLUG}-${GITHUB_RUN_ID}" >> "$GITHUB_ENV"
          echo "BASE_SHA=$(git rev-parse HEAD)" >> "$GITHUB_ENV"
          git switch -c "worker/${SLUG}-${GITHUB_RUN_ID}"

      - name: "Apply the cone task (command or POOL_ORDER model diff)"
        run: python3 .github/scripts/gh_multiagent_polyglot.py worker --root . --task "$TASK" --allowed "$ALLOWED_PATHS" --command "$WORKER_COMMAND"

      - name: "Hard allowed_paths fence"
        run: python3 .github/scripts/gh_multiagent_polyglot.py fence --root . --base "$BASE_SHA" --allowed "$ALLOWED_PATHS"

      - name: "Install $0 gate tools only for languages present"
        run: |
          set -uo pipefail
          if [ -n "$(git ls-files '*.sv' '*.v' | head -n 1)" ]; then sudo apt-get update -qq && sudo apt-get install -y -qq verilator; fi
          if [ -f tsconfig.json ]; then npm install --no-save --silent typescript && echo "$PWD/node_modules/.bin" >> "$GITHUB_PATH"; fi
          if [ -f pytest.ini ] || [ -f conftest.py ] || grep -q 'tool.pytest' pyproject.toml 2>/dev/null; then python3 -m pip install -q pytest cocotb; fi

      - name: "Pre-PR gate: verilator --lint-only -Wall (-I from .svh), py_compile + unittest/pytest, tsc --noEmit"
        run: python3 .github/scripts/gh_multiagent_polyglot.py gate --root .

      - name: "Green-only PR with squash auto-merge"
        env:
          GH_TOKEN: ${{ secrets.GH_TOKEN || github.token }}
        run: |
          set -euo pipefail
          git add -A
          if git diff --cached --quiet; then
            echo "No change inside the fence; no PR."
            exit 0
          fi
          git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -q -m "feat(cone/$CONE): $TASK"
          git push -u origin "$WORKER_BRANCH"
          BASE_BRANCH="${GITHUB_REF_NAME}"
          URL=$(gh pr create --base "$BASE_BRANCH" --head "$WORKER_BRANCH" --title "cone/$CONE: ${TASK:-worker change}" --body "Fenced cone worker run $GITHUB_RUN_ID; allowed_paths: $ALLOWED_PATHS; gate green.")
          gh pr merge "$URL" --auto --squash || echo "Auto-merge is not enabled for this repository; PR left open: $URL"
"""

_SYNC_TEMPLATE = _SIDECAR_HEADER + """name: "03 · Continuous Polyglot Sync (debounced main push)"

on:
  push:
    branches:
      - 'main'
  workflow_dispatch:

permissions:
  contents: write
  actions: read

concurrency:
  group: polyglot-sync-${{ github.repository }}
  cancel-in-progress: true

jobs:
  sync:
    name: "AST graph, CROSS_LANG_MAP.md, HARDWARE_SPECS/ and lockfile-only STACK_DOCS/"
    if: ${{ !contains(github.event.head_commit.message, '[skip ci]') }}
    runs-on: ubuntu-latest
    steps:
""" + _SIDECAR_SETUP + """
      - name: "Debounce (a newer push cancels this run)"
        if: github.event_name == 'push'
        run: sleep 30

      - name: "Build the $0 polyglot knowledge tree"
        run: |
          set -euo pipefail
          mkdir -p "$RUNNER_TEMP/ai-context-out"
          python3 .github/scripts/gh_multiagent_polyglot.py sync --root . --out "$RUNNER_TEMP/ai-context-out"

""" + _SIDECAR_PUBLISH.replace("__MESSAGE__", "'chore(ai-context): continuous polyglot sync [skip ci]'")

_FORENSICS_TEMPLATE = _SIDECAR_HEADER + """name: "04 · CI Failure Forensics ($0 when green)"

on:
  workflow_run:
    workflows: ["CI", "Tests", "Verify", "Verify plugin", "Plugin checks"]
    types: [completed]

permissions:
  contents: write
  actions: read

concurrency:
  group: polyglot-forensics-${{ github.repository }}
  cancel-in-progress: true

jobs:
  forensics:
    name: "Slice the failed log into a 5-line LAST_CI_FAILURE.md"
    if: github.event.workflow_run.conclusion == 'failure'
    runs-on: ubuntu-latest
    steps:
""" + _SIDECAR_SETUP + """
      - name: "tail -n 150 of the failed jobs' log"
        env:
          GH_TOKEN: ${{ github.token }}
          RUN_ID: ${{ github.event.workflow_run.id }}
          RUN_URL: ${{ github.event.workflow_run.html_url }}
          HEAD_SHA: ${{ github.event.workflow_run.head_sha }}
          WF_NAME: ${{ github.event.workflow_run.name }}
        run: |
          set -uo pipefail
          mkdir -p "$RUNNER_TEMP/ai-context-out"
          gh run view "$RUN_ID" --repo "$GITHUB_REPOSITORY" --log-failed 2>/dev/null | tail -n 150 > "$RUNNER_TEMP/failed.log" || true
          python3 .github/scripts/gh_multiagent_polyglot.py forensics --log "$RUNNER_TEMP/failed.log" --out "$RUNNER_TEMP/ai-context-out" \\
            --workflow "$WF_NAME" --run-url "$RUN_URL" --head-sha "$HEAD_SHA"

""" + _SIDECAR_PUBLISH.replace("__MESSAGE__", "'chore(ai-context): last CI failure'")

_CHECKPOINT_TEMPLATE = _SIDECAR_HEADER + """name: "05 · Release Checkpoint (prev_tag vs new_tag on one VM)"

on:
  release:
    types: [published]
  push:
    tags:
      - 'v*'
      - 'wave-*'
  workflow_dispatch:
    inputs:
      tag:
        description: 'Tag to checkpoint'
        required: true
        type: string

permissions:
  contents: write
  actions: read

concurrency:
  group: polyglot-checkpoint-${{ github.repository }}-${{ github.event.release.tag_name || inputs.tag || github.ref_name }}
  cancel-in-progress: true

jobs:
  checkpoint:
    name: "PERF_REPORT, SECURITY_MIGRATION and REFACTOR_TARGETS"
    runs-on: ubuntu-latest
    env:
      NEW_TAG: ${{ github.event.release.tag_name || inputs.tag || github.ref_name }}
    steps:
""" + _SIDECAR_SETUP + """
      - name: "Mount prev_tag and new_tag side by side"
        run: |
          set -euo pipefail
          git fetch --tags --force --quiet
          PREV_TAG=$(git describe --tags --abbrev=0 "${NEW_TAG}^" 2>/dev/null || true)
          echo "PREV_TAG=$PREV_TAG" >> "$GITHUB_ENV"
          git worktree add --detach "$RUNNER_TEMP/new" "$NEW_TAG"
          if [ -n "$PREV_TAG" ]; then git worktree add --detach "$RUNNER_TEMP/prev" "$PREV_TAG"; fi

      - name: "Emit releases/<tag>/ reports"
        run: |
          set -euo pipefail
          mkdir -p "$RUNNER_TEMP/ai-context-out"
          PREV_ARGS=""
          if [ -n "$PREV_TAG" ]; then PREV_ARGS="--prev $RUNNER_TEMP/prev --prev-tag $PREV_TAG"; fi
          python3 .github/scripts/gh_multiagent_polyglot.py checkpoint --new "$RUNNER_TEMP/new" --tag "$NEW_TAG" $PREV_ARGS --out "$RUNNER_TEMP/ai-context-out"

""" + _SIDECAR_PUBLISH.replace("__MESSAGE__", "'chore(ai-context): release checkpoint'")

_FUZZER_TEMPLATE = _SIDECAR_HEADER + """name: "06 · Month-End Batch Fuzzer (surplus credits, cocotb + JSON-Schema boundaries)"

on:
  schedule:
    - cron: "0 2 24-30 * *"
  workflow_dispatch:

permissions:
  contents: write
  actions: read

concurrency:
  group: polyglot-fuzzer-${{ github.repository }}
  cancel-in-progress: true

jobs:
  fuzz:
    name: "Boundary stimulus pack in fuzz-fixtures/"
    runs-on: ubuntu-latest
    env:
      POOL_ORDER: '__POOL_ORDER__'
      GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
      OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
      ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
      COPILOT_TOKEN: ${{ secrets.GH_TOKEN }}
    steps:
""" + _SIDECAR_SETUP + """
      - name: "cocotb port-boundary vectors and JSON-Schema boundary instances"
        run: |
          set -euo pipefail
          mkdir -p "$RUNNER_TEMP/ai-context-out"
          python3 .github/scripts/gh_multiagent_polyglot.py fuzz --root . --out "$RUNNER_TEMP/ai-context-out"

""" + _SIDECAR_PUBLISH.replace("__MESSAGE__", "'chore(ai-context): month-end fuzz fixtures'")

_SIDECAR_TEMPLATES = {
    SIDECAR_WORKFLOWS[0]: ("polyglot-sidecar", _SCOUT_TEMPLATE),
    SIDECAR_WORKFLOWS[1]: ("cone-worker", _CONE_TEMPLATE),
    SIDECAR_WORKFLOWS[2]: ("polyglot-sidecar", _SYNC_TEMPLATE),
    SIDECAR_WORKFLOWS[3]: ("polyglot-sidecar", _FORENSICS_TEMPLATE),
    SIDECAR_WORKFLOWS[4]: ("polyglot-sidecar", _CHECKPOINT_TEMPLATE),
    SIDECAR_WORKFLOWS[5]: ("polyglot-sidecar", _FUZZER_TEMPLATE),
}

BRIDGE_BODY = """## Turn 1: read `origin/ai-context` first (gh-multiagent)

Before scanning the tree, read the Zero-Block sidecar knowledge on the orphan `ai-context` branch:

```bash
git fetch --quiet origin ai-context 2>/dev/null || true
git show origin/ai-context:LAST_CI_FAILURE.md 2>/dev/null
git show origin/ai-context:CROSS_LANG_MAP.md 2>/dev/null | head -n 80
git ls-tree --name-only origin/ai-context missions/ 2>/dev/null
```

- `missions/<slug>/MISSION_CTX.md` (at most 8 KB) and `cones.json` hold the mission brief and the disjoint `allowed_paths` cones.
- `HARDWARE_SPECS/`, `STACK_DOCS/lockfiles/`, `releases/<tag>/` and `fuzz-fixtures/` are generated; read them, never edit them.
- Stay inside your cone's `allowed_paths`; never commit to `ai-context` from a session, the workflows own it."""


def parse_pool_order(raw: str | None) -> str:
    order = [p.strip().lower() for p in (raw or DEFAULT_POOL_ORDER).split(",") if p.strip()]
    if not order or len(set(order)) != len(order) or any(p not in POOL_PROVIDERS for p in order):
        raise ValueError(f"--pool-order {raw!r} must list unique providers from {POOL_PROVIDERS}.")
    return ",".join(order)


def resolve_packs(pack: str) -> tuple[str, ...]:
    if pack == "all":
        return ("control-plane-autoland", "polyglot-zero-block-sidecar")
    if pack not in PACK_ALIASES:
        raise ValueError(f"Unknown action pack {pack!r}; choose from {PACK_CHOICES} (or a canonical pack id).")
    return (PACK_ALIASES[pack],)


def render_sidecar_script() -> str:
    """The stdlib helper installed as `.github/scripts/gh_multiagent_polyglot.py` (byte-identical to the module)."""
    return (Path(__file__).resolve().parents[1] / "runtime/polyglot_sidecar.py").read_text(encoding="utf-8")


def render_sidecar_workflow(rel_path: str, *, profile: str = "plugin-control-plane", pool_order: str = DEFAULT_POOL_ORDER) -> str:
    if profile not in SUPPORTED_PROFILES:
        raise ValueError(f"Unknown repo profile {profile!r}; allowed: {SUPPORTED_PROFILES}.")
    wtype, template = _SIDECAR_TEMPLATES[rel_path]
    return (template.replace("__WTYPE__", wtype).replace("__REPO_PROFILE__", profile)
            .replace("__POOL_ORDER__", parse_pool_order(pool_order)))


def bridge_block() -> str:
    return f"{BRIDGE_START}\n{BRIDGE_BODY}\n{BRIDGE_END}\n"


def merge_claude_md(existing: str | None, *, agents_md: bool = False) -> str:
    """Insert or refresh the marker-delimited bridge; every byte outside the markers is preserved."""
    block = bridge_block()
    if existing is None:
        return ("@AGENTS.md\n\n" if agents_md else "") + block
    if BRIDGE_START in existing and BRIDGE_END in existing and existing.index(BRIDGE_START) < existing.index(BRIDGE_END):
        start = existing.index(BRIDGE_START)
        end = existing.index(BRIDGE_END) + len(BRIDGE_END)
        tail = existing[end:]
        return existing[:start] + block.rstrip("\n") + (tail if tail else "\n")
    if not existing or existing.endswith("\n\n"):
        sep = ""
    elif existing.endswith("\n"):
        sep = "\n"
    else:
        sep = "\n\n"
    return existing + sep + block


def list_actions() -> dict:
    """Catalog of installable action packs (`gh-multiagent list-actions`)."""
    packs = [
        {"id": "control-plane-autoland", "alias": "control-plane",
         "files": [WORKFLOW_REL_PATH, PITCREW_REL_PATH, BOARD_GC_REL_PATH, CLOUD_SKILL_REL_PATH], "claude_md_bridge": False},
        {"id": "polyglot-zero-block-sidecar", "alias": "polyglot-sidecar",
         "files": [*SIDECAR_WORKFLOWS, SIDECAR_SCRIPT_REL_PATH], "claude_md_bridge": True,
         "default_pool_order": DEFAULT_POOL_ORDER},
    ]
    return {"ok": True, "packs": packs, "pack_choices": list(PACK_CHOICES), "pool_providers": list(POOL_PROVIDERS)}


def render_action_files(
    *,
    profile: str = "plugin-control-plane",
    project_number: int = 4,
    pack: str = "control-plane",
    pool_order: str = DEFAULT_POOL_ORDER,
) -> dict[str, str]:
    """Return mapping of repo-relative file paths to deterministic contents (CLAUDE.md is merged, not listed)."""
    files: dict[str, str] = {}
    packs = resolve_packs(pack)
    if "control-plane-autoland" in packs:
        files.update({
            WORKFLOW_REL_PATH: render_autoland_release_workflow(profile=profile, project_number=project_number),
            CLOUD_SKILL_REL_PATH: render_cloud_ship_skill(project_number=project_number),
            PITCREW_REL_PATH: render_pitcrew_workflow(profile=profile, project_number=project_number),
            BOARD_GC_REL_PATH: render_board_gc_workflow(profile=profile, project_number=project_number),
        })
    if "polyglot-zero-block-sidecar" in packs:
        if type(project_number) is not int or project_number < 1:
            raise ValueError(f"project_number must be a positive integer (got {project_number!r}).")
        for rel in SIDECAR_WORKFLOWS:
            files[rel] = render_sidecar_workflow(rel, profile=profile, pool_order=pool_order)
        files[SIDECAR_SCRIPT_REL_PATH] = render_sidecar_script()
    return files


def scaffold_repo_actions(
    workspace: Path | str,
    *,
    profile: str = "plugin-control-plane",
    project_number: int = 4,
    apply: bool = False,
    pack: str = "control-plane",
    pool_order: str = DEFAULT_POOL_ORDER,
) -> dict:
    """Check or materialize zero-human GitHub Actions and `.claude/skills/cloud-ship` in `workspace`.

    Packs including `polyglot-sidecar` also merge the CLAUDE.md `origin/ai-context` bridge between its markers."""
    raw_ws = Path(workspace)
    if raw_ws.is_symlink():
        raise ValueError(f"Refusing to traverse or write through symlink: {raw_ws}")
    if raw_ws.exists() and not raw_ws.is_dir():
        raise ValueError(f"Expected a workspace directory: {raw_ws}")
    root = raw_ws.resolve(strict=False)
    expected = render_action_files(profile=profile, project_number=project_number, pack=pack, pool_order=pool_order)
    if "polyglot-zero-block-sidecar" in resolve_packs(pack):
        claude_md = _assert_no_symlink_components(root, CLAUDE_MD_REL_PATH)
        current_md = claude_md.read_text(encoding="utf-8") if claude_md.is_file() else None
        expected[CLAUDE_MD_REL_PATH] = merge_claude_md(current_md, agents_md=(root / "AGENTS.md").is_file())

    validated_targets: list[tuple[str, Path, str]] = []
    for rel_path, content in sorted(expected.items()):
        target = _assert_no_symlink_components(root, rel_path)
        validated_targets.append((rel_path, target, content))

    drifts: list[dict[str, str]] = []
    written: list[str] = []

    for rel_path, target, content in validated_targets:
        current = target.read_text(encoding="utf-8") if target.is_file() else None
        if current != content:
            reason = "missing" if current is None else "content_drift"
            if apply:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(content, encoding="utf-8")
                written.append(rel_path)
            else:
                drifts.append({"path": rel_path, "reason": reason})

    return {
        "ok": len(drifts) == 0,
        "clean": len(drifts) == 0,
        "profile": profile,
        "project_number": project_number,
        "pack": pack,
        "pool_order": parse_pool_order(pool_order),
        "mode": "apply" if apply else "check",
        "files_checked": len(expected),
        "written": written,
        "drifts": drifts,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Scaffold or drift-check Zero-Human Cloud Auto-Land & Release Actions.")
    parser.add_argument("--workspace", type=Path, default=Path("."), help="Repository checkout root")
    parser.add_argument("--profile", choices=SUPPORTED_PROFILES, default="plugin-control-plane")
    parser.add_argument("--project", type=int, default=4, help="Personal GitHub Project v2 number")
    parser.add_argument("--pack", choices=PACK_CHOICES, default="control-plane", help="Action pack to install")
    parser.add_argument("--pool-order", default=DEFAULT_POOL_ORDER, help="Model pool order, e.g. gemini,openai,claude,copilot")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--apply", action="store_true", help="Write workflow and cloud-ship skill files")
    mode.add_argument("--check", action="store_true", help="Verify zero drift without writing")
    mode.add_argument("--list", action="store_true", help="List the installable action packs")
    args = parser.parse_args(argv)
    if args.list:
        print(json.dumps(list_actions(), indent=2))
        return 0

    report = scaffold_repo_actions(
        args.workspace,
        profile=args.profile,
        project_number=args.project,
        apply=args.apply,
        pack=args.pack,
        pool_order=args.pool_order,
    )
    print(json.dumps(report, indent=2))
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
