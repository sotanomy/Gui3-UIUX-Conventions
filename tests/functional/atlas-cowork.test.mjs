// The meta-cowork way of building an atlas: config/atlas-cowork.json, the sealed cloud receipt and the item gate.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { canonical, check, noVendorCloud, seal, STEPS, verify } from "../../tools/cowork/cloud-verify-receipt.mjs";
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
function sealedReceipt(dir, over = {}) {
  const sha = git(dir, "rev-parse", "HEAD");
  const r = { receipt: "hp:cloud-verify-receipt@v1", item_id: "GUI3-ATLAS-19", cloud: "claude_max_cloud", commit_sha: sha, short_sha: sha.slice(0, 7),
    steps: STEPS.map(([name]) => ({ name, exit_code: 0 })), tests_run: 3, verdict: "PASS", ...over };
  r.receipt_sha256 = seal(r);
  mkdirSync(join(dir, "receipts", "GUI3-ATLAS-19"), { recursive: true });
  writeFileSync(join(dir, "receipts", "GUI3-ATLAS-19", `${r.short_sha}.verify.json`), JSON.stringify(r));
  return r;
}
const ballot = (over = {}) => ({ item_id: "GUI3-ATLAS-19", seat: "SCH-ANTHROPIC-01", revision: "r1", consistency: 86, reliability: 84,
  extensibility: 82, stress_tested: true, p0_veto: false, delta_hint: "next", ...over });

test("the contract names three seats, the CRE weights and a KPI for every gate", () => {
  assert.deepEqual(config.seats.map((s) => s.seat), ["SCH-ANTHROPIC-01", "SCH-OPENAI-01", "SCH-GOOGLE-01"]);
  assert.equal(config.review_axes.reduce((a, x) => a + x.weight, 0).toFixed(2), "1.00");
  for (const gate of ["receipt", "ballot", "test", "journey", "cloud-ci", "cloud-browsers"]) assert.ok(config.kpis.some((k) => k.gate === gate), gate);
  assert.equal(config.cloud_only, true);
  assert.equal(config.local_laptop_allowed, false);
  assert.equal(config.core_workbench, "sotanomy/vscode-rich@1.152.0");
  assert.ok(!JSON.stringify(config).toLowerCase().includes("self-hosted laptop"));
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
  if (noVendorCloud()) return; // verify() itself refuses this machine first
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

test("a real receipt run in a cloud seals PASS for a passing gate", { skip: noVendorCloud() ? "runs only inside a vendor cloud" : false }, () => {
  const r = verify(repo(), "GUI3-ATLAS-19", "claude_max_cloud", [["ok", ["true"]]]);
  assert.equal(r.verdict, "PASS");
  assert.equal(r.receipt_sha256, seal(r));
});

test("the gate needs a complete PASS receipt for HEAD and ballots on that commit, over the floor, without a veto", () => {
  const dir = repo();
  const receipt = sealedReceipt(dir);
  let res = evaluate(dir, "GUI3-ATLAS-19", config);
  assert.equal(res.ready, false);
  assert.deepEqual(res.problems, ["no seat has voted"]);

  const ballots = join(dir, "receipts", "reviews", "GUI3-ATLAS-19");
  mkdirSync(ballots, { recursive: true });
  writeFileSync(join(ballots, "anthropic.score.json"), JSON.stringify(ballot()));
  assert.ok(evaluate(dir, "GUI3-ATLAS-19", config).problems.some((p) => /scored r1, not a commit/.test(p)), "a ballot on another revision does not count");
  writeFileSync(join(ballots, "anthropic.score.json"), JSON.stringify(ballot({ revision: receipt.short_sha })));
  git(dir, "add", ".");
  git(dir, "commit", "-qm", "receipt and ballot");
  res = evaluate(dir, "GUI3-ATLAS-19", config);
  assert.equal(res.ready, true, res.problems.join("; "));
  assert.equal(res.phase, "P2_Cross_Critique_Patch");
  assert.equal(res.owed.length, 1, "one seat still owes a second vendor or the sponsor's word");
  assert.deepEqual(res.unrated_seats, ["SCH-OPENAI-01", "SCH-GOOGLE-01"]);

  writeFileSync(join(ballots, "openai.score.json"), JSON.stringify(ballot({ seat: "SCH-OPENAI-01", revision: receipt.short_sha, reliability: 70, p0_veto: true, delta_hint: "focus lost" })));
  res = evaluate(dir, "GUI3-ATLAS-19", config);
  assert.equal(res.ready, false);
  assert.deepEqual(res.owed, []);
  assert.ok(res.problems.some((p) => /vetoes: focus lost/.test(p)));
  assert.ok(res.problems.some((p) => /axis floor 70/.test(p)));

  writeFileSync(join(dir, "a.txt"), "source changed after the receipt\n");
  git(dir, "commit", "-qam", "change");
  assert.ok(evaluate(dir, "GUI3-ATLAS-19", config).problems.includes("no PASS cloud receipt covers HEAD"));
  sealedReceipt(dir, { steps: [] });
  assert.ok(evaluate(dir, "GUI3-ATLAS-19", config).problems.includes("no PASS cloud receipt covers HEAD"), "a receipt that skipped gates does not count");
  writeFileSync(join(ballots, "copilot.score.json"), "{}");
  assert.throws(() => evaluate(dir, "GUI3-ATLAS-19", config), /not the ballot file of a seat/);
  assert.throws(() => evaluate(dir, "atlas", config), /does not match/);
});

test("all GitHub Actions workflows default to ephemeral cloud runners (zero hardcoded self-hosted laptop bindings)", () => {
  const wfDir = join(root, ".github/workflows");
  for (const name of ["check.yml", "07-issue-uiux-test-and-screenshots.yml", "08-deploy-github-pages.yml", "release.yml"]) {
    const yml = readFileSync(join(wfDir, name), "utf8");
    assert.ok(/ubuntu-latest|matrix\.os/.test(yml), `${name} must default to ephemeral cloud runners`);
    assert.ok(!/^\s*runs-on:\s*self-hosted\b/im.test(yml), `${name} must not hardcode self-hosted laptop runners`);
  }
});
