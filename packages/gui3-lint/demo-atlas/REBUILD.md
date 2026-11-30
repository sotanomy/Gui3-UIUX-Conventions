# Rebuild the lint package Atlas

Use Python 3.11+ and, for npm commands, Node 24 and npm 11. Start in this directory. Pass the path to your downloaded GUI3 Latest Working Dev Release 2026-11-30 r3 ZIP. The restore command extracts the exact required files and checks their SHA-256 values.

```sh
python ../../../tools/gui3-atlas/restore-inputs.py "path/to/GUI3-Latest-Working-Dev-Release-2026-11-30-r3.zip"
npm ci --offline --strict-peer-deps --ignore-scripts
npm run build
```

Open `demo.html` after the build. Published offline Atlas SHA-256: `5bb79905ed050cd9e7e97a83767e85a38ccb0c317333335b27acc13d9b31924d`. [Published Atlas](https://drive.google.com/file/d/1UmKl9ioGwhuF4RM4Lu25o0e2CzEpJiB3/view)

This handoff locks the original React and GUI3 inputs locally and uses esbuild-wasm 0.27.1 in place of the release workstation’s native esbuild 0.27.1.

For the original browser checks, run `node check-browser.cjs` with Playwright installed and its browsers available. Set `PLAYWRIGHT_MODULE` to use a separate Playwright install and `CHROMIUM_EXECUTABLE` for a custom Chromium binary. Install axe-core or set `AXE_PATH` to its axe.min.js file.
