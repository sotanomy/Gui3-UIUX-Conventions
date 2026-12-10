# Research card and return guide

The board's unit is an observation of one container in one application. Use the exact app/surface key, initial source and evidence directory in [pool.json](pool.json). The title identifies the host region and the content it organizes. A nested region gets its own card when it has an independent lifecycle or user interaction. Record aliases so two app-specific names can map to one family.

## Evidence file

Place a `README.md` in the winning card’s directory. Each card should answer these questions in one short page.

| Field | What to file |
| --- | --- |
| Identity and boundary | Card key, app, app version/commit, upstream name, parent container, child content, and the nearest excluded surface. |
| Behavior | What the user does, the before/after states and what happens to focus, selection, resizing, hiding or reopening. State which behaviors were actually checked. |
| Evidence | A short attributed excerpt with file, symbol and stable line link, or a real screenshot with build, state, viewport and caption. Prefer a few meaningful lines or one clearly labeled crop. |
| Interpretation | A one-sentence GUI3 takeaway and a possible shared family. Distinguish source inspection, documented behavior and runtime observation. |
| Return | Card Issue, work PR, full tested SHA, canonical file path and the accepting curator’s receipt. The PR or numbered output can hold its own final permalink. |

Use the existing app directory where one is already filed. The Perfetto r2 manifest records zero screenshots and supplies a synthetic trace for a future replay. For captured evidence follow the master catalog’s viewport and state naming convention. For externally supplied images record provenance and reuse terms. Keep the original under its source link if it cannot be redistributed. [Reference catalog](https://docs.google.com/document/d/18sCXFEhfdviPyPFlL_eRiiIkV3xZF9f1dOPz_JKSV8E/edit?usp=drivesdk)

## How the pool grows

The first wave freezes twelve independent scopes. Before adding a later card, search the app/surface key in the manifest, the canonical evidence tree and all open and closed card Issues. A second state or updated build extends the existing observation. A genuinely new scope joins the next numbered wave with a source, boundary and folder. Report reviewed observations, unique apps and shared families as separate counts.


### Source inventories for later waves

| Source | Defined scope | Wave 1 starts with | How to expand |
| --- | --- | --- | --- |
| Code-OSS 1.140.0 | Ten IDs in the frozen workbench Parts enum. The earlier iteration also indexed five broader source roots. | Primary sidebar, secondary sidebar, panel and editor groups | Examine the remaining Parts and then their nested container symbols. Record whether each is a separate host, an alias or a child already covered. |
| Storytold | The Craft Launcher product table names 17 Storytold-hosted products and three community products hosted elsewhere. Include ArtCraft Studio separately. | Studio, PhotoCraft, FilmCraft and WordCraft, four of the 18 initial Storytold apps | Walk the other 14 apps. Intake unlisted GUI products such as StencilCraft separately, with a pinned source and a visible surface, before expanding the denominator. |
| Master catalog | The 39 numbered reference apps and their established folder names across six architectures. | Zed, Theia, Perfetto and Bitwig, four of 39 | Choose the next bounded surface from the other 35 apps, or a distinct surface on an already sampled app. Link a stable upstream source before creating the Issue. |

Study scope can grow without changing a previous wave’s count. New directories 40–44 extend the reference folder convention for the five apps outside the original master list. A directory name is a filing location; its card identifies the evidence actually collected. [Code-OSS reference index](../../../source-kits/gui3-iteration-0016-start-kit-41873fda/codeoss-source-index.json) · [Craft Launcher product table](https://github.com/storytold/craft-launcher/blob/186c3f1a69432eba9625a4a2d5271d807a4039f1/README.md#L269-L296) · [Master catalog and directory tree](../../../ideas/refs/00.-gui3-ui-ux-reference-apps-master-catalog-refs-apps-convention.md)

## Worked example from Code-OSS

At Code-OSS 1.140.0, `Parts.SIDEBAR_PART` identifies the primary sidebar. Its constructor binds this part to `ViewContainerLocation.Sidebar`. The active view container can supply an optimal width. When it supplies a number, `SidebarPart.preferredWidth` requests at least 300. The class declares a separate minimum width of 170. [Part identities](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/services/layout/browser/layoutService.ts#L21-L31) · [Container registration](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L92-L104) · [Sizing rule](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L46-L69)

```ts
return Math.max(width, 300);
```

Source excerpt from Microsoft Corporation, MIT license. A runtime check could open the sidebar, drag its sash, and record the rendered width and focused control before and after the resize. Those measurements and a screenshot are still to collect. [Excerpt](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L63-L68) · [License](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/LICENSE.txt)

This source-reading example establishes the card’s starting point. The accepted-card total increases only when a worker returns a reviewed observation.
