# Iteration 0015 · Executor 04 · Released Atlas preflight

**Released baseline verified with a packaging gap.** A clean offline consumer resolved all five exports and checked all 11 script-free casebook pages. Removing the same page in throwaway copies made the checker exit 1 for both the installed pack and the offline ZIP. All 176 archive-relative links resolved in the offline ZIP. In the installed alpha.1 tarball, 22 links point to the live HTML file shipped only in the separate ZIP.

## Input revisions

Checked 2026-12-02T09:33:47Z (UTC). Linux x86_64, Node 24.22.3, npm 11.19.1 and Git 2.56.1. [Executor 04 assignment](https://docs.google.com/document/d/1ciQlOx6Q8byArgAhVKERqiboQ_KZyQ2Vs-hKbkozibs/edit) · [Phase 0 blueprint](https://docs.google.com/document/d/19jPej14a-Fi-eiM7rHxqrsn5gmlOQmbJsbvxqXKG4Rw/edit)

| Input | Actual bytes | Actual SHA-256 |
| --- | ---: | --- |
| [GUI3-Iteration-0015-Atlas-Design-Review.zip](https://drive.google.com/file/d/1frjewKgwhA3DvSb92BhqGq1cxImqVCp2/view) | 6,697,448 | `8bd64e6225c5850161a7f655399bae2e21b5108792dcb85513d721d34e46c831` |
| [gui3-atlas-framework-0.1.0-alpha.1.tgz](https://drive.google.com/file/d/1xTAKqctanHyoJ7ZM1Di1NH7ezofDxF8J/view) | 128,165 | `586562476e5bc697260705d6d72266336146de9b8f0f2bba7ca4419ea925950c` |
| [GUI3-Atlas-Framework-Offline.zip](https://drive.google.com/file/d/1quh8OmGpvzPXZmA9GZKaU3PRJwHgQJgZ/view) | 209,211 | `acc891d1d2bb7be2a9dee723c61629b54567cf5ba964b905c5933dbe2fc37b50` |
| [GUI3-Atlas-Framework-Developer-Kit.zip](https://drive.google.com/file/d/1xqbS0mVBGP9XjSviCNWNEQN1afRnEWxU/view) | 979,445 | `49fbc71a16e6ec5a9bf679b43600e8d4f3dc13270d98ea8ea427b260d8775431` |
| [gui3-r5.bundle](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view) | 22,312,256 | `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32` |
| Rebuilt `START-HERE.html` | 1,121,315 | `403eaf77d6944891051d8496adf7e1e0ad3b7e47a3a3b92902eebd5a21f8536d` |

Reconstructed and verified the full r5 bundle using these downloaded ZIPs. The raw member digests are in `baseline-routes.json`.

| Transport | ZIP bytes | ZIP SHA-256 |
| --- | ---: | --- |
| [GUI3-r5-full-bundle-part-01-of-04.zip](https://drive.google.com/file/d/1l64TPEZXzfbAcDv0OEHT1eFmfUUAjZ9s/view) | 6,004,205 | `4d1e13c3cc9dfa9fce4727e8f8c96e8335d4724821753b9703c3a37575110071` |
| [GUI3-r5-full-bundle-part-02-of-04.zip](https://drive.google.com/file/d/1pV-uHrB39YmoCpLFYVuHFdwwZm2UrYCL/view) | 6,000,126 | `51421e76da8b652b8b97c299073799b653ebeb53c6b0f6f3254bae55c1963cf5` |
| [GUI3-r5-full-bundle-part-03-of-04.zip](https://drive.google.com/file/d/103Vark_-qrK6msZwgNaVfIN1Z1b7P7oH/view) | 6,000,126 | `cb5eba79e1935b802ff463d81fdda3fe2c3cde1c3a6ea4ffbb9bd45d7df480fc` |
| [GUI3-r5-full-bundle-part-04-of-04.zip](https://drive.google.com/file/d/1ObMJp_zyvXuwGfamZtexffcJz4dQuNMu/view) | 4,312,382 | `618ebb60b69202baa5e426f5bedecfc56f3b174f34dfdecaff5940e3ed3b7c28` |

Clean r5 tag `release/repo-2026-12-01-r5`, commit `6db2fa4720dd21761ae8a3631e52c732efa4282a`, tree `a388390d65d9bb4f3720c91554321b701d8497e8`. **No changed paths against r5**. Only the smoke checker and this baseline evidence were authored, outside the checkout. Shared compatibility pins were not edited.

Start kit lock SHA-256 `92ccd300ca6b343977ec5ebcf1798304ec933504b70c99766fabaec10e6c7cbf`. Clean consumer generated lock SHA-256 `f499dd180cde674c470aeacf1d6eb038b460ddf6313d0c071b51fe12c8755231`. npm started with empty, isolated caches. Provider-side cache and transfer telemetry was unmeasured.

## Observed results

The published npm identity is `@gui3/atlas-framework@0.1.0-alpha.1`. The actual ESM import loaded both component functions. The root declaration re-exported `AtlasCase` and `AtlasState` as types.

| Export | Resolved installed path |
| --- | --- |
| `.` | `dist/index.js` |
| `./styles.css` | `src/styles.css` |
| `./registry` | `registry/atlas-framework.registry.json` |
| `./package.json` | `package.json` |
| `./casebook` | `casebook/registry.json` |

`baseline-routes.json` records every case and state, its original hash route, static fixture values, focus expectation, exact standalone page bytes and SHA-256, and the matching editable source path and digest. The three specimen TSX files match the pinned r5 checkout and the verified start kit byte for byte.

| Source | Verified static states |
| --- | --- |
| `demo/RegisterCase.tsx` | `stored`, `pending`, `applied` |
| `demo/FocusCase.tsx` | `ready`, `confirm`, `cleared` |
| `demo/track-settings/TrackSettings.tsx` | `closed`, `open`, `invalid`, `committed`, `cancelled` |

The installed and ZIP indexes and all 11 standalone pages match byte for byte. The checker verifies fixture markup, relative targets and anchors, and the absence of script tags and inline event handlers. Strict mode on unmodified alpha.1 fails because `casebook/index.html` links to `../gui3-atlas-framework.html#case=register-draft&state=stored`, but the npm tarball omits the live HTML. The separate ZIP has that target and passes every local link check. The explicit alpha.1-only baseline flag exposes the gap and cannot mask a missing page or be used for alpha.2.

### Commands and exits

The start kit, released offline ZIP and four part ZIPs were extracted with `unzip -q`, exit 0. The first npm install omitted the transitive React DOM peer and exited 1 with `ENOTCACHED`. A second, clean consumer and empty cache used the complete pinned tarball set. There are no unresolved peers in `npm ls --all`.

```bash
# From start-kit/ with a newly created empty cache
node verify-members.mjs                                           # 0, 41 members
npm_config_cache="$PWD/../kit-empty-cache" npm ci --offline --ignore-scripts --no-audit --no-fund  # 0
npm run build                                                    # 0
sha256sum START-HERE.html                                         # 0, pinned digest

# From 04 work directory after extracting the transport ZIPs
node r5-parts/reassemble-r5.mjs                                    # 0
git clone --no-local --branch release/repo-2026-12-01-r5 r5-parts/gui3-r5.bundle r5  # 0
git -C r5 bundle verify "$PWD/r5-parts/gui3-r5.bundle"               # 0
git -C r5 rev-parse HEAD 'HEAD^{tree}'                             # 0
npm --prefix r5 run check                                         # 0, 13 identities
npm --prefix r5 test                                              # 0, 5 tests

# From consumer-verified/ with a minimal private manifest and a new empty cache
npm_config_cache="$PWD/../consumer-verified-empty-cache" npm install --offline --ignore-scripts --no-audit --no-fund --save-exact \
  ../inputs/gui3-atlas-framework-0.1.0-alpha.1.tgz ../start-kit/vendor/gui3-tokens-0.4.0.tgz \
  ../start-kit/vendor/gui3-ux-core-0.1.0.tgz ../start-kit/vendor/react-19.2.0.tgz \
  ../start-kit/vendor/react-dom-19.2.0.tgz ../start-kit/vendor/scheduler-0.27.0.tgz  # 0
npm ls --all                                                     # 0

# From 04 work directory, with the offline ZIP extracted to released-demo/
node consumer-smoke.mjs --consumer consumer-verified --offline released-demo \
  --source r5/packages/gui3-atlas-framework --version 0.1.0-alpha.1 \
  --allow-alpha1-pack-live-gap --output baseline-replay.json       # 0
cp -a consumer-verified mutant-installed
rm mutant-installed/node_modules/@gui3/atlas-framework/casebook/pages/register-draft--pending.html
node consumer-smoke.mjs --consumer mutant-installed --offline released-demo \
  --version 0.1.0-alpha.1 --allow-alpha1-pack-live-gap              # 1, missing installed page
cp -a released-demo mutant-offline
rm mutant-offline/atlas-casebook/pages/register-draft--pending.html
node consumer-smoke.mjs --consumer consumer-verified --offline mutant-offline \
  --version 0.1.0-alpha.1 --allow-alpha1-pack-live-gap              # 1, missing offline page
node consumer-smoke.mjs --consumer consumer-verified --offline released-demo \
  --version 0.1.0-alpha.1                                         # 1, known alpha.1 live HTML omission
```

## Open gates

- **A15-OFFLINE / GOV-COV-001.** 04 owns packed and offline candidate checks. 03 independently reviews the exact freeze. The rule mapping, expected outcome, runnable negative controls and tested revision are in `baseline-routes.json`. No case was retired. [Coverage rule](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit#heading=h.hv5lyv6szre2)
- This run checked script-free markup and local paths. The start kit's rendered browser results are planner evidence. Executor 04 did not independently exercise the live routes, keyboard or theme here. The local Chromium wrapper lacked its executable, and Playwright’s browser download returned “Site Unavailable.” Browser network requests and page errors are unmeasured.
- Alpha.2 integration needs the actual owner layout choice, 01's `01-shell.patch` and `01-shell-handoff.md`, and 02's `02-interactions.patch` and `02-interactions-handoff.md`. This is a baseline receipt, not a candidate freeze.

## Next action

Match the owner choice and verify both patch digests, base and scopes. Integrate on clean r5 and preserve all five export paths and 11 state IDs. Make alpha.2's local live-state links work without the baseline exception. Rebuild twice, replay the packed and dedicated offline Atlas, and record browser route, focus, theme and provenance evidence. Use N07 alpha.5 for standalone Atlas and retain alpha.3 for shared Charts, Tree, Table and Forms. File the exact download IDs, bytes, SHA-256, commit, tree and changed paths for 03. Dev filing is gated by 03's matching verdict and matrix. Latest Standard and shared deployment stay unchanged.
