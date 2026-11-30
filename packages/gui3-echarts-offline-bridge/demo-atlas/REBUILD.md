# Rebuild the echarts-offline-bridge package Atlas

Use Python 3.11+ and, for npm commands, Node 24 and npm 11. Start in this directory. Pass the path to your downloaded GUI3 Latest Working Dev Release 2026-11-30 r3 ZIP. The restore command extracts the exact required files and checks their SHA-256 values.

```sh
python ../../../tools/gui3-atlas/restore-inputs.py "path/to/GUI3-Latest-Working-Dev-Release-2026-11-30-r3.zip"
python build.py
```

Open `demo.html` after the build. Published offline Atlas SHA-256: `6a45dbf6348af53d6ca17861dd06312459cf2efea314c225d56f757632c64c28`. [Published Atlas](https://drive.google.com/file/d/1q-IaMzNkyTMsp3n262IMFEV8K531udM5/view)

For the original browser checks, run `node check-browser.mjs` with Playwright installed and its browsers available. Set `PLAYWRIGHT_MODULE` to use a separate Playwright install and `CHROMIUM_EXECUTABLE` for a custom Chromium binary.
