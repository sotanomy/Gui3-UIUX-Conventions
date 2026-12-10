import assert from "node:assert/strict";

export async function verifyHosts(page,open) {
  const fixture=page.getByTestId("scenario-fixture");
  await open("host-responsive-toolbar");
  const toolbar=fixture.getByRole("toolbar",{name:"Capture commands"});
  await toolbar.getByRole("button",{name:"Inspect current capture"}).click();
  await fixture.getByRole("button",{name:"Constrain toolbar to 280 px"}).click();
  await toolbar.locator('xpath=self::*[@data-mode="icons"]').waitFor();
  await toolbar.getByRole("button",{name:"Inspect current capture"}).press("Enter");
  assert.equal(await fixture.getByLabel("Toolbar result").innerText(),"Inspected capture 0");
  await page.keyboard.press("ArrowRight");await page.keyboard.press("Enter");
  assert.equal(await fixture.getByLabel("Toolbar result").innerText(),"Cleared capture filter");

  await open("host-split-inspector");
  const input=fixture.getByRole("textbox",{name:"Lane alias"});
  await input.fill("Reference clock");
  const sash=fixture.getByRole("separator",{name:"Catalog width"});
  const before=await sash.getAttribute("aria-valuenow");
  await sash.press("ArrowRight");
  assert.notEqual(await sash.getAttribute("aria-valuenow"),before);
  await fixture.getByRole("button",{name:"Lane 1",exact:true}).click();
  assert.equal(await input.inputValue(),"");
  await input.fill("Busy");await fixture.getByRole("button",{name:"Lane 0",exact:true}).click();
  assert.equal(await input.inputValue(),"Reference clock");

  await open("host-token-portal");
  await fixture.getByRole("button",{name:"Override left focus color"}).click();
  await fixture.getByRole("button",{name:"Inspect left role"}).click();
  const panel=page.getByRole("dialog",{name:"Left surface tokens"});
  await panel.waitFor();
  assert.equal(await panel.getByLabel("Popup focus color").innerText(),"#ac3f85");
  assert.equal(await fixture.getByLabel("Left focus color").innerText(),"#ac3f85");
  assert.notEqual(await fixture.getByLabel("Right focus color").innerText(),"#ac3f85");
  await page.keyboard.press("Escape");
  await fixture.getByRole("button",{name:"Override left focus color"}).click();
  assert.equal(await fixture.getByLabel("Left focus color").innerText(),await fixture.getByLabel("Right focus color").innerText());

  await open("host-touch-target");
  const button=fixture.getByRole("button",{name:"Inspect hit target"});
  const glyphWidths=new Set();
  for(const [mode,size] of [["compact",24],["comfortable",32],["touch",44]]) {
    await fixture.getByLabel("Target density").selectOption(mode);
    const box=await button.boundingBox(), glyph=await button.locator("svg").boundingBox();
    assert.ok(box.width>=size && box.height>=size);
    glyphWidths.add(glyph.width);
    await button.click({position:{x:3,y:3}});
  }
  assert.equal(glyphWidths.size,1);
  assert.match(await fixture.getByLabel("Activations",{exact:true}).innerText(),/3$/);
  // A touch-capable browsing context exercises actual touchscreen events on the target edge.
  const device=await page.context().browser().newContext({hasTouch:true,viewport:{width:360,height:800},offline:true});
  try {
    const touchPage=await device.newPage();
    await touchPage.goto(page.url());
    const touchFixture=touchPage.getByTestId("scenario-fixture");
    await touchFixture.getByLabel("Target density").selectOption("touch");
    const touchButton=touchFixture.getByRole("button",{name:"Inspect hit target"});
    await touchButton.scrollIntoViewIfNeeded();
    const rect=await touchButton.boundingBox();
    await touchPage.touchscreen.tap(rect.x+3,rect.y+3);
    assert.match(await touchFixture.getByLabel("Activations",{exact:true}).innerText(),/1$/);
  } finally {await device.close();}
}
