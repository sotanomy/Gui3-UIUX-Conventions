#!/usr/bin/env node
// Cloud verification receipt for GUI3 (LAW-C2E-07 of sotanomy/meta-cowork-framework), ported from its
// tools/cloud_verify_receipt.py so that `cloud_verify_receipt.py --check` accepts the same seal.
//
//   node tools/cowork/cloud-verify-receipt.mjs --item GUI3-ATLAS-19 --cloud claude_max_cloud
//   node tools/cowork/cloud-verify-receipt.mjs --check receipts/GUI3-ATLAS-19/1a2b3c4.verify.json
//
// Runs the repository gates inside a vendor cloud VM and writes receipts/<item>/<short_sha>.verify.json with
// receipt_sha256 over everything else. Only digests and counts of each gate's output are kept. The seal proves the
// receipt was not edited; the cloud is self-declared. It refuses the sponsor's laptop, WSL and CI runners (they run
// the same gates through .github/workflows), and a dirty tree. A failed gate still writes the receipt, verdict FAIL.
import { spawnSync, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, realpathSync } from "node:fs";
import { hostname, release } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const CLOUDS = ["claude_max_cloud", "chatgpt_pro_codex_cloud", "gemini_ultra_cloud"];
const ENV_MARKERS = ["CLAUDE_CODE_REMOTE", "CLAUDE_CODE_REMOTE_SESSION_ID", "CODEX_SANDBOX", "CODEX_ENV", "ANTIGRAVITY_APP_DATA_DIR", "GOOGLE_CLOUD_PROJECT"];
const ITEM = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

/** The gates, in order. Generators are rebuilt and the tree must stay clean, so committed output matches its source. */
export const STEPS = [
  ["doctor", ["npm", "run", "doctor"]],
  ["check", ["npm", "run", "check"]],
  ["test", ["npm", "test"]],
  ["laws", ["npm", "run", "verify:laws"]],
  ["tokens_check", ["npm", "--prefix", "packages/gui3-tokens", "run", "check"]],
  ["tokens_pack", ["npm", "--prefix", "packages/gui3-tokens", "run", "check:pack"]],
  ["standards_check", ["npm", "--prefix", "packages/gui3-standards", "run", "check"]],
  ["atlases_rebuild", ["node", "atlases/scripts/build-separated-atlases-v0140.mjs"]],
  ["pages_build", ["npm", "run", "build:pages"]],
  ["tree_clean", ["git", "status", "--porcelain", "--untracked-files=all"], { emptyOutput: true }],
];

/** Python's json.dumps(sort_keys=True, separators=(",", ":")) with ensure_ascii, so both tools compute one seal. */
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((k) => `${canonical(k)}:${canonical(value[k])}`).join(",")}}`;
  }
  const text = JSON.stringify(value);
  return typeof value === "string" ? text.replace(/[\u0080-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`) : text;
}

const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");

export function seal(receipt) {
  const body = Object.fromEntries(Object.entries(receipt).filter(([k]) => k !== "receipt_sha256"));
  return sha256(canonical(body));
}

/** What kind of machine this is when it can be no vendor sandbox: all three clouds give a plain Linux VM. */
export function noVendorCloud(env = process.env, platform = process.platform, kernel = release()) {
  if (platform !== "linux") return platform;
  if (kernel.toLowerCase().includes("microsoft")) return "WSL";
  return env.GITHUB_ACTIONS ? "a CI runner" : "";
}

const git = (root, ...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();

function testsRun(text) {
  const counts = [...text.matchAll(/^(?:# |ℹ )tests (\d+)$/gm)].map((m) => Number(m[1]));
  return counts.reduce((a, b) => a + b, 0);
}

function runStep(root, [name, argv, opts = {}]) {
  const t0 = performance.now();
  const proc = spawnSync(argv[0], argv.slice(1), { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  const stdout = proc.stdout ?? "";
  const stderr = proc.stderr ?? "";
  const failedEmpty = opts.emptyOutput && stdout.trim() !== "";
  const step = { name, cwd: basename(root), exit_code: failedEmpty ? 1 : proc.status ?? 1, duration_ms: Math.round(performance.now() - t0) };
  step.stdout_sha256 = sha256(stdout);
  step.stderr_sha256 = sha256(stderr);
  const ran = testsRun(stdout);
  if (ran) step.tests_run = ran;
  if (step.exit_code) process.stderr.write(`[${name}] exit ${step.exit_code}\n${stdout.slice(-1500)}${stderr.slice(-1500)}\n`);
  return step;
}

function identity(root, item, cloud) {
  const commit = git(root, "rev-parse", "HEAD");
  const remote = git(root, "remote") ? git(root, "config", "--get", "remote.origin.url") : "";
  return {
    receipt: "hp:cloud-verify-receipt@v1", item_id: item, cloud, repo: remote.split("/").pop().replace(/\.git$/, "") || basename(root),
    branch: git(root, "rev-parse", "--abbrev-ref", "HEAD"), commit_sha: commit, short_sha: commit.slice(0, 7),
    sandbox: { platform: `${process.platform}-${release()}`, node: process.versions.node, hostname_sha256: sha256(hostname()),
      env_markers: ENV_MARKERS.filter((n) => process.env[n]).sort() },
    attestation: "self-declared cloud; receipt_sha256 proves the receipt is unchanged, not which vendor ran it",
  };
}

const utc = () => new Date().toISOString().replace(/\.\d+Z$/, "Z");

export function verify(root, item, cloud, steps = STEPS) {
  const machine = noVendorCloud();
  if (machine) throw new Error(`this is ${machine}, not ${cloud}; run the command inside that cloud`);
  if (git(root, "status", "--porcelain")) throw new Error("the working tree has uncommitted changes, so the receipt could not name what it verified; commit first");
  const receipt = { ...identity(root, item, cloud), started_at_utc: utc() };
  const done = steps.map((s) => runStep(root, s));
  receipt.finished_at_utc = utc();
  receipt.steps = done;
  receipt.tests_run = done.reduce((a, s) => a + (s.tests_run ?? 0), 0);
  receipt.verdict = done.every((s) => s.exit_code === 0) ? "PASS" : "FAIL";
  receipt.receipt_sha256 = seal(receipt);
  return receipt;
}

export function write(root, receipt) {
  const target = join(root, "receipts", receipt.item_id, `${receipt.short_sha}.verify.json`);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(receipt, null, 2)}\n`);
  return target;
}

export function check(path) {
  const receipt = JSON.parse(readFileSync(path, "utf8"));
  if (!receipt || typeof receipt !== "object" || receipt.receipt_sha256 !== seal(receipt)) {
    throw new Error(`${path}: the seal does not match, the receipt was changed after it was written`);
  }
  return { receipt: path, seal: "OK", verdict: receipt.verdict, commit_sha: receipt.commit_sha };
}

function main(argv) {
  const arg = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  try {
    if (arg("--check")) {
      process.stdout.write(`${JSON.stringify(check(arg("--check")))}\n`);
      return 0;
    }
    const item = arg("--item");
    const cloud = arg("--cloud");
    if (!item || !ITEM.test(item) || !CLOUDS.includes(cloud)) {
      process.stderr.write(`usage: cloud-verify-receipt.mjs --item <ID> --cloud ${CLOUDS.join("|")}  |  --check <receipt>\n`);
      return 2;
    }
    const root = resolve(arg("--root") ?? ".");
    const receipt = verify(root, item, cloud);
    const path = write(root, receipt);
    process.stdout.write(`${JSON.stringify({ receipt: path, verdict: receipt.verdict, tests_run: receipt.tests_run })}\n`);
    return receipt.verdict === "PASS" ? 0 : 2;
  } catch (err) {
    process.stderr.write(`[CLOUD_VERIFY_EXIT_2] ${err.message}\n`);
    return 2;
  }
}

const runDirect = () => {
  try {
    return Boolean(process.argv[1]) && fileURLToPath(import.meta.url) === realpathSync(process.argv[1]);
  } catch {
    return false; // imported with an argv[1] that is not a file
  }
};
if (runDirect()) process.exit(main(process.argv.slice(2)));
