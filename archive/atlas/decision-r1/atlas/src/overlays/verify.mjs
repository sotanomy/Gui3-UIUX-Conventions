import assert from "node:assert/strict";

const button = (scope, name) => scope.getByRole("button", {name, exact:true});
const combo = (scope, name) => scope.getByRole("combobox", {name, exact:true});
const dialog = (scope, name) => scope.getByRole("dialog", {name, exact:true});
const readout = (scope, name) => scope.locator('[data-ov-result="' + name + '"]');
const expectText = async (scope, label, expected) => assert.equal(await readout(scope,label).innerText(), expected);
const focusIs = async target => assert.equal(await target.evaluate(el => el === el.ownerDocument.activeElement), true);

async function verifyPickers(page, open) {
  await open("combo-search");
  let field = combo(page,"Signal");
  await field.fill("receive");
  await expectText(page,"Committed identifier","clk.capture");
  await field.press("ArrowDown"); await field.press("Enter");
  await expectText(page,"Committed identifier","rx.ready");

  await open("combo-empty");
  field = combo(page,"Signal");
  await field.fill("missing");
  await page.getByRole("option",{name:"No signals match this search"}).waitFor();
  await field.press("Enter"); await expectText(page,"Committed identifier","clk.capture");
  await field.press("Escape"); assert.equal(await field.inputValue(),"Capture clock");
  await expectText(page,"Last query","missing");

  await open("combo-availability");
  field = combo(page,"Capture source");
  await field.fill("scope");
  assert.equal(await page.getByRole("option",{name:"Scope B — reserved"}).getAttribute("aria-disabled"),"true");
  await field.press("ArrowDown"); await field.press("Enter");
  await expectText(page,"Committed identifier","scope-c");

  await open("combo-ime");
  field = combo(page,"Signal glossary"); await field.fill("受信");
  // This exercises the browser composition flag. Native IME candidate UI remains an OS-level review.
  await field.dispatchEvent("keydown",{key:"Enter",isComposing:true,bubbles:true});
  assert.equal(await field.getAttribute("aria-expanded"),"true"); await expectText(page,"Accepted selections","0");
  await field.press("Enter"); await expectText(page,"Accepted selections","1"); await expectText(page,"Committed identifier","rx");

  await open("combo-form");
  field = combo(page,"Export source"); await field.fill("Receive valid"); await field.press("Enter");
  await button(page,"Submit export").click(); await expectText(page,"Submitted form data","source=rx.valid");
  assert.equal(await field.inputValue(),"Receive valid");

  await open("combo-aliases");
  field = combo(page,"Signal or register address"); await field.fill("0x44"); await field.press("Enter");
  await expectText(page,"Register address","0x44"); await expectText(page,"Committed identifier","rx.ready");
}
async function verifyHints(page,open) {
  await open("tooltip-focus");
  const fit = button(page,"Fit markers"); await fit.focus();
  const tip = page.getByRole("tooltip");
  await tip.waitFor(); assert.equal(await fit.getAttribute("aria-describedby"),await tip.getAttribute("id"));
  await fit.press("Escape"); await tip.waitFor({state:"hidden"}); await focusIs(fit);
  await expectText(page,"Fit commands","0"); await fit.press("Enter"); await expectText(page,"Fit commands","1");

  await open("tooltip-live-label");
  await combo(page,"Export scope").selectOption("visible"); const exp = button(page,"Export range");
  await exp.focus(); await tip.waitFor(); assert.match(await tip.innerText(),/all visible lanes/);
  await exp.press("Enter"); await expectText(page,"Last export scope","all visible lanes");

  await open("tooltip-delay");
  await combo(page,"Pointer dwell").selectOption("800"); const insert = button(page,"Insert timestamp");
  await insert.hover(); assert.equal(await tip.isVisible(),false);
  await readout(page,"Inserted field").hover(); await page.waitForTimeout(850); assert.equal(await tip.isVisible(),false);
  await insert.hover(); await tip.waitFor(); await insert.click(); await expectText(page,"Inserted field","sample.time");

  await open("hovercard-bridge");
  const marker = button(page,"Marker M3"); await marker.hover();
  const preview = dialog(page,"Marker preview"); await preview.waitFor();
  const pin = button(preview,"Pin marker"); const target = await pin.boundingBox(); assert.ok(target);
  await page.mouse.move(target.x+target.width/2,target.y+target.height/2,{steps:12});
  await page.waitForTimeout(750); assert.equal(await preview.isVisible(),true);
  await pin.click(); await expectText(page,"Pinned marker","M3");

  await open("hovercard-inspect");
  const endpoints = button(page,"Review endpoints"); await endpoints.focus(); await endpoints.press("Enter");
  await focusIs(button(page,"RX source")); await page.keyboard.press("Tab"); await focusIs(button(page,"RX sink"));
  await page.keyboard.press("Enter"); await expectText(page,"Inspected endpoint","RX sink");
  await page.keyboard.press("Escape"); await focusIs(endpoints);

  await open("hovercard-focus");
  const note = page.getByRole("textbox",{name:"Marker note"}); await note.fill("capture");
  await button(page,"Format reference").hover(); await dialog(page,"Note format").waitFor(); await focusIs(note);
  await page.mouse.move(1,1); await dialog(page,"Note format").waitFor({state:"hidden"});
  await focusIs(note); await note.press("End"); await page.keyboard.type(" 128"); await expectText(page,"Draft note","capture 128");
}
async function verifyDisclosures(page,open) {
  await open("popover-draft");
  const edit = button(page,"Edit channel alias"); await edit.click();
  const alias = page.getByRole("textbox",{name:"Draft alias"}); await alias.fill("receive");
  await alias.press("Escape"); await expectText(page,"Applied alias","clock"); await focusIs(edit);
  await edit.click(); assert.equal(await alias.inputValue(),"clock"); await alias.fill("rx");
  await button(page,"Apply alias").click(); await expectText(page,"Applied alias","rx"); await focusIs(edit);

  await open("popover-nested");
  const outer = button(page,"Display settings"); await outer.click(); const inner = button(page,"Restore range"); await inner.click();
  await dialog(page,"Confirm range reset").waitFor(); await page.keyboard.press("Escape"); await focusIs(inner);
  await inner.press("Enter"); await button(page,"Restore full range").click(); await expectText(page,"Visible samples","0–256");
  await dialog(page,"Display settings").waitFor({state:"hidden"}); await focusIs(outer);

  await open("popover-reflow");
  const trigger = button(page,"Channel display"); await trigger.click(); const layer = dialog(page,"Channel display options");
  await layer.waitFor(); const before = await trigger.boundingBox();
  await button(layer,"Show metadata").click(); await button(layer,"Narrow column").click();
  await expectText(page,"Channel column","Narrow · Metadata visible"); const after = await trigger.boundingBox();
  assert.ok(before && after && after.y > before.y+8 && after.x < before.x-8);
  await page.waitForFunction(() => {
    const opener = document.querySelector('[aria-label="Channel display"]'), pane = document.querySelector('[role=dialog][aria-label="Channel display options"]');
    if (!opener || !pane) return false;
    const a=opener.getBoundingClientRect(), b=pane.getBoundingClientRect();
    return b.x>=0 && b.right<=innerWidth+1 && b.top>=0 && b.bottom<=innerHeight+1 &&
      Math.min(Math.abs(b.top-a.bottom),Math.abs(b.bottom-a.top))<12 && Math.abs(a.left-b.left)<2;
  });
  await button(layer,"Widen column").click(); await expectText(page,"Channel column","Wide · Metadata visible");

  await open("popover-documents");
  const frame = page.frameLocator('iframe[title="Auxiliary inspector"]');
  await button(page,"Primary options").click(); const auxiliary = button(frame,"Auxiliary options"); await auxiliary.click();
  await dialog(frame,"Auxiliary options").waitFor(); await button(frame,"Pin auxiliary view").click();
  await expectText(frame,"Auxiliary capture","Pinned"); await page.keyboard.press("Escape");
  await dialog(frame,"Auxiliary options").waitFor({state:"hidden"}); await focusIs(auxiliary);
  assert.equal(await dialog(page,"Primary options").isVisible(),true); await expectText(page,"Primary capture","—");
}
export async function verifyOverlays(page,open) {
  await verifyPickers(page,open);
  await verifyHints(page,open);
  await verifyDisclosures(page,open);
}
