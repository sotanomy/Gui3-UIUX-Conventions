"""Executor 03 case runner for the 0014 intake verifier.
Usage: python3 -I run-cases.py <node24> <intake.mjs> <scratch> <out.json> <runs>
Expected exits/codes are fixed here BEFORE observation."""
import hashlib, json, os, subprocess, sys, time

node, intake, S, out_path, runs = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5])
F = f"{S}/fx"; M = f"{F}/manifests"; REAL = f"{S}/real-repo/objects"; RM = f"{S}/real0013"
ids = dict(l.strip().split('=') for l in open(f"{F}/ids.env") if '=' in l)
O1, O2 = f"{RM}/owner1.json", f"{RM}/owner2.json"
SIM2 = f"{M}/owner2.sim-match.json"
INDEX_BLOB = "b063b7d852f1599190546e8ab3f958b07e412f55"
hostile = {"GIT_DIR": f"{F}/sim-repo/.git", "GIT_OBJECT_DIRECTORY": f"{F}/sim-repo/.git/objects",
           "GIT_ALTERNATE_OBJECT_DIRECTORIES": f"{F}/sim-repo/.git/objects", "GIT_REPLACE_REF_BASE": "refs/replace/"}

def c(*codes): return list(codes)
cases = [
  # id, kind, label, repo, o1, o2, expected_exit, expected_codes(None = any nonempty), extra_env, args_override
  ("R0", "actual", "Real 0013 stale ancestry: original 01 v1.1.0 + original 02 manifests, real Git objects", REAL, O1, O2, 1,
   c("02/BOUND_CATALOG_NOT_ACTIVE", "02/BOUND_TREE_NOT_ACTIVE", "02/BOUND_MANIFEST_NOT_ACTIVE", "02/BOUND_INDEX_NOT_ACTIVE", "02/ACTIVE_CATALOG_NOT_IN_TESTED_HISTORY"), None, None),
  ("S1", "simulated", "Simulated matched stack: real 02 runner diff cherry-picked onto real v1.1.0, 02 binding rewritten to active", f"{F}/sim-repo", O1, SIM2, 0, c(), None, None),
  ("B1", "simulated", "Bad digest: 01 catalogIndexIdentity.sha256 last nibble flipped", f"{F}/sim-repo", f"{M}/owner1.bad-index-sha.json", SIM2, 1,
   c("01/ACTIVE_INDEX_DIGEST_MISMATCH", "02/BOUND_MANIFEST_NOT_ACTIVE"), None, None),
  ("B2", "simulated", "Bad digest: 01 catalogIndexIdentity.bytes 19123 -> 19124", f"{F}/sim-repo", f"{M}/owner1.bad-index-bytes.json", SIM2, 1,
   c("01/ACTIVE_INDEX_BYTES_MISMATCH", "02/BOUND_MANIFEST_NOT_ACTIVE"), None, None),
  ("B3", "simulated", "Bad digest: 02 binding frozenManifestSha256 last nibble flipped", f"{F}/sim-repo", O1, f"{M}/owner2.bad-manifest-sha.json", 1,
   c("02/BOUND_MANIFEST_NOT_ACTIVE"), None, None),
  ("B4", "simulated", "Bad digest: 02 binding catalogIndexSha256 last nibble flipped", f"{F}/sim-repo", O1, f"{M}/owner2.bad-index-sha.json", 1,
   c("02/BOUND_INDEX_DIGEST_UNVERIFIED", "02/TESTED_INDEX_DIGEST_MISMATCH", "02/BOUND_INDEX_NOT_ACTIVE"), None, None),
  ("B5", "simulated", "Bad digest form: 02 catalogIndexSha256 uppercase hex", f"{F}/sim-repo", O1, f"{M}/owner2.upper-index-sha.json", 1,
   c("02/INVALID_MANIFEST_FIELD"), None, None),
  ("B6", "simulated", "Substituted index: tested tree carries v1.0.0 index.json bytes on a v1.1.0 parent", f"{F}/sim-repo", O1, f"{M}/owner2.sim-subidx.json", 1,
   c("02/TESTED_INDEX_DIGEST_MISMATCH"), None, None),
  ("M1", "actual-objects", "Missing Git object: real r5 + v1.0.0 + 02 runner only (no v1.1.0 commit), original manifests", f"{F}/no-v110.git", O1, O2, 1,
   c("01/MISSING_GIT_OBJECT", "02/BOUND_CATALOG_NOT_ACTIVE", "02/BOUND_TREE_NOT_ACTIVE", "02/BOUND_MANIFEST_NOT_ACTIVE"), None, None),
  ("M2", "simulated", "Missing Git object: r5 + v1.1.0 only, simulated runner commit absent", f"{F}/no-runner.git", O1, SIM2, 1,
   c("02/MISSING_GIT_OBJECT"), None, None),
  ("M3", "simulated", "Missing Git blob: blob:none partial clone with promisor remote (must not lazy-fetch)", f"{F}/blobless.git", O1, SIM2, 1,
   c("01/CATALOG_BLOB_UNREADABLE", "02/CATALOG_BLOB_UNREADABLE"), None, None),
  ("H1", "simulated", "Replace-object trap: refs/replace maps v1.1.0 -> v1.0.0; tool must ignore", f"{F}/replaced.git", O1, SIM2, 0, c(), None, None),
  ("H2", "simulated", "Hostile env: GIT_DIR/GIT_OBJECT_DIRECTORY/GIT_ALTERNATE_OBJECT_DIRECTORIES point at a repo holding the missing commit", f"{F}/no-runner.git", O1, SIM2, 1,
   c("02/MISSING_GIT_OBJECT"), hostile, None),
  ("G1", "simulated", "Non-exact catalog: intervening commit edits catalog/rules.json (index.json unchanged); runner on top", f"{F}/sim-repo", O1, f"{M}/owner2.gap-intervening.json", 1,
   None, None, None),
  ("G2", "simulated", "Non-exact catalog: runner commit itself edits 01-owned catalog/rules.json; parent is v1.1.0", f"{F}/sim-repo", O1, f"{M}/owner2.gap-samecommit.json", 1,
   None, None, None),
  ("U1", "invocation", "No arguments", None, None, None, 2, c("04/USAGE"), None, []),
  ("U2", "invocation", "Missing Git checkout path", f"{F}/does-not-exist", O1, SIM2, 1, c("04/GIT_CHECKOUT_UNAVAILABLE"), None, None),
]

def sha(b): return hashlib.sha256(b).hexdigest()
def blob_present(repo):
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
    env.update(GIT_NO_LAZY_FETCH="1", GIT_ALLOW_PROTOCOL="none", GIT_CONFIG_GLOBAL="/dev/null")
    return subprocess.run(["git", "-C", repo, "cat-file", "-e", INDEX_BLOB], env=env, capture_output=True).returncode == 0

results = []
for cid, kind, label, repo, o1, o2, exp_exit, exp_codes, extra, override in cases:
    args = override if override is not None else ["--repo", repo, "--owner-01", o1, "--owner-02", o2]
    env = dict(os.environ); env.pop("GIT_CONFIG_GLOBAL", None)
    if extra: env.update(extra)
    if cid == "M3": before = blob_present(repo)
    outs, exits, times = [], [], []
    for _ in range(runs):
        t = time.monotonic()
        p = subprocess.run([node, intake, *args], env=env, capture_output=True, cwd="/")
        times.append(round(time.monotonic() - t, 3)); outs.append(p.stdout); exits.append(p.returncode)
        assert p.stderr == b"", (cid, p.stderr)
    rep = json.loads(outs[0])
    codes = [i["owner"] + "/" + i["code"] for i in rep["issues"]]
    identical = all(o == outs[0] for o in outs) and len(set(exits)) == 1
    code_ok = (sorted(codes) == sorted(exp_codes)) if exp_codes is not None else (len(codes) > 0)
    r = dict(id=cid, kind=kind, label=label,
             command="node intake.mjs " + " ".join(a.replace(S, "$S") for a in args),
             env=({k: v.replace(S, "$S") for k, v in extra.items()} if extra else None),
             inputs={k: dict(path=v.replace(S, "$S"), sha256=sha(open(v, "rb").read())) for k, v in (("owner01", o1), ("owner02", o2)) if v},
             expectedExit=exp_exit, observedExit=exits[0], expectedCodes=exp_codes, observedCodes=codes,
             result=rep["result"], runs=runs, identicalAcrossRuns=identical, stdoutSha256=sha(outs[0]),
             runtimeSeconds=times, match=(exits[0] == exp_exit and code_ok and identical))
    if cid == "M3":
        r["blobPresentBefore"] = before; r["blobPresentAfter"] = blob_present(repo)
        r["match"] = r["match"] and not r["blobPresentAfter"]
    if cid in ("S1", "H1", "G1", "G2"):
        r["ancestry"] = rep["evidence"].get("ancestry")
    results.append(r)
    print(f'{cid:3} exp={exp_exit} obs={exits[0]} {"MATCH " if r["match"] else "DIFFER"} same={identical} t={times} codes={codes}')

json.dump(results, open(out_path, "w"), indent=2)
