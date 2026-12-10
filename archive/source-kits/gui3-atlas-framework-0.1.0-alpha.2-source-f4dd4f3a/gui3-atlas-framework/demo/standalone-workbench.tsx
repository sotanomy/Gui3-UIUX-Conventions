import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AtlasShell,
  Gui3Icon,
  ICON_ID,
  StateBrowserStatus,
  StateExplorerPanel,
  StateInspectorPanel,
  StateSpecimenEditor,
  createStateBrowserActivityGroups,
  useAtlasStateBrowser,
  type StateBrowserEntry,
} from "@gui3/atlas-framework";
import "@gui3/tokens/tokens.css";
import "@gui3/atlas-framework/styles.css";
import { RegisterCase } from "./RegisterCase";
import { FocusCase } from "./FocusCase";
import { trackSettingsCase } from "./track-settings/case";
import register from "case-source:RegisterCase.tsx";
import focus from "case-source:FocusCase.tsx";
import track from "case-source:track-settings/TrackSettings.tsx";
import registry from "atlas:casebook";
import "./cases.css";
import "./standalone-workbench.css";

const sources = {
  "demo/RegisterCase.tsx": register,
  "demo/FocusCase.tsx": focus,
  "demo/track-settings/TrackSettings.tsx": track,
};
const groups = createStateBrowserActivityGroups();
const themes = [
  {value:"light",label:"GitHub Light Default"},
  {value:"dark",label:"One Dark Pro"},
  {value:"hc-light",label:"High Contrast Light"},
  {value:"hc-dark",label:"High Contrast Dark"},
] as const;
const findTarget = { groupId: "conventions", viewId: "all" } as const;
const book = "./" + ATLAS_CASEBOOK_DIRECTORY + "/";

function renderSpecimen({caseRecord, state}: StateBrowserEntry) {
  const id = state.id;
  switch (caseRecord.id) {
    case "register-draft":
      return <RegisterCase fixtureState={id === "pending" || id === "applied" ? id : "stored"} />;
    case "dialog-return":
      return <FocusCase fixtureState={id === "confirm" || id === "cleared" ? id : "ready"} />;
    case "track-settings":
      return trackSettingsCase.render(id);
    default:
      throw new Error("Unregistered Atlas specimen " + caseRecord.id);
  }
}

function StandaloneWorkbench() {
  const [explorerOpen, setExplorerOpen] = useState(false);
  const binding = useAtlasStateBrowser({
    registry,
    sources,
    onAfterSelectEntry: () => setExplorerOpen(false),
  });
  const inspected = binding.pin.inspectedEntry;
  return (
    <AtlasShell
      title="GUI3 Atlas"
      workspaceLabel="Convention workbench"
      layout="beside-then-after"
      themeOptions={themes}
      groups={groups}
      findTarget={findTarget}
      findIcon={<Gui3Icon iconId={ICON_ID.SEARCH} slot="standard" />}
      closeExplorerIcon={<Gui3Icon iconId={ICON_ID.CLOSE} slot="standard" />}
      onFindOpen={binding.focusSearchInput}
      narrowExplorerOpen={explorerOpen}
      onNarrowExplorerOpenChange={setExplorerOpen}
      explorer={({view}) => <StateExplorerPanel viewId={view?.id} binding={binding} />}
      editor={<StateSpecimenEditor binding={binding} renderSpecimen={renderSpecimen} />}
      inspector={
        <div className="g3af-standalone-inspector">
          <StateInspectorPanel binding={binding} />
          <nav className="g3af-casebook-links" aria-label="Offline casebook">
            <a href={book + "index.html#" + inspected.casebookId}>Casebook index</a>
            <a href={book + inspected.staticPageUrl}>Open script-free state</a>
          </nav>
        </div>
      }
      statusbar={<StateBrowserStatus binding={binding} defaultStatusText={registry.package + "@" + registry.version} />}
    />
  );
}

createRoot(document.getElementById("atlas")!).render(<StandaloneWorkbench />);
