const latest = "https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK";
const designGuide = "https://docs.google.com/document/d/1B6eXOHFS5xvsvrtl38uuxpQpdv3YROE6P-PfPBQwluI/edit";
const atlas = "https://ui-container-atlas.duongtu.chatgpt.site/";
export const standards = {
  implementation: latest,
  releaseIndex: "https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit",
  authoringGuide: designGuide,
  pins: { standards: "0.4.1", tokens: "0.4.0", uxCore: "0.1.0" },
};

function state(id, title, setup, action, expected, before, after, data) {
  return { id, title, setup, action, expected, focus: { before, after }, data };
}

export const records = [
  {
    id:"register-draft", title:"Register draft", target:"A register editor keeps each register’s draft while the reviewer moves between registers.",
    group:"Selection and editing", source:"demo/RegisterCase.tsx", component:"RegisterCase",
    evidence:{grade:"specimen", url:atlas+"#container=codeoss.primary-sidebar&tab=preview", observation:"The reference exposes a primary sidebar for navigation.", decision:"The selected register owns its draft. The committed byte drives the bit display."},
    presentation:"The register list owns selection. The editor owns one stored byte and draft per register ID, including ID 0.",
    parts:[["register-selection","Register selection"],["stored-bits","Committed bit display"],["draft-byte","Draft byte"],["apply-byte","Apply byte"]],
    states:[
      state("stored","Stored byte","Open the case with the default CTRL register.","Tab to Draft byte.","CTRL at address 0x00 shows stored byte 09. Apply byte is disabled.","Case entry","Draft byte",{registerId:0,stored:"09",draft:"09",dirty:false}),
      state("pending","Preserved draft","Start at CTRL with stored byte 09.","Enter A5. Select MASK, then select CTRL again.","CTRL retains draft A5 and the bit display still shows 09. Apply byte is available.","Draft byte","CTRL register button",{registerId:0,stored:"09",draft:"A5",dirty:true}),
      state("applied","Committed byte","Start at CTRL with pending draft A5 and stored byte 09.","Focus Draft byte and press Enter.","The stored bit display shows A5. The status names the register and new byte. Apply byte is disabled.","Draft byte","Draft byte",{registerId:0,stored:"A5",draft:"A5",dirty:false}),
    ],
  },
  {
    id:"dialog-return", title:"Dialog focus return", target:"A reviewer clears completed capture runs while retaining the running capture and keyboard position.",
    group:"Commands and focus", source:"demo/FocusCase.tsx", component:"FocusCase",
    evidence:{grade:"specimen",url:atlas+"#container=codeoss.modal-dialog&tab=preview",observation:"The reference shows a modal dialog container.",decision:"Cancel receives initial focus. Closing the confirmation returns focus to its opener."},
    presentation:"The capture queue owns the runs. The dialog owns the decision. Its initiating button stays mounted when its action changes to Restore sample runs.",
    parts:[["runs-table","Run queue"],["open-confirmation","Queue action"],["confirmation-dialog","Confirmation"],["cancel","Cancel action"],["confirm","Clear action"]],
    states:[
      state("ready","Queue ready","Start with two completed runs and one running capture.","Open Clear completed runs and press Escape.","Three rows remain. The named opener is available again.","Clear completed runs","Clear completed runs",{totalRuns:3,completedRuns:2,runningRuns:1,open:false}),
      state("confirm","Confirmation open","Focus Clear completed runs.","Press Enter.","The confirmation names two completed captures. Cancel receives focus.","Clear completed runs","Cancel",{totalRuns:3,completedRuns:2,runningRuns:1,open:true}),
      state("cleared","Completed runs cleared","Open the confirmation with two completed runs in the queue.","Activate Clear runs.","Only Frame alignment remains in the Running state. The same opener now reads Restore sample runs.","Clear runs","Restore sample runs",{totalRuns:1,completedRuns:0,runningRuns:1,open:false}),
    ],
  },
  {
    id:"track-settings", title:"Track settings", target:"A signal analyst changes the vertical scale of Analog A while keeping the waveform and track header visible.",
    group:"Anchored editors",source:"demo/track-settings/TrackSettings.tsx",component:"TrackSettings",
    evidence:{grade:"documentation",url:designGuide,observation:"The worked design brief specifies a trigger-anchored scale editor, validation range 1–100 mV/div, and explicit focus behavior.",decision:"The host owns committed scale. The nonmodal form owns its draft and validation error."},
    presentation:"The panel opens at the track-header trigger. The form uses the allocated width and scrolls within the available viewport. The committed readout and waveform follow the committed scale.",
    parts:[["trigger","Track settings trigger"],["scale","Committed scale"],["waveform","Rendered waveform"],["panel","Anchored form"],["field","Draft scale"],["apply","Commit action"],["error","Validation message"]],
    states:[
      state("closed","Initial scale","Open Analog A at 20 mV/div.","Tab to Track settings.","The trigger reports collapsed and the track reads 20 mV/div.","Case entry","Track settings",{}),
      state("open","Open editor","Start with the collapsed editor at 20 mV/div.","Activate Track settings.","The nonmodal editor opens with draft 20 and a visible mV/div unit.","Track settings","Vertical scale",{}),
      state("invalid","Invalid draft","Open the form at 20 mV/div.","Enter 0 and activate Apply.","The input reports invalid, the warning explains the allowed range, and the waveform stays at 20 mV/div.","Vertical scale","Vertical scale",{}),
      state("committed","Applied scale","Open the form at 20 mV/div.","Enter 40 and press Enter.","The form closes. The readout and waveform use 40 mV/div.","Vertical scale","Track settings",{}),
      state("cancelled","Cancelled edit","Start at 40 mV/div, open the form, and type 75.","Press Escape.","The form closes and the committed scale remains 40 mV/div.","Vertical scale","Track settings",{}),
    ],
  },
];
