# Package alignment verification

The joint consumer installs the released standards, tokens, lint and UX Core, the N06/N07 development candidates, and the Table Atlas recipe in one React 19.2.0 project. The fixture uses frozen package identities and peer ranges. Run it from the extracted kit with Node 24.22.3 and npm 11.19.1, the versions used for this check.

**[Open the standalone Capture review](../alignment/GUI3-Capture-Review.html).** Filter the ten synthetic records by “Clock”, select CAP-01 and toggle **Touch targets**. The N06 action changes the density used by the actual Table Atlas table inside an N07 frame. Clear the filter and confirm that only CAP-01 stays selected.

| Artifact | Version | Role and evidence |
| --- | --- | --- |
| N01 · @gui3/standards | 0.4.1 | All 20 workbench metrics, including 36 default and mode values, match the N03 registry. [Released archive](https://drive.google.com/file/d/1f2TVV4jDlMYQJ-zJBsBxxFZm7mHfLKJ3/view?usp=drivesdk) |
| N03 · @gui3/tokens | 0.4.0 | The published release and kit archives match byte for byte. The first 18,132 bytes of the Table Atlas stylesheet are the complete N03 stylesheet. [Released archive](https://drive.google.com/file/d/1gKg0XQOK5X6SMjX5p8oDyusraSgGc0of/view?usp=drivesdk) |
| N04 · @gui3/lint | 0.1.0 | The kit archive matches the released archive. Its npm manifest makes the standards, tokens and icons-meta peers optional. N04 is installed as a development dependency. [Released archive](https://drive.google.com/file/d/1xI9O7ENEfZ-75V7v742lxsAuXaUV0Xzb/view?usp=drivesdk) |
| N05 · @gui3/ux-core | 0.1.0 | The kit archive matches the release. Against the current Icon Atlas source, the ID-to-name mapping matches for 1,300 records, all eight workbench vectors match, and all 1,228 commercial vector entries and credit rows match, including the intentional blank. The upstream notice also matches. [Released archive](https://drive.google.com/file/d/1ScKcdfqAwNw7o3ixVykwdgzl1pvuV4kZ/view?usp=drivesdk) · [Icon Atlas source](https://drive.google.com/file/d/11h-pIQIbJJVbdiSzL6-D4XBZj3A5ENzs/view?usp=drivesdk) |
| N06 · @gui3/primitives | 0.1.0-alpha.2 | The density toggle renders and runs with the N05 icon adapter. The archived, installed and matrix identities agree. |
| N07 · @gui3/containers | 0.1.0-alpha.2 | The candidate accepts N06 alpha.2 as a peer. Its SidebarViewFrame owns the header and content in the joint demo. |
| Table Atlas · @table-atlas/configured-table | 2.7.3 | The separate recipe requires TanStack React Table 9.3.1 and peers on React/React DOM 19. It renders a real table with filter and row-selection state. The kit carries the official archive under packages/reference/. [Official recipe](https://drive.google.com/file/d/1FdWl3hmOdNDoekRogliU7ghtx_-N273E/view?usp=drivesdk) |

## Reproduce

From the kit root, install the locked composition, check its resolved tree and execute the archive, contract and server-render assertions.

```sh
npm ci --prefix alignment --strict-peer-deps --ignore-scripts --no-audit
npm --prefix alignment ls --all
npm --prefix alignment test
```

The checks compare the package digests from the frozen npm consumer lock, the matrix's architectural edges and gates against each packed node manifest, and its npm ranges against the installed package manifests. The kit, Atlas, N06 lab and N07 inspector must resolve the same private archive bytes. All six GUI3 packages installed together with the standalone table using one React and one React DOM. Use the supplied lock to reproduce this consumer. Initial installation requires registry access or a complete npm cache.

The browser fixture uses build/test dependencies supplied by the Atlas. Open the included HTML directly to review offline, or rebuild and run the same check in both engines.

```sh
npm ci --prefix atlas --no-audit
npm --prefix atlas exec -- playwright install chromium firefox
node alignment/build-workbench.mjs
node alignment/verify-workbench.mjs
```

Set CHROMIUM_EXECUTABLE or FIREFOX_EXECUTABLE to use an equivalent installed browser binary. The run passed in Chromium 158.0.8127.0 and Firefox 146.0.1. Each engine exercised the true table search, checkbox selection, pointer and keyboard density changes, the touch target height and selection retention through filter changes. Both recorded zero external HTTP requests and zero uncaught application errors.

## Open gates

The Icon Atlas review app is 6.5.2, the integration stylesheet is 6.5.1 and the referenced artwork is 6.5.0. The source comparison covers the N05 adapter. N02 still needs the full four-distribution parity check, including the native host. The configured table is an independent recipe. The @gui3/table integration and M6 benchmark remain planned. Native Code-OSS windows, screen readers, approved visual baselines and the open M3 contrast decision retain their own acceptance criteria. See the [candidate verification](../evidence/verification.md) and [canonical release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit?usp=drivesdk).
