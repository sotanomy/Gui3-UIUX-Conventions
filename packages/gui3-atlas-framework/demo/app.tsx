import { createRoot } from "react-dom/client";
import { ConventionAtlas, type AtlasCase } from "@gui3/atlas-framework";
import "@gui3/tokens/tokens.css";
import "@gui3/atlas-framework/styles.css";
import { RegisterCase } from "./RegisterCase";
import { FocusCase } from "./FocusCase";
import registerSource from "case-source:RegisterCase.tsx";
import focusSource from "case-source:FocusCase.tsx";
import { trackSettingsCase } from "./track-settings/case";
import authored from "atlas:authored-states";
import "./cases.css";

const design = "https://ui-container-atlas.duongtu.chatgpt.site/";
const catalogHost = "https://gui3-ux-core-atlas.duongtu.chatgpt.site/atlas-casebook/index.html";
function authoredStates(state: string) {
  const anchor = "#" + state;
  return [
    {label:"Authored states and transitions",url:"./atlas-casebook/index.html" + anchor},
    ...(location.protocol === "file:" ? [{label:"Open hosted casebook",url:catalogHost + anchor}] : [])
  ];
}
const cases: AtlasCase[] = [
  {
    id: "register-draft", title: "Register draft", group: "Selection and editing",
    convention: "Each selected register owns its draft. Theme and density are independent of the selected register and its value.",
    action: "Select CTRL, enter A5, select MASK, then return to CTRL. Switch theme or density before applying.",
    expected: "CTRL retains A5. MASK keeps its own value. The bit display updates only after Apply byte.",
    keyboard: "Tab to a register button and press Enter or Space to select it. Enter in the draft field applies a valid changed byte.",
    source: registerSource, render: (state?: string) => <RegisterCase fixtureState={state === "applied" || state === "pending" ? state : "stored"}/>,
    references: [...authoredStates("register-draft--stored"), { label: "UI Container Atlas · Primary sidebar", url: design + "#container=codeoss.primary-sidebar&tab=preview" }],
  },
  {
    id: "dialog-return", title: "Dialog focus return", group: "Commands and focus",
    convention: "A modal command moves focus to a safe initial action. Dismissal restores focus to its opener.",
    action: "Open Clear completed runs. Check the first focused control. Press Escape, then open it again and confirm.",
    expected: "Cancel receives initial focus. Escape keeps the runs and restores focus to the opener. Confirm removes only completed runs and returns focus to the same button.",
    keyboard: "Enter or Space opens the dialog. Tab cycles through dialog actions. Escape cancels.",
    source: focusSource, render: (state?: string) => <FocusCase fixtureState={state === "confirm" || state === "cleared" ? state : "ready"}/>,
    references: [...authoredStates("dialog-return--ready"), { label: "UI Container Atlas · Modal dialog", url: design + "#container=codeoss.modal-dialog&tab=preview" }],
  },
  {...trackSettingsCase, references:[...authoredStates("track-settings--closed"), ...(trackSettingsCase.references ?? [])]},
];
const catalog = cases.map(item => ({...item, states:authored[item.id]}));
createRoot(document.getElementById("atlas")!).render(<ConventionAtlas title="UI/UX Convention Atlas" cases={catalog}/>);
