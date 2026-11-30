import assert from "node:assert/strict";
import {test} from "node:test";
import {createElement as h} from "react";
import {renderToStaticMarkup as render} from "react-dom/server";
import {CopyButton} from "../dist/CopyButton.js";
import {DropdownButton} from "../dist/DropdownButton.js";
import {SegmentedButton} from "../dist/SegmentedButton.js";
import {SplitButton} from "../dist/SplitButton.js";
import {copyResult} from "../dist/copyResult.js";
import {itemCommand} from "../dist/CommandChoice.js";

const choices = [{id: 3, label: "Activity", disabled: true}, {id: 0, label: "Registers"}, {id: 5, label: "Signals"}];
const noop = () => {};

test("clipboard completion preserves the captured empty value and numeric entity zero", async () => {
  let written;
  const clipboard = {async writeText(text) { assert.equal(this, clipboard); written = text; }};
  const result = await copyResult("", 0, {defaultView: {navigator: {clipboard}}});
  assert.equal(written, "");
  assert.deepEqual(result, {type: "copied", entityId: 0});
});

test("an injected clipboard counts completion only when its write resolves and preserves failures", async () => {
  let finish;
  let reported = false;
  const pending = copyResult("a", undefined, {}, () => new Promise(resolve => { finish = resolve; }))
    .then(result => { reported = true; return result; });
  await Promise.resolve();
  assert.equal(reported, false);
  finish();
  assert.deepEqual(await pending, {type: "copied"});
  const error = new Error("Denied by host");
  assert.deepEqual(await copyResult("a", 0, {}, async () => { throw error; }), {type: "copyError", entityId: 0, error});
  const unavailable = await copyResult("a", undefined, {defaultView: {navigator: {}}});
  assert.equal(unavailable.type, "copyError");
  assert.match(unavailable.error.message, /unavailable/);
});

test("a copy command has a visible label and a status region before mounting", () => {
  const html = render(h(CopyButton, {text:"", pending:true}, "Copy address"));
  assert.match(html, /data-copy-state="idle"/);
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /Copy address<\/button>/);
  assert.match(html, /role="status"/);
});

test("segmented selection is independent of disabled entries, supports zero and preserves a null selection", () => {
  const props = {"aria-label":"View", options:choices, onCommand:noop};
  const selected = render(h(SegmentedButton, {...props, value:0}));
  assert.match(selected, /role="group"/);
  assert.equal((selected.match(/aria-pressed="true"/g) ?? []).length, 1);
  assert.equal((selected.match(/tabindex="0"/gi) ?? []).length, 1);
  const none = render(h(SegmentedButton, {...props, value:null}));
  assert.doesNotMatch(none, /aria-pressed="true"/);
  assert.equal((none.match(/tabindex="0"/gi) ?? []).length, 1);
  assert.deepEqual(itemCommand("select", 0, 0), {type:"select", itemId:0, entityId:0});
  assert.deepEqual(itemCommand("menu", 0), {type:"menu", itemId:0});
});

test("closed menus have a named button and no portal markup; unavailable menus suppress activation", () => {
  const html = render(h(DropdownButton, {label:"Actions", items:choices, onCommand:noop}));
  assert.match(html, /aria-haspopup="menu"/);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /role="menu"/);
  const empty = render(h(DropdownButton, {label:"Actions", items:[], onCommand:noop}));
  assert.match(empty, /disabled=""/);
});

test("split commands have separately named zones; losing the menu leaves the main command available", () => {
  const html = render(h(SplitButton, {label:"Apply", menuLabel:"More apply options", items:[], onCommand:noop}));
  const buttons = html.match(/<button[^>]+>/g);
  assert.equal(buttons.length, 2);
  assert.doesNotMatch(buttons[0], /disabled|aria-haspopup/);
  assert.match(buttons[1], /aria-label="More apply options"/);
  assert.match(buttons[1], /disabled=""/);
  assert.throws(() => render(h(SplitButton, {label:"Apply", menuLabel:" ", items:choices, onCommand:noop})), /nonblank/);
});
