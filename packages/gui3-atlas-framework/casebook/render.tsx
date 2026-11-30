import { renderToStaticMarkup } from "react-dom/server";
import { RegisterCase } from "../demo/RegisterCase";
import { FocusCase } from "../demo/FocusCase";
import { TrackSettings } from "../demo/track-settings/TrackSettings";
export { trackStates } from "../demo/track-settings/states";

const renderers = {
  "register-draft": (state: "stored" | "pending" | "applied") => <RegisterCase fixtureState={state}/>,
  "dialog-return": (state: "ready" | "confirm" | "cleared") => <FocusCase fixtureState={state}/>,
  "track-settings": (state: "closed" | "open" | "invalid" | "committed" | "cancelled") => <TrackSettings initialState={state}/>,
};
export function renderSpecimen(caseId: keyof typeof renderers, state: never) {
  return renderToStaticMarkup(renderers[caseId](state), {identifierPrefix: caseId + "-" + state + "-"});
}
