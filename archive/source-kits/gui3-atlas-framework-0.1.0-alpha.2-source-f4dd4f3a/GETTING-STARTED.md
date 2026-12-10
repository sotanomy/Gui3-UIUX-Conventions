# GUI3 Atlas Framework · Iteration 0015 · Executor 03 review kit

This source kit is for standalone @gui3/atlas-framework@0.1.0-alpha.2 review. Installing it does not select a Latest Standard version or change a shared host.

## Rebuild without networking

Extract the source ZIP, then extract GUI3-Atlas-Framework-0.1.0-alpha.2-Toolchain.zip into the same directory. Both ZIPs supply files in the same vendor/ directory. Use Node 24 LTS and an empty npm cache. In gui3-atlas-framework/ run these commands in order.

    npm ci --offline --ignore-scripts --no-audit --no-fund --strict-peer-deps
    npm run build
    npm run casebook
    npm test
    npm pack --offline
    npm run demo -- --tarball ./gui3-atlas-framework-0.1.0-alpha.2.tgz

Open demo/gui3-atlas-framework.html next to demo/atlas-casebook/. The npm package also includes its own live HTML and casebook. For browser replay, set PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE, or FIREFOX_EXECUTABLE with ATLAS_BROWSER=firefox. For the accessibility matrix, point AXE_MODULE to the local axe-core script. Run npm run test:browser. Pass the installed HTML path and set ATLAS_CASEBOOK_DIR=casebook to test the installed route variant.

Run review/consumer-smoke.mjs with --consumer, --offline, --source and --version 0.1.0-alpha.2 to verify the packed APIs and casebook. Do not use the alpha.1 packaging exception for this candidate. Remove one page only in a throwaway copy and assert the next run exits 1.

## Reconstruct the exact review revision

Use the verified full r5 transport bundle. The incremental candidate bundle advertises only refs/heads/gui3/0015-atlas-framework-alpha.2 and needs r5 commit 6db2fa4720dd21761ae8a3631e52c732efa4282a.

    git clone --no-local --branch release/repo-2026-12-01-r5 /path/to/gui3-r5.bundle r5-review
    git -C r5-review bundle verify /absolute/path/to/review/0015-04-atlas-alpha.2.bundle
    git -C r5-review fetch /absolute/path/to/review/0015-04-atlas-alpha.2.bundle refs/heads/gui3/0015-atlas-framework-alpha.2
    git -C r5-review checkout --detach FETCH_HEAD
    git -C r5-review rev-parse HEAD HEAD^ "HEAD^{tree}"
    git -C r5-review diff --name-status HEAD^ HEAD

Compare commit b6fe3e952668c96ac2cef924a87d20b3dbbb0a61, parent 6db2fa4720dd21761ae8a3631e52c732efa4282a and tree 4266e05cf983332571b59601f7549e61ab58ff78 against 04-integrated-freeze.json.

The unchanged r5 release catalog still selects alpha.1. The default root check therefore reports the expected version mismatch on the unselected alpha.2 checkout. From a disposable candidate checkout, run review/verify-root-dev.mjs with the checkout path and exact alpha.2 tarball to run the unmodified root checks in a Dev-only catalog projection. That script restores the released catalog and does not publish the candidate.

The released specimen TSX files remain byte-identical. The user-selected layout is next to the editor on wide viewports and below it on narrow ones. Standalone N07 is alpha.5. Shared Charts, Tree, Table and Forms stay qualified on alpha.3.
