import assert from "node:assert/strict";

export async function verifyWorkflows(page, open) {
  const demo = page.getByRole("region",{name:"Interactive workflow",exact:true});
  const button = name => demo.getByRole("button",{name,exact:true});
  const output = name => demo.getByLabel(name,{exact:true}).and(demo.locator("output"));
  const value = async (name, expected) => assert.equal(await output(name).textContent(),expected,name);
  const field = name => demo.getByLabel(name,{exact:true});

  await open("wf-trace-seek");
  await button("20 ms").focus();
  await value("Preview time","20 ms · Acquire");
  await value("Playback time","10 ms");
  await button("20 ms").press("Escape");
  await value("Preview time","10 ms · Idle");
  await button("20 ms").press("Enter");
  await value("Playback time","20 ms");
  assert.equal(await demo.getByRole("img",{name:/Trace values, playback at 20 ms/}).count(),1);

  await open("wf-sync-charts");
  await button("Step A cursor").click();
  await value("Plot B","15 ms cursor · 40 ms span");
  await field("Plot A span").selectOption("80");
  await value("Plot B","15 ms cursor · 40 ms span");
  await button("Link span").click();
  await value("Plot B","15 ms cursor · 80 ms span");
  assert.equal(await demo.getByRole("img",{name:/Plot B cursor 15 ms, span 80 ms/}).count(),1);
  await button("Link cursor").click(); await button("Step A cursor").click();
  await value("Plot A","20 ms cursor · 80 ms span");
  await value("Plot B","15 ms cursor · 80 ms span");

  await open("wf-sample-range");
  await field("Requested level (%)").fill("64"); await button("Next readback").click();
  await value("Live readback","42%"); await value("Applied level","40%");
  assert.equal(await field("Requested level (%)").inputValue(),"64");
  await button("Apply level").click(); await value("Applied level","64%");
  await field("Requested level (%)").fill(""); assert.equal(await button("Apply level").isDisabled(),true);

  await open("wf-selection-actions");
  await button("Data").click(); await button("Flag 2 selected").click();
  await value("Last flagged","Clock, Data · 1 operation");
  await button("Selection actions").click();
  await page.getByRole("menuitem",{name:"Flag selection"}).click();
  await value("Last flagged","Clock, Data · 2 operations");
  await button("Clock").click(); await button("Data").click();
  assert.equal(await button("Selection actions").isDisabled(),true);

  await open("wf-pinned-inspection");
  await button("Preview selected signal").click();
  await page.getByRole("dialog",{name:"Temporary inspector"}).getByRole("button",{name:"Pin this subject"}).click();
  await field("Selected signal").selectOption("1");
  await value("Persistent inspector","Clock");
  await button("Unpin subject").click(); await value("Persistent inspector","Data");

  await open("wf-canvas-scope");
  await button("Face F2").click(); await button("Inspect thickness").click();
  await value("Inspection result","Face thickness");
  await button("Probe P1").click(); await button("Inspect sample").click();
  await value("Inspection result","Probe reading");
  await button("Clear object selection").click(); await value("Inspector scope","Scene");

  await open("wf-edge-return");
  await button("Follow to Recover").click(); await button("Follow to Verify").click();
  await value("Visited path","Capture → Recover → Verify");
  await button("Return to origin").click(); await value("Visited path","Capture → Recover");
  await button("Return to origin").click(); assert.equal(await button("Return to origin").isDisabled(),true);

  await open("wf-parameter-panel");
  await field("Quick gain (dB)").fill("6"); await button("Advanced parameters").click();
  assert.equal(await field("Detailed gain (dB)").inputValue(),"6");
  await field("Detailed gain (dB)").fill("8"); await field("Attack (ms)").fill("17");
  await button("Reverse field order").click(); assert.equal(await field("Attack (ms)").inputValue(),"17");
  assert.equal(await demo.getByRole("textbox").nth(1).getAttribute("value"),"17");
  await button("Advanced parameters").click(); await value("Rack parameters","8 dB gain · 17 ms attack");

  await open("wf-track-state");
  await button("Show track").click(); await button("Lock edits").click(); await button("Include in range").click();
  await value("Capture track","Hidden · Locked · Outside range"); assert.equal(await button("Add marker").isDisabled(),true);
  await button("Lock edits").click(); await button("Add marker").click(); await value("Markers","1");

  await open("wf-keyframes");
  await button("Add opacity keyframe").click(); await field("Playhead").selectOption("20");
  await field("Opacity (%)").fill("50"); await button("Add opacity keyframe").click();
  await value("Layer keyframes","10 ms = 80%, 20 ms = 50%");
  assert.equal(await demo.getByRole("img",{name:"Playhead 20 ms. 2 saved opacity keyframes."}).count(),1);
  await field("Playhead").selectOption("10"); assert.equal(await field("Opacity (%)").inputValue(),"80");
  await field("Layer").selectOption("Audio"); await value("Layer keyframes","None");
  assert.equal(await field("Opacity (%)").count(),0);
  await field("Layer").selectOption("Overlay"); await value("Layer keyframes","10 ms = 80%, 20 ms = 50%");

  await open("wf-undo-track");
  await button("Add clip on new track").click(); await button("Commit trim").click();
  await value("Timeline state","1 track · 1 clip · Clip 0 selected (4–20 ms)");
  await button("Undo edit").click(); await value("Timeline state","1 track · 1 clip · Clip 0 selected (0–20 ms)");
  await button("Undo edit").click(); await value("Timeline state","0 tracks · 0 clips · No selection");

  await open("wf-view-settings");
  await field("Preview track").selectOption("Recover"); await field("Pane palette").selectOption("dark");
  await field("Pane density").selectOption("touch"); await field("View").selectOption("Storyboard");
  await button("Narrow pane").click(); await value("Preview selection","Recover · Storyboard");
  assert.equal(await demo.locator(".wf-pane .gui3-root").getAttribute("data-gui3-theme"),"dark");
  assert.equal(await demo.locator(".wf-pane .gui3-root").getAttribute("data-gui3-density"),"touch");
  await field("Pane palette").selectOption("");
  const themes=await demo.evaluate(node=>[node.closest(".gui3-root").dataset.gui3Theme,node.querySelector(".wf-pane .gui3-root").dataset.gui3Theme]);
  assert.equal(themes[0],themes[1]);

  await open("wf-live-groups");
  await field("Group measurements by").selectOption("use");
  await value("Grouped units","Lab = 4 · Office = 2"); await button("Add lab unit").click();
  await value("Grouped units","Lab = 5 · Office = 2"); await field("Group measurements by").selectOption("floor");
  await value("Grouped units","Floor 1 = 6 · Floor 2 = 1");

  await open("wf-mode-bindings");
  await button("Inspect").focus(); await button("Inspect").press("Alt+m"); await button("Annotate sample").click();
  await value("Mode action","Annotated sample"); await button("Inspect").click(); await button("Inspect sample").click();
  await value("Mode action","Inspected sample");

  await open("wf-filter-edit");
  await button("Edit Clock").click(); await field("Editing name").fill("Gate");
  await value("Visible records","2"); await button("Save name").click(); await value("Visible records","1");
  assert.equal(await field("Filter names").evaluate(el=>el===el.ownerDocument.activeElement),true);
  await field("Filter names").fill(""); assert.equal(await button("Edit Gate").count(),1);

  await open("wf-embedded-control");
  assert.equal(await button("Evaluate once").isDisabled(),true); await button("Activate viewer").click();
  await button("Enable smoothing").click(); await field("Reduction").selectOption("Peak");
  await button("Evaluate once").click(); await button("Evaluate once").click(); await button("Activate viewer").click();
  await value("Filter A state","Smoothing on · Peak · 2 evaluations"); assert.equal(await field("Reduction").isDisabled(),true);

  await open("wf-context-menu");
  await button("Connection actions").focus(); await button("Connection actions").press("Shift+F10");
  await page.getByRole("button",{name:"Disconnect Capture",exact:true}).click();
  await value("Connection state","Disconnected · 0 reconnects");
  await demo.getByText("Capture connection",{exact:true}).click({button:"right"});
  await page.getByRole("button",{name:"Reconnect Capture",exact:true}).click();
  await value("Connection state","Connected · 1 reconnect");
}
