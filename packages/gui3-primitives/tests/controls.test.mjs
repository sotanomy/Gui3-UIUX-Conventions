import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createElement as h, Fragment} from "react";
import {renderToStaticMarkup as render} from "react-dom/server";
import * as controls from "@gui3/primitives";
import {changeCommand} from "../dist/fieldCommand.js";
const noop = () => {};

test("registry and per-component imports describe exactly the runtime surface", async () => {
  const registry=JSON.parse(await readFile(new URL("../registry/primitives.registry.json",import.meta.url)));
  assert.deepEqual(registry.entries.map(e=>e.name).sort(),Object.keys(controls).sort());
  for (const e of registry.entries) {
    const module=await import("@gui3/primitives/"+e.name);
    assert.equal(module[e.name],controls[e.name]);
  }
});
test("buttons use the N05 native press contract and explicit toggle state", () => {
  assert.match(render(h(controls.Button,{onCommand:noop},"Apply")), /type="button"/);
  const pending=render(h(controls.Button,{pending:true,onCommand:noop},"Apply"));
  assert.match(pending,/aria-disabled="true"/); assert.match(pending,/aria-busy="true"/);
  assert.match(render(h(controls.ToggleButton,{pressed:false,onCommand:noop},"Watch")),/aria-pressed="false"/);
  assert.match(render(h(controls.Button,{disabled:true,onCommand:noop},"Apply")),/disabled=""/);
});
test("the glyph is decorative, the owning button is named, and close uses its compact slot", () => {
  const icon=render(h(controls.IconButton,{icon:"copy","aria-label":"Copy address",onCommand:noop}));
  assert.match(icon,/aria-label="Copy address"/); assert.match(icon,/data-gui3-icon="copy"/);
  assert.match(icon,/aria-hidden="true"/);
  const close=render(h(controls.CloseButton,{"aria-label":"Close inspector",onCommand:noop}));
  assert.match(close,/data-gui3-icon="close"/); assert.match(close,/--gui3-icon-compact-size/);
  assert.throws(()=>render(h(controls.CloseButton,{"aria-label":"  ",onCommand:noop})),/nonblank/);
  assert.throws(()=>render(h(controls.IconButton,{icon:"bogus","aria-label":"Find",onCommand:noop})),/Unknown GUI3 icon/);
});
test("native field semantics, label references, and unchanged values survive composition", () => {
  const html=render(h(Fragment,null,h("label",{htmlFor:"input"},"Register"),
    h(controls.Input,{id:"input",defaultValue:"0","aria-describedby":"hint"}),
    h(controls.Select,{"aria-label":"Mode",defaultValue:"hex"},
      h("option",{value:"dec"},"Decimal"),h("option",{value:"hex"},"Hex"))));
  assert.match(html,/<label for="input">Register/);assert.match(html,/aria-describedby="hint"/);
  assert.match(html,/value="0"/);assert.match(html,/<option value="hex" selected="">Hex/);
  assert.deepEqual(changeCommand("",0),{type:"change",value:"",entityId:0});
  assert.deepEqual(changeCommand("0"),{type:"change",value:"0"});
});
test("presentational roles remain distinct from workbench commands", () => {
  assert.match(render(h(controls.ButtonGroup,{"aria-label":"Tools"})),/role="group"/);
  assert.match(render(h(controls.Kbd,null,"Esc")),/<kbd/);
  assert.match(render(h(controls.Badge,null,"3")),/>3<\/span>/);
  assert.match(render(h(controls.Skeleton)),/aria-hidden="true"/);
});
