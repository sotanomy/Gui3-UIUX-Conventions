# GUI3 N08 Tree developer kit

This Dev candidate contains the installable `@gui3/tree@0.1.0-alpha.1`, its editable TypeScript source, a packed React consumer and an offline Tree Atlas. Open `GUI3-N08-Tree-Atlas.html` in a desktop browser. The fixtures use engineering sample data.

## Review the selection handoff

1. Open **Collapse and restore**. Select CONTROL, register ID 0.
2. Collapse its bank. The active keyboard row moves to a visible ancestor. The read-only inspector retains CONTROL.
3. Expand the bank and focus the selection. The same entity returns to view.
4. Open the scale scenario. Use End, Home and the scrollbar over 50,000 visible nodes. Change density and compare the pitch at 22, 32 and 44 CSS pixels.
5. Try the same component with the file and state datasets. Check multi-selection, filtering and node actions, including their keyboard and pointer paths.

The inspector is the N08 handoff fixture for N09 Forms. The first cross-package review can use the same stable register ID to check that invalid drafts survive navigation and that an error summary returns focus to the right field. That integrated N09 workflow and native Code-OSS windows have their own M5 evidence.

## Install and verify

Use Node 22.13 or later and npm. From the extracted kit root, run the following in PowerShell, Command Prompt or a POSIX shell. The lockfiles point to local GUI3 packages. Public dependencies come from the npm registry or your cache.

```sh
npm ci --strict-peer-deps
npm --prefix atlas ci --strict-peer-deps
npm run check
npm --prefix atlas run typecheck
npm --prefix atlas run build
```

The source check uses the unpacked TypeScript sources. The consumer check imports the packed npm artifact. The rebuild check packs the source in a temporary output directory and compares the resulting tarball with the distributed one. The membership and hashes of the files in this kit are recorded in `SHA256SUMS.txt`. Read `qa/README.md` for the browser runs and `evidence/REVIEW.md` for scope and results.

## Package alignment

| Role | Published input |
| --- | --- |
| N01 Standards | `@gui3/standards@0.4.1` |
| N03 Tokens | `@gui3/tokens@0.4.0` |
| N04 Lint | `@gui3/lint@0.1.0` |
| N05 UX Core | `@gui3/ux-core@0.1.0` |
| N06 Primitives | `@gui3/primitives@0.1.0-alpha.2` |
| N07 Containers | `@gui3/containers@0.1.0-alpha.3` |
| N13 QA | `@gui3/qa@0.1.0-alpha.1` |

The N08 manifest declares runtime edges to N05, N06 and N07 and a development edge to N04. The npm consumer installs those runtime packages as peers. The Atlas loads N03 styles and uses N07 for the outer pane. The N13 replay consumes the packaged QA helpers. Native Code-OSS window behavior, platform screen-reader review and approved cross-host visual baselines remain separate from a browser replay.

## Source of record

[Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [N08 requirements](https://docs.google.com/document/d/1VsO-Qi_RcsTjOqT8jtGMdYWPI3yXtrTf2CAI3Tm26cI/edit) · [N08 graph manifest](https://drive.google.com/file/d/11dPE1OLNPdOFDUiatRtRg8y2-r6dNWCm/view) · [Dev release directory](https://drive.google.com/drive/folders/16AcIa-JTOt40ASnexvDF8TW3mzVOhhS1)
