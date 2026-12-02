# GUI3 Atlas Framework container catalog

Open **gui3-atlas-framework.html** in the offline demo. On the Site, **Atlas Framework** opens the same directory. The title bar opens Quick Open with Ctrl+P or Command+P. The status bar opens view details, verification evidence and the previous iterator history.

## Scope

The Site edition combines the 203 UI Container Atlas records from source revision efb59d5a5946c60aa657b82ed2d9f5fc12949515 with ten GUI3 interactive labs. The 915 authored states belong to those 203 records. The ArtCraft layer stack and shot framer are GUI3 studies using a small chip composition. The Chip-GW map covers the 54 unique view IDs in the standalone reference HTML with SHA-256 73037255f897a5ac2cf05b5e8410d47e9107e2c028fcf139618edbb392557bfe. Its targets demonstrate a reusable interaction with local fixture data.

The npm package and the three original convention cases are the existing 0.1.0-alpha.1 release. Decisions about the package candidate, native Code-OSS parity and the Latest Standard remain with their respective owners.

## Build and verify

Use Node.js 22.12 or later. From the source directory, run the following commands. The first dependency and browser installation needs registry access or a populated local cache.

~~~shell
npm ci
npm run build:containers
npm run check:containers
npm ci --prefix qa
npm exec --prefix qa -- playwright install chromium firefox
node qa/container-catalog-browser.mjs chromium
node qa/container-catalog-browser.mjs firefox
node scripts/export-container-evidence.mjs
npm run build:containers
~~~

Each browser run opens the built files directly and disables networking. The workflow suite exercises all ten labs, title-bar Quick Open, the status menu, collection and benchmark navigation, element inspection, browser history, theme persistence, a narrow viewport and legacy case links. It checks key application outcomes and takes Chromium screenshots of specific regions. Four axe scans run per browser. The SSR check separately renders 915 reference states. These are different test scopes.

The editable React/TSX app is in **src/container-workbench**. The eight GUI3 labs and two ArtCraft studies have separate definitions and renderers. The importable vendor archive contains the pinned UI Container Atlas sources, notices and licenses. Changes to the upstream source belong in the UI Container Atlas project.

## Handoff for the next iterator

Read **container-catalog-qa/handoff.json** in the offline demo for artifact sizes, SHA-256 values, the scope and status of each check and the links to previous iterator outputs and decisions. **catalog.json** gives stable container and state IDs. **chip-gw-views.json** maps all reference IDs to their specimens. **chromium.json** and **firefox.json** record workflow outcomes and accessibility results. Open **container-catalog-qa/index.html** to inspect individual screenshots.

[Framework](https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html) · [UI Container Atlas](https://ui-container-atlas.duongtu.chatgpt.site/) · [Chip-GW reference](https://drive.google.com/drive/folders/1fxuvLhKHfBjrPRUGrq65v5nVv5nySJre) · [ArtCraft](https://github.com/storytold/artcraft) · [Iterator history](https://drive.google.com/file/d/1jOum_XfDXpW6m3kbMSfciOSxEjQilM9d/view)

