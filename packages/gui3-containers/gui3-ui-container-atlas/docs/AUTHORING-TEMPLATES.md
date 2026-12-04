# Author a GUI3 template

A template is a container page with its own states, part descriptions and React specimen. It appears in the workbench and in the offline catalog. The starter implements a recording-properties disclosure with collapsed and expanded states. You can change its content, controls and layout independently of the other templates.

## Create and preview

From the extracted source folder (the one containing `package.json`), use Node.js 22.12 or later and run these commands in Command Prompt, PowerShell or a POSIX shell.

```sh
npm ci
npm run template:new -- recording-properties
npm run dev
```

Open the local URL printed by Vite, then append `#container=atlas-templates.recording-properties&state=expanded`. Select **Try controls** and activate **Source** using a pointer, Enter or Space. Select **Inspect parts** to focus or hover the disclosure and its visible property region. Use the state selector to review each fixed presentation.

Choose a slug up to 64 characters long. Start with a lowercase ASCII letter and use lowercase letters, numbers and single hyphens between words. The command checks Windows device names and existing registrations. If the chosen folder already exists, use another slug or edit that folder directly.

## Edit the generated files

All six files live in `src/templates/recording-properties/`.

| File | What to edit |
| --- | --- |
| `metadata.ts` | Set the title, purpose, grouping, design contract, sources and evidence scope. |
| `states.ts` | Describe each state, the action that produces it and the visible result used for acceptance. |
| `parts.ts` | Give every part a stable ID, role, placement, geometry, interaction and keyboard behavior. Identify the states where each part appears. |
| `Specimen.tsx` | Render each state and attach `part("source-toggle")` or the corresponding stable part ID to its actual element. Use `live` when attaching action handlers. |
| `styles.css` | Adjust the specimen layout, selection, hover and focus treatments. Keep rules scoped to the template root so sibling pages retain their styles. |
| `index.ts` | Export the metadata and specimen together as `template`. The generated file already satisfies `AtlasTemplate`. |

The generator inserts one import and one array entry in `src/templates/registry.ts`. A template added by hand uses the same two entries. Keep both marker comments in place for future scaffold runs. The catalog, renderer lookup and offline generator read this registry.

### Add a state or part

For example, add a `missing-source` state to the recording panel. Define its event and visible result in `states.ts`, render the empty-source message in `Specimen.tsx`, and attach a stable inspection target to that message. In `parts.ts`, list the state in each applicable part's `stateIds`. A compact thumbnail should communicate the result with the same fixture data.

The host passes the selected state ID as `state`. Starting a different state or switching between inspection and live interaction remounts the specimen. Initialize local interaction state from that selected state. In inspection mode, `part(id)` supplies hover, keyboard focus and pin handlers. Give the live button its own handlers in the live branch. Compact previews receive empty bindings. Use React-generated IDs such as `useId()` when linking labels to controls so several previews can share a page.

### Add another expandable section

To add a second independent disclosure in the smallest edit, follow the `src/templates/capture-properties/` specimen (`#container=atlas-templates.capture-properties&state=expanded`):

1. **Generate distinct IDs and state.** In `Specimen.tsx`, add a second `useId()` pair (`notesHeadingId`, `notesPanelId`) and its own `useState(...)` boolean initialized from `state` (for example, `state === "expanded" || state === "notes-open"`).
2. **Mount a sibling header and `hidden` body.** Add a second `<header className="disclosure-header"><h3><button ...>` and `<section hidden={!notesExpanded} id={notesPanelId} aria-labelledby={notesHeadingId}>`. Place any heading action beside `<h3>` inside `.disclosure-header`—never nested inside the trigger button. Keep editable fields mounted inside the `hidden` `<section>` so drafts survive folding and reopening in **Try controls**, and spread `part(...)` on body elements only while that section is expanded.
3. **Declare states and parts.** Add the new trigger and body entries in `parts.ts` with `stateIds` matching the states where each element is visible, and add any partial state (such as `notes-open`) in `states.ts`.
4. **Preserve logical direction and theme roles.** Keep logical CSS properties (`text-align: start`, `padding-inline`, `min-inline-size: 0`), mirror the collapsed chevron under `:dir(rtl)` (`transform: scaleX(-1)`), and resolve colors and inset focus indicators (`outline-offset: -2px`) through mapped Code-OSS roles (`--vscode-sideBar-background`, `--vscode-editor-background`, `--vscode-list-hoverBackground`, `--vscode-focusBorder`, `--vscode-input-background`).

The included `src/templates/capture-properties/`, `signal-track-actions/`, `track-settings/` and `mixed-selection/` folders show complete examples of independent disclosures with a retained note, hover actions, modal editing and mixed selection.

## Check and export

```sh
npm run check
npm run validate
npm run verify:specimens
npm run build
```

In the build output, open `dist/html/pages/atlas-templates.recording-properties/index.html` directly to browse the overview and the two state frames. In the workbench, check keyboard activation, hover inspection and a narrow viewport. The release archives are written under `dist/downloads/`.
