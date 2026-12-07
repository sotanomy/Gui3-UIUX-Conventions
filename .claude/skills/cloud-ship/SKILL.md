---
name: cloud-ship
description: Ship features and publish GitHub Releases end-to-end from Claude Code Cloud (Android/Web) without asking the human to merge PRs or click Publish Release.
---

# Cloud-Ship Protocol (Claude Code Web & Android Zero-Human Release)

In Claude Code Cloud (Web or Android), direct `git push origin main` and `gh release create` are blocked by the cloud sandbox, **so `.github/workflows/claude-cloud-autoland-release.yml` finishes the merge, tag, GitHub Release, Project #7 closeout, and Drive sync automatically whenever you push a `claude/*` branch.**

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
