#!/usr/bin/env node
// Atlas item gate after sotanomy/meta-cowork-framework: is this atlas change ready to merge?
//
//   node tools/cowork/atlas-gate.mjs --item GUI3-ATLAS-19
//
// Reads config/atlas-cowork.json, the sealed cloud receipts in receipts/<item>/ and the seat ballots in
// receipts/reviews/<item>/ (the folder triad_board_scorer.py writes with --reviews-dir receipts/reviews).
// It passes when a PASS receipt names HEAD, or an ancestor of HEAD from which only receipts/ changed, and every
// ballot meets the thresholds without a veto. It prints the CRE tally and the phase the Triad ratchet would give.
// Exit 0 ready, 1 not ready, 2 a broken contract (bad item, broken seal, stray ballot file).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { seal } from "./cloud-verify-receipt.mjs";

const WEIGHTS = [["consistency", 0.35], ["reliability", 0.35], ["extensibility", 0.3]];

export function compositeOf(ballot) {
  let total = 0;
  const scores = WEIGHTS.map(([axis, w]) => {
    const raw = ballot[axis];
    if (typeof raw !== "number" || raw < 0 || raw > 100) throw new Error(`axis ${axis} must be 0..100, got ${raw}`);
    total += raw * w;
    return Math.trunc(raw);
  });
  return { composite: Math.round(total * 100) / 100, floor: Math.min(...scores) };
}

/** The phase decision of meta-cowork's triad_board_scorer.py. */
export function decidePhase(scores, minFloor, stressed, veto) {
  const n = scores.length;
  if (n === 0) return "P1_Seed_Draft";
  const mean = scores.reduce((a, b) => a + b, 0) / n;
  const spread = n > 1 ? Math.max(...scores) - Math.min(...scores) : 0;
  const fullQuorum = n === 3 && mean >= 88 && minFloor >= 82 && spread <= 10;
  const fastTwo = n >= 2 && Math.min(...scores) >= 90 && minFloor >= 85;
  if (!veto && stressed && (fullQuorum || fastTwo)) return "P4_Ratified_LKG_Trunk";
  if (!veto && n >= 2 && minFloor >= 80 && stressed) return "P3_Stress_Extensibility_Proof";
  return "P2_Cross_Critique_Patch";
}

export function readBallots(folder, config, item) {
  if (!existsSync(folder)) return [];
  const known = new Map(config.seats.map((s) => [s.file, s]));
  const files = readdirSync(folder).filter((f) => f.endsWith(".score.json"));
  const stray = files.filter((f) => !known.has(f));
  if (stray.length) throw new Error(`${stray.join(", ")} is not the ballot file of a seat`);
  return files.map((f) => {
    const ballot = JSON.parse(readFileSync(join(folder, f), "utf8"));
    const seat = known.get(f);
    if (ballot.seat !== seat.seat || ballot.item_id !== item) throw new Error(`${f} holds a ballot of ${ballot.seat} for ${ballot.item_id}`);
    if (ballot.director && !seat.directors.includes(ballot.director)) throw new Error(`${ballot.director} does not sit for ${seat.seat}`);
    return { ...ballot, ...compositeOf(ballot) };
  });
}

const git = (root, ...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();

/** The receipt covers HEAD when it names HEAD, or an ancestor after which only receipts/ changed. */
export function receiptCovers(root, sha) {
  try {
    git(root, "merge-base", "--is-ancestor", sha, "HEAD");
  } catch {
    return false;
  }
  const changed = git(root, "diff", "--name-only", sha, "HEAD").split("\n").filter(Boolean);
  return changed.every((p) => p.startsWith("receipts/"));
}

export function evaluate(root, item, config) {
  if (!new RegExp(config.item_pattern).test(item)) throw new Error(`item ${item} does not match ${config.item_pattern}`);
  const problems = [];
  const dir = join(root, "receipts", item);
  const receipts = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".verify.json")).map((f) => {
    const r = JSON.parse(readFileSync(join(dir, f), "utf8"));
    if (r.receipt_sha256 !== seal(r)) throw new Error(`receipts/${item}/${f}: the seal does not match`);
    return r;
  }) : [];
  const covering = receipts.filter((r) => r.verdict === "PASS" && receiptCovers(root, r.commit_sha));
  if (!covering.length) problems.push("no PASS cloud receipt covers HEAD");
  const ballots = readBallots(join(root, "receipts", "reviews", item), config, item);
  const { composite, axis_floor: floorMin } = config.thresholds;
  if (!ballots.length) problems.push("no seat has voted");
  for (const b of ballots) {
    if (b.p0_veto) problems.push(`${b.seat} vetoes: ${b.delta_hint}`);
    if (b.composite < composite) problems.push(`${b.seat} composite ${b.composite} is under ${composite}`);
    if (b.floor < floorMin) problems.push(`${b.seat} axis floor ${b.floor} is under ${floorMin}`);
  }
  const scores = ballots.map((b) => b.composite);
  const minFloor = ballots.length ? Math.min(...ballots.map((b) => b.floor)) : 0;
  const phase = decidePhase(scores, minFloor, ballots.some((b) => b.stress_tested), ballots.some((b) => b.p0_veto));
  return {
    item, ready: problems.length === 0, phase, receipts: covering.map((r) => ({ commit: r.short_sha, cloud: r.cloud, tests_run: r.tests_run })),
    seats: ballots.map((b) => ({ seat: b.seat, composite: b.composite, floor: b.floor, veto: b.p0_veto })),
    unrated_seats: config.seats.map((s) => s.seat).filter((s) => !ballots.some((b) => b.seat === s)),
    next: ballots.map((b) => `${b.seat}: ${b.delta_hint}`).filter((h) => !h.endsWith(": ")), problems,
  };
}

function main(argv) {
  const i = argv.indexOf("--item");
  const item = i >= 0 ? argv[i + 1] : undefined;
  const root = resolve(".");
  try {
    if (!item) throw new Error("usage: atlas-gate.mjs --item GUI3-ATLAS-<NN>");
    const config = JSON.parse(readFileSync(join(root, "config", "atlas-cowork.json"), "utf8"));
    const result = evaluate(root, item, config);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return result.ready ? 0 : 1;
  } catch (err) {
    process.stderr.write(`[ATLAS_GATE_EXIT_2] ${err.message}\n`);
    return 2;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(main(process.argv.slice(2)));
