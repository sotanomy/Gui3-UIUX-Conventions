// The meta-cowork way of building an atlas: config/atlas-cowork.json, the sealed cloud receipt and the item gate.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { canonical, check, noVendorCloud, seal, verify } from "../../tools/cowork/cloud-verify-receipt.mjs";
import { compositeOf, decidePhase, evaluate } from "../../tools/cowork/atlas-gate.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const config = JSON.parse(readFileSync(join(root, "config/atlas-cowork.json"), "utf8"));
const tmp = mkdtempSync(join(tmpdir(), "atlas-cowork-"));
after(() => rmSync(tmp, { recursive: true, force: true }));

const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8" }).trim();
function repo() {
  const dir = mkdtempSync(join(tmp, "repo-"));
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.email", "atlas@example.invalid");
  git(dir, "config", "user.name", "atlas");
  writeFileSync(join(dir, "a.txt"), "a\n");
  git(dir, "add", ".");
  git(dir, "commit", "-qm", "one");
  return dir;
}
const ballot = (over = {}) => ({ item_id: "GUI3-ATLAS-19", seat: "SCH-ANTHROPIC-01", revision: "r1", consistency: 86, reliability: 84,
  extensibility: 82, stress_tested: true, p0_veto: false, delta_hint: "next", ...over });

test("the contract names three seats, the CRE weights and a KPI for every gate", () => {
  assert.deepEqual(config.seats.map((s) => s.seat), ["SCH-ANTHROPIC-01", "SCH-OPENAI-01", "SCH-GOOGLE-01"]);
  assert.equal(config.review_axes.reduce((a, x) => a + x.weight, 0).toFixed(2), "1.00");
  for (const gate of ["receipt", "ballot", "test", "journey", "laptop"]) assert.ok(config.kpis.some((k) => k.gate === gate), gate);
  assert.match("GUI3-ATLAS-19", new RegExp(config.item_pattern));
  assert.doesNotMatch("atlas 19", new RegExp(config.item_pattern));
});

test("the seal is Python's sorted, ASCII-escaped JSON, and any edit breaks it", () => {
  assert.equal(canonical({ b: [1, true], a: "é" }), '{"a":"\\u00e9","b":[1,true]}');
  const r = { verdict: "PASS", steps: [{ exit_code: 0 }] };
  r.receipt_sha256 = seal(r);
  const file = join(tmp, "r.verify.json");
  writeFileSync(file, JSON.stringify(r));
  assert.equal(check(file).seal, "OK");
  writeFileSync(file, JSON.stringify({ ...r, verdict: "FAIL" }));
  assert.throws(() => check(file), /seal does not match/);
});

test("the receipt refuses the laptop, WSL, a CI runner and a dirty tree", () => {
  assert.equal(noVendorCloud({}, "win32", "10"), "win32");
  assert.equal(noVendorCloud({}, "linux", "5.15.0-microsoft-standard-WSL2"), "WSL");
  assert.equal(noVendorCloud({ GITHUB_ACTIONS: "true" }, "linux", "6.1"), "a CI runner");
  assert.equal(noVendorCloud({}, "linux", "6.1"), "");
  if (noVendorCloud()) return;
  const dir = repo();
  writeFileSync(join(dir, "a.txt"), "changed\n");
  assert.throws(() => verify(dir, "GUI3-ATLAS-19", "claude_max_cloud", []), /uncommitted/);
});

test("composite and phase follow the Triad ratchet", () => {
  assert.deepEqual(compositeOf(ballot()), { composite: 84.1, floor: 82 });
  assert.throws(() => compositeOf(ballot({ reliability: 101 })), /0..100/);
  assert.equal(decidePhase([], 0, false, false), "P1_Seed_Draft");
  assert.equal(decidePhase([84.1], 82, true, false), "P2_Cross_Critique_Patch");
  assert.equal(decidePhase([84, 85], 81, true, false), "P3_Stress_Extensibility_Proof");
  assert.equal(decidePhase([91, 92], 86, true, false), "P4_Ratified_LKG_Trunk");
  assert.equal(decidePhase([91, 92], 86, true, true), "P2_Cross_Critique_Patch");
});

test("the gate needs a PASS receipt that covers HEAD and ballots over the floor without a veto", () => {
  if (noVendorCloud()) return;
  const dir = repo();
  const receipt = verify(dir, "GUI3-ATLAS-19", "claude_max_cloud", [["ok", ["true"]]]);
  assert.equal(receipt.verdict, "PASS");
  mkdirSync(join(dir, "receipts", "GUI3-ATLAS-19"), { recursive: true });
  writeFileSync(join(dir, "receipts", "GUI3-ATLAS-19", `${receipt.short_sha}.verify.json`), JSON.stringify(receipt));
  let res = evaluate(dir, "GUI3-ATLAS-19", config);
  assert.equal(res.ready, false);
  assert.deepEqual(res.problems, ["no seat has voted"]);

  const ballots = join(dir, "receipts", "reviews", "GUI3-ATLAS-19");
  mkdirSync(ballots, { recursive: true });
  writeFileSync(join(ballots, "anthropic.score.json"), JSON.stringify(ballot()));
  git(dir, "add", ".");
  git(dir, "commit", "-qm", "receipt and ballot");
  res = evaluate(dir, "GUI3-ATLAS-19", config);
  assert.equal(res.ready, true, res.problems.join("; "));
  assert.equal(res.phase, "P2_Cross_Critique_Patch");
  assert.deepEqual(res.unrated_seats, ["SCH-OPENAI-01", "SCH-GOOGLE-01"]);

  writeFileSync(join(ballots, "openai.score.json"), JSON.stringify(ballot({ seat: "SCH-OPENAI-01", reliability: 70, p0_veto: true, delta_hint: "focus lost" })));
  res = evaluate(dir, "GUI3-ATLAS-19", config);
  assert.equal(res.ready, false);
  assert.ok(res.problems.some((p) => /vetoes: focus lost/.test(p)));
  assert.ok(res.problems.some((p) => /axis floor 70/.test(p)));

  writeFileSync(join(dir, "a.txt"), "source changed after the receipt\n");
  git(dir, "commit", "-qam", "change");
  assert.ok(evaluate(dir, "GUI3-ATLAS-19", config).problems.includes("no PASS cloud receipt covers HEAD"));
  writeFileSync(join(ballots, "copilot.score.json"), "{}");
  assert.throws(() => evaluate(dir, "GUI3-ATLAS-19", config), /not the ballot file of a seat/);
  assert.throws(() => evaluate(dir, "atlas", config), /does not match/);
});
