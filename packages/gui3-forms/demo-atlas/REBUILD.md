# Rebuild the forms package Atlas

Use Python 3.11+ and, for npm commands, Node 24 and npm 11. Start in this directory. Pass the path to your downloaded GUI3 Latest Working Dev Release 2026-11-30 r3 ZIP. The restore command extracts the exact required files and checks their SHA-256 values.

```sh
python ../../../tools/gui3-atlas/restore-inputs.py "path/to/GUI3-Latest-Working-Dev-Release-2026-11-30-r3.zip"
npm ci --offline --strict-peer-deps --ignore-scripts
npm run build
```

Open `demo.html` after the build. Published offline Atlas SHA-256: `044611126a84ea73603237d2d9413e097198ccfb9419f971e872e242fb52db70`. [Published Atlas](https://drive.google.com/file/d/12dp-VLZWHkSb-7szWqEUPqMN44JGVtqz/view)

For the original browser checks, run `node check-browser.cjs` with Playwright installed and its browsers available. Set `PLAYWRIGHT_MODULE` to use a separate Playwright install and `CHROMIUM_EXECUTABLE` for a custom Chromium binary. Install axe-core or set `AXE_PATH` to its axe.min.js file.
