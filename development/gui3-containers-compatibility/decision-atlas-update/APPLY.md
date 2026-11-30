# Package decision Atlas update

The file `n06-scenario-atlas.html` at the kit root is ready for offline review. This folder contains the changed package decision sources, manifest, lockfile and N07 tarball relative to the N06 alpha.2 kit [in Dev](https://drive.google.com/file/d/1i_4iu5JO0VovtSIU83Ltwlzx0cA0Kbk7/view). The baseline ZIP SHA-256 is `b551d86fae10a6e2dadc010df5b629717152cedf356d40fe421d6353028d4a95`.

To regenerate the decision Atlas, extract the baseline ZIP to a new directory. Overlay the contents of this folder onto its `atlas/` directory. From that `atlas/` directory run:

```sh
npm ci --strict-peer-deps
npm run typecheck
npm run build
```

The generated `GUI3-N06-Scenario-Atlas.html` can be named `n06-scenario-atlas.html` alongside `n07-container-atlas.html` so the package decision links resolve locally.
