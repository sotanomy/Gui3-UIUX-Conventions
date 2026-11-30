import {test} from "node:test";
import assert from "node:assert/strict";
import {createElement as h} from "react";
import {renderToStaticMarkup as render} from "react-dom/server";
import {Combobox} from "../dist/Combobox.js";
import {Tooltip} from "../dist/Tooltip.js";
import {HoverCard} from "../dist/HoverCard.js";
import {Popover} from "../dist/Popover.js";

test("SSR combobox presents the label and submits only the stable committed value", () => {
  const result = render(h(Combobox, {name: "signal", "aria-label": "Signal", entityId: 0,
    options: [{value: "0", label: "Channel A"}], value: "0"}));
  assert.match(result, /role="combobox"/);
  assert.match(result, /aria-expanded="false"/);
  assert.match(result, /value="Channel A"/);
  assert.match(result, /type="hidden" name="signal" value="0"/);
  assert.doesNotMatch(result, /role="listbox"/);
});

test("tooltip description is present before focus and scoped to its button", () => {
  const result = render(h(Tooltip, {triggerLabel: "Fit trace"}, "Fit all visible samples"));
  const id = result.match(/aria-describedby="([^"]+)"/)[1];
  assert.ok(result.includes('id="' + id + '" hidden="">Fit all visible samples</span>'));
  assert.doesNotMatch(result, /role="dialog"/);
});

test("both disclosure surfaces expose named button triggers during server rendering", () => {
  for (const control of [HoverCard, Popover]) {
    const result = render(h(control, {triggerLabel: "Channel", label: "Channel configuration"}, "Fields"));
    assert.match(result, /type="button"/);
    assert.match(result, /aria-haspopup="dialog"/);
    assert.match(result, /aria-expanded="false"/);
    assert.throws(() => render(h(control, {triggerLabel: "Channel", label: " "}, "Fields")), /nonblank/);
  }
});
