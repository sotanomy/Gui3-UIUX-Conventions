# Bitwig Studio · Device Panel

**Card** `bitwig-studio/device-panel` · [Issue #47](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/47) · Wave 1 of iteration 0023.

**Evidence mode.** Official product documentation only. Bitwig Studio is proprietary commercial software by Bitwig GmbH with no public source repository, and no runtime build or demo binary was installed or exercised in this environment. All observations below come from the official *Bitwig Studio User Guide* for **Bitwig Studio 5.3** (written by Dave Linnenbank, updated February 2025; 696-page PDF, SHA-256 `c2eaa918938805d7715f74b17b0322935f954fbdd097a28e9ee04f178849609a`).

## Identity and boundary

| Field | Value |
| --- | --- |
| App and version | Bitwig Studio 5.3 (proprietary commercial desktop DAW; documented in the February 2025 [Bitwig Studio 5.3 User Guide PDF](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=230); Bitwig Studio 6/6.1 uses a separate Quick Guide, as noted in GUI3's [`bitwig-studio.json`](../../../../../../packages/gui3-containers/gui3-ui-container-atlas/src/catalog/workspaces/interactions/records/bitwig-studio.json)) |
| Upstream names | **Device Panel** (Ch. 8, Section `8.1. The Device Panel`, printed pp. 210–217 / PDF pp. 230–237); toggled by the **Device Panel icon** in the Window Footer (Section `2.2.1. Panel Icons`, printed p. 44 / PDF p. 64). |
| Parent container | The **secondary panel area** at the bottom of the **Window Body**, directly below the non-collapsible central panel (`Arrange`, `Mix` or `Edit` View) and to the left of any open right-side access panel (Section `2.4. The Window Body`, printed pp. 56–57 / PDF pp. 76–77). |
| Child content | From left to right inside the panel's outer rounded rectangle: (1) abbreviated vertical **track headers** from project/group ancestors down to the active track (plus an optional resizable **effect sends pane** on FX tracks); (2) an ordered horizontal **device chain** where signal flows strictly left (input) to right (output); (3) a 3-item inter-stage handoff column **before the first device and after every device** (**note indicators**, **Add Device `+` button**, **audio meters**); and (4) **device boxes** (native Bitwig devices and VST/CLAP plug-ins), each with a left-edge vertical **device header** (`Device Enable`, `Device Name`, `Remote Controls`, `Modulators`, plus optional `Expanded Device View` or `Plug-in Interface` toggles) and inline expandable nested chains (`Drum Machine`, `Instrument/FX Layer`, `Pre/Post/Wet/FB FX`). |
| Nearest excluded surfaces | Post-chain track mixing controls (`Mixer Panel` / channel strip volume, pan and output routing, Ch. 7), each device's internal parameter controls and custom/expanded editors (`8.1.1` body controls, `8.1.4` central/floating `Expanded Device View`, `8.2` floating VST/CLAP windows, Ch. 17 `The Grid`), the left `Inspector Panel` (`3.3`, `16.2.4`), and the right `Browser Panel` (Ch. 4). |

## Behavior

Every row below was verified against the Bitwig Studio 5.3 User Guide; none was tested in a running Bitwig Studio build.

| User action | Before → after | Focus, selection and layout | Guide section |
| --- | --- | --- | --- |
| Click the footer **Device Panel icon** or press `[D]` / `[ALT]+[D]` | Toggles the Device Panel in the bottom secondary panel area; its footer icon lights orange while active. Within a footer icon cluster (center-left for bottom secondary panels), only one panel is shown at a time; when hidden, the central panel reclaims the vertical space. | `[D]` / `[ALT]+[D]` focuses the Device Panel and toggles visibility; most secondary panels can be vertically resized. Exact distinction between `[D]` and `[ALT]+[D]` when already open is not spelled out in `2.2.1`. | `2.2.1` (p. 44 / [PDF p. 64](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=64)), `2.4` (p. 57 / [PDF p. 77](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=77)) |
| Click **Add Device (`+`)** between stages | Opens the **Pop-up Browser** targeted at that exact handoff column (before the first device or after any device) and inserts the chosen device there. | Preserves left-to-right signal order; adjacent note indicators and audio meters show note activity and audio level entering/leaving each stage. | `8.1.1` (pp. 210–211 / [PDF pp. 230–231](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=230)) |
| Single-click or drag a device header | Clicking selects the device (**dashed white border**), enabling `cut`, `copy`, `duplicate`, `delete` and Inspector editing. Dragging the device header reorders the device along the chain (`[CTRL]` / macOS `[ALT]` copies instead); dragging a browser item onto a device replaces it; `[SHIFT]`-dragging one device onto another wraps both in a parallel `Layer` container. | Reordering directly alters audio/note processing order ("like a bucket brigade"). Dragging a nested device out past a container's right edge moves it into the parent track chain (`16.1.2.1`). *(Note: p. 223 prints "single-click its track header" under "To select a device", an apparent typo for device header given p. 213's track-header rule.)* | Ch. `8` intro (p. 206 / [PDF p. 226](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=226)), `8.3` (pp. 223–225 / [PDF pp. 243–245](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=243)), `16.1.2.1` (p. 429 / [PDF p. 449](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=449)) |
| Double-click a device header, or toggle header sub-pane / nested-chain buttons | Double-clicking minimizes or restores the device's parameter body to its vertical header strip without changing signal processing (`Device Enable` handles active vs. bypass). Clicking `Remote Controls`, `Modulators` or `Post FX` unfolds inline panes/chains; clicking a `Drum Machine` cell expands its nested chain inline beneath a color-matched downward bracket. | Keeps nested serial and parallel chains inline inside the horizontal strip rather than opening separate modal racks. | `8.1.1` (p. 211 / [PDF p. 231](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=231)), `8.2` (pp. 218–219 / [PDF pp. 238–239](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=238)), `8.3` (p. 223 / [PDF p. 243](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=243)), `16.1.2`–`16.1.3` (pp. 425–433 / [PDF pp. 445–453](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=445)) |
| Select or right-click track/group headers on the left edge | Selecting a project, group or track header inside the Device Panel switches the **Inspector Panel** to that track level. Right-clicking any header toggles `Show group headers in Device Panel` (hiding ancestor headers so the panel starts at the local track); on FX tracks, the `effects sends` toggle reveals a resizable send-level list in the track header area. | Updates Inspector target without leaving the active track's Device Panel. | `8.1.3` (pp. 213–214 / [PDF pp. 233–234](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=233)), `8.1.5` (pp. 216–217 / [PDF pp. 236–237](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=236)) |

## Evidence

Short attributed prose excerpt from *Bitwig Studio User Guide* (Bitwig Studio 5.3, February 2025), by Dave Linnenbank, Section `8.1.1. The Panel Itself`, printed p. 210 ([PDF page 230](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=230)):

> In the Device Panel, signal always flows from left (input) to right (output). While you could swap the position of these devices, you probably would not get the desired outcome.

Attribution and provenance: *Bitwig Studio User Guide — Bitwig Studio 5.3* (February 2025, PDF SHA-256 `c2eaa918938805d7715f74b17b0322935f954fbdd097a28e9ee04f178849609a`), © 2025 Bitwig GmbH, Berlin, Germany, all rights reserved (notice on printed p. ii / [PDF page 2](https://www.bitwig.com/media/bitwig_userguide/pdf/Bitwig_Studio_User_Guide_English_XfuP7Nz.pdf#page=2)). Per the [research brief](../../../../../../control/iterations/0023/brief.md), copyrighted manual illustrations are not copied into the repository and remain at the official source URL.

**Evidence limits.** Because Bitwig Studio is closed-source commercial software and was not run here, source-level state machines and runtime measurements are unavailable: exact height clamping of the secondary panel, horizontal scrolling and keyboard arrow navigation across long device chains, live focus-ring behavior when toggling `[D]` vs. `[ALT]+[D]`, narrow-viewport overflow, and Bitwig Studio 6.x UI deltas remain unmeasured.

## Interpretation

**GUI3 takeaway.** Binding left-to-right child order directly to signal-flow order—with uniform inter-stage telemetry/insertion columns (`note activity + Add + audio meter`), collapsible vertical headers on each node, and inline bracketed expansion for nested chains—lets users inspect, reorder and nest complex processing pipelines inside a fixed bottom strip without modal patch windows.

**Candidate family.** Ordered horizontal pipeline rack hosted inside a collapsible, mutually exclusive bottom secondary panel. Its outer host aligns with bottom panel/drawer hosts (`code-oss/panel`, `zed/docks` bottom, `perfetto-ui/selection-drawer`), while its inner chain container represents a distinct ordered signal-rack pattern.

**Evidence class.** Official documentation only (proprietary software; no source inspection and no runtime observation).

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#47](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/47) |
| Claim | Slot 04 · session `s04-bitwig-device-panel-fdd8f6c9` · [board commit `b50c24b`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/b50c24bcd06079b4a0ff1283f29b3026ba2df8d0) |
| Canonical path | `ideas/refs/apps/14-audio-daw--bitwig-studio--unified-modulation-animated-knob-rings-device-nesting-screenshots/containers/device-panel/README.md` |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 04's output](../../../../../../control/iterations/0023/outputs/04.md). |
| Curator receipt | Pending review by Slot 01. |
