# GUI3 Forms 0.1.0-alpha.2

This working Dev candidate corrects navigation from a validation summary to an invalid field inside a collapsed PropertyInspector section. The owning section opens before focus moves. Draft data, committed values and numeric entity IDs survive the transition.

## Open the demo

Extract the ZIP and open `consumer/N09-Forms-Focus-0.1.0-alpha.2.html`. Enter 99 in Divider for CONTROL. Collapse Clock settings, then activate the validation message with Enter. The section expands, focus lands in Divider, the current draft reads 99, and the committed value remains 3.

## Rebuild without network access

The portable demo consumer includes every runtime and compiler tarball. From an extracted `offline-consumer/` directory run:

```sh
npm ci --offline --strict-peer-deps --no-audit --no-fund --cache ./empty-cache
node build.mjs
```

The rebuilt HTML SHA-256 is `ccc9a910172e37b041b5b63733eabda4b019f9cceb4e8a6fe212e87370028515`. This route was tested with a fresh empty cache.

## Run the full QA toolchain

Use Node 24 and npm 11. From `consumer/` run the following commands. The lock includes local GUI3 tarballs and public npm dependencies. An offline install requires those public dependencies in your npm cache.

```sh
npm ci --strict-peer-deps
npm run build
npm --prefix source/gui3-forms run check
npm --prefix source/gui3-forms pack --pack-destination .
npx playwright install chromium firefox
node replay.mjs chromium
node replay.mjs firefox
```

Use CHROMIUM_EXECUTABLE or FIREFOX_EXECUTABLE to select compatible installed browsers. The results files record actual browser versions, exact package hashes, keyboard observations and accessibility checks. The demo imports the npm tarball's public entry point. The historical review patch and original source inputs are traceable in the verification report.
