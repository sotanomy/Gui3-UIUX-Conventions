# Develop an Atlas the meta-cowork way (vscode-rich Core · Cloud-Only)

Every Atlas in `Gui3-UIUX-Conventions` uses [`sotanomy/vscode-rich`](https://github.com/sotanomy/vscode-rich) (`1.152.0`) as its main core:
- **Native `vscode-rich` Outer Workbench Chrome**: The stock `vscode.dev` Title Bar, ClickUp-style toggleable Labeled Activity Bar (`68px` / `48px`), Slack-style toggleable Rich Side Bar Header (`44px` / `35px`), native collapsible `PaneView` Sidebar Groups, Editor Group Tabs, and `22px` Status Bar are built in native TypeScript DOM (`VscodeRichNativeWorkbench`).
- **Dual-Mode Views & React 19 Demo Pages**: Every view and editor page in `vscode-rich` supports both original VS Code TypeScript (`Disposable` + `dom.ts`) and React 19; all 21 GUI3 Atlas demos render their interactive showcase pages inside `.rich-react-surface-body` using React 19.
- **100% Core VS Code `--vscode-*` UI/UX Tokens**: Every chrome part and React demo page binds directly to genuine `--vscode-*` CSS custom properties (`0` hex literals, `0` `--vscode-*` scrubbing).
- **100% Cloud-Only Verification (`LAW-BOD-COST-01`)**: All checks, sealed receipts, and headless Chromium + Firefox browser suites run strictly on cloud resources (vendor cloud VMs and ephemeral GitHub cloud runners) under [`config/atlas-cowork.json`](../config/atlas-cowork.json).

## Where checks run (Cloud Resources Only)

- **Vendor Cloud VMs (`claude_max_cloud`, `chatgpt_pro_codex_cloud`, `gemini_ultra_cloud`)**: Run `npm run cowork:receipt -- --item GUI3-ATLAS-20 --cloud gemini_ultra_cloud` on a clean tree to execute `doctor`, `check`, unit and functional tests, `verify:laws`, Tokens, Standards, all 21 Atlas builds, and `build:pages`, sealing `receipts/<item>/<short_sha>.verify.json`.
- **Ephemeral GitHub Cloud Runners (`ubuntu-latest`)**: Execute `.github/workflows/check.yml` and `08-deploy-github-pages.yml` including headless Chromium and Firefox Playwright suites (`verify:separated-atlases`, `test:pages`, `verify:workbench`) with zero local laptop runners.
