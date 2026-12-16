// The conventions command (tools/conventions/gui3-conventions.mjs) that the gui3-conventions skill and the
// Glean agent are built on: its index, rule lookups, lint rules, example pages and Glean folder.
//   node --test tests/functional/gui3-conventions.test.mjs
// Reads the repository only and writes nothing that git tracks, so it needs no installed packages.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  GLEAN_DIR,
  GLEAN_LIMITS,
  ROOT,
  buildIndex,
  example,
  gleanFiles,
  lint,
  LINT_RULES,
  loadTokens,
  lookup,
  run,
  search,
} from "../../tools/conventions/gui3-conventions.mjs";

const index = buildIndex();
const ids = (hits) => hits.map((e) => e.id);

test("the index holds every checklist item, law, atlas and token", () => {
  const checklist = JSON.parse(readFileSync(join(ROOT, "packages/gui3-standards/contracts/pro-desktop-checklist.json"), "utf8"));
  const items = (checklist.groups ?? []).flatMap((g) => g.items ?? []);
  assert.ok(items.length > 20, "checklist items");
  for (const item of items) assert.ok(lookup(item.id), `checklist ${item.id}`);
  for (let n = 1; n <= 10; n++) assert.ok(lookup(`LAW-${n}`), `law ${n}`);
  const catalog = JSON.parse(readFileSync(join(ROOT, "atlases/catalog.json"), "utf8"));
  for (const a of catalog.atlases) assert.ok(lookup(a.dir) && lookup(a.number), `atlas ${a.dir}`);
  const { registry } = loadTokens();
  for (const t of registry.tokens) assert.ok(lookup(t.name), `token ${t.name}`);
  assert.ok(index.length > items.length + registry.tokens.length, "docs are indexed too");
});

test("find puts the governing rule first", () => {
  assert.equal(search("full width buttons", { kinds: ["checklist"] })[0].id, "command-emphasis");
  assert.ok(ids(search("toolbar height dense", { limit: 3 })).some((id) => /toolbar-height/.test(id)));
  assert.equal(lookup("law4").id, "GUI3-LAW-004");
  assert.equal(lookup("control-height").id, "--gui3-control-height");
  assert.equal(lookup("does-not-exist-anywhere") ?? null, null);
});

test("every lint rule cites rules that exist", () => {
  for (const r of LINT_RULES) {
    assert.ok(r.fix && r.refs.length, r.id);
    for (const ref of r.refs) assert.ok(lookup(ref) || existsSync(join(ROOT, ref.split("#")[0])), `${r.id} cites ${ref}`);
  }
});

test("the example pages follow the conventions they show", () => {
  const { names } = loadTokens();
  for (const kind of ["table", "form"]) {
    for (const density of ["dense", "comfortable"]) {
      for (const theme of ["light", "dark"]) {
        const html = example(kind, { density, theme });
        assert.deepEqual(lint(html, { file: `${kind}.html` }), [], `${kind} ${density} ${theme}`);
        assert.match(html, new RegExp(`class="gui3-root[^"]*" data-gui3-density="${density}" data-gui3-theme="${theme}"`));
        const page = html.replace(/<style data-gui3-tokens>[\s\S]*?<\/style>/, "");
        for (const m of page.matchAll(/var\(--gui3-([a-z0-9-]+)/g)) assert.ok(names.has(m[1]), `--gui3-${m[1]}`);
        assert.doesNotMatch(page, /#[0-9a-f]{3,8}\b(?![^<]*<\/script>)|rgba?\(|hsla?\(/i, "no raw colors");
        assert.equal((page.match(/ex-btn-primary"/g) ?? []).length <= 2, true, "one primary per page and dialog");
        if (kind === "form") assert.doesNotMatch(page, /querySelector\("\.ex-table"\)/, "the form page carries no table script");
      }
    }
  }
});

test("suggest finds each kind of problem in a page that breaks the conventions", () => {
  const bad = [
    "<html><body>",
    '<div class="container" style="max-width: 960px; margin: 0 auto">',
    '<h1 class="text-2xl p-6">Registers</h1>',
    '<div class="card rounded-lg shadow-md"><button class="btn-primary w-full">Run</button><button class="btn-primary">Copy</button></div>',
    "<button><svg></svg></button>",
    '<style>.x { font-size: 10px; color: #333; height: 32px; position: fixed; bottom: 0; outline: none; padding: var(--gui3-pading-4); }</style>',
    "<script>if (!selectedId) select(rows[0]);</script>",
    "<iframe src=x></iframe>",
    "</body></html>",
  ].join("\n");
  const found = new Set(lint(bad, { file: "bad.html" }).map((f) => f.rule));
  const expected = LINT_RULES.map((r) => r.id).filter((id) => id !== "missing-density");
  for (const id of expected) assert.ok(found.has(id), `suggest misses ${id}`);
  assert.ok(!lint("<div class='x' style='max-width: 960px'>", { file: "a.html" }).some((f) => /literal width/.test(f.message)), "max-width is not a literal width");
  const inline = lint('<main class="gui3-root" data-gui3-density="dense"><button class="btn-primary" style="width: 100%">Save</button></main>', { file: "b.html" });
  assert.ok(inline.some((f) => f.rule === "full-width-button"), "an inline full-width button");
  const field = lint('<main class="gui3-root" data-gui3-density="dense"><input style="height: 32px"></main>', { file: "c.html" });
  assert.match(field.find((f) => f.rule === "literal-size").fix, /--gui3-control-height/);
  const column = lint("const s = { width: '24%', gap: 4 };", { file: "d.tsx" });
  assert.deepEqual(column.map((f) => f.rule), ["literal-size"], "percent widths are not literal sizes; a 4 px gap is");
});

test("the command line answers each command", () => {
  const out = (argv, opts) => run(argv, opts);
  assert.equal(out(["find", "empty", "state"]).code, 0);
  assert.match(out(["rule", "page-states"]).out, /pro-desktop-checklist\.json:\d+/);
  assert.equal(out(["rule", "no-such-rule-xyz"]).code, 1);
  assert.match(out(["ask", "How tall is a table row?"]).out, /Answer only from the passages below/);
  assert.match(out(["suggest", "--describe", "a settings page for a serial port"]).out, /example form/);
  assert.match(out(["suggest", "-"], { stdin: "" }).out ?? "", /./);
  assert.match(out(["tokens", "row", "--group", "density"]).out, /--gui3-table-row-height/);
  assert.doesNotThrow(() => JSON.parse(out(["find", "splitter", "--json"]).out));
  const cli = execFileSync(process.execPath, [join(ROOT, "tools/conventions/gui3-conventions.mjs"), "suggest", "-"], {
    input: '<button class="w-full">Go</button>',
    encoding: "utf8",
  });
  assert.match(cli, /full-width-button/);
});

test("the Glean agent folder fits the Glean agent specification", () => {
  const files = gleanFiles();
  const spec = files["spec.yaml"];
  assert.match(spec, /^id: [0-9a-f]{32}$/m);
  const committed = readFileSync(join(ROOT, GLEAN_DIR, "spec.yaml"), "utf8");
  assert.equal(committed.match(/^id: (.*)$/m)[1], spec.match(/^id: (.*)$/m)[1], "the agent id never changes");
  const name = spec.match(/^name: (.*)$/m)[1];
  assert.ok(name.length <= GLEAN_LIMITS.name);
  const description = spec.match(/^description: >-\n((?: {2}.*\n)+)/m)[1].replace(/\s+/g, " ").trim();
  assert.ok(description.length <= GLEAN_LIMITS.description, `description ${description.length}`);
  assert.ok(files["instructions.md"].length <= GLEAN_LIMITS.instructions, `instructions ${files["instructions.md"].length}`);
  for (const dir of spec.match(/^ {2}- skills\/[^\n]+/gm)) {
    const path = `${dir.trim().slice(2)}SKILL.md`;
    const skill = files[path];
    assert.ok(skill, path);
    const [, front] = skill.split(/^---$/m);
    const skillName = front.match(/^name: (.*)$/m)[1];
    assert.match(skillName, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(skillName.length <= GLEAN_LIMITS.skillName);
    assert.ok(front.match(/^description: (.*)$/m)[1].length <= GLEAN_LIMITS.skillDescription);
    assert.ok(existsSync(join(ROOT, GLEAN_DIR, path)), `${path} is committed`);
  }
});
