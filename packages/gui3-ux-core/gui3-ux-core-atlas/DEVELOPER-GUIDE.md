# GUI3 Atlas interaction model

This guide accompanies Atlas 0.2.0 and the 14 exports shipped by `@gui3/ux-core@0.1.0`. In **Linked inspection**, an engineer can select a queue event in a timeline, inspect the same event in a table, and compare it with an earlier event. That task drove the workbench decisions.

## Three interaction decisions

| Decision | How to apply it | Working example |
| --- | --- | --- |
| Keep actions beside their subject | Resolve each local action against the displayed event ID. Make its scope visible in the label. Keep a command in the same place when the current selection makes it unavailable. | Selecting a Queue event reveals **Next on Queue**. At the last Queue event the button is disabled. |
| Share selection across perspectives | Keep one selected ID in the parent view. Derive the marker, selected table row and inspector fields from the same record. Let pane dimensions and keyboard focus change independently. | Switch from Timing to Details, then resize a pane. The same event remains selected. |
| Hold a comparison explicitly | Store a second ID only after the user chooses **Set reference**. Display both IDs, units, and a signed difference. Keep the reference fixed until the user clears it. | Set E01 as the reference, then select E04. The selection reads 47 µs and the difference reads +47 µs. |

Photoshop documents contextual actions that change with the task. Figma documents an inspector that changes with the selected layer. Foxglove documents a time indicator and explicit synchronization between plots. These three patterns inform the decisions above. ArtCraft illustrates a complementary workflow for staging inputs before an operation. In the Atlas command-button specimen, set its state before exercising the command. [Photoshop](https://helpx.adobe.com/photoshop/desktop/get-started/learn-the-basics/boost-workflows-with-the-contextual-task-bar.html) · [Figma](https://help.figma.com/hc/en-us/articles/360039832014-Design-prototype-and-explore-layer-properties-in-the-right-sidebar) · [Foxglove](https://docs.foxglove.dev/docs/visualization/panels/state-transitions) · [ArtCraft Studio](https://github.com/storytold/artcraft/blob/main/README.md)

## Where code belongs

| Need | Owner and developer entry point |
| --- | --- |
| Activate a command, navigate a control group, handle hover intent, dismiss an overlay, create a portal, render an icon | Import the published N05 export shown in the feature's **API reference** and **Source** tabs. Use the supplied N03 theme and density roles. |
| Choose an event, hold a comparison, switch a perspective | The feature controller. In this release the Atlas example owns `selectedId`, `referenceId`, and `perspective` inside `src/patterns/LinkedInspection.jsx`. |
| Allocate pane widths and own global navigation | The host or Atlas shell. The shell passes content space down. The N07 plan assigns reusable split panes, sashes, drawers and command palettes to the containers package. |
| Build a reusable property inspector or cross-widget recipe | N09 owns the planned reusable property inspector. N12 owns planned compositions such as MasterDetail. The Atlas has a local inspector and a runnable example of composition. |
| Add product research | Add an official URL, an observed interaction and a proposed GUI3 use to `src/patterns/references.json`. Add a demo link only when the named behavior can be exercised at that route. |

Within a Code-OSS extension, mount feature content in the host-owned editor or view. The full standalone Atlas shell is the preview application. Host integrations supply their own workbench containers and command routing.

## Selection, focus and persistence

- **Focus** identifies the next keyboard target. Selecting an event, focusing a toolbar button, and opening an inspector are distinct actions. Arrow keys inside the timeline radio group select the adjacent event.
- **Set reference** compares two events within the current capture example. **Pin inspector** freezes the inspector subject and its displayed state while browsing other features. Unpin resumes live inspection. Neither changes the other.
- **Save feature** bookmarks an API for a later session. Browser storage also keeps notes, theme, density, and preferred desktop pane widths. The example's event selection and held reference belong to the current mounted example. Leaving the example starts a fresh capture on return.
- **Resize panes** opens numeric widths and click adjustments. The desktop dividers support drag and keyboard input. Narrow layouts switch to drawers while keeping the mounted capture selection.

## Standards and evidence

The standards folder supplies the workbench geometry, icon atlas, tokens and node plans. The build checks the API inventory against the installed release registry and validates the destinations of linked demos. The source package includes browser verification under `qa/`. M1 and M3 identify planned delivery gates. The UX Core release still records upstream icon-package and native Code-OSS sign-off as outstanding. [GUI3 latest standards](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [Workbench contract](https://drive.google.com/file/d/14oxtaP9GeAmGQ46I54uAhoBhUbtu6W98/view) · [N05–N09 delivery specs](https://docs.google.com/document/d/1VsO-Qi_RcsTjOqT8jtGMdYWPI3yXtrTf2CAI3Tm26cI/edit) · [N12–N14 delivery specs](https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit)
