# Rebuild the primitives package Atlas

Use Python 3.11+ and, for npm commands, Node 24 and npm 11. Start in this directory. Pass the path to your downloaded GUI3 Latest Working Dev Release 2026-11-30 r3 ZIP. The restore command extracts the exact required files and checks their SHA-256 values.

```sh
python ../../../tools/gui3-atlas/restore-inputs.py "path/to/GUI3-Latest-Working-Dev-Release-2026-11-30-r3.zip"
npm ci --offline --strict-peer-deps --ignore-scripts
npm run typecheck
npm run build
```

Open `demo.html` after the build. Published offline Atlas SHA-256: `497ae61b9bf8311ff0019ab9e7c0f398b3a387046eb4172c8c13ff3d1484254a`. [Published Atlas](https://drive.google.com/file/d/18k6OzfJAF_UOOaxa8YiKVn7-RWfpoUJ7/view)
