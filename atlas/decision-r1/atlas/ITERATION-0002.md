# GUI3 Iteration 0002 r1 source and verification

This candidate does not publish or supersede the live Atlas. The live baseline is Site v11, custom policy revision 1, Git commit b2133a98f2b6f557cc1bf52fe912e9ca6928cd07. The staged Git commit e15fb10f588ed1c96bd302c1cb7ea5e8deb59bae is local only. The original v11 evidence is retained under evidence and the previously delivered host under host.

## Offline chooser

Run npm ci --strict-peer-deps, npm run lint, npm run typecheck and npm run build in atlas. The build emits GUI3-N06-Scenario-Atlas.html (the contents of the versioned offline chooser) with SHA-256 e54f600a35226b60b67d371dedf5bc02e34fb0cac939e039aa7d475fb85f9858. The README.md documents the inherited baseline, not the r1 candidate. Historical N11 browser QA can be rerun separately without overwriting its inherited evidence.

Both #package=N11 and #decision=chart-data link to ?atlas=n11-0.1.0 and ?atlas=n10-alpha.2-n11-0.1.0. The immutable upstream payloads live under embedded, along with all ten historical demos. delivered-inputs/host-source.zip is the delivered stable Charts / Table composition with its dependency lock and exact built host. The bundled renderer is ECharts 5.6.0-gui3-offline-bridge. The upstream Apache ECharts replay is separate and still blocked. M6-Table and M6-Charts remain open, and the F-1 isolated valid sample after a gap is not covered by the passing shipped fixture.

## Hosted output

site contains the source and dist for the candidate on top of the verified v11 source checkout. To reproduce the reviewed dist, install the locked dependencies in site, then run npm run build -- --preserve-v11-root. Use the exact tracked root bytes, not a rebuild of the unrelated UX Core entry. The hosted chooser keeps query keys and sends visitors to split HTML/JS demo pairs. Existing assets outside the two chooser entry files are preserved byte-for-byte.

The adjacent site-update.bundle contains the exact local Git commit and requires the v11 base installed in the target Git repository. It has not been pushed. The deployable Site archive is supplied separately. Use source and build artifacts only for the requested review until Site publication is explicitly authorized.

## Executor 04 preflight

The included offline replay evidence is engineering verification only, not Executor 03 acceptance. From the archive root, run node checks/offline-replay.mjs with installed Atlas dependencies and the Chromium/Firefox executables. Match the separately issued route-manifest.json and review handoff, which bind the staged Drive IDs, revisions and SHA-256 values.
