# Rebuild the standards package Atlas

Use Python 3.11+ and, for npm commands, Node 24 and npm 11. Start in this directory. Pass the path to your downloaded GUI3 Latest Working Dev Release 2026-11-30 r3 ZIP. The restore command extracts the exact required files and checks their SHA-256 values.

```sh
python ../../../tools/gui3-atlas/restore-inputs.py "path/to/GUI3-Latest-Working-Dev-Release-2026-11-30-r3.zip"
python build.py
```

Open `demo.html` after the build. Published offline Atlas SHA-256: `98491de0a63c0204a49ddd83da85a817471c19ec1cfce030385ab60d22d33397`. [Published Atlas](https://drive.google.com/file/d/1GYB0nNVZUrKQ6Ax8Paq01JTBz-yJjzzJ/view)

For the original browser checks, run `node check-browser.cjs` with Playwright installed and its browsers available. Set `PLAYWRIGHT_MODULE` to use a separate Playwright install and `CHROMIUM_EXECUTABLE` for a custom Chromium binary.
