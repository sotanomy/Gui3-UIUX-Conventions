# 03 · 0014 tooling review · exact replay

Executor 03's own fixtures and harness for reviewing `0014-04-gui3-coverage-intake.zip` (14,176 B, SHA-256 `e45a2718d2dffc579fc28e15e65edd0fb5d0e32a6579caf90cf153e64f5323ad`) and `package-routes.r5.json` (15,803 B, SHA-256 `4937f4fd95bcbf79863003fc65fc8c1d28be21815d5b69812fec116e6d613772`). Nothing here is an owner deliverable. Every commit built by `build-fixtures.sh` is a **local simulation** made from the real 0013 objects.

Executed on Linux x86_64 with Node v24.22.3, Git 2.43.0, Python 3.13.18 and Playwright Chromium 158.0.8127.36. PowerShell was not executed.

## Layout

Use one empty work directory `W`. Put the downloads in `W/git-inputs`, `W/inputs` and `W/dev-files` as below. Run every command from outside the extracted tool directory.

| Directory | Contents |
| --- | --- |
| `W/inputs/` | the verifier ZIP and `package-routes.r5.json` |
| `W/git-inputs/` | 4 r5 part ZIPs, both 01 patches, 02 runner bundle (digests in `prepare-real.sh`) |
| `W/real0013/` | `owner1.json` = `0013-01-frozen-manifest-v1.1.0.json` (b42b5d25…), `owner2.json` = `0013-02-frozen-manifest.json` (78f07c62…) |
| `W/dev-files/` | the 26 Dev files from the route manifest, each saved under its `devFileId` as filename |
| `W/fx/` | built by `build-fixtures.sh`. The 11 manifests in `fixtures/manifests/` must be byte-identical to the rebuilt ones |

## Commands

```bash
W=$PWD; export PATH=/path/to/node24/bin:$PATH
sha256sum inputs/0014-04-gui3-coverage-intake.zip inputs/package-routes.r5.json
mkdir clean-01 && (cd clean-01 && unzip -q ../inputs/0014-04-gui3-coverage-intake.zip)
node --check clean-01/intake.mjs                                   # expect exit 0
GIT_CONFIG_GLOBAL=/dev/null node --test clean-01/test/intake.test.mjs   # expect exit 0, 14 pass
bash harness/prepare-real.sh "$W/git-inputs" "$W/real-repo"         # expect "real 0013 objects OK"
bash harness/build-fixtures.sh "$W/real-repo/objects" "$W/real0013" "$W/fx"
(cd fx/manifests && sha256sum *) | diff - <(cd fixtures/manifests && sha256sum *)   # expect no output
python3 -I harness/run-cases.py "$(command -v node)" "$W/clean-01/intake.mjs" "$W" "$W/cases.json" 3
python3 -I harness/check-routes.py inputs/package-routes.r5.json real-repo/objects dev-files \
  --runner-rev c7140d0b512d9b12865852d7520783072ad8a027              # expect exit 0, 206/206
node harness/atlas-smoke.cjs inputs/package-routes.r5.json dev-files "$W/atlas-smoke.json"   # browser, separate
```

`run-cases.py` prints one line per case, `MATCH` or `DIFFER`. On the reviewed ZIP, 15 cases match. **G1 and G2 differ**: expected 1, observed 0 (finding F-03-010). A fixed verifier must return 1 on G1 and G2 and leave the other 15 unchanged.

Route negative controls: copy `dev-files` to a new directory, then replace **only** the named file. Each control must exit 1, except the duplicate, which must exit 0.

| Control | Change in the copy | Expected |
| --- | --- | --- |
| sub-wrong-charts | `1broCqF9…` ← `Charts-Atlas-0.1.0.html` (Drive `1D6-g_sfD2K3LQh3o1PionzMg27ZCRFo6`, 408,085 B) | 1 |
| sub-bridge-for-charts | `1broCqF9…` ← bytes of `1B-FOaPM…` (Bridge Atlas) | 1 |
| swap-tree-table | swap `1GkBHf6y…` and `1PZKVL8m…` | 1 |
| missing-charts | delete `1broCqF9…` | 1 |
| samesize-tamper | one byte of `</html>` in `1broCqF9…` changed, size kept | 1 |
| dup-release-parent | `1broCqF9…` ← `GUI3-Charts-Atlas-0.1.0.html` (Drive `1yfIm3rTp4MQlURIWw9Qe5p16XGZ3UX2C`, byte-identical) | 0 |
