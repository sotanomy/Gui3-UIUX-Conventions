import assert from "node:assert/strict";

export async function verifyCommands(page, open) {
  const fixture = page.locator(".command-demo");
  const button = name => fixture.getByRole("button", {name, exact:true});
  const menu = name => page.getByRole("menuitem", {name, exact:true});
  const receipt = expected => page.waitForFunction(text =>
    document.querySelector('output[aria-label="Command readout"]')?.textContent === text, expected, {timeout:4000});
  async function focused(locator) {
    await locator.waitFor();
    await page.waitForFunction(element => element === element.ownerDocument.activeElement, await locator.elementHandle(), {timeout:4000});
  }
  const key = name => page.keyboard.press(name);
  const press = async (name, stroke) => { await button(name).focus(); await key(stroke); };
  const invokeUnavailable = locator => locator.evaluate(el=>el.click());
  const checked = async (name, value) => assert.equal(await button(name).getAttribute("aria-pressed"), String(value));
  const endMenu = async () => page.getByRole("menu").waitFor({state:"hidden"});

  await open("button-register-zero");
  await button("Read register").click();
  await press("Read register","Enter");
  await key("Space");
  await receipt("Register 0 · reads 3");

  await open("button-acknowledgement");
  assert.equal(await button("Capture source").isDisabled(),true);
  await invokeUnavailable(button("Capture source"));
  await receipt("A source must be selected.");
  await button("Use trace source").click();
  await button("Capture source").click();
  assert.equal(await button("Capture source").getAttribute("aria-busy"),"true");
  await invokeUnavailable(button("Capture source"));
  await press("Capture source","Space");
  await receipt("Request 1 · awaiting acknowledgement");
  await button("Acknowledge capture").click();
  await receipt("Requests 1 · completed 1");
  assert.equal(await button("Acknowledge capture").isDisabled(),true);

  await open("icon-inspect");
  await press("Inspect PLL lock","Space");
  await receipt("Inspector target · PLL lock, ID 0");

  await open("icon-mirrored-action");
  await button("Inspect toolbar subject").click();
  await button("Inspect selected capture").click();
  await receipt("Capture A · inspections 2");

  await open("close-preview");
  await press("Close clock preview","Enter");
  await receipt("Clock preview closed.");
  await focused(button("Open clock preview"));
  await key("Space");
  await receipt("Clock preview is open.");
  await focused(button("Close clock preview"));

  await open("close-pending-write");
  assert.equal(await button("Close calibration draft").isDisabled(),true);
  await invokeUnavailable(button("Close calibration draft"));
  await button("Finish write").click();
  await receipt("Calibration saved. The draft can close.");
  await button("Close calibration draft").click();
  await receipt("Calibration draft closed.");
  await focused(button("Reopen calibration"));
  await key("Enter");
  assert.equal(await button("Close calibration draft").isDisabled(),true);

  await open("toggle-overlay");
  await press("Show cursors","Space");
  await checked("Show cursors",true);
  await receipt("Cursor overlay visible");
  await key("Enter");
  await checked("Show cursors",false);
  await receipt("Cursor overlay hidden");

  await open("toggle-pin-subject");
  await button("Pin inspector").click();
  await button("Next signal").click();
  await receipt("Selected 1 · inspecting 0");
  await button("Pin inspector").click();
  await receipt("Selected 1 · inspecting 1");

  await open("group-tab-order");
  assert.equal(await fixture.getByRole("group",{name:"Range navigation"}).count(),1);
  await press("Previous event","ArrowRight");
  await focused(button("Previous event")); await key("Tab");
  await focused(button("Next event")); await key("Space");
  await receipt("At next event.");

  await open("group-constrained-width");
  const constrained = fixture.locator(".command-width-fixture");
  assert.equal(await constrained.evaluate(e => e.scrollWidth <= e.clientWidth+1), true);
  const first=await button("Annotate selected interval").boundingBox();
  const second=await button("Export annotation table").boundingBox();
  assert.ok(first && second && second.y >= first.y + first.height-1, "Both long commands wrap to visible rows");
  await button("Annotate selected interval").click(); await receipt("Selected interval annotated.");
  await button("Export annotation table").click(); await receipt("Annotation table exported.");
  await button("Constrain group width").click(); await receipt("Expanded allocation");

  await open("copy-literal-values");
  await button("Copy register value").click();
  await receipt('Register 0 · test clipboard "0"');
  await button("Use empty string").click();
  await button("Copy register value").click();
  await receipt('Register 0 · test clipboard ""');

  await open("copy-retry");
  await button("Copy trace name").click(); await receipt("Copy failed. Allow the test clipboard, then retry.");
  assert.equal(await button("Copy trace name").getAttribute("data-copy-state"),"error");
  await button("Allow test clipboard").click();
  await button("Copy trace name").click(); await receipt("Copied capture-A.");
  assert.equal(await button("Copy trace name").getAttribute("data-copy-state"),"copied");

  await open("copy-single-flight");
  await button("Copy payload").click(); await receipt("Writes started 1 · completed 0");
  assert.equal(await button("Copy payload").getAttribute("aria-busy"),"true");
  await invokeUnavailable(button("Copy payload")); await press("Copy payload","Space");
  await button("Complete clipboard write").click(); await receipt("Writes started 1 · completed 1");

  await open("segment-manual-selection");
  await press("Trace","ArrowRight"); await focused(button("Events")); await checked("Trace",true);
  await key("Space"); await receipt("Showing Events · ID 2"); await checked("Events",true);
  await key("Home"); await focused(button("Trace")); await checked("Events",true);

  await open("segment-rtl");
  await press("Hex","ArrowLeft"); await focused(button("Binary")); await checked("Hex",true);
  await key("Enter"); await receipt("Display format · Binary");
  await key("ArrowRight"); await focused(button("Hex")); await key("End");
  await focused(button("Decimal")); await checked("Binary",true);

  await open("segment-choice-removed");
  await button("Disconnect channel B").click(); await receipt("Channel B disconnected. Select another channel.");
  assert.equal(await button("Channel B").count(),0);
  await checked("Channel A",false);
  await button("Channel A").click(); await receipt("Channel A selected.");
  await button("Reconnect channel B").click(); await checked("Channel A",true); await checked("Channel B",false);

  await open("menu-export");
  await press("Export trace","ArrowUp"); await focused(menu("JSON")); await key("Home"); await focused(menu("CSV"));
  assert.equal(await menu("Parquet").isDisabled(),true);
  await key("j"); await focused(menu("JSON")); await key("Enter"); await receipt("Trace 0 · format JSON · item 2");
  await focused(button("Export trace")); await key("ArrowDown"); await focused(menu("CSV"));
  await key("Escape"); await endMenu(); await focused(button("Export trace"));
  await key("Enter"); await focused(menu("CSV")); await key("Tab"); await endMenu(); await focused(button("Next trace"));

  await open("menu-scroll");
  await press("Bookmark signal","ArrowDown"); await focused(menu("Signal 01")); await key("End");
  await focused(menu("Signal 48"));
  assert.ok(await page.getByRole("menu").evaluate(panel=>{
    const item=panel.ownerDocument.activeElement.getBoundingClientRect();
    const viewport=panel.getBoundingClientRect();
    return item.top>=viewport.top-1 && item.bottom<=viewport.bottom+1;
  }),"The last focused menu item is visible");
  await key("Enter"); await receipt("Bookmarked Signal 48.");

  await open("menu-runtime-availability");
  assert.equal(await button("Choose profile").isDisabled(),true);
  await button("Connect profile source").click();
  await button("Choose profile").click(); await focused(menu("Lab profile"));
  await fixture.locator("output").click(); await endMenu(); await receipt("Two profiles available.");
  await button("Choose profile").click(); await menu("Field profile").click(); await receipt("Active profile · Field profile");

  await open("split-default-alternate");
  await press("Run active channel","Space"); await receipt("1 · Run active channel · trace 0");
  await key("Tab"); await focused(button("More run options"));
  await key("ArrowDown"); await focused(menu("Run selection")); await key("Enter");
  await receipt("2 · Run selection · trace 0"); await focused(button("More run options"));

  await open("split-empty-alternatives");
  assert.equal(await button("Export CSV").isEnabled(),true);
  assert.equal(await button("More export presets").isDisabled(),true);
  await button("Export CSV").click(); await receipt("Exported default CSV.");
  await button("Load presets").click(); await button("More export presets").click(); await menu("JSON").click();
  await receipt("Exported preset JSON.");
  await button("Unload presets").click(); assert.equal(await button("More export presets").isDisabled(),true);
  assert.equal(await button("Export CSV").isEnabled(),true);
}
