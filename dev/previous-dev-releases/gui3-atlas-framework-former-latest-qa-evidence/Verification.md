# GUI3 Atlas Framework 0.1.0-alpha.1 verification

The developer candidate provides two React entry points. `AtlasFrame` composes a title bar, activity bar, explorer, editor, inspector and status bar. `ConventionAtlas` takes a case registry and renders each case with a live specimen, its React source, keyboard guidance and expected behavior.

## Inputs

| Item | Verified value |
| --- | --- |
| Archive | `gui3-atlas-framework-0.1.0-alpha.1.tgz` |
| Archive SHA-256 | `586562476e5bc697260705d6d72266336146de9b8f0f2bba7ca4419ea925950c` |
| Package identity | `@gui3/atlas-framework@0.1.0-alpha.1` |
| Registry | `registry/atlas-framework.registry.json` |
| Bound standard | [GUI3 Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK), including workbench geometry 0.4.1 |
| GUI3 runtime peers | Tokens 0.4.0 and UX Core 0.1.0 |
| Packed consumer | React 19.2.0 and React DOM 19.2.0 |
| Dependency lock SHA-256 | `9981a7dee58213d7e40024b4612f48fc4ca4a81f6a7d27319a1b9ec4dc663275` |
| Offline HTML SHA-256 | `4675482c50695f0a66376ab098b68384f1db5848912bb76f331815547a879d12` |

## Consumer and interaction checks

A fresh npm consumer installed the exact archive and its peers from a populated offline cache. It imported the package, resolved its stylesheet and registry, exercised native landmark slots and optional panes, and rendered an independently authored case through the public API.

The standalone demo includes register draft, dialog focus return and track settings. The state casebook contains 3 authored cases and 11 individual HTML state pages. Its registry and individual state pages are included in the offline ZIP.

The standalone demo was loaded from disk with browser networking disabled. The register case exercises selection and draft ownership across a theme, density and editor-tab change. The focus case exercises a native dialog invoked from the keyboard, Escape and action confirmation. The included output reports tested widths, runtime errors and network requests.

```text
added 6 packages in 2s
PASS installable archive identity, registry exports, framework stylesheet, six slot contract, native landmark, title class, theme, density, optional inspector and collapsed explorer
PASS independent declarative case, authored source, route, linked standards and empty catalog
586562476e5bc697260705d6d72266336146de9b8f0f2bba7ca4419ea925950c  /workspace/sites/gui3-n07-workframe/.sites-checkout/vendor/gui3-atlas-framework-0.1.0-alpha.1.tgz

PASS register selection, draft retention across theme/density/source, byte commit
PASS modal initial focus, Escape/cancel and confirm focus return, sample restoration
PASS anchored track settings, validation, waveform recomputation, draft cancel, focus return
PASS 11 state deep links, state picker, native seeded modal, source preserves current draft
PASS 320px layout, zero HTTP requests, zero runtime errors; chromium 158.0.8127.0
PASS register selection, draft retention across theme/density/source, byte commit
PASS modal initial focus, Escape/cancel and confirm focus return, sample restoration
PASS anchored track settings, validation, waveform recomputation, draft cancel, focus return
PASS 11 state deep links, state picker, native seeded modal, source preserves current draft
PASS 320px layout, zero HTTP requests, zero runtime errors; firefox 146.0.1
```

The extracted developer kit rebuilt the package and all 11 script-free state pages. Its packed-consumer build reproduced the standalone HTML byte for byte. The offline ZIP passed an archive integrity check and its casebook linked to 11 individually portable pages with valid relative links.

The developer candidate is available for browser and offline evaluation. Native Code-OSS primary and auxiliary window qualification requires a separate host run.
