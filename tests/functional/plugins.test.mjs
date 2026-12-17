// The Claude Code, Cursor and Copilot plugin is generated from the same rules as the CLI and the Glean agent.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { LINT_RULES, PLUGIN_DIR, pluginFiles, ROOT } from "../../tools/conventions/gui3-conventions.mjs";
import { VISUAL_RUBRIC } from "../../tools/conventions/review-rules.mjs";

const files = pluginFiles();

test("the committed plugin and marketplaces match the generator", () => {
  const stale = Object.entries(files).filter(([p, c]) => !existsSync(join(ROOT, p)) || readFileSync(join(ROOT, p), "utf8") !== c).map(([p]) => p);
  assert.deepEqual(stale, [], "run: node tools/conventions/gui3-conventions.mjs plugins --write");
});

test("each host finds the plugin and its skills", () => {
  const claude = JSON.parse(files[`${PLUGIN_DIR}/.claude-plugin/plugin.json`]);
  const cursor = JSON.parse(files[`${PLUGIN_DIR}/.cursor-plugin/plugin.json`]);
  assert.equal(claude.name, cursor.name);
  assert.match(claude.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  for (const m of [".claude-plugin/marketplace.json", ".github/plugin/marketplace.json", ".cursor-plugin/marketplace.json"]) {
    const market = JSON.parse(files[m]);
    assert.equal(market.plugins[0].name, claude.name, m);
    assert.equal(market.plugins[0].source.replace(/^\.\//, ""), PLUGIN_DIR, m);
  }
  const skills = Object.keys(files).filter((p) => p.endsWith("/SKILL.md"));
  assert.ok(skills.length >= 4);
  for (const p of skills) {
    const [, front, body] = files[p].split(/^---$/m);
    const name = front.match(/^name: (.*)$/m)[1];
    assert.equal(name, p.split("/").at(-2), p);
    assert.match(name, /^gui3-[a-z0-9-]+$/, "a gui3- prefix keeps the command apart from each host's own");
    assert.ok(front.match(/^description: (.*)$/m)[1].length <= 1000, p);
    assert.match(front, /^argument-hint: ".+"$/m, p);
    assert.match(body, /\$ARGUMENTS/, p);
  }
});

test("the review command carries every rule, so it works without a GUI3 checkout", () => {
  const review = files[`${PLUGIN_DIR}/skills/gui3-review/SKILL.md`];
  for (const r of LINT_RULES) assert.match(review, new RegExp(`\\*\\*${r.id}\\*\\*`), r.id);
  for (const r of VISUAL_RUBRIC) assert.match(review, new RegExp(`\\*\\*${r.id}\\*\\*`), r.id);
  assert.match(review, /GUI3_CONVENTIONS_HOME/);
  assert.doesNotMatch(review, /company search/, "Glean-only wording stays in the Glean skill");
});
