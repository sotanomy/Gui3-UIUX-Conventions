# Charts 0.1.0 source and verification

Run these commands from `packages/gui3-charts` in a working copy with Node.js and npm on PATH.

```sh
node scripts/check-manifest.mjs
node tools/verify-consumer.mjs
npm --prefix atlas install --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund --package-lock=false
```

The first two commands verify the N11 manifest and exercise the stable Charts 0.1.0 tarball in a clean consumer. The consumer writes its report under `evidence/`. The third installs the nine dependencies declared by the separately published historical Atlas, including Charts alpha.1 and the 5.6.0 offline bridge. The package and Atlas retain their published manifests and lockfiles. The Atlas lock contains its root entry only, so the command reads the manifest and leaves the lock intact. All nine file references resolve under `packages/` using the original GUI3 verification tarballs. The React, React DOM and scheduler archives are the developer kit's own test inputs.

## Checks on this handoff

* The package-authored manifest check and the stable packed consumer passed. Consumer coverage includes CSS, subpath exports, registry schemas, engine option builders, numeric ID 0 and server rendering in Canvas and SVG modes. All four unit cases passed against the published compiled files. The developer kit's contrast audit passed on all 44 pairs across four themes.
* The historical Atlas installed from the included tarballs offline with strict peer checks. Its build script `node atlas/build.mjs` also needs `@babel/core`, `@babel/preset-typescript`, `@babel/preset-react` and `webpack` in the build environment. The published kit omits this toolchain. The HTML rebuild stopped at the Babel dependency.
* A clean source check using TypeScript 5.9.3 and the declared React types produced TS2345 and TS2677 in `src/CartesianChart.tsx` (lines 771 and 791) and TS2345 in `src/echarts-options.ts` (line 239). The source build then looked for its Babel fallback. The packed tests above use the release's existing compiled output.
* The standalone source lock and the Atlas lock both lack a resolved dependency tree. The 0.1.0 developer kit's separate root lock also retains alpha.1 metadata. Seven historical Atlas tarballs match the SHA-512 values in that lock. Its Charts alpha.1 and bridge 5.6.0 integrity fields differ from the published tarballs. Their exact bytes match the SHA-256 values in the filed `packages/tested-dependency-lock.json`. See `packages/input-checksums.json` for individual identities.
* Native Code-OSS and physical display verification remain open under M6-Charts.

[Stable developer kit](https://drive.google.com/file/d/1y7dVIeeon2pLxgis1wKFQoZ608zRKhac/view) · [Published historical Charts alpha.1 tarball](https://drive.google.com/file/d/1rWmcsp-7xn90Yq0RXPCm-J0mTwLjUW7O/view)
